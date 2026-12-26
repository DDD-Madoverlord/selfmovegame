/* 활동 · 오류 · 버그 제보 (설계_API 2-6, D-185) — 로그인 없이도 됨 (게스트). X-Install-Id 필요, IP마다 1분 요청 수 제한
     POST /v1/events       { sessionId, kind: 'start' | 'end', playSec, counts: { 이름: 횟수 }, attribution? } 세션 시작 · 끝에만
     POST /v1/errors       { sessionId, device, fatalSession, errors: [{ code, message, stack, at, screen, where, fatal, count }] } 서로 다른 오류 최대 10
     POST /v1/reports/bug  { title, description, steps[], expected, actual, frequency, device, lastError? }
   기기는 이용자가 동의했고 '사용 기록 보내기'를 끄지 않았을 때만 events · errors를 보낸다 (js/engine_v2/serverLog_v2.js). 버그 제보는 이용자가 직접 보내는 것. */
import { ok, ApiError, badInput, readJson } from '../lib/http.js';
import { requireInstall } from '../lib/context.js';
import { verifyLogin, bearer } from '../lib/login.js';
import { cleanError, errorStmts, fingerprintOf, activityStmt } from '../lib/logs.js';

const MAX_GROUPS = 10;          // 무료 플랜: 요청 1번에 쿼리 50개까지 — 묶음마다 3개
const BUGS_PER_DAY = 5;
const FREQ = ['always', 'often', 'sometimes', 'once'];
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');

/** 토큰이 있으면 유저 번호만 (없거나 틀려도 게스트로 — DB는 읽지 않음) */
async function whoOf(ctx) {
    const t = bearer(ctx);
    if (!t) return null;
    try { return (await verifyLogin(ctx.env, t, ctx.now)).uid; } catch (e) { return null; }
}

/** IP마다 1분 제한 (LIMITER — lib/db.js makeLimiter, 표 rate_limits) */
async function limit(ctx, what) {
    if (!ctx.env.LIMITER) return;
    const ip = ctx.request.headers.get('cf-connecting-ip') || (ctx.request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || ctx.installId;
    const { success } = await ctx.env.LIMITER.limit({ key: `${what}:${ip}` });
    if (!success) throw new ApiError(429, 'RATE_LIMITED', '요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요', { retryAfter: 60 });
}

function cleanAttribution(a) {
    if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
    const out = {};
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'referrer']) if (typeof a[k] === 'string' && a[k]) out[k] = a[k].slice(0, 100);
    return Object.keys(out).length ? JSON.stringify(out) : null;
}

export function register(router) {
    router.add('POST', '/v1/events', async ctx => {
        requireInstall(ctx);
        await limit(ctx, 'log');
        const body = await readJson(ctx.request, 16 * 1024);
        if (!['start', 'end'].includes(body.kind)) throw badInput('kind는 start 또는 end', { field: 'kind' });
        const userId = await whoOf(ctx), db = ctx.env.DB, start = body.kind === 'start';
        const playSec = start ? 0 : Math.max(0, Math.min(6 * 3600, Math.floor(Number(body.playSec)) || 0));
        const stmts = [activityStmt(db, ctx, { userId, sessions: start ? 1 : 0, playSec })];
        // 기기 표는 처음이거나 오늘 첫 활동일 때만 (쓰기 절약)
        if (start) {
            stmts.push(db.prepare(`INSERT INTO installs AS t (install_id, first_seen_at, first_day, platform, first_version, last_seen_at, last_version, attribution)
                VALUES (?1, ?2, ?3, ?4, ?5, ?2, ?5, ?6)
                ON CONFLICT(install_id) DO UPDATE SET last_seen_at = excluded.last_seen_at, last_version = excluded.last_version, first_version = coalesce(t.first_version, excluded.first_version),
                    attribution = coalesce(t.attribution, excluded.attribution) WHERE t.last_seen_at < ?7 OR t.first_version IS NULL`)
                .bind(ctx.installId, ctx.now, ctx.day, ctx.platform || 'web', ctx.appVersion, cleanAttribution(body.attribution), Date.parse(`${ctx.day}T00:00:00+09:00`)));
        }
        await db.batch(stmts);
        // 원본 숫자는 Analytics Engine으로 (연결했을 때만 — wrangler.jsonc 주석)
        if (ctx.env.EVENTS) {
            const c = body.counts && typeof body.counts === 'object' ? body.counts : {}, n = k => Math.max(0, Math.min(1e6, Number(c[k]) || 0));
            ctx.env.EVENTS.writeDataPoint({ indexes: [ctx.installId], blobs: [body.kind, ctx.platform || 'web', ctx.appVersion || '', userId ? 'linked' : 'guest'],
                doubles: [playSec, n('stage_start'), n('stage_end'), n('part_purchase'), n('shop_open'), n('screen_view')] });
        }
        return ok(ctx, {});
    });

    router.add('POST', '/v1/errors', async ctx => {
        requireInstall(ctx);
        await limit(ctx, 'log');
        const body = await readJson(ctx.request, 64 * 1024);
        if (!Array.isArray(body.errors)) throw badInput('errors가 필요합니다', { field: 'errors' });
        const groups = new Map();
        for (const raw of body.errors.slice(0, 50)) {
            const e = cleanError(raw);
            if (!e) continue;
            const fp = await fingerprintOf(e);
            const had = groups.get(fp);
            if (had) { had.count = Math.min(1000, had.count + e.count); had.fatal ||= e.fatal; }
            else if (groups.size < MAX_GROUPS) groups.set(fp, { ...e, fp });
        }
        if (!groups.size) return ok(ctx, { accepted: 0 });
        const userId = await whoOf(ctx), db = ctx.env.DB, list = [...groups.values()].sort((a, b) => (a.fp < b.fp ? -1 : 1)), total = list.reduce((n, e) => n + e.count, 0);
        const who = { installId: ctx.installId, userId, sessionId: body.sessionId, device: body.device };
        const stmts = (await Promise.all(list.map(e => errorStmts(db, ctx, e, who)))).flat();
        stmts.push(activityStmt(db, ctx, { userId, errors: total, fatal: body.fatalSession ? 1 : 0 }));
        await db.batch(stmts);
        return ok(ctx, { accepted: list.length });
    });

    router.add('POST', '/v1/reports/bug', async ctx => {
        requireInstall(ctx);
        await limit(ctx, 'bug');
        const body = await readJson(ctx.request, 32 * 1024);
        const title = text(body.title, 80), description = text(body.description, 2000);
        if (title.length < 2) throw badInput('제목을 두 글자 이상 적어 주세요', { field: 'title' });
        if (description.length < 5) throw badInput('어떤 문제인지 조금 더 적어 주세요', { field: 'description' });
        const steps = (Array.isArray(body.steps) ? body.steps : []).map(s => text(s, 200)).filter(Boolean).slice(0, 10);
        const db = ctx.env.DB, userId = await whoOf(ctx);
        const day0 = ctx.now - 86400000;
        const recent = (await db.prepare('SELECT id, title, description, created_at FROM bug_reports WHERE install_id = ? AND created_at > ? ORDER BY id DESC').bind(ctx.installId, day0).all()).results;
        const view = id => ({ id: `BUG-${String(id).padStart(4, '0')}` });
        const twice = recent.find(r => r.title === title && r.description === description);
        if (twice) return ok(ctx, { ...view(twice.id), retried: true });   // 두 번 누름 · 응답을 못 받고 다시 보냄
        if (recent.length >= BUGS_PER_DAY) throw new ApiError(429, 'LIMIT_REACHED', '하루에 다섯 건까지 보낼 수 있어요. 내일 다시 보내 주세요');
        const last = cleanError(body.lastError);
        const r = await db.prepare(`INSERT INTO bug_reports (user_id, install_id, title, description, steps, expected, actual, frequency, platform, device, app_version, related_error_id, created_at, updated_at)
            VALUES ((SELECT id FROM users WHERE id = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT id FROM error_groups WHERE fingerprint = ?), ?, ?) RETURNING id`)
            .bind(userId, ctx.installId, title, description, JSON.stringify(steps), text(body.expected, 500) || null, text(body.actual, 500) || null, FREQ.includes(body.frequency) ? body.frequency : null,
                ctx.platform, text(body.device, 160) || null, ctx.appVersion, last ? await fingerprintOf(last) : null, ctx.now, ctx.now).run();
        return ok(ctx, view(r.results[0].id));
    });
}
