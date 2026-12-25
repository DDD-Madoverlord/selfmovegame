/* 세션 · 토큰 (설계_API 2-1, D-166): 액세스 60분(JWT) · 리프레시 30일(무작위, DB에는 해시) */
import { signToken, randomToken, sha256Hex } from './crypto.js';

export const ACCESS_TTL_SEC = 3600;
export const REFRESH_TTL_MS = 30 * 24 * 3600 * 1000;

/** 새 세션: batch에 넣을 문장 + 돌려줄 토큰 */
export async function newSession(ctx, userId) {
    const sid = crypto.randomUUID();
    const refresh = randomToken();
    const stmt = ctx.env.DB.prepare(`INSERT INTO auth_sessions (id, user_id, refresh_hash, install_id, platform, app_version, created_at, last_used_at, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(sid, userId, await sha256Hex(refresh), ctx.installId, ctx.platform, ctx.appVersion, ctx.now, ctx.now, ctx.now + REFRESH_TTL_MS);
    const accessToken = await signToken(ctx.env.JWT_SECRET, { sub: userId, sid }, ACCESS_TTL_SEC, ctx.now);
    return { stmt, tokens: { accessToken, refreshToken: refresh, expiresIn: ACCESS_TTL_SEC } };
}
