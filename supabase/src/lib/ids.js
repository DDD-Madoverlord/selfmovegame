/* 요청 키(UUIDv7) 검사 · 서버가 만드는 UUIDv7 (설계_API 1-1) */
import { badInput } from './http.js';

const V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const REQUEST_KEY_WINDOW_MS = 24 * 60 * 60 * 1000;
export const BATTLE_KEY_PAST_MS = 7 * REQUEST_KEY_WINDOW_MS;   // 판 보고는 7일 전까지 — 인터넷 없이 한 판 (판 기록 보관 14일 안쪽이라 중복 확인이 됨, D-184)

/** UUIDv7 앞 48비트 = 만든 시각(ms) */
export function uuidv7Time(key) {
    return parseInt(key.replace(/-/g, '').slice(0, 12), 16);
}

/** 재화가 움직이는 요청의 requestKey 확인: UUIDv7 모양 + 서버 시간 ±24시간 안 (판 보고는 pastMs로 더 늦게 와도 받음) */
export function checkRequestKey(key, now, pastMs = REQUEST_KEY_WINDOW_MS) {
    if (typeof key !== 'string' || !V7.test(key)) throw badInput('requestKey는 UUIDv7이어야 합니다', { field: 'requestKey' });
    const t = uuidv7Time(key);
    if (now - t > pastMs || t - now > REQUEST_KEY_WINDOW_MS) throw badInput('requestKey 시각이 서버 시간과 너무 다릅니다', { field: 'requestKey', reason: 'stale' });
    return key;
}

export function uuidv7(now = Date.now()) {
    const r = crypto.getRandomValues(new Uint8Array(10));
    const hex = now.toString(16).padStart(12, '0') + [...r].map(b => b.toString(16).padStart(2, '0')).join('');
    const v = `${hex.slice(0, 12)}7${hex.slice(13, 16)}${((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16)}${hex.slice(17, 32)}`;
    return `${v.slice(0, 8)}-${v.slice(8, 12)}-${v.slice(12, 16)}-${v.slice(16, 20)}-${v.slice(20, 32)}`;
}
