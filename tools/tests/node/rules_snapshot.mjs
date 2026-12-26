// 게임 규칙 스냅샷: 여러 가상 진행 상태에서 모든 파츠의 강화 비용 · 한도 · 등급 잠금 · 등급 올리기 비용 · 제작 비용 등을 뽑아 JSON으로.
// 규칙을 옮기기 전과 후에 같은지 비교하는 데 씀 (D-165).  사용: node tools/tests/node/rules_snapshot.mjs > out.json
// 서버 경로 검사: RULES_FROM=data 이면 브라우저 흉내 없이(Worker와 같은 조건), 게임 등록 코드 대신 내보낸 JSON으로
// 파츠·세트 표를 채우고 RulesState로 계산 → 게임 경로와 결과가 같아야 함
const fromData = process.env.RULES_FROM === 'data';
let progress;
if (!fromData) {
    await import('./shim.mjs');
    const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
    const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
    registerAllSets2(); registerV2Parts();
    ({ progress } = await import('../../../js/engine_v2/progress_v2.js'));
} else {
    const { readFileSync } = await import('node:fs');
    const data = JSON.parse(readFileSync(new URL('../../../supabase/src/generated/game_data.json', import.meta.url), 'utf8'));
    const { applyGameData } = await import('../../../js/engine_v2/rules/gameData_v2.js');
    applyGameData(data);
    const { RulesState } = await import('../../../js/engine_v2/rules/rulesState_v2.js');
    progress = new RulesState();
}
const { PARTS_DB } = await import('../../../js/data/parts.js');
const { SLOTS } = await import('../../../js/engine_v2/roster_v2.js');
const { STAGES } = await import('../../../js/engine_v2/stages_v2.js');
const { SKILL_LEVEL, MODULES, RESEARCH } = await import('../../../js/engine_v2/growth_v2.js');

const ids = SLOTS.flatMap(s => (PARTS_DB[s] || []).map(p => p.id)).filter(id => id !== 'none');
const stageIds = (STAGES || []).map(s => s.id);
function setState(kind) {
    progress.owned = new Set(); progress.levels = {}; progress.stages = {}; progress.diffStages = {};
    progress.grades = {}; progress.options = {}; progress.research = {}; progress.skillLevels = {};
    progress.modules = { owned: [], equipped: [], levels: {} }; progress.traits = {}; progress.unlockedChars = ['mech'];
    progress.difficulty = 'normal';
    const clearAll = (diff, n) => stageIds.slice(0, n).forEach(id => { progress.recordsOf(diff)[id] = { stars: [true, true, true], cleared: true, bestTime: 30 }; });
    if (kind === 'mid') { clearAll('normal', Math.floor(stageIds.length / 2)); }
    if (kind === 'late') { ['normal', 'hard', 'hell', 'nightmare'].forEach(d => clearAll(d, stageIds.length)); }
    ids.forEach((id, i) => { if (kind !== 'fresh' && i % 3 === 0) progress.owned.add(id); if (kind === 'late' && i % 5 === 0) progress.levels[id] = 4; if (kind === 'late' && i % 7 === 0) progress.grades[id] = 'rare'; });
}
const out = {};
for (const kind of ['fresh', 'mid', 'late']) {
    setState(kind);
    const parts = {};
    for (const id of ids) {
        parts[id] = {
            levelOf: progress.levelOf(id), partMaxLevel: progress.partMaxLevel(id), upgradeCost: progress.upgradeCost(id),
            tierLock: progress.tierLock(PARTS_DB[SLOTS.find(s => (PARTS_DB[s] || []).some(p => p.id === id))].find(p => p.id === id)),
            shardUpgradeCost: progress.shardUpgradeCost(id), craftCost: progress.craftCost(id), gradeOf: progress.gradeOf(id)
        };
    }
    out[kind] = {
        maxLevel: progress.maxLevel(), totalStars: progress.totalStars(), parts,
        skill: Object.keys(SKILL_LEVEL || {}).length ? null : null,
        moduleCost: Object.keys(MODULES).map(id => [id, progress.moduleUpgradeCost(id)]),
        researchCost: Object.keys(RESEARCH).map(id => [id, progress.researchCost(id)]),
        traitOpenCost: ['mech', 'kaiju'].map(c => progress.traitOpenCost(c)),
        stage11: progress.stage('1-1'), starCount11: progress.starCount('1-1')
    };
}
process.stdout.write(JSON.stringify(out));
