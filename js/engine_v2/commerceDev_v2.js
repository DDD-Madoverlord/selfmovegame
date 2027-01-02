/* 시험은 후보 환경 + 명시적 활성화일 때만. 일반 저장에는 쓰지 않는다. */
import * as saveStore from './saveStore_v2.js';
import { runtime } from './platform_v2.js';

let enabled = false;
/** environment = 돌고 있는 곳 (platform_v2.js) · candidate = 가짜 결제를 켤 수 있는 곳(개발 PC · 개발판 앱)인가 */
export function commerceEnvironment(env = globalThis) {
    const environment = runtime(env), appDev = environment === 'app-dev';
    return { candidate: appDev || environment === 'local', appDev, environment };
}
export function isMockCommerce() { return enabled && commerceEnvironment().candidate; }
export function initCommerceDev({ env = globalThis, explicit = false } = {}) {
    const info = commerceEnvironment(env);
    if (!info.candidate || !(explicit || new URLSearchParams(env.location?.search || '').get('mockCommerce') === '1')) return false;
    if (enabled) return true;
    const copy = new Map(['mo_v2_save', 'mo_v2_settings', 'mo_v2_auto_skill'].map(key => [key, saveStore.load(key)]));
    saveStore.setSaveStore({
        load: key => copy.get(key) ?? null,
        save: (key, value) => copy.set(key, value),
        remove: key => copy.delete(key),
        keys: () => copy.keys()
    });
    enabled = true;
    return true;
}
