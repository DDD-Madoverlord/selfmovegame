/* ==========================================================================
   PROJECT: MAD OVERLORD // 서버용 게임 데이터 채우기 (D-165)
   게임은 시작할 때 registerAllSets2() · registerV2Parts()로 파츠 · 세트 표를 채운다(전투 코드 포함).
   서버(supabase)는 그 결과를 내보낸 JSON(tools/data/export_game_data.mjs → supabase/src/generated/game_data.json)으로
   같은 표를 채운 뒤, 게임과 같은 규칙 코드(rules/*, progressGrowth_v2.js)로 계산한다. 게임은 이 파일을 쓰지 않는다.
   ========================================================================== */

import { PARTS_DB } from '../../data/parts.js';
import { SETS } from '../sets_v2.js';

let appliedHash = null;

/** 내보낸 게임 데이터로 PARTS_DB · SETS를 채움 (같은 데이터면 다시 안 함). 배열 · 객체는 제자리에서 바꿔 다른 모듈의 참조가 그대로 유지됨 */
export function applyGameData(data) {
    if (!data || data.format !== 1) throw new Error('게임 데이터 형식이 다릅니다');
    if (appliedHash === data.hash) return false;
    for (const [slot, list] of Object.entries(data.parts)) {
        const db = PARTS_DB[slot] || (PARTS_DB[slot] = []);
        db.splice(0, db.length, ...list);
    }
    for (const k of Object.keys(SETS)) delete SETS[k];
    Object.assign(SETS, data.sets);
    appliedHash = data.hash;
    return true;
}

export const gameDataHash = () => appliedHash;
