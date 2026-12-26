/* 매일 백업 (D-197): 목록 · 내려받기 · 저장 공간과 백업 알림 */
import { ApiError, badInput } from '../lib/http.js';
import { POLICY } from '../backup.js';
import { usage } from '../archive.js';
import { parse } from './query.js';

const HOUR = 3600000, LATE_HOURS = 30;           // 매일 새벽에 하므로 마지막 백업이 30시간보다 오래되면 하루를 거른 것
export const LIMIT = { dbMb: 500, dbWarnMb: 400, fileMb: 1000, fileWarnMb: 800 };   // Supabase 무료 한도 · 알림을 띄우는 값
const n = v => Math.round(v).toLocaleString('ko-KR');

/** 마지막으로 끝난 백업이 오래됐는지. 아직 한 번도 없으면 첫 백업을 시작한 때부터 셈 */
const late = (b, now) => (b?.at || b?.first) && now - (b.at || b.first) > LATE_HOURS * HOUR;

/** '확인이 필요한 것'에 넣을 것. kind는 예전 대시보드도 아는 'error'로 두고, 누르면 갈 화면을 page로 알려 줌 */
export async function storageIssues(db, now) {
    const [u, b] = await Promise.all([usage(db), db.prepare(`SELECT max(done_at) FILTER (WHERE status = 'done') AS at, min(started_at) AS first FROM backups`).first()]), out = [];
    if (late(b, now)) out.push({ kind: 'error', page: 'archive', title: '매일 백업이 멈춤', desc: b.at ? '마지막 백업이 하루 넘게 지났습니다' : '끝까지 된 백업이 아직 없습니다', badge: '높음', at: b.at });
    if (u.dbMb >= LIMIT.dbWarnMb) out.push({ kind: 'error', page: 'archive', title: 'DB 용량이 한도에 가까움', desc: `${n(LIMIT.dbMb)}MB를 넘으면 새 기록을 저장하지 못할 수 있습니다`, badge: `${n(u.dbMb)}MB`, at: null });
    if (u.fileMb >= LIMIT.fileWarnMb) out.push({ kind: 'error', page: 'archive', title: '파일 저장소가 한도에 가까움', desc: `한도 ${n(LIMIT.fileMb)}MB · 넘으면 백업과 기록 파일을 저장하지 못합니다`, badge: `${n(u.fileMb)}MB`, at: null });
    return out;
}

export function register(router) {
    router.add('GET', '/admin/v1/backups', async ctx => {
        const db = ctx.env.DB;
        const { results } = await db.prepare(`SELECT b.day, b.status, b.rows, b.bytes, b.done_at, (SELECT count(*) FROM backup_files f WHERE f.day = b.day) AS parts FROM backups b ORDER BY b.day DESC LIMIT 60`).all();
        return { policy: POLICY, items: results.map(b => { const r = parse(b.rows, {}); return { day: b.day, status: b.status, users: r.users || 0, states: r.user_state || 0, purchases: r.purchases || 0, lines: Object.values(r).reduce((a, x) => a + x, 0), bytes: b.bytes, parts: b.parts, at: b.done_at }; }) };
    });
    router.add('GET', '/admin/v1/backups/file', async ctx => {   // 이메일이 들어 있음 → 전체 권한만 (대시보드는 '모든 게임' 관리자만 부르게 함)
        const q = ctx.url.searchParams, day = q.get('day') || '', part = Number(q.get('part') || NaN);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isInteger(part) || part < 0 || part > 99999) throw badInput('백업을 찾을 수 없습니다', { field: 'day' });
        const f = await ctx.env.DB.prepare(`SELECT f.path FROM backup_files f JOIN backups b ON b.day = f.day AND b.status = 'done' WHERE f.day = ? AND f.part = ?`).bind(day, part).first();
        if (!f) throw new ApiError(404, 'NOT_FOUND', '백업을 찾지 못했습니다');
        const bytes = await ctx.env.STORAGE.get(f.path);
        if (part === 0) await ctx.env.DB.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, created_at) VALUES (?, 'backup.download', 'backup', ?, ?)`).bind(ctx.admin.email, day, ctx.now).run();
        return new Response(bytes, { headers: { 'content-type': 'application/gzip', 'cache-control': 'no-store' } });
    }, { auth: 'owner' });
}
