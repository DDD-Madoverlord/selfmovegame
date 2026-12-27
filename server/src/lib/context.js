/* 요청 한 번의 공통 정보: 시각 · 기기 · 앱 버전 · 플랫폼 · (로그인 시) 유저 */
import { ApiError, badInput } from './http.js';
import { verifyToken } from './crypto.js';
import { kstDayKey, kstWeekKey } from '../../../js/engine_v2/kstTime_v2.js';

const PLATFORMS = { android: 'android', app: 'android', web: 'web', ios: 'ios' };   // analytics_v2의 'app' = 지금은 안드로이드 앱

export function makeContext(request, env, execCtx, params, now = Date.now()) {
    const url = new URL(request.url);
    const h = request.headers;
    const platform = PLATFORMS[(h.get('x-platform') || '').toLowerCase()] || null;
    return {
        request, env, execCtx, url, params, now,
        day: kstDayKey(now),
        week: kstWeekKey(now),
        installId: (h.get('x-install-id') || '').slice(0, 64) || null,
        appVersion: (h.get('x-app-version') || '').slice(0, 20) || null,
        platform,
        user: null
    };
}

/** 토큰 없는 API(이벤트 · 오류 · 제보 · 시간)도 기기 번호는 있어야 함 (봇 차단, 설계_무료한도_점검 2-3) */
export function requireInstall(ctx) {
    if (!ctx.installId || !/^[\w-]{8,64}$/.test(ctx.installId)) throw badInput('X-Install-Id 헤더가 필요합니다', { field: 'x-install-id' });
}

/** 로그인 유저 확인: 토큰 → users 상태 확인. ctx.user = { id, no, status, sid } */
export async function requireUser(ctx) {
    const auth = ctx.request.headers.get('authorization') || '';
    const m = /^Bearer\s+(.+)$/i.exec(auth);
    if (!m) throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
    const claims = await verifyToken(ctx.env.JWT_SECRET, m[1], ctx.now);
    if (claims.typ) throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');   // 연동용 토큰 등은 로그인 토큰이 아님
    // 유저 상태 + 세션 폐기(로그아웃 · 계정 삭제) 확인을 한 번에
    const row = await ctx.env.DB.prepare(`SELECT u.user_no, u.id, u.status, u.created_at, u.pass_until, u.has_no_ads, s.revoked_at, s.id AS sid FROM users u
        LEFT JOIN auth_sessions s ON s.id = ? AND s.user_id = u.id WHERE u.id = ?`).bind(claims.sid || '', claims.sub).first();
    if (!row || row.status === 'deleted' || !row.sid || row.revoked_at) throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다');
    if (row.status === 'restricted' || row.status === 'banned') throw new ApiError(403, 'ACCOUNT_RESTRICTED', '이용이 제한된 계정입니다');
    ctx.user = { id: row.id, no: row.user_no, status: row.status, sid: claims.sid || null, created_at: row.created_at, pass_until: row.pass_until, has_no_ads: row.has_no_ads };
    return ctx.user;
}
