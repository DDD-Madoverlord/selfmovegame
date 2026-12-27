/* 로그인 확인 (D-190): 로그인 · 토큰 발급 · 재발급 · 로그아웃은 모두 Supabase Auth가 하고, 여기서는 그 토큰이 진짜인지만 봄
   - 서명: 프로젝트 공개키(JWKS, ES256 · RS256) + 발급자 · 대상 · 만료. 우리 서버에 로그인용 비밀 키가 없음
   - 로그아웃한 토큰은 만료 전이라도 바로 막음: auth.sessions에 그 세션이 남아 있는지 확인
   - 구글로 로그인한 계정만 받음: auth.identities에서 확인 (토큰 속 user_metadata는 유저가 고칠 수 있어 믿지 않음) */
import { ApiError } from './http.js';

const REFETCH_MS = 60000, KEEP_MS = 3600000;   // 모르는 키가 와도 1분에 한 번만 다시 받음
const ALG = { ES256: [{ name: 'ECDSA', namedCurve: 'P-256' }, { name: 'ECDSA', hash: 'SHA-256' }], RS256: [{ name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, { name: 'RSASSA-PKCS1-v1_5' }] };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
let cache = { keys: new Map(), at: 0 };

const deny = () => new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(b64(s)));

async function keyOf(env, header, now) {
    const id = `${header.alg}:${header.kid}`;
    if ((!cache.keys.has(id) && now - cache.at > REFETCH_MS) || now - cache.at > KEEP_MS) {
        const r = await fetch(`${env.SUPABASE_URL}/auth/v1/.well-known/jwks.json`).catch(() => null);
        if (r?.ok) {
            const keys = new Map();
            for (const k of (await r.json()).keys || []) {
                const alg = k.alg || (k.kty === 'EC' ? 'ES256' : 'RS256');
                if (ALG[alg]) keys.set(`${alg}:${k.kid}`, await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e, crv: k.crv, x: k.x, y: k.y }, ALG[alg][0], false, ['verify']));
            }
            cache = { keys, at: now };
        } else if (!cache.keys.has(id)) throw new ApiError(503, 'SERVER_ERROR', '로그인 확인용 키를 받지 못했습니다');
    }
    return cache.keys.get(id);
}

/** Supabase 액세스 토큰 → { uid, sid }. 틀리면 UNAUTHORIZED, 만료면 TOKEN_EXPIRED */
export async function verifyLogin(env, token, now = Date.now()) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3 || token.length > 8192) throw deny();
    let header, claims, sig;
    try { header = json(parts[0]); claims = json(parts[1]); sig = b64(parts[2]); } catch (e) { throw deny(); }
    if (!Object.hasOwn(ALG, header?.alg) || typeof header.kid !== 'string') throw deny();
    const key = await keyOf(env, header, now);
    if (!key || !await crypto.subtle.verify(ALG[header.alg][1], key, sig, new TextEncoder().encode(`${parts[0]}.${parts[1]}`))) throw deny();
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (claims.iss !== `${env.SUPABASE_URL}/auth/v1` || !aud.includes('authenticated') || claims.role !== 'authenticated' || claims.is_anonymous === true
        || !UUID.test(claims.sub || '') || !UUID.test(claims.session_id || '')) throw deny();
    if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= now) throw new ApiError(401, 'TOKEN_EXPIRED', '다시 로그인이 필요합니다');
    return { uid: claims.sub, sid: claims.session_id };
}

export const bearer = ctx => (/^Bearer\s+(.+)$/i.exec(ctx.request.headers.get('authorization') || '') || [])[1] || null;

/** 연동 · 기록 고르기용: 아직 게임 계정이 없어도 되는 로그인 확인 → { uid, sub(구글 계정 번호), email } */
export async function requireGoogle(ctx) {
    const { uid, sid } = await verifyLogin(ctx.env, bearer(ctx), ctx.now);
    const r = await ctx.env.DB.prepare(`SELECT a.email, (SELECT i.provider_id FROM auth.identities i WHERE i.user_id = a.id AND i.provider = 'google' ORDER BY i.created_at LIMIT 1) AS sub
        FROM auth.users a WHERE a.id = ?1 AND EXISTS (SELECT 1 FROM auth.sessions s WHERE s.id = ?2 AND s.user_id = a.id)`).bind(uid, sid).first();
    if (!r) throw deny();
    if (!r.sub) throw new ApiError(403, 'FORBIDDEN', '구글 계정으로 로그인해 주세요');
    return { uid, sub: r.sub, email: r.email };
}

export function maskEmail(email) {
    if (!email) return null;
    const [id, dom] = String(email).split('@');
    return `${id.slice(0, Math.min(3, id.length))}${'*'.repeat(Math.max(2, id.length - 3))}@${dom || ''}`;
}
