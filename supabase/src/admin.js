/* ==========================================================================
   PROJECT: MAD OVERLORD // 관리자 API (D-186 · D-191 · D-195) — Supabase 서버 함수 'admin' (/admin/v1/*)
   화면은 대시보드 웹서버(따로 있는 대시보드 git, Cloudflare)가 주고, 요청만 여기로 전달됨 (entry_admin.js가 전달 확인).
   게임 서버(함수 'api')와 따로: 게임 서버에는 관리자 기능이 아예 없음.
   로그인 · 관리자 계정은 대시보드가 맡음(D-195). 여기서는 대시보드가 알려 준 권한(viewer < operator < owner)만 확인하고, 바꾼 것은 admin_actions에 전 · 후 기록.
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
import * as backups from './admin/backups.js';
import * as profile from './admin/profile.js';

const router = new Router();
for (const m of [stats, people, money, issues, settings, archives, backups, profile]) m.register(router);

export default {
    async fetch(request, env, execCtx) {
        const now = Date.now(), url = new URL(request.url);
        try {
            if (!env.DB || !['dev', 'prod'].includes(env.ENVIRONMENT)) throw new ApiError(500, 'SERVER_ERROR', '서버 설정 오류');
            const ctx = { request, env, execCtx, url, now, day: kstDayKey(now), admin: auth.adminFrom(request) };
            if (!ctx.admin) throw new ApiError(401, 'UNAUTHORIZED', '누가 보낸 요청인지 알 수 없습니다');
            const found = router.match(request.method, url.pathname);
            if (!found) throw new ApiError(404, 'NOT_FOUND', '없는 API입니다');
            if (found.allowed) throw new ApiError(405, 'METHOD_NOT_ALLOWED', '허용되지 않는 방법입니다', { allowed: found.allowed });
            ctx.params = found.params;
            auth.needRole(ctx, found.route.auth === 'none' ? 'viewer' : found.route.auth);
            const out = await found.route.handler(ctx);
            return out instanceof Response ? out : ok(ctx, out);
        } catch (err) {
            if (err instanceof ApiError) return fail(request, env, now, err);
            console.error('[admin]', url.pathname, err && err.stack || err);
            return fail(request, env, now, new ApiError(500, 'SERVER_ERROR', '서버 오류', env.ENVIRONMENT === 'dev' ? { detail: String(err && err.message).slice(0, 300) } : undefined));
        }
    }
};
