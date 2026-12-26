/* ==========================================================================
   PROJECT: MAD OVERLORD // 구글 로그인 — Supabase Auth (D-190)
   로그인 토큰을 받고 · 새로 받고 · 버리는 일만 한다. 게임 기록은 api_v2.js(서버 함수)가 맡음.
     웹   startGoogle() → 구글 로그인 화면으로 이동 → 돌아오면 주소 끝의 ?code= 를 takeReturn()이 읽음 → exchange()
          (PKCE: 코드만 훔쳐서는 못 씀 — 확인 값 verifier는 이 기기에만 있음)
     앱   window.madOverlordGoogleSignIn() 이 돌려준 구글 ID 토큰 → withIdToken()  (웹뷰 안에서는 구글이 로그인 화면을 막음)
   ========================================================================== */

const PKCE_KEY = 'mo_auth_pkce';
const PKCE_MS = 10 * 60000;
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
export const exchange = (target, { code, verifier }) => token(target, 'pkce', { auth_code: code, code_verifier: verifier });
/** 이 기기의 로그인만 끝냄 (다른 기기는 그대로) */
export const logout = (target, accessToken) => call(target, '/logout?scope=local', { token: accessToken });

const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** 구글 로그인 화면으로 이동 (이 화면은 닫힘) */
export async function startGoogle(target) {
    const verifier = b64url(globalThis.crypto.getRandomValues(new Uint8Array(48)));
    const challenge = b64url(await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    localStorage.setItem(PKCE_KEY, JSON.stringify({ verifier, at: Date.now() }));
    const back = `${globalThis.location.origin}${globalThis.location.pathname}${globalThis.location.search || ''}`;   // 주소 끝의 시험용 값도 그대로 돌아옴
    globalThis.location.assign(`${target.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(back)}&code_challenge=${challenge}&code_challenge_method=s256`);
}

/** 로그인 화면에서 돌아왔는지: { code, verifier } · { error: 'cancel' | 'server' } · null. 한 번 읽으면 주소와 기억에서 지움 */
export function takeReturn() {
    let saved = null, q;
    try { saved = JSON.parse(localStorage.getItem(PKCE_KEY) || 'null'); q = new URLSearchParams(globalThis.location?.search || ''); } catch (e) { return null; }
    if (!saved || !(q.get('code') || q.get('error'))) return null;   // 우리가 시작한 로그인이 아니면 건드리지 않음
    localStorage.removeItem(PKCE_KEY);
    const code = q.get('code'), denied = q.get('error') === 'access_denied';
    for (const k of ['code', 'error', 'error_code', 'error_description']) q.delete(k);
    try { globalThis.history?.replaceState?.(null, '', `${globalThis.location.pathname}${q.size ? `?${q}` : ''}`); } catch (e) { /* 검사 환경 */ }
    if (!code) return { error: denied ? 'cancel' : 'server' };
    return Date.now() - saved.at > PKCE_MS ? { error: 'expired' } : { code, verifier: saved.verifier };
}
