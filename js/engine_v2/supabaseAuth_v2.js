/* ==========================================================================
   PROJECT: MAD OVERLORD // 구글 로그인 — Supabase Auth (D-190)
   로그인 토큰을 받고 · 새로 받고 · 버리는 일만 한다. 게임 기록은 api_v2.js(서버 함수)가 맡음.
   로그인은 앱에서만: 기기의 구글 계정 창(googleSignIn_v2.js)이 준 구글 ID 토큰 → withIdToken() (웹 로그인 화면으로 가는 방식은 뺌, D-204)
   ========================================================================== */

const TIMEOUT_MS = 15000;

/** kind: 'net'(연결 안 됨 · 서버 문제 — 다시 하면 될 수 있음) · 'denied'(로그인을 더 받지 않음) */
export class AuthError extends Error {
    constructor(kind, message) { super(message); this.kind = kind; }
}

async function call(target, path, { body, token } = {}) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), TIMEOUT_MS) : null;
    let res, j = null;
    try {
        res = await fetch(`${target.url}/auth/v1${path}`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: target.key, ...(token ? { authorization: `Bearer ${token}` } : {}) },
            body: JSON.stringify(body || {}), signal: ctl?.signal });
        const text = await res.text();
        try { j = JSON.parse(text); } catch (e) { j = null; }
    } catch (e) {
        throw new AuthError('net', '로그인 서버에 연결하지 못했습니다');
    } finally {
        if (timer) clearTimeout(timer);
    }
    if (res.ok) return j;
    throw new AuthError([400, 401, 403, 404, 422].includes(res.status) ? 'denied' : 'net', (j && (j.msg || j.error_description || j.message)) || `HTTP ${res.status}`);
}

async function token(target, grant, body) {
    const r = await call(target, `/token?grant_type=${grant}`, { body });
    if (!r?.access_token || !r.refresh_token) throw new AuthError('net', '로그인 응답이 올바르지 않습니다');
    return { accessToken: r.access_token, refreshToken: r.refresh_token, expiresIn: r.expires_in || 3600 };
}
export const withIdToken = (target, idToken) => token(target, 'id_token', { provider: 'google', id_token: idToken });
export const refreshTokens = (target, refreshToken) => token(target, 'refresh_token', { refresh_token: refreshToken });
/** 이 기기의 로그인만 끝냄 (다른 기기는 그대로) */
export const logout = (target, accessToken) => call(target, '/logout?scope=local', { token: accessToken });
