// 시험용 게스트 저장 만들기 (D-166): 게임 진행 코드(progress_v2)로 판을 실제로 깨고 강화해서 저장(v3)을 뽑는다.
//   node supabase/tests/fixtures/make_saves.mjs   → guest_mid.json (노말 2-B까지) · guest_late.json (노말 4-B · 하드 3-B까지 — 구역 5~10은 출시 숨김, D-154)
import '../../../tools/tests/node/shim.mjs';
import { writeFileSync } from 'node:fs';
const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
registerAllSets2(); registerV2Parts();
const { gameState } = await import('../../../js/engine/state.js');
const { progress } = await import('../../../js/engine_v2/progress_v2.js');
const { STAGES } = await import('../../../js/engine_v2/stages_v2.js');
progress.init();

function play(lastNormal, lastHard) {
    for (const [diff, last] of [['normal', lastNormal], ['hard', lastHard]]) {
        if (!last) continue;
        for (const s of STAGES) {
            progress.recordStage(s.id, { stars: [true, true, true], cleared: true, time: 45 + (s.id.length % 7) }, diff);
            gameState.darkMatter += 1500;   // 전투 중 DM (대략)
            if (s.id === last) break;
        }
    }
}
function grow(n) {
    // 장착 파츠 강화 n번씩 (DM으로)
    for (const id of Object.values(gameState.equippedParts)) {
        for (let i = 0; i < n; i++) { const c = progress.upgradeCost(id); if (c == null || c > gameState.darkMatter) break; progress.upgrade(id); }
    }
}
const dump = name => {
    progress.save();
    const text = localStorage.getItem('mo_v2_save');
    writeFileSync(new URL(`./${name}.json`, import.meta.url), text);
    const s = JSON.parse(text);
    console.log(`${name}: DM ${s.dm} · 보유 ${s.owned.length} · 노말 기록 ${Object.keys(s.stages).length} · 하드 ${Object.keys(s.diffStages?.hard || {}).length} · 펫 ${s.pets?.owned?.length} · ${text.length} bytes`);
};
play('2-B'); grow(3); dump('guest_mid');
play('4-B', '3-B'); grow(4); progress.shards += 40; progress.cores += 12; dump('guest_late');
