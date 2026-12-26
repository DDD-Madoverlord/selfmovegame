// 게임 규칙 공용화 검사 (D-165): node tools/tests/node/test_rules.mjs
//  1) 게임 경로(progress, 등록 코드)와 서버 경로(RulesState, 내보낸 JSON, 브라우저 흉내 없음)의 규칙 결과가 같은지
//  2) supabase/src/generated/game_data.json이 지금 게임 데이터와 같은지(파츠 · 세트를 바꾸고 다시 안 뽑으면 실패)
//  3) 진행 흐름: 시작 → 판 기록(별 보너스) → 파츠 구매 · 강화가 예전처럼 되는지
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const snap = fileURLToPath(new URL('./rules_snapshot.mjs', import.meta.url));
const run = env => execFileSync(process.execPath, [snap], { env: { ...process.env, ...env }, maxBuffer: 1 << 26 }).toString();
let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? '  OK  ' : '  FAIL'} ${msg}`); if (!ok) fail++; };

const game = run({}), server = run({ RULES_FROM: 'data' });
const parts = Object.keys(JSON.parse(game).late.parts).length;
check(game === server, `게임 경로 = 서버 경로 (파츠 ${parts}개 × 초반 · 중반 · 후반)`);

let fresh = true, msg;
try { msg = execFileSync(process.execPath, [fileURLToPath(new URL('../../data/export_game_data.mjs', import.meta.url)), '--check']).toString().trim(); }
catch (e) { fresh = false; msg = e.stdout.toString().trim(); }
check(fresh, msg);

// 3) 진행 흐름
await import('./shim.mjs');
const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
registerAllSets2(); registerV2Parts();
const { gameState } = await import('../../../js/engine/state.js');
const { progress, STAR_BONUS_DM } = await import('../../../js/engine_v2/progress_v2.js');
progress.init();
const dm0 = gameState.darkMatter;
const r = progress.recordStage('1-1', { stars: [true, true, false], cleared: true, time: 42 }, 'normal');
check(r.newStars === 2 && r.bonus === 2 * STAR_BONUS_DM && gameState.darkMatter === dm0 + r.bonus, `판 기록: 새 별 2 · 보너스 ${r.bonus} DM 지급`);
const r2 = progress.recordStage('1-1', { stars: [true, false, true], cleared: true, time: 39 }, 'normal');
check(r2.newStars === 1 && progress.stage('1-1', 'normal').bestTime === 39, '같은 판 다시: 새 별 1 · 최고 기록 갱신');
const id = progress.equippedStats ? Object.values(gameState.equippedParts).find(x => x && x !== 'none') : null;
const cost = progress.upgradeCost(id);
gameState.darkMatter = 1e6;
const up = progress.upgrade(id);
check(up.success && up.cost === cost && gameState.darkMatter === 1e6 - cost && progress.levelOf(id) === 2, `강화: ${id} Lv1→2, ${cost} DM`);
console.log(fail ? `FAIL ${fail}` : 'ALL PASS');
process.exit(fail ? 1 : 0);
