/* ==========================================================================
   PROJECT: MAD OVERLORD // 관리자 API (D-186 · D-187 · D-191) — Supabase 서버 함수 'admin' (/admin/v1/*)
   화면은 Cloudflare 웹서버(admin-dashboard-v2/worker)가 주고, 요청만 여기로 전달됨 (entry_admin.js가 전달 확인).
   게임 서버(함수 'api')와 따로: 게임 서버에는 관리자 기능이 아예 없음.
   확인 순서: ① 로그인 쿠키(src/admin/auth.js) ② admins 표에 켜져 있음 ③ 역할(viewer < operator < owner)
   바꾸는 요청은 같은 화면에서 온 것만(X-Admin 헤더 · Origin — 다른 사이트는 CORS로 막힘) + admin_actions에 전 · 후 기록.
   설계: MD/설계_API.md 3장 · MD/설계_대시보드_데이터.md
   ========================================================================== */
import { Router } from './lib/router.js';
import { ApiError, ok, fail } from './lib/http.js';
import { kstDayKey } from '../../js/engine_v2/kstTime_v2.js';
import * as auth from './admin/auth.js';
import * as stats from './admin/stats.js';
import * as people from './admin/people.js';
import * as money from './admin/money.js';
import * as issues from './admin/issues.js';
import * as settings from './admin/settings.js';
import * as archives from './admin/archives.js';

const router = new Router();
for (const m of [auth, stats, people, money, issues, settings, archives]) m.register(router);

export default {
    async fetch(request, env, execCtx) {
        const now = Date.now(), url = new URL(request.url);
        try {
            if (!env.DB || !['dev', 'prod'].includes(env.ENVIRONMENT)) throw new ApiError(500, 'SERVER_ERROR', '서버 설정 오류');
            if (String(env.ADMIN_SECRET || '').length < 32) throw new ApiError(503, 'NOT_READY', '서버 비밀 키가 없습니다');
            const ctx = { request, env, execCtx, url, now, day: kstDayKey(now), admin: null };
            if (request.method !== 'GET') {
                const origin = request.headers.get('origin');
                if (request.headers.get('x-admin') !== '1' || (origin && origin !== url.origin)) throw new ApiError(403, 'FORBIDDEN', '대시보드 화면에서만 할 수 있습니다');
            }
            const found = router.match(request.method, url.pathname), open = found?.route?.auth === 'public';
            if (open && env.LIMITER && !(await env.LIMITER.limit({ key: `admin:${request.headers.get('cf-connecting-ip') || 'local'}` })).success) throw new ApiError(429, 'TOO_MANY_TRIES', '잠시 뒤에 다시 해 주세요', { retryAfter: 60 });
            if (!open && !(ctx.admin = await auth.currentAdmin(ctx))) throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
            if (!found) throw new ApiError(404, 'NOT_FOUND', '없는 API입니다');
            if (found.allowed) throw new ApiError(405, 'METHOD_NOT_ALLOWED', '허용되지 않는 방법입니다', { allowed: found.allowed });
            ctx.params = found.params;
            if (!open) auth.needRole(ctx, found.route.auth === 'none' ? 'viewer' : found.route.auth);
            const out = await found.route.handler(ctx), res = out instanceof Response ? out : ok(ctx, out);
            if (ctx.setCookie) res.headers.append('set-cookie', ctx.setCookie);
            return res;
        } catch (err) {
            if (err instanceof ApiError) return fail(request, env, now, err);
            console.error('[admin]', url.pathname, err && err.stack || err);
            return fail(request, env, now, new ApiError(500, 'SERVER_ERROR', '서버 오류', env.ENVIRONMENT === 'dev' ? { detail: String(err && err.message).slice(0, 300) } : undefined));
        }
    }
};
