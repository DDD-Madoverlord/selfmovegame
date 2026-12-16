/* 게임 규칙과 남은 시간 표시에 쓰는 시각. gameNow()는 현재 기기 시각에 메모리의 보정값을 더한다.
   gameClock.sync(serverMs, { rttMs }) 또는 syncFromResponse(response)로 보정하고 reset()으로 기기 시각으로 돌아간다.
   아직 맞추는 곳 없음(서버 시간 API가 생기면 로그인/부트스트랩 응답에서 sync). */

let offsetMs = 0;
let clockSource = 'device';

export function gameNow() {
    return Date.now() + offsetMs;
}

function sync(serverMs, { rttMs = 0 } = {}) {
    if (!Number.isFinite(serverMs) || serverMs <= 0) return false;
    offsetMs = Math.round(serverMs + (Number.isFinite(rttMs) ? rttMs : 0) / 2 - Date.now());   // 정수 ms (피로도 등은 정수 시각만 받음)
    clockSource = 'server';
    return true;
}

export const gameClock = {
    now: gameNow,
    offset() { return offsetMs; },
    source() { return clockSource; },
    sync,
    syncFromResponse(response, opts) {
        let serverMs;
        try {
            const date = response.headers.get('Date');
            if (!date) return false;
            serverMs = Date.parse(date);
        } catch (e) {
            return false;
        }
        return sync(serverMs, opts);
    },
    reset() {
        offsetMs = 0;
        clockSource = 'device';
    }
};
