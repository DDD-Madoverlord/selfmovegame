/* 판 속도 검사 (D-184) — 판 보고의 시간 합이 실제로 흐른 시간을 넘지 못하게.
   server_meta.playAt = '여기까지는 판으로 채워진 시각'. 판마다 판 시간(배속 2배면 절반)만큼 앞으로 감 →
   지금보다 BURST 넘게 앞서면 429(RATE_LIMITED). 게임은 대기열에 남겨 두고 나중에 다시 보내므로 정상 플레이어는 잃는 것이 없음
   (인터넷 없이 여러 판 한 뒤 한꺼번에 보내도 그 사이 시간이 흘렀으므로 통과). */
import { ApiError } from './http.js';

export const PACE = {
    maxSpeed: 2,                  // 전투 배속 최대 (gameTime.speed)
    minMs: { win: 5000, other: 1000 },
    burstMs: 10 * 60000,          // 여유: 기기 시계 · 두 기기 동시 플레이
    bankMs: 12 * 3600000,         // 쉰 시간은 최대 이만큼만 쌓임
    minWinSec: 10,                // 이보다 빨리 이기면 감사 (migration.js CAPS.minClearSec와 같음, Q-053 임시)
    winsPerDay: 200               // 하루 이긴 판이 이 수가 되면 감사 (피로도로 나올 수 있는 최대는 100판 안팎)
};

/** @returns {{ meta, flags }} 넘으면 RATE_LIMITED를 던짐 */
export function paceOf(meta, { win, timeMs }, now, linkedAt, day) {
    const from = Math.max(meta.playAt || 0, meta.playAt ? 0 : linkedAt || 0, now - PACE.bankMs);
    const playAt = from + Math.max(timeMs / PACE.maxSpeed, win ? PACE.minMs.win : PACE.minMs.other);
    if (playAt > now + PACE.burstMs) {
        throw new ApiError(429, 'RATE_LIMITED', '판 보고가 너무 빠릅니다. 잠시 뒤 다시 보내 주세요', { retryAfter: Math.ceil((playAt - now - PACE.burstMs) / 1000) });
    }
    const flags = [], next = { ...meta, playAt: Math.round(playAt) };
    if (win) {
        next.winN = (meta.winDay === day ? meta.winN || 0 : 0) + 1;
        next.winDay = day;
        if (timeMs < PACE.minWinSec * 1000) flags.push({ rule: 'stage.clear_time.v1', risk: 'medium', observed: `${timeMs / 1000}s`, expected: `>= ${PACE.minWinSec}s`, observedValue: timeMs / 1000, thresholdValue: PACE.minWinSec });
        if (next.winN === PACE.winsPerDay) flags.push({ rule: 'battle.daily_wins.v1', risk: 'high', observed: `${next.winN}판`, expected: `< ${PACE.winsPerDay}판`, observedValue: next.winN, thresholdValue: PACE.winsPerDay });
    }
    return { meta: next, flags };
}

export const metaOf = st => { try { return JSON.parse(st.server_meta || '{}') || {}; } catch (e) { return {}; } };
