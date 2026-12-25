/* 설정 확인 — 운영에 개발용 설정이 섞이면 아예 시작하지 않음 (설계_API 2-1) */
import { ApiError } from './http.js';

let checked = null;

export function checkConfig(env) {
    if (checked === env) return;
    const errors = [];
    if (!env.DB) errors.push('DB 바인딩 없음');
    if (!env.JWT_SECRET || String(env.JWT_SECRET).length < 32) errors.push('JWT_SECRET 없음 또는 32자 미만 (wrangler secret put JWT_SECRET)');
    if (env.ENVIRONMENT === 'prod' && env.DEV_FAKE_GOOGLE === '1') errors.push('운영 환경에서 DEV_FAKE_GOOGLE=1 금지');
    if (env.ENVIRONMENT === 'prod' && env.DEV_MOCK_IAP === '1') errors.push('운영 환경에서 DEV_MOCK_IAP=1 금지');
    if (!['dev', 'prod'].includes(env.ENVIRONMENT)) errors.push('ENVIRONMENT는 dev 또는 prod');
    if (errors.length) {
        console.error('[config]', errors.join(' · '));
        throw new ApiError(500, 'SERVER_ERROR', '서버 설정 오류', env.ENVIRONMENT === 'prod' ? undefined : { config: errors });
    }
    checked = env;
}
