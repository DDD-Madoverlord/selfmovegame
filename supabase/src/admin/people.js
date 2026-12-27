/* 유저 목록 · 상세 · 습득 내역 · 상태 변경 · 이상행위 감사 */
import { ApiError, badInput, readJson } from '../lib/http.js';
import { logStmt } from './auth.js';
import { mainKpis } from './stats.js';
import { rangeOf, rangeView, platformOf, paging, searchOf, statusOf, NO, idOf, PAID, page, userRef, oneOf, note, parse } from './query.js';

const USER_STATUS = ['active', 'review', 'restricted', 'banned'];
const AUDIT_STATUS = ['open', 'reviewing', 'normal', 'sanction_review', 'sanctioned'];
const notFound = () => new ApiError(404, 'NOT_FOUND', '찾지 못했습니다');

async function userByNo(ctx) {
    const u = await ctx.env.DB.prepare('SELECT * FROM users WHERE user_no = ?').bind(idOf('MO', ctx.params.no)).first();
    if (!u) throw notFound();
    return u;
}
/** 유저의 최근 기록 (판 + 원장) — 요청 키가 시각 순서라 UNIQUE(user_id, request_key) 인덱스로 최근 것만 읽음 */
async function history(db, uid, n) {
    const [b, l] = await db.batch([
        db.prepare(`SELECT request_key, created_at, mode, stage_id, step, difficulty, result, clear_time_ms, currency_delta, items, suspicious FROM battle_logs WHERE user_id = ? ORDER BY request_key DESC LIMIT ?`).bind(uid, n),
        db.prepare(`SELECT request_key, created_at, action, is_paid, currency_delta, items, detail, ref_id FROM asset_ledger WHERE user_id = ? ORDER BY request_key DESC LIMIT ?`).bind(uid, n)
    ]);
    return [...b.results.map(x => ({ at: x.created_at, type: 'battle', action: `BATTLE_${x.mode.toUpperCase()}`, stage: x.stage_id, step: x.step, difficulty: x.difficulty, result: x.result, seconds: Math.round(x.clear_time_ms / 1000),
        currencyDelta: parse(x.currency_delta, {}), items: parse(x.items, []), suspicious: !!x.suspicious })),
    ...l.results.map(x => { const d = parse(x.detail, {}); return { at: x.created_at, type: 'ledger', action: x.action, paid: !!x.is_paid, currencyDelta: parse(x.currency_delta, {}), items: parse(x.items, []).slice(0, 20),
        ...(x.action === 'SAVE_SYNC' ? { spends: d.totals || {} } : {}), ref: x.ref_id }; })].sort((a, c) => c.at - a.at).slice(0, n);
}

export function register(router) {
    router.add('GET', '/admin/v1/users', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), pg = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, USER_STATUS);
        const [k, { results }, total] = await Promise.all([mainKpis(ctx, r, p),
            ctx.env.DB.prepare(`SELECT u.user_no, u.nickname, u.platform, u.progress_label, u.status, u.last_seen_at, u.created_at, coalesce(x.net, 0) AS net, coalesce(x.n, 0) AS n FROM users u
                LEFT JOIN (SELECT user_id, sum(amount_krw - CASE WHEN status = 'refunded' THEN refund_amount_krw ELSE 0 END) AS net, count(*) AS n FROM purchases WHERE day BETWEEN ?1 AND ?2 AND is_test = 0 AND status IN ${PAID} GROUP BY user_id) x ON x.user_id = u.id
                WHERE u.status <> 'deleted' AND (?3 = 'all' OR u.platform = ?3) AND (?4 = 'all' OR u.status = ?4) AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR u.user_no = ?7)
                ORDER BY net DESC, u.last_seen_at DESC LIMIT ?8 OFFSET ?9`).bind(r.from, r.to, p, st, s.q, s.like, s.no, pg.limit + 1, pg.offset).all(),
            ctx.env.DB.prepare(`SELECT count(*) AS n FROM users WHERE status <> 'deleted' AND (?1 = 'all' OR platform = ?1)`).bind(p).first()]);
        delete k._;
        const { items, ...more } = page(results, pg);
        return { range: rangeView(r), kpis: k, total: total.n, items: items.map((u, i) => ({ rank: pg.offset + i + 1, ...userRef(u), platform: u.platform, progress: u.progress_label, net: u.net, count: u.n, status: u.status, lastSeenAt: u.last_seen_at, createdAt: u.created_at })), ...more };
    });

    router.add('GET', '/admin/v1/users/:no', async ctx => {
        const u = await userByNo(ctx), r = rangeOf(ctx), db = ctx.env.DB;
        const [st, id, net, fl, se] = await db.batch([
            db.prepare('SELECT dark_matter, shards, cores, stones, star_count - spent_stars AS stars, revision, updated_at FROM user_state WHERE user_id = ?').bind(u.id),
            db.prepare('SELECT email FROM auth.users WHERE id = ?').bind(u.id),
            db.prepare(`SELECT coalesce(sum(amount_krw - CASE WHEN status = 'refunded' THEN refund_amount_krw ELSE 0 END), 0) AS net FROM purchases WHERE user_id = ? AND day BETWEEN ? AND ? AND is_test = 0 AND status IN ${PAID}`).bind(u.id, r.from, r.to),
            db.prepare(`SELECT id, reason, risk, status, created_at FROM audit_flags WHERE user_id = ? ORDER BY created_at DESC LIMIT 5`).bind(u.id),
            db.prepare(`SELECT (extract(epoch FROM created_at) * 1000)::bigint AS created_at, NULL AS app_version FROM auth.sessions WHERE user_id = ? ORDER BY 1 DESC LIMIT 5`).bind(u.id)
        ]);
        const s = st.results[0] || {}, email = id.results[0]?.email || null;
        const recent = [...await history(db, u.id, 10), ...se.results.map(x => ({ at: x.created_at, type: 'login', version: x.app_version }))].sort((a, b) => b.at - a.at).slice(0, 10);
        return { no: NO.user(u.user_no), nickname: u.nickname, status: u.status, statusReason: u.status_reason, platform: u.platform, version: u.app_version, net: net.results[0].net, lifetimeNet: u.paid_total_krw - u.refunded_total_krw,
            progress: u.progress_label, wallet: { dm: s.dark_matter || 0, shards: s.shards || 0, cores: s.cores || 0, stones: s.stones || 0, stars: s.stars || 0 }, lastSeenAt: u.last_seen_at, createdAt: u.created_at,
            linkedEmailMasked: email ? email.replace(/^(.{0,3})[^@]*/, (_, a) => `${a}***`) : null, audits: fl.results.map(f => ({ id: NO.aud(f.id), reason: f.reason, risk: f.risk, status: f.status, at: f.created_at })), recent };
    });

    router.add('GET', '/admin/v1/users/:no/history', async ctx => {
        const u = await userByNo(ctx);
        return { items: await history(ctx.env.DB, u.id, Math.min(200, paging(ctx).limit)) };
    });

    router.add('PATCH', '/admin/v1/users/:no/status', async ctx => {
        const body = await readJson(ctx.request, 8 * 1024), u = await userByNo(ctx), db = ctx.env.DB;
        const status = oneOf(body.status, USER_STATUS, 'status'), reason = note(body.reason, 300);
        if (u.status === 'deleted') throw new ApiError(409, 'NOT_AVAILABLE', '삭제된 계정입니다');
        if (status !== 'active' && reason.length < 2) throw badInput('이유를 적어 주세요', { field: 'reason' });
        const stmts = [db.prepare('UPDATE users SET status = ?, status_reason = ?, updated_at = ? WHERE id = ? AND status = ?').bind(status, reason || null, ctx.now, u.id, u.status),
            logStmt(ctx, 'user.status', 'user', NO.user(u.user_no), { status: u.status, reason: u.status_reason }, { status }, reason)];
        // 제한 · 정지하면 제재 검토로 넘어온 감사도 '제재 완료'로
        if (['restricted', 'banned'].includes(status)) stmts.push(db.prepare(`UPDATE audit_flags SET status = 'sanctioned', reviewer = ?, reviewed_at = ? WHERE user_id = ? AND status = 'sanction_review' AND EXISTS (SELECT 1 FROM users WHERE id = ? AND status = ? AND updated_at = ?)`).bind(ctx.admin.email, ctx.now, u.id, u.id, status, ctx.now));
        const res = await db.batch(stmts);
        if (res[0].meta.changes !== 1) throw new ApiError(409, 'CONFLICT', '그 사이 상태가 바뀌었습니다. 다시 열어 주세요');
        return { status };
    }, { auth: 'owner' });

    router.add('GET', '/admin/v1/audits', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), pg = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, AUDIT_STATUS), db = ctx.env.DB;
        const today = Date.parse(`${ctx.day}T00:00:00+09:00`);
        const [k, { results }] = await Promise.all([
            db.prepare(`SELECT count(*) FILTER (WHERE f.status = 'open') AS open, count(*) FILTER (WHERE f.status = 'open' AND f.risk = 'high') AS high, count(*) FILTER (WHERE f.reviewed_at >= ?1) AS done, count(*) FILTER (WHERE f.reviewed_at >= ?1 AND f.status = 'normal') AS normal
                FROM audit_flags f LEFT JOIN users u ON u.id = f.user_id WHERE (?2 = 'all' OR u.platform = ?2)`).bind(today, p).first(),
            // 기간 안에 생긴 것 + 아직 안 끝난 것 (오래된 미검토가 기간 때문에 안 보이는 일이 없게)
            db.prepare(`SELECT f.id, f.reason, f.risk, f.status, f.observed, f.expected, f.rule, f.created_at, u.user_no, u.nickname, u.platform FROM audit_flags f LEFT JOIN users u ON u.id = f.user_id
                WHERE ((f.created_at >= ?1 AND f.created_at < ?2) OR f.status IN ('open', 'reviewing', 'sanction_review')) AND (?3 = 'all' OR u.platform = ?3) AND (?4 = 'all' OR f.status = ?4)
                  AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR f.reason ILIKE ?6 ESCAPE '\\' OR u.user_no = ?7 OR f.id = ?7) ORDER BY f.created_at DESC, f.id DESC LIMIT ?8 OFFSET ?9`)
                .bind(r.t0, r.t1, p, st, s.q, s.like, s.no, pg.limit + 1, pg.offset).all()]);
        const { items, ...more } = page(results, pg);
        return { kpis: { open: k.open || 0, high: k.high || 0, reviewedToday: k.done || 0, normalToday: k.normal || 0 },
            items: items.map(f => ({ id: NO.aud(f.id), user: userRef(f), platform: f.platform, reason: f.reason, risk: f.risk, status: f.status, observed: f.observed, expected: f.expected, rule: f.rule, at: f.created_at })), ...more };
    });

    router.add('GET', '/admin/v1/audits/:id', async ctx => {
        const id = idOf('AUD', ctx.params.id), db = ctx.env.DB;
        const f = await db.prepare('SELECT f.*, u.user_no, u.nickname, u.platform, u.status AS user_status FROM audit_flags f LEFT JOIN users u ON u.id = f.user_id WHERE f.id = ?').bind(id).first();
        if (!f) throw notFound();
        const [h, same] = await db.batch([db.prepare(`SELECT actor, after_json, memo, created_at FROM admin_actions WHERE target_type = 'audit' AND target_id = ? ORDER BY id DESC LIMIT 20`).bind(NO.aud(id)),
            db.prepare('SELECT count(*) AS n FROM audit_flags WHERE user_id = ? AND id <> ?').bind(f.user_id, id)]);
        return { id: NO.aud(id), user: userRef(f), userStatus: f.user_status, platform: f.platform, reason: f.reason, risk: f.risk, observed: f.observed, expected: f.expected, rule: f.rule, status: f.status, note: f.review_note, reviewer: f.reviewer, at: f.created_at,
            otherFlags: same.results[0].n, history: h.results.map(x => ({ actor: x.actor, status: parse(x.after_json, {}).status, memo: x.memo, at: x.created_at })) };
    });

    router.add('PATCH', '/admin/v1/audits/:id', async ctx => {
        const id = idOf('AUD', ctx.params.id), body = await readJson(ctx.request, 8 * 1024), db = ctx.env.DB;
        const status = oneOf(body.status, ['reviewing', 'normal', 'sanction_review'], 'status'), memo = note(body.note);
        const f = await db.prepare('SELECT user_id, status FROM audit_flags WHERE id = ?').bind(id).first();
        if (!f) throw notFound();
        if (f.status === 'sanctioned') throw new ApiError(409, 'NOT_AVAILABLE', '이미 제재까지 끝난 건입니다');
        if (status !== 'reviewing' && memo.length < 2) throw badInput('판단한 근거를 메모에 적어 주세요', { field: 'note' });
        const stmts = [db.prepare('UPDATE audit_flags SET status = ?, reviewer = ?, review_note = coalesce(?, review_note), reviewed_at = ? WHERE id = ? AND status = ?')
            .bind(status, ctx.admin.email, memo || null, status === 'reviewing' ? null : ctx.now, id, f.status), logStmt(ctx, 'audit.status', 'audit', NO.aud(id), { status: f.status }, { status }, memo)];
        // 제재 검토로 넘기면 유저도 '검토 중'으로 (이용은 그대로 — 실제 제한은 owner가 유저 상세에서)
        if (status === 'sanction_review') stmts.push(db.prepare(`UPDATE users SET status = 'review', updated_at = ? WHERE id = ? AND status = 'active' AND EXISTS (SELECT 1 FROM audit_flags WHERE id = ? AND status = 'sanction_review' AND reviewed_at = ?)`).bind(ctx.now, f.user_id, id, ctx.now));
        const res = await db.batch(stmts);
        if (res[0].meta.changes !== 1) throw new ApiError(409, 'CONFLICT', '그 사이 다른 관리자가 바꿨습니다. 다시 열어 주세요');
        return { status };
    }, { auth: 'operator' });
}
