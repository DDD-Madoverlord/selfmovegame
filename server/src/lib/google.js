/* 구글 ID 토큰 확인 (설계_API 2-1, D-166)
   - 개발: DEV_FAKE_GOOGLE=1일 때만 'dev:<sub>:<email>' 허용 (구글 콘솔 작업 전 흐름 시험용)
   - 실제: Google 공개키(JWKS)로 RS256 서명 + iss · aud(GOOGLE_CLIENT_IDS) · exp · email_verified 확인 */
import { ApiError } from './http.js';

const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
let jwksCache = { keys: null, until: 0, at: 0 };
const REFETCH_MS = 60000;   // 모르는 키가 와도 1분에 한 번만 다시 받음 (엉터리 토큰으로 요청을 늘리지 못하게)

const deny = (msg = '구글 로그인을 확인하지 못했습니다') => new ApiError(401, 'UNAUTHORIZED', msg);
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(b64(s)));

async function jwks(now, fetchImpl) {
    if (jwksCache.keys && now < jwksCache.until) return jwksCache.keys;
    const r = await fetchImpl(JWKS_URL);
    if (!r.ok) throw new ApiError(503, 'SERVER_ERROR', '구글 공개키를 받지 못했습니다');
    const maxAge = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1] || 3600);
    jwksCache = { keys: (await r.json()).keys || [], until: now + Math.min(maxAge, 86400) * 1000, at: now };
    return jwksCache.keys;
}

/** @returns {{ sub, email, emailVerified, dev? }} */
export async function verifyGoogleIdToken(idToken, env, now = Date.now(), fetchImpl = fetch) {
    if (typeof idToken !== 'string' || idToken.length > 4096) throw deny();
    if (idToken.startsWith('dev:')) {
        if (env.DEV_FAKE_GOOGLE !== '1' || env.ENVIRONMENT === 'prod') throw deny();
        const [, sub, email] = idToken.split(':');
        if (!/^[\w.-]{1,64}$/.test(sub || '')) throw deny('가짜 토큰 모양: dev:<sub>:<email>');
        return { sub: `dev-${sub}`, email: email || `${sub}@dev.local`, emailVerified: true, dev: true };
    }
    const parts = idToken.split('.');
    if (parts.length !== 3) throw deny();
    let header, claims;
    try { header = json(parts[0]); claims = json(parts[1]); } catch (e) { throw deny(); }
    if (header.alg !== 'RS256' || !header.kid) throw deny();
    const jwk = (await jwks(now, fetchImpl)).find(k => k.kid === header.kid);
    if (!jwk) { if (now - jwksCache.at > REFETCH_MS) jwksCache.until = 0; throw deny(); }   // 키 교체 직후일 수 있어 다음에 다시 받음
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
    if (!ok) throw deny();
    const auds = String(env.GOOGLE_CLIENT_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!ISSUERS.includes(claims.iss) || !auds.includes(claims.aud) || !(claims.exp * 1000 > now) || !claims.sub) throw deny();
    if (claims.email && claims.email_verified === false) throw deny('구글 이메일 확인이 필요합니다');
    return { sub: String(claims.sub), email: claims.email || null, emailVerified: claims.email_verified !== false };
}

export function maskEmail(email) {
    if (!email) return null;
    const [id, dom] = String(email).split('@');
    return `${id.slice(0, Math.min(3, id.length))}${'*'.repeat(Math.max(2, id.length - 3))}@${dom || ''}`;
}

/** 테스트용: JWKS 캐시 비우기 */
export function _resetJwksCache() { jwksCache = { keys: null, until: 0, at: 0 }; }
