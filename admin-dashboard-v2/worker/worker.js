/* ==========================================================================
   PROJECT: MAD OVERLORD // 관리자 대시보드 웹서버 (Cloudflare Worker, D-191)
   하는 일 두 가지: ① 화면 파일 주기(로그인한 사람에게만) ② /admin/v1/* 요청을 Supabase 서버 함수 'admin'으로 전달
   DB에는 직접 연결하지 않음 — DB 비밀번호가 Cloudflare에 없음. 관리자 확인 · 권한 · 기록은 모두 서버 함수가 함(supabase/src/admin.js).
   서버 함수는 ADMIN_PROXY_SECRET을 아는 이 웹서버가 전달한 요청만 받음 → 함수 주소를 알아도 바로 부를 수 없음.
   ========================================================================== */
import indexHtml from '../dist/index.html';
import dashboardJs from '../dist/dashboard.js';
import loginHtml from '../dist/login.html';
import loginJs from '../dist/login.js';
import keyJs from '../dist/key.js';
import apiJs from '../dist/api.js';
import dashboardCss from '../dist/dashboard.css';
import supportCss from '../dist/support.css';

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
const REGION = 'ap-northeast-2', MAX_BODY = 64 * 1024, PASS = ['content-type', 'cookie', 'x-admin', 'origin'], BACK = ['content-type', 'retry-after'];

const file = ([body, type], status = 200) => new Response(body, { status, headers: { 'content-type': `${type}; charset=utf-8`, ...SECURITY } });
const page = (title, text, status) => file([`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<body style="font:16px/1.7 sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;color:#17231f"><h1 style="font-size:22px">${title}</h1><p>${text}</p></body></html>`, 'text/html'], status);
const problem = (status, code, message) => new Response(JSON.stringify({ ok: false, error: { code, message }, serverTime: Date.now() }), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...SECURITY } });

/** 서버 함수로 전달. 이 웹서버가 붙이는 값(x-mo-*)은 브라우저가 보낸 것을 쓰지 않음 */
function forward(request, env, url, path, { method = 'GET', body } = {}) {
    const headers = { 'x-mo-proxy': env.ADMIN_PROXY_SECRET, 'x-mo-origin': url.origin, 'x-mo-ip': request.headers.get('cf-connecting-ip') || 'local' };
    for (const k of PASS) if (request.headers.has(k)) headers[k] = request.headers.get(k);
    const to = new URL(`${env.SUPABASE_URL}/functions/v1/admin${path}`);
    to.searchParams.set('forceFunctionRegion', REGION);
    return fetch(to, { method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(20000) });
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url), local = ['localhost', '127.0.0.1'].includes(url.hostname), isApi = url.pathname.startsWith('/admin/');
        if (url.protocol === 'http:' && !local) return Response.redirect(url.href.replace(/^http:/, 'https:'), 301);
        if (['GET', 'HEAD'].includes(request.method) && OPEN[url.pathname]) return file(OPEN[url.pathname]);   // 로그인 화면 파일은 설정과 상관없이 (배포 직후 일부만 막혀 화면이 깨지지 않게)
        if (String(env.ADMIN_PROXY_SECRET || '').length < 32 || !env.SUPABASE_URL) return isApi ? problem(503, 'NOT_READY', '서버 설정이 끝나지 않았습니다') : page('서버 설정이 끝나지 않았습니다', 'supabase 폴더의 배포_개발서버.bat을 다시 실행해 주세요.', 503);
        if (isApi) {
            if (!url.pathname.startsWith('/admin/v1/')) return problem(404, 'NOT_FOUND', '없는 API입니다');
            let body;
            if (!['GET', 'HEAD'].includes(request.method)) {
                if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return problem(413, 'INVALID_INPUT', '요청이 너무 큽니다');
                body = await request.arrayBuffer();
                if (body.byteLength > MAX_BODY) return problem(413, 'INVALID_INPUT', '요청이 너무 큽니다');
            }
            let r;
            try { r = await forward(request, env, url, url.pathname + url.search, { method: request.method, body }); } catch (e) { return problem(502, 'UPSTREAM', 'Supabase 서버에 연결하지 못했습니다. 잠시 뒤 다시 해 주세요'); }
            if (!/json|^application\/gzip$/.test(r.headers.get('content-type') || '')) return problem(502, 'UPSTREAM', `Supabase 서버의 답이 올바르지 않습니다 (HTTP ${r.status})`);
            const out = new Response(r.body, { status: r.status, headers: SECURITY });
            for (const k of BACK) if (r.headers.has(k)) out.headers.set(k, r.headers.get(k));
            for (const c of r.headers.getSetCookie()) out.headers.append('set-cookie', c);
            return out;
        }
        if (!['GET', 'HEAD'].includes(request.method)) return page('없는 화면입니다', '<a href="/">대시보드로 가기</a>', 404);
        const f = FILES[url.pathname];
        if (!f) return page('없는 화면입니다', '<a href="/">대시보드로 가기</a>', 404);
        let status = 401;
        if (/(?:^|;\s*)(?:__Host-)?mo_admin=/.test(request.headers.get('cookie') || '')) {   // 쿠키가 없으면 물어볼 것도 없이 로그인 화면
            try { status = (await forward(request, env, url, '/admin/v1/me')).status; } catch (e) { status = 502; }
        }
        if (status === 200) return file(f);
        if (status !== 401) return page('서버에 연결하지 못했습니다', status === 503 ? '서버 설정이 끝나지 않았습니다. supabase 폴더의 배포_개발서버.bat을 다시 실행해 주세요.' : 'Supabase가 잠시 응답하지 않습니다. 조금 뒤 새로 고침해 주세요. 계속되면 Supabase 프로젝트가 멈춤(Paused) 상태인지 확인해 주세요.', 503);
        return f[1] === 'text/html' ? file([loginHtml, 'text/html']) : new Response('로그인이 필요합니다', { status: 401, headers: { 'content-type': 'text/plain; charset=utf-8', ...SECURITY } });
    }
};
