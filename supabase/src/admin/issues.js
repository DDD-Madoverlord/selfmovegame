/* 오류 모니터링: 자동 오류 묶음 + 유저 버그 제보 */
import { ApiError, readJson } from '../lib/http.js';
import { logStmt } from './auth.js';
import { rangeOf, rangeView, platformOf, paging, searchOf, statusOf, NO, idOf, page, userRef, oneOf, note, deltaPct, parse } from './query.js';

const ERR = ['new', 'investigating', 'resolved', 'ignored'], BUG = ['received', 'investigating', 'need_info', 'resolved', 'closed'], LEVEL = ['high', 'medium', 'low'];
const notFound = () => new ApiError(404, 'NOT_FOUND', '찾지 못했습니다');
const guest = r => userRef(r) || { no: null, nickname: `게스트 · ${String(r.install_id || '').slice(-6)}` };

export function register(router) {
    router.add('GET', '/admin/v1/monitoring', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), pg = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, [...new Set([...ERR, ...BUG])]), db = ctx.env.DB;
        const source = oneOf(ctx.url.searchParams.get('source') || 'all', ['all', 'automatic', 'user'], 'source');
        const [k, o, b, list] = await db.batch([
            db.prepare(`SELECT count(DISTINCT CASE WHEN day >= ?1 AND error_count > 0 THEN install_id END) AS users, count(DISTINCT CASE WHEN day < ?1 AND error_count > 0 THEN install_id END) AS pu,
                sum(CASE WHEN day >= ?1 THEN error_count ELSE 0 END) AS ev, sum(CASE WHEN day < ?1 THEN error_count ELSE 0 END) AS pe, sum(CASE WHEN day >= ?1 THEN sessions ELSE 0 END) AS se, sum(CASE WHEN day >= ?1 THEN fatal_sessions ELSE 0 END) AS fa,
                sum(CASE WHEN day < ?1 THEN sessions ELSE 0 END) AS ps, sum(CASE WHEN day < ?1 THEN fatal_sessions ELSE 0 END) AS pf FROM daily_activity WHERE day BETWEEN ?2 AND ?3 AND (?4 = 'all' OR platform = ?4)`).bind(r.from, r.prevFrom, r.to, p),
            db.prepare(`SELECT count(*) AS n FROM error_groups WHERE status IN ('new', 'investigating') AND last_seen_at >= ?1 AND (?2 = 'all' OR last_platform = ?2)`).bind(r.t0, p),
            db.prepare(`SELECT count(*) AS n, count(*) FILTER (WHERE status IN ('received', 'investigating', 'need_info')) AS open FROM bug_reports WHERE ((created_at >= ?1 AND created_at < ?2) OR status IN ('received', 'investigating', 'need_info')) AND (?3 = 'all' OR platform = ?3)`).bind(r.t0, r.t1, p),
            db.prepare(`SELECT * FROM (
                SELECT 'automatic' AS source, g.id, g.title, g.code, g.event_count AS n, g.affected_count AS users, g.severity, g.status, g.last_platform AS platform, g.last_version AS version, g.last_seen_at AS at, NULL AS user_no, NULL AS nickname, NULL AS install_id, g.source AS origin
                  FROM error_groups g WHERE g.last_seen_at >= ?1 AND g.last_seen_at < ?2 AND ?8 <> 'user'
                UNION ALL
                SELECT 'user', b.id, b.title, NULL, 1, 1, b.severity, b.status, b.platform, b.app_version, b.created_at, u.user_no, u.nickname, b.install_id, NULL
                  FROM bug_reports b LEFT JOIN users u ON u.id = b.user_id WHERE ((b.created_at >= ?1 AND b.created_at < ?2) OR b.status IN ('received', 'investigating', 'need_info')) AND ?8 <> 'automatic')
              WHERE (?3 = 'all' OR platform = ?3) AND (?4 = 'all' OR status = ?4) AND (?5 = '' OR title ILIKE ?6 ESCAPE '\\' OR code ILIKE ?6 ESCAPE '\\' OR nickname ILIKE ?6 ESCAPE '\\' OR id = ?7 OR user_no = ?7)
              ORDER BY at DESC LIMIT ?9 OFFSET ?10`).bind(r.t0, r.t1, p, st, s.q, s.like, s.no, source, pg.limit + 1, pg.offset)
        ]);
        const a = k.results[0], free = (se, f) => (se ? Math.round((1 - Math.min(f, se) / se) * 10000) / 100 : null), cur = free(a.se, a.fa), prev = free(a.ps, a.pf);
        const { items, ...more } = page(list.results, pg);
        return { range: rangeView(r), kpis: { affectedUsers: { value: a.users, deltaPct: deltaPct(a.users, a.pu) }, events: { value: a.ev || 0, deltaPct: deltaPct(a.ev || 0, a.pe || 0) }, openGroups: { value: o.results[0].n },
            crashFreePct: { value: cur, deltaPoint: cur != null && prev != null ? Math.round((cur - prev) * 100) / 100 : null } }, reports: { total: b.results[0].n, open: b.results[0].open || 0 },
        items: items.map(x => ({ source: x.source, id: x.source === 'user' ? NO.bug(x.id) : NO.err(x.id), title: x.title, code: x.code, origin: x.origin, reporter: x.source === 'user' ? guest(x) : null, count: x.n, users: x.users, severity: x.severity, status: x.status, platform: x.platform, version: x.version, at: x.at })), ...more };
    });

    router.add('GET', '/admin/v1/errors/:id', async ctx => {
        const id = idOf('ERR', ctx.params.id), db = ctx.env.DB;
        const g = await db.prepare('SELECT * FROM error_groups WHERE id = ?').bind(id).first();
        if (!g) throw notFound();
        const [ev, bugs] = await db.batch([db.prepare('SELECT request_id, endpoint, message, stack, context, device, app_version, platform, created_at FROM error_events WHERE group_id = ? ORDER BY created_at DESC LIMIT 5').bind(id),
            db.prepare('SELECT id, title FROM bug_reports WHERE related_error_id = ? ORDER BY id DESC LIMIT 5').bind(id)]);
        return { id: NO.err(id), title: g.title, code: g.code, origin: g.source, severity: g.severity, status: g.status, fatal: !!g.is_fatal, count: g.event_count, users: g.affected_count, platform: g.last_platform, version: g.last_version, assignee: g.assignee, note: g.note,
            firstAt: g.first_seen_at, at: g.last_seen_at, samples: ev.results.map(e => ({ requestId: e.request_id, endpoint: e.endpoint, message: e.message, stack: e.stack, where: parse(e.context, {}), device: e.device, version: e.app_version, platform: e.platform, at: e.created_at })),
            reports: bugs.results.map(b => ({ id: NO.bug(b.id), title: b.title })) };
    });
    router.add('GET', '/admin/v1/bug-reports/:id', async ctx => {
        const b = await ctx.env.DB.prepare('SELECT b.*, u.user_no, u.nickname FROM bug_reports b LEFT JOIN users u ON u.id = b.user_id WHERE b.id = ?').bind(idOf('BUG', ctx.params.id)).first();
        if (!b) throw notFound();
        return { id: NO.bug(b.id), title: b.title, reporter: guest(b), status: b.status, severity: b.severity, platform: b.platform, device: b.device, version: b.app_version, at: b.created_at, frequency: b.frequency, description: b.description, steps: parse(b.steps, []),
            expected: b.expected, actual: b.actual, relatedErrorId: b.related_error_id ? NO.err(b.related_error_id) : null, note: b.admin_note, assignee: b.assignee };
    });

    /** 상태 · 심각도 · 메모 바꾸기 (자동 오류 · 제보 공통) */
    const patch = (path, prefix, table, type, statuses, noteCol, extra) => router.add('PATCH', path, async ctx => {
        const id = idOf(prefix, ctx.params.id), body = await readJson(ctx.request, 8 * 1024), db = ctx.env.DB;
        const x = await db.prepare(`SELECT status, severity FROM ${table} WHERE id = ?`).bind(id).first();
        if (!x) throw notFound();
        const status = body.status === undefined ? x.status : oneOf(body.status, statuses, 'status'), severity = body.severity === undefined ? x.severity : oneOf(body.severity, LEVEL, 'severity'), memo = note(body.note);
        await db.batch([db.prepare(`UPDATE ${table} SET status = ?, severity = ?, ${noteCol} = coalesce(?, ${noteCol}), assignee = ?${extra} WHERE id = ?`).bind(...[status, severity, memo || null, ctx.admin.email, ...(extra ? [ctx.now] : []), id]),
            logStmt(ctx, `${type}.update`, type, ctx.params.id, x, { status, severity }, memo)]);
        return { status, severity };
    }, { auth: 'operator' });
    patch('/admin/v1/errors/:id', 'ERR', 'error_groups', 'error', ERR, 'note', '');
    patch('/admin/v1/bug-reports/:id', 'BUG', 'bug_reports', 'bug', BUG, 'admin_note', ', updated_at = ?');
}
