/* 토큰(JWT HS256) · 해시 · 무작위 값 — WebCrypto만 사용 */
import { ApiError } from './http.js';

const enc = new TextEncoder();
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlJson = obj => b64url(enc.encode(JSON.stringify(obj)));
function fromB64url(s) {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
    return Uint8Array.from(bin, c => c.charCodeAt(0));
}

const keyCache = new Map();
async function hmacKey(secret) {
    if (!keyCache.has(secret)) {
        keyCache.set(secret, crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']));
    }
    return keyCache.get(secret);
}

/** 액세스 토큰 발급 (기본 60분 — 설계_무료한도_점검 2-3) */
export async function signToken(secret, claims, ttlSec = 3600, nowMs = Date.now()) {
    const iat = Math.floor(nowMs / 1000);
    const head = b64urlJson({ alg: 'HS256', typ: 'JWT' });
    const body = b64urlJson({ ...claims, iat, exp: iat + ttlSec });
    const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(`${head}.${body}`));
    return `${head}.${body}.${b64url(sig)}`;
}

/** 토큰 확인 → claims. 틀리면 UNAUTHORIZED, 만료면 TOKEN_EXPIRED */
export async function verifyToken(secret, token, nowMs = Date.now()) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
    let header, claims;
    try {
        header = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
        claims = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
    } catch (e) {
        throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
    }
    if (header.alg !== 'HS256') throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
    const okSig = await crypto.subtle.verify('HMAC', await hmacKey(secret), fromB64url(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
    if (!okSig) throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
    if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= nowMs) throw new ApiError(401, 'TOKEN_EXPIRED', '다시 로그인이 필요합니다');
    return claims;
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
