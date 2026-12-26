/* 오류 묶음 · 활동 기록 (설계_API 2-6 · 설계_테이블_D1 2장 D · E, D-185)
   오류: 지문(출처 · 코드 · 글 · 난 곳)이 같으면 한 묶음(error_groups). 건수는 모두 세고, 표본(error_events)은 묶음마다 하루 5건만.
   활동: 기기별 하루 1행(daily_activity) — 활성 · 유지율 · 충돌 없는 세션의 원본. */
import { sha256Hex } from './crypto.js';

export const SAMPLES_PER_DAY = 5;
const cut = (v, n) => (v == null ? null : String(v).slice(0, n));
/** 글에서 바뀌는 부분(숫자 · 주소 · 긴 번호)을 지워 같은 오류를 묶음 */
const normal = s => String(s || '').replace(/https?:\/\/\S+/g, '<url>').replace(/[0-9a-f]{8}-[0-9a-f-]{20,}/gi, '<id>').replace(/\d+/g, '#').slice(0, 200);
/** 스택 첫 줄의 파일 이름 (줄 번호 · 판 번호가 바뀌어도 같은 묶음) */
const place = s => (/([\w.-]+\.m?js)/.exec(String(s || '')) || [])[1] || '';

export const fingerprintOf = e => sha256Hex([e.source, e.code, normal(e.message), place(e.at) || place(e.stack)].join('|')).then(h => h.slice(0, 32));

/** 오류 한 건 정리 (모양이 틀린 값은 버림) */
export function cleanError(e, source = 'client') {
    if (!e || typeof e !== 'object') return null;
    const message = cut(e.message, 300);
    if (!message) return null;
    return { source, code: /^[A-Z][A-Z0-9_]{1,39}$/.test(e.code || '') ? e.code : e.fatal ? 'CLIENT_FATAL' : 'CLIENT_ERROR', message, stack: cut(e.stack, 1500), at: cut(e.at, 200),
        fatal: !!e.fatal, count: Math.max(1, Math.min(1000, Math.floor(Number(e.count)) || 1)), screen: cut(e.screen, 40), where: cut(e.where, 40), endpoint: cut(e.endpoint, 80), requestId: cut(e.requestId, 80) };
}

/** 묶음 하나를 쓰는 문장 4개 (한 batch로). who = { installId, userId, sessionId, device } */
export async function errorStmts(db, ctx, e, who) {
    const fp = e.fp || await fingerprintOf(e);
    const inst = who.installId || 'server';
    return [
        // 처음 보는 기기면 영향 수 +1 (아래에서 기기를 넣기 전에 셈). 해결로 표시한 묶음이 다시 나면 '확인 필요'로
        db.prepare(`INSERT INTO error_groups (fingerprint, source, code, title, severity, is_fatal, event_count, affected_count, last_platform, last_version, first_seen_at, last_seen_at)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1, ?8, ?9, ?10, ?10)
            ON CONFLICT(fingerprint) DO UPDATE SET event_count = error_groups.event_count + excluded.event_count,
                affected_count = error_groups.affected_count + CASE WHEN EXISTS (SELECT 1 FROM error_group_installs i WHERE i.group_id = error_groups.id AND i.install_id = ?11) THEN 0 ELSE 1 END,
                is_fatal = greatest(error_groups.is_fatal, excluded.is_fatal), severity = CASE WHEN excluded.is_fatal = 1 AND error_groups.is_fatal = 0 THEN 'high' ELSE error_groups.severity END,
                status = CASE WHEN error_groups.status = 'resolved' THEN 'new' ELSE error_groups.status END,
                last_platform = coalesce(excluded.last_platform, error_groups.last_platform), last_version = coalesce(excluded.last_version, error_groups.last_version), last_seen_at = excluded.last_seen_at`)
            .bind(fp, e.source, e.code, cut(e.message, 120), e.fatal ? 'high' : 'medium', e.fatal ? 1 : 0, e.count, ctx.platform, ctx.appVersion, ctx.now, inst),
        db.prepare('INSERT INTO error_group_installs (group_id, install_id, first_at) SELECT id, ?, ? FROM error_groups WHERE fingerprint = ? ON CONFLICT DO NOTHING').bind(inst, ctx.now, fp),
        db.prepare(`INSERT INTO error_events (group_id, install_id, user_id, session_id, platform, app_version, device, request_id, endpoint, message, stack, context, created_at, day)
            SELECT g.id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM error_groups g
             WHERE g.fingerprint = ? AND (SELECT count(*) FROM error_events x WHERE x.group_id = g.id AND x.day = ?) < ${SAMPLES_PER_DAY}`)
            .bind(who.installId, who.userId || null, cut(who.sessionId, 64), ctx.platform, ctx.appVersion, cut(who.device, 160), e.requestId, e.endpoint, e.message, e.stack,
                JSON.stringify({ at: e.at, screen: e.screen, where: e.where, count: e.count }), ctx.now, ctx.day, fp, ctx.day)
    ];
}

/** 기기의 오늘 활동 1행 (없으면 만듦) */
export function activityStmt(db, ctx, { userId = null, sessions = 0, playSec = 0, fatal = 0, errors = 0 }) {
    const hour = 1 << Math.floor(((ctx.now + 9 * 3600000) % 86400000) / 3600000);
    return db.prepare(`INSERT INTO daily_activity AS t (day, install_id, user_id, platform, app_version, sessions, play_sec, hours_mask, fatal_sessions, error_count, first_at, last_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
        ON CONFLICT(day, install_id) DO UPDATE SET user_id = coalesce(excluded.user_id, t.user_id), app_version = coalesce(excluded.app_version, t.app_version),
            sessions = least(1000, t.sessions + excluded.sessions), play_sec = least(86400, t.play_sec + excluded.play_sec), hours_mask = t.hours_mask | excluded.hours_mask,
            fatal_sessions = least(1000, t.fatal_sessions + excluded.fatal_sessions), error_count = least(100000, t.error_count + excluded.error_count), last_at = excluded.last_at`)
        .bind(ctx.day, ctx.installId, userId, ctx.platform || 'web', ctx.appVersion, sessions, playSec, hour, fatal, errors, ctx.now);
}

const seen = new Map();   // 서버 오류를 쓰는 간격: 같은 묶음은 이 실행 공간에서 1분에 한 번 (장애 때 오류 기록이 쓰기 한도를 다 쓰지 않게)
/** 서버에서 난 처리 못 한 오류를 묶음으로 남김 (실패해도 조용히) */
export async function recordServerError(ctx, err) {
    try {
        const e = { ...cleanError({ message: err?.message || String(err), stack: err?.stack, code: 'SERVER_ERROR', endpoint: `${ctx.request?.method || 'CRON'} ${ctx.endpoint}` }, 'server') };
        e.fp = await fingerprintOf({ ...e, at: ctx.endpoint });
        const last = seen.get(e.fp);
        if (last && ctx.now - last.at < 60000) { last.n++; return; }
        e.count = 1 + (last?.n || 0);
        if (seen.size > 200) seen.clear();
        seen.set(e.fp, { at: ctx.now, n: 0 });
        await ctx.env.DB.batch(await errorStmts(ctx.env.DB, ctx, e, { installId: ctx.installId, userId: ctx.user?.id }));
    } catch (x) { console.error('[errorlog]', x && x.message); }
}
