/* 기기가 관리하는 값(피로도 · 방치 묶음)을 서버 기록에도 남김 (D-184)
   판 보고 · 저장 올리기에 device: { stamina, offline }로 같이 옴 → 모양이 맞을 때만 서버 기록에 넣음.
   로그아웃 뒤 다시 로그인하거나 다른 기기로 옮길 때 이어 가기 위한 것 — 재화가 아니라 보상 계산에는 쓰지 않음(방치 보상은 서버 시각으로 다시 잼). */
import { validateStamina } from '../../../js/engine_v2/stamina_v2.js';
import { validateOffline } from '../../../js/engine_v2/offlineReward_v2.js';

const RULES = { stamina: validateStamina, offline: validateOffline };
const AHEAD_MS = 10 * 60000;   // 앞선 시각은 받지 않음 (회복 기준이 미래면 다시 켰을 때 회복이 멈춤)

/** save(v3)를 그 자리에서 고침. 넣은 묶음 이름을 돌려줌 */
export function applyDevice(save, device, now) {
    const out = [];
    if (!device || typeof device !== 'object') return out;
    for (const [k, validate] of Object.entries(RULES)) {
        const v = device[k];
        if (v === undefined) continue;
        try {
            validate(v);
            if ((v.seen || v.lastSeenAt || 0) > now + AHEAD_MS) continue;
            save[k] = JSON.parse(JSON.stringify(v));
            out.push(k);
        } catch (e) { /* 모양이 틀린 값은 무시 (이전 값 그대로) */ }
    }
    return out;
}
