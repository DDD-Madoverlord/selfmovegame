/* ==========================================================================
   PROJECT: MAD OVERLORD // 관리자 대시보드 Worker (D-186 · D-187) — 화면(admin-dashboard-v2/dist) + 관리자 API(/admin/v1/*)
   게임 서버와 따로 배포: 게임 서버 주소에는 관리자 기능이 아예 없음.
   확인 순서: ① 로그인 쿠키(src/admin/auth.js — 없으면 로그인 화면만) ② admins 표에 켜져 있음 ③ 역할(viewer < operator < owner)
   바꾸는 요청은 같은 화면에서 온 것만(X-Admin 헤더 · Origin — 다른 사이트는 CORS로 막힘) + admin_actions에 전 · 후 기록.
   설계: MD/설계_API.md 3장 · MD/설계_대시보드_데이터.md
   ========================================================================== */
import indexHtml from '../../admin-dashboard-v2/dist/index.html';
import dashboardJs from '../../admin-dashboard-v2/dist/dashboard.js';
import loginHtml from '../../admin-dashboard-v2/dist/login.html';
import loginJs from '../../admin-dashboard-v2/dist/login.js';
import keyJs from '../../admin-dashboard-v2/dist/key.js';
import apiJs from '../../admin-dashboard-v2/dist/api.js';
import dashboardCss from '../../admin-dashboard-v2/dist/dashboard.css';
import supportCss from '../../admin-dashboard-v2/dist/support.css';
import { Router } from './lib/router.js';
import { ApiError, ok, fail } from './lib/http.js';
import { kstDayKey } from '../../js/engine_v2/kstTime_v2.js';
import * as auth from './admin/auth.js';
import * as stats from './admin/stats.js';
import * as people from './admin/people.js';
import * as money from './admin/money.js';
import * as issues from './admin/issues.js';
import * as settings from './admin/settings.js';

const OPEN = {   // 로그인 전에도 주는 것
    '/login.js': [loginJs, 'text/javascript'], '/key.js': [keyJs, 'text/javascript'], '/dashboard.css': [dashboardCss, 'text/css'], '/support.css': [supportCss, 'text/css']
};
const FILES = {   // 로그인한 뒤에만
    '/': [indexHtml, 'text/html'], '/index.html': [indexHtml, 'text/html'], '/dashboard.js': [dashboardJs, 'text/javascript'], '/api.js': [apiJs, 'text/javascript']
};
// 유저가 쓴 글(제보 · 환불 사유)을 보여 주는 화면 → 다른 곳의 스크립트 · 끼워 넣은 스크립트를 브라우저가 막게
const SECURITY = {
    'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data:; font-src https://fonts.gstatic.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'cache-control': 'no-store', 'strict-transport-security': 'max-age=31536000'
};
const page = (title, text, status) => new Response(`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<body style="font:16px/1.7 sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;color:#17231f"><h1 style="font-size:22px">${title}</h1><p>${text}</p></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...SECURITY } });

const router = new Router();
for (const m of [auth, stats, people, money, issues, settings]) m.register(router);

export default {
    async fetch(request, env, execCtx) {
        const now = Date.now(), url = new URL(request.url), isApi = url.pathname.startsWith('/admin/');
        try {
            if (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname)) return Response.redirect(url.href.replace(/^http:/, 'https:'), 301);
            if (!env.DB || !['dev', 'prod'].includes(env.ENVIRONMENT)) throw new ApiError(500, 'SERVER_ERROR', '서버 설정 오류');
            if (String(env.ADMIN_SECRET || '').length < 32) {
                if (!isApi) return page('서버 설정이 끝나지 않았습니다', '비밀 키(ADMIN_SECRET)가 없습니다. server 폴더의 배포_개발서버.bat을 다시 실행해 주세요.', 503);
                throw new ApiError(503, 'NOT_READY', '서버 비밀 키가 없습니다');
            }
            const ctx = { request, env, execCtx, url, now, day: kstDayKey(now), admin: null };
            if (!isApi) {
                const read = ['GET', 'HEAD'].includes(request.method);
                let f = read ? OPEN[url.pathname] : null;
                if (!f && read && FILES[url.pathname]) {
                    if (await auth.currentAdmin(ctx)) f = FILES[url.pathname];
                    else if (FILES[url.pathname][1] === 'text/html') f = [loginHtml, 'text/html'];
                    else return new Response('로그인이 필요합니다', { status: 401, headers: { 'content-type': 'text/plain; charset=utf-8', ...SECURITY } });
                }
                return f ? new Response(f[0], { headers: { 'content-type': `${f[1]}; charset=utf-8`, ...SECURITY } }) : page('없는 화면입니다', '<a href="/">대시보드로 가기</a>', 404);
            }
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
            const res = ok(ctx, await found.route.handler(ctx));
            if (ctx.setCookie) res.headers.append('set-cookie', ctx.setCookie);
            return res;
        } catch (err) {
            if (err instanceof ApiError) return fail(request, env, now, err);
            console.error('[admin]', url.pathname, err && err.stack || err);
            return fail(request, env, now, new ApiError(500, 'SERVER_ERROR', '서버 오류', env.ENVIRONMENT === 'dev' ? { detail: String(err && err.message).slice(0, 300) } : undefined));
        }
    }
};
