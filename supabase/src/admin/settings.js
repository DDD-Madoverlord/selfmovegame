/* 관리자 설정: 알림 · 작업 이력 (관리자 목록은 대시보드가 맡음, D-195) */
import { badInput, readJson } from '../lib/http.js';
import { logStmt } from './auth.js';
import { parse } from './query.js';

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
        const { results } = await ctx.env.DB.prepare('SELECT * FROM admin_actions ORDER BY id DESC LIMIT 20').all();
        return { items: results.map(a => ({ actor: a.actor, action: a.action, target: a.target_id, before: parse(a.before_json, null), after: parse(a.after_json, null), memo: a.memo, at: a.created_at })) };
    });
}
