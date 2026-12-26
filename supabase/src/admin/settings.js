/* 관리자 설정: 알림 · 작업 이력 · 관리자 목록 */
import { ApiError, badInput, readJson } from '../lib/http.js';
import { logStmt, newSetup, ROLES } from './auth.js';
import { oneOf, note, parse } from './query.js';

const ALERTS = { errorSpike: 'alert.error_spike', unfulfilled: 'alert.unfulfilled', auditHigh: 'alert.audit_high' };

export async function load(db) {
    const { results } = await db.prepare(`SELECT key, value FROM admin_settings WHERE key LIKE 'alert.%'`).all();
    const m = Object.fromEntries(results.map(r => [r.key, parse(r.value, {})]));
    return Object.fromEntries(Object.entries(ALERTS).map(([k, key]) => [k, m[key] || { on: true }]));
}

export function register(router) {
    router.add('GET', '/admin/v1/settings', async ctx => ({ alerts: await load(ctx.env.DB) }));
    router.add('PUT', '/admin/v1/settings', async ctx => {
        const body = await readJson(ctx.request, 4096), db = ctx.env.DB, cur = await load(db), stmts = [];
        for (const [k, v] of Object.entries(body.alerts || {})) {
            if (!ALERTS[k] || typeof v?.on !== 'boolean') throw badInput('알림 설정이 올바르지 않습니다', { field: k });
            const next = { ...cur[k], on: v.on };
            stmts.push(db.prepare(`INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`)
                .bind(ALERTS[k], JSON.stringify(next), ctx.admin.email, ctx.now), logStmt(ctx, 'settings.alert', 'setting', ALERTS[k], cur[k], next));
        }
        if (!stmts.length) throw badInput('바꿀 설정이 없습니다');
        await db.batch(stmts);
        return { alerts: await load(db) };
    }, { auth: 'owner' });

    router.add('GET', '/admin/v1/admin-actions', async ctx => {
        const { results } = await ctx.env.DB.prepare(`SELECT a.*, m.name FROM admin_actions a LEFT JOIN admins m ON m.email = a.actor ORDER BY a.id DESC LIMIT 20`).all();
        return { items: results.map(a => ({ actor: a.actor, actorName: a.actor === 'system' ? '자동 작업' : a.name || a.actor, action: a.action, target: a.target_id, before: parse(a.before_json, null), after: parse(a.after_json, null), memo: a.memo, at: a.created_at })) };
    });

    router.add('GET', '/admin/v1/admins', async ctx => {
        const { results } = await ctx.env.DB.prepare('SELECT email, name, role, is_active, last_seen_at, password_hash IS NOT NULL AS ready FROM admins ORDER BY is_active DESC, created_at').all();
        return { items: results.map(a => ({ email: a.email, name: a.name, role: a.role, isActive: !!a.is_active, lastSeenAt: a.last_seen_at, hasPassword: !!a.ready })) };
    }, { auth: 'owner' });
    router.add('PUT', '/admin/v1/admins', async ctx => {
        const body = await readJson(ctx.request, 4096), db = ctx.env.DB;
        const email = note(body.email, 200).toLowerCase(), name = note(body.name, 40), role = oneOf(body.role, ROLES, 'role'), active = body.isActive !== false;
        if (!/^[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+$/.test(email)) throw badInput('이메일이 올바르지 않습니다', { field: 'email' });
        if (!name) throw badInput('이름을 적어 주세요', { field: 'name' });
        if (email === ctx.admin.email && (role !== 'owner' || !active)) throw new ApiError(409, 'NOT_AVAILABLE', '자기 자신의 전체 권한은 뺄 수 없습니다');
        const old = await db.prepare('SELECT name, role, is_active FROM admins WHERE email = ?').bind(email).first();
        // 새 관리자이거나 '새 링크'를 고르면 비밀번호 정하기 코드를 한 번만 돌려줌 (저장은 해시로)
        const setup = !old || body.newLink === true ? await newSetup(ctx, email) : null;
        await db.batch([db.prepare(`INSERT INTO admins (email, name, role, is_active, created_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(email) DO UPDATE SET name = excluded.name, role = excluded.role, is_active = excluded.is_active`)
            .bind(email, name, role, active ? 1 : 0, ctx.now), logStmt(ctx, 'admin.set', 'admin', email, old ? { role: old.role, isActive: !!old.is_active } : null, { role, isActive: active }, setup && old ? '새 비밀번호 링크' : null), ...(setup ? [setup.stmt] : []),
            ...(active ? [] : [db.prepare('DELETE FROM admin_sessions WHERE email = ?').bind(email)])]);
        return { email, name, role, isActive: active, setupCode: setup?.code || null };
    }, { auth: 'owner' });
}
