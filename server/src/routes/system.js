/* 상태 확인 · 서버 시간 (설계_API 2-2 · 2-6) */
import { ok } from '../lib/http.js';
import { gameDataHash } from '../../../js/engine_v2/rules/gameData_v2.js';

export const SERVER_VERSION = '0.1.0';

export function register(router) {
    router.add('GET', '/v1/health', async ctx => {
        // DB 연결 + 테이블(마이그레이션)까지 확인 — 테이블이 없으면 'no_schema' (12-16: 로컬 시험 DB에 마이그레이션을 안 한 경우)
        let db = 'ok', tables = 0;
        try {
            tables = (await ctx.env.DB.prepare(`SELECT count(*) AS n FROM sqlite_master WHERE type = 'table' AND name IN ('users', 'user_state', 'battle_logs', 'asset_ledger')`).first()).n;
            if (tables < 4) db = 'no_schema';
        } catch (e) { db = 'error'; }
        const hint = db === 'no_schema' ? (ctx.env.ENVIRONMENT === 'dev' ? '테이블이 없습니다 — npm run db:local (PC 시험 DB) 또는 npm run db:remote' : '테이블이 없습니다') : undefined;
        return ok(ctx, { ok: db === 'ok', version: SERVER_VERSION, env: ctx.env.ENVIRONMENT, gameData: gameDataHash(), db, ...(hint ? { hint } : {}) });
    });

    router.add('GET', '/v1/time', async ctx => ok(ctx, { serverTime: ctx.now, kstDay: ctx.day, kstWeek: ctx.week }));
}
