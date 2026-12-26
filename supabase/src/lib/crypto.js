/* 해시 · 비밀 키로 만든 값 · 무작위 값 — WebCrypto만 사용 (로그인 토큰 확인은 login.js) */

const enc = new TextEncoder();
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const keyCache = new Map();
async function hmacKey(secret) {
    if (!keyCache.has(secret)) {
        keyCache.set(secret, crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']));
    }
    return keyCache.get(secret);
}

export async function sha256Hex(text) {
    const d = await crypto.subtle.digest('SHA-256', enc.encode(text));
    return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** 비밀 키로 만든 값 (같은 입력 = 같은 결과, 키 없이는 못 만듦) — 재발급 토큰 이어 만들기 */
export async function deriveToken(secret, text) {
    return b64url(await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(text)));
}

/** 리프레시 토큰 등 무작위 문자열 (기본 32바이트) */
export function randomToken(bytes = 32) {
    return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}
