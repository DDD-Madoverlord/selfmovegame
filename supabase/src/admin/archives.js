/* 기록 보관함 (D-192): 주별 파일 목록 · 내려받기 · 저장 공간 */
import { ApiError, badInput } from '../lib/http.js';
import { kindOf, usage, limitsOf } from '../archive.js';
import { oneOf, parse } from './query.js';
import { archiveNote } from './profile.js';

const round = v => Math.round(v * 10) / 10;
export function register(router) {
    router.add('GET', '/admin/v1/archives', async ctx => {
        const db = ctx.env.DB;
        const [{ results }, u, limits] = await Promise.all([db.prepare(`SELECT w.kind, w.week, (w.week + 6) AS "end", w.status, w.rows, w.summary, w.done_at, coalesce(sum(f.bytes), 0) AS bytes, count(f.part) AS parts
            FROM archive_weeks w LEFT JOIN archive_files f ON f.kind = w.kind AND f.week = w.week GROUP BY w.kind, w.week ORDER BY w.week DESC, w.kind LIMIT 520`).all(), usage(db), limitsOf(db)]);
        return { usage: { dbMb: round(u.dbMb), liveMb: round(u.liveMb), fileMb: round(u.fileMb) }, limits,
            items: results.map(r => ({ kind: r.kind, week: r.week, end: r.end, status: r.status, rows: r.rows, bytes: r.bytes, parts: r.parts, note: archiveNote(r.kind, r.rows, parse(r.summary, {})), at: r.done_at })) };
    });
    router.add('GET', '/admin/v1/archives/file', async ctx => {
        const q = ctx.url.searchParams, kind = oneOf(q.get('kind'), ['battle', 'ledger'], 'kind'), week = q.get('week') || '', part = Number(q.get('part'));
        if (!kindOf(kind) || !/^\d{4}-\d{2}-\d{2}$/.test(week) || !Number.isInteger(part) || part < 1) throw badInput('파일을 찾을 수 없습니다', { field: 'week' });
        const f = await ctx.env.DB.prepare('SELECT path FROM archive_files WHERE kind = ? AND week = ? AND part = ?').bind(kind, week, part).first();
        if (!f) throw new ApiError(404, 'NOT_FOUND', '파일을 찾지 못했습니다');
        const bytes = await ctx.env.STORAGE.get(f.path);
        if (part === 1) await ctx.env.DB.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, created_at) VALUES (?, 'archive.download', 'archive', ?, ?)`).bind(ctx.admin.email, `${kind} ${week}`, ctx.now).run();
        return new Response(bytes, { headers: { 'content-type': 'application/gzip', 'cache-control': 'no-store' } });
    }, { auth: 'operator' });
}
