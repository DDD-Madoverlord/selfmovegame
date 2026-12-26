/* ==========================================================================
   PROJECT: MAD OVERLORD // API 서버 (Cloudflare Worker + D1) — D-161 ~ D-185
   설계: MD/설계_API.md · MD/설계_테이블_D1.md · MD/설계_무료한도_점검.md
   게임 규칙은 게임과 같은 코드(js/engine_v2/rules/*)를 쓰고, 파츠 · 세트 표는 내보낸 JSON으로 채운다.
   ========================================================================== */
import gameData from './generated/game_data.json';
import { applyGameData } from '../../js/engine_v2/rules/gameData_v2.js';
import { Router } from './lib/router.js';
import { ApiError, fail, preflight } from './lib/http.js';
import { makeContext, requireUser } from './lib/context.js';
import { checkConfig } from './lib/config.js';
import * as system from './routes/system.js';
import * as auth from './routes/auth.js';
import * as account from './routes/account.js';
import * as save from './routes/save.js';
import * as battle from './routes/battle.js';
import * as rewards from './routes/rewards.js';
import * as shop from './routes/shop.js';
import * as logs from './routes/logs.js';
import * as support from './routes/support.js';
import { recordServerError } from './lib/logs.js';
import { runCron } from './cron.js';

applyGameData(gameData);

const router = new Router();
system.register(router);
auth.register(router);
account.register(router);
save.register(router);
battle.register(router);
rewards.register(router);
shop.register(router);
logs.register(router);
support.register(router);

export default {
    async fetch(request, env, execCtx) {
        const now = Date.now();
        if (request.method === 'OPTIONS') return preflight(request, env);
        let ctx = null;
        try {
            checkConfig(env);
            const url = new URL(request.url);
            const found = router.match(request.method, url.pathname);
            if (!found) throw new ApiError(404, 'NOT_FOUND', '없는 API입니다');
            if (found.allowed) throw new ApiError(405, 'METHOD_NOT_ALLOWED', '허용되지 않는 방법입니다', { allowed: found.allowed });
            ctx = makeContext(request, env, execCtx, found.params, now);
            if (found.route.auth === 'user') await requireUser(ctx);
            return await found.route.handler(ctx);
        } catch (err) {
            if (err instanceof ApiError) return fail(request, env, now, err);
            console.error('[unhandled]', err && err.stack || err);
            if (ctx) execCtx.waitUntil(recordServerError({ ...ctx, endpoint: ctx.url.pathname }, err));   // 대시보드 오류 모니터링 (D-185)
            // 개발 서버만 원인을 응답에 같이 (운영은 숨김)
            const detail = env.ENVIRONMENT === 'dev' ? { detail: String(err && err.message || err).slice(0, 300) } : undefined;
            return fail(request, env, now, new ApiError(500, 'SERVER_ERROR', '서버 오류', detail));
        }
    },

    // 10분마다 (cron.js) — 할 일은 그때 고름
    async scheduled(event, env, execCtx) {
        checkConfig(env);
        const done = await runCron(env, event.scheduledTime || Date.now());
        if (done.some(d => d.error)) console.error('[cron]', JSON.stringify(done));
    }
};

export { router };
