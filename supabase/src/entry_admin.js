/* Supabase 서버 함수 'admin'의 시작점 (D-191)
   Cloudflare 웹서버(admin-dashboard-v2/worker)가 전달한 요청만 받음: x-mo-proxy = 웹서버만 아는 무작위 값. 틀리면 404 (있는지도 알려 주지 않음)
   비밀 값은 함수 설정(Secrets)이 아니라 DB에서 읽음 — Secrets 등록은 소유자 · 관리자 권한이 필요해서 (2026-12-26)
     전달 확인: admin_settings['admin.proxy'].hash = SHA-256 (원문은 Cloudflare에만) · 비밀번호 보호 키: 금고(vault)의 mo_admin_secret
   전달된 요청의 진짜 주소 · 접속 IP는 x-mo-origin · x-mo-ip (비밀 값이 맞을 때만 믿음)
   POST /internal/admin-link : 배포 도구가 첫 관리자 등록 · 비밀번호 정하기 링크를 만들 때. 웹서버는 이 주소를 전달하지 않음 */
import app from './admin.js';
import { openDb, makeLimiter } from './lib/db.js';
import { makeStorage } from './lib/storage.js';
import { settingsOf } from './projects.js';
import { randomToken, sha256Hex } from './lib/crypto.js';
import { SETUP_MS } from './admin/auth.js';

const get = k => Deno.env.get(k) || '';
const port = Number(get('LOCAL_PORT'));   // 이 컴퓨터에서 검사할 때만
const DB = openDb(port ? get('DB_URL') : get('SUPABASE_DB_URL'), { max: 2 });
const env = { DB, LIMITER: makeLimiter(DB, 20), STORAGE: makeStorage(get('SUPABASE_URL'), get('SUPABASE_SERVICE_ROLE_KEY')), ENVIRONMENT: port ? get('ENVIRONMENT') : settingsOf(get('SUPABASE_URL')).ENVIRONMENT, ADMIN_SECRET: port ? get('ADMIN_SECRET') : '' };
const waitUntil = p => { const q = Promise.resolve(p).catch(e => console.error('[waitUntil]', e?.message)); globalThis.EdgeRuntime?.waitUntil?.(q); };
function same(a, b) {
    let d = a.length ^ b.length;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
    return d === 0;
}
let proxy = { hash: '', at: 0 };
/** 웹서버가 보낸 값인지. 배포 때 값이 바뀌므로 다르면 DB에서 다시 읽음 (5초에 한 번만 — 엉터리 요청으로 DB를 바쁘게 하지 못하게) */
async function fromProxy(sent) {
    if (sent.length < 32 || sent.length > 200) return false;
    const h = await sha256Hex(sent);
    if (proxy.hash && same(h, proxy.hash)) return true;
    if (Date.now() - proxy.at < 5000) return false;
    const r = await DB.prepare(`SELECT value ->> 'hash' AS h FROM admin_settings WHERE key = 'admin.proxy'`).first();
    proxy = { hash: /^[0-9a-f]{64}$/.test(r?.h || '') ? r.h : '', at: Date.now() };
    return !!proxy.hash && same(h, proxy.hash);
}
async function loadSecret() {
    if (!port && !env.ADMIN_SECRET) env.ADMIN_SECRET = (await DB.prepare(`SELECT decrypted_secret AS s FROM vault.decrypted_secrets WHERE name = 'mo_admin_secret'`).first())?.s || '';
}
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

/** 관리자 등록(이미 있으면 켜고 권한만) + 비밀번호가 없거나 reset이면 한 번 쓰는 코드(24시간) */
async function adminLink(request) {
    const b = await request.json().catch(() => ({})), email = String(b.email || '').trim().toLowerCase(), name = String(b.name || '').trim().slice(0, 40) || '관리자', role = b.role || 'owner', now = Date.now();
    if (!/^[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+$/.test(email) || email.length > 200 || !['owner', 'operator', 'viewer'].includes(role)) return json(400, { ok: false, message: '이메일이나 권한이 올바르지 않습니다' });
    const had = await DB.prepare('SELECT password_hash IS NOT NULL AS ready FROM admins WHERE email = ?').bind(email).first();
    const code = had?.ready && b.reset !== true ? null : randomToken(24);
    await DB.batch([
        DB.prepare(`INSERT INTO admins (email, name, role, is_active, created_at) VALUES (?1, ?2, ?3, 1, ?4) ON CONFLICT (email) DO UPDATE SET role = excluded.role, is_active = 1`).bind(email, name, role, now),
        ...(code ? [DB.prepare('UPDATE admins SET setup_hash = ?, setup_expires_at = ? WHERE email = ?').bind(await sha256Hex(code), now + SETUP_MS, email)] : []),
        DB.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, after_json, memo, created_at) VALUES ('system', 'admin.set', 'admin', ?, ?, '배포 도구로 등록', ?)`).bind(email, JSON.stringify({ role, isActive: true, link: !!code }), now)
    ]);
    return json(200, { ok: true, email, code });
}

Deno.serve(port ? { port, hostname: '127.0.0.1', onListen() {} } : {}, async request => {
    const url = new URL(request.url), h = new Headers(request.headers);
    try { if (!await fromProxy(h.get('x-mo-proxy') || '')) return json(404, { ok: false, error: { code: 'NOT_FOUND', message: 'not found' } });
        await loadSecret();
    } catch (e) {
        console.error('[admin] DB', e?.message);
        return json(503, { ok: false, error: { code: 'NOT_READY', message: 'DB에 연결하지 못했습니다' } });
    }
    const path = url.pathname.replace(/^(?:\/functions\/v1)?\/admin(?=\/|$)/, '') || '/';
    if (path === '/internal/admin-link' && request.method === 'POST') return adminLink(request);
    url.searchParams.delete('forceFunctionRegion');
    let to;
    try { to = new URL(`${path}${url.search}`, h.get('x-mo-origin')); } catch (e) { return json(404, { ok: false }); }
    h.set('cf-connecting-ip', h.get('x-mo-ip') || 'local');
    for (const k of ['x-mo-proxy', 'x-mo-origin', 'x-mo-ip', 'x-forwarded-for']) h.delete(k);
    return app.fetch(new Request(to, { method: request.method, headers: h, body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer() }), env, { waitUntil });
});
