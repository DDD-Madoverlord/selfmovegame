/* 관리자 로그인 (D-187): 이메일 + 비밀번호 → 쿠키 세션 12시간 → admins 표의 역할
   - 비밀번호 원문은 서버로 오지 않음: 브라우저가 PBKDF2-SHA256 60만 번(admin-dashboard-v2/dist/key.js)으로 바꾼 값만 받음
     → 무료 플랜 계산 시간(요청당 10ms) 안에서도 느린 해시를 쓸 수 있음. 서버는 그 값을 ADMIN_SECRET으로 다시 바꿔 저장(DB만 새어서는 못 씀)
   - 틀리면 같은 인터넷 주소에서 15분에 5번, 같은 계정에 30번까지. 어느 쪽이 틀렸는지는 알려 주지 않음
   - 쿠키: HttpOnly · Secure · SameSite=Strict (__Host-) — 화면의 스크립트가 읽을 수 없고 다른 사이트에서 보낸 요청에 안 붙음 */
import { ApiError, badInput, readJson } from '../lib/http.js';
import { deriveToken, randomToken, sha256Hex } from '../lib/crypto.js';

const RANK = { viewer: 1, operator: 2, owner: 3 };
export const ROLES = Object.keys(RANK);
const SESSION_MS = 12 * 3600000, WINDOW_MS = 15 * 60000, IP_TRIES = 5, MAIL_TRIES = 30;
export const SETUP_MS = 24 * 3600000;

const cookieName = ctx => (ctx.url.protocol === 'https:' ? '__Host-mo_admin' : 'mo_admin');   // 로컬(http)에서는 Secure 쿠키를 못 씀
const setCookie = (ctx, value, maxAge) => { ctx.setCookie = `${cookieName(ctx)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${ctx.url.protocol === 'https:' ? '; Secure' : ''}`; };
const readCookie = ctx => {
    const n = `${cookieName(ctx)}=`, c = (ctx.request.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(n));
    return c && /^[\w-]{40,64}$/.test(c.slice(n.length)) ? c.slice(n.length) : null;
};
const mailOf = v => { const m = String(v || '').trim().toLowerCase(); if (!m || m.length > 200) throw badInput('이메일을 적어 주세요', { field: 'email' }); return m; };
const keyOf = (v, field = 'key') => { if (!/^[0-9a-f]{64}$/.test(v || '')) throw badInput('비밀번호 값이 올바르지 않습니다', { field }); return v; };
const hashOf = (ctx, email, key) => deriveToken(ctx.env.ADMIN_SECRET, `admin-password:${email}:${key}`);
function same(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let d = 0;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return d === 0;
}

/** 로그인된 관리자 (없으면 null) */
export async function currentAdmin(ctx) {
    const token = readCookie(ctx);
    if (!token) return null;
    const hash = await sha256Hex(token);
    const r = await ctx.env.DB.prepare(`SELECT a.email, a.name, a.role, a.last_seen_at FROM admin_sessions s JOIN admins a ON a.email = s.email WHERE s.token_hash = ? AND s.expires_at > ? AND a.is_active = 1`).bind(hash, ctx.now).first();
    if (!r) return null;
    if (!r.last_seen_at || ctx.now - r.last_seen_at > 3600000) ctx.execCtx.waitUntil(ctx.env.DB.prepare('UPDATE admins SET last_seen_at = ? WHERE email = ?').bind(ctx.now, r.email).run());
    ctx.sessionHash = hash;
    return { email: r.email, name: r.name, role: r.role };
}

export function needRole(ctx, role) {
    if ((RANK[ctx.admin?.role] || 0) < RANK[role]) throw new ApiError(403, 'FORBIDDEN', role === 'owner' ? '전체 권한(owner)이 필요합니다' : '처리 권한(operator)이 필요합니다');
}

/** 작업 이력 한 줄 — 같은 batch에서 바꾸는 문장 바로 뒤에 둘 것 (그 문장이 실제로 바꿨을 때만 남음) */
export const logStmt = (ctx, action, type, id, before, after, memo = null) => ctx.env.DB.prepare(
    'INSERT INTO admin_actions (actor, action, target_type, target_id, before_json, after_json, memo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').ifChanged()
    .bind(ctx.admin.email, action, type, String(id), JSON.stringify(before ?? null), JSON.stringify(after ?? null), memo ? String(memo).slice(0, 500) : null, ctx.now);

/** 인터넷 주소 (IPv6은 한 집 단위인 앞 64비트) */
function ipOf(ctx) {
    const ip = ctx.request.headers.get('cf-connecting-ip') || 'local';
    return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
}
/** 시도 1번을 먼저 셈 (동시에 여러 번 보내도 한도를 못 넘음). 한도를 넘으면 429 */
async function countTry(ctx, key, max) {
    const row = await ctx.env.DB.prepare(`INSERT INTO admin_login_tries AS t (key, tries, since) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET
        tries = CASE WHEN t.since < ?3 THEN 1 ELSE t.tries + 1 END, since = CASE WHEN t.since < ?3 THEN ?2 ELSE t.since END WHERE t.since < ?3 OR t.tries < ?4 RETURNING tries`).bind(key, ctx.now, ctx.now - WINDOW_MS, max).first();
    if (!row) throw new ApiError(429, 'TOO_MANY_TRIES', '여러 번 틀려서 잠시 막았습니다. 15분 뒤에 다시 해 주세요', { retryAfter: WINDOW_MS / 1000 });
}
async function openSession(ctx, email, extra = []) {
    const token = randomToken(), db = ctx.env.DB;
    await db.batch([...extra,
        db.prepare('INSERT INTO admin_sessions (token_hash, email, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256Hex(token), email, ctx.now, ctx.now + SESSION_MS),
        db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(ctx.now),
        db.prepare('DELETE FROM admin_login_tries WHERE key IN (?, ?) OR since < ?').bind(`ip:${ipOf(ctx)}`, `mail:${email}`, ctx.now - WINDOW_MS)]);
    setCookie(ctx, token, SESSION_MS / 1000);
}

/** 비밀번호 정하기 링크에 넣을 한 번짜리 코드 → { code, stmt } */
export async function newSetup(ctx, email) {
    const code = randomToken(24);
    return { code, stmt: ctx.env.DB.prepare('UPDATE admins SET setup_hash = ?, setup_expires_at = ? WHERE email = ?').bind(await sha256Hex(code), ctx.now + SETUP_MS, email) };
}

export function register(router) {
    router.add('POST', '/admin/v1/auth/login', async ctx => {
        const body = await readJson(ctx.request, 2048), email = mailOf(body.email), key = keyOf(body.key);
        await countTry(ctx, `ip:${ipOf(ctx)}`, IP_TRIES);
        const a = await ctx.env.DB.prepare('SELECT password_hash, is_active FROM admins WHERE email = ?').bind(email).first();
        if (a) await countTry(ctx, `mail:${email}`, MAIL_TRIES);
        const ok = same(await hashOf(ctx, email, key), a?.password_hash || '');
        if (!ok || !a.is_active) throw new ApiError(401, 'WRONG_LOGIN', '이메일이나 비밀번호가 맞지 않습니다');
        await openSession(ctx, email);
        return {};
    }, { auth: 'public' });

    router.add('POST', '/admin/v1/auth/setup', async ctx => {
        const body = await readJson(ctx.request, 2048), email = mailOf(body.email), key = keyOf(body.key), db = ctx.env.DB;
        await countTry(ctx, `ip:${ipOf(ctx)}`, IP_TRIES);
        const code = await sha256Hex(String(body.code || '').slice(0, 100)), hash = await hashOf(ctx, email, key);
        const res = await db.prepare('UPDATE admins SET password_hash = ?, password_at = ?, setup_hash = NULL, setup_expires_at = NULL WHERE email = ? AND is_active = 1 AND setup_hash = ? AND setup_expires_at > ?')
            .bind(hash, ctx.now, email, code, ctx.now).run();
        if (res.meta.changes !== 1) throw new ApiError(400, 'SETUP_EXPIRED', '이미 썼거나 시간이 지난 링크입니다. 새 링크를 받아 주세요');
        ctx.admin = { email };
        await openSession(ctx, email, [db.prepare('DELETE FROM admin_sessions WHERE email = ?').bind(email), db.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, created_at) VALUES (?1, 'admin.password', 'admin', ?1, ?2)`).bind(email, ctx.now)]);
        return {};
    }, { auth: 'public' });

    router.add('POST', '/admin/v1/auth/logout', async ctx => {
        await ctx.env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(ctx.sessionHash).run();
        setCookie(ctx, '', 0);
        return {};
    });

    router.add('POST', '/admin/v1/auth/password', async ctx => {
        const body = await readJson(ctx.request, 2048), email = ctx.admin.email, db = ctx.env.DB;
        const key = keyOf(body.key), next = keyOf(body.next, 'next');
        await countTry(ctx, `ip:${ipOf(ctx)}`, IP_TRIES);
        const a = await db.prepare('SELECT password_hash FROM admins WHERE email = ?').bind(email).first();
        if (!same(await hashOf(ctx, email, key), a.password_hash || '')) throw new ApiError(400, 'WRONG_LOGIN', '지금 비밀번호가 맞지 않습니다');
        // 다른 기기의 로그인은 모두 풀고 이 기기는 새 세션으로
        await openSession(ctx, email, [db.prepare('UPDATE admins SET password_hash = ?, password_at = ?, setup_hash = NULL, setup_expires_at = NULL WHERE email = ?').bind(await hashOf(ctx, email, next), ctx.now, email),
            logStmt(ctx, 'admin.password', 'admin', email, null, null), db.prepare('DELETE FROM admin_sessions WHERE email = ?').bind(email)]);
        return {};
    });
}
