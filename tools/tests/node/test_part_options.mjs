// 파츠 옵션 고정 (D-200) — 서버 함수 검사 (DB 없이): node tools/tests/node/test_part_options.mjs
//   저장 검사(saveCheck) · 첫 옮기기(migration)가 기기와 같은 고정 옵션을 주는지, 파견(rewards)이 파츠를 주지 않는지(D-201), 무작위이던 때의 기록이 막히지 않고 바뀌는지
import './shim.mjs';
import { readFileSync } from 'node:fs';
const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
registerAllSets2(); registerV2Parts();
const sc = await import('../../../js/engine_v2/rules/saveCheck_v2.js');
const { RulesState } = await import('../../../js/engine_v2/rules/rulesState_v2.js');
const { fixedOptionsOf } = await import('../../../js/engine_v2/partOptions_v2.js');
const { gradeOf } = await import('../../../js/engine_v2/growth_v2.js');
const { checkGuestSave } = await import('../../../supabase/src/lib/migration.js');
const { dispatchCollect } = await import('../../../supabase/src/lib/rewards.js');
let fail = 0;
const check = (ok, msg, d) => { console.log(`${ok ? '  OK  ' : '  FAIL'} ${msg}${ok || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 500)}`); if (!ok) fail++; };
const copy = v => JSON.parse(JSON.stringify(v));
const save = copy(JSON.parse(readFileSync(new URL('../../../supabase/tests/fixtures/guest_late.json', import.meta.url))));
// 시험 기록에는 커먼만 있음 → 레어 · 유니크 세트와 등급 올린 파츠를 넣음
save.owned.push('arm_mech_a', 'head_mech_b', 'leg_chimera_c', 'body_hero_u'); save.grades = { head_red_robot: 'rare', arm_red_robot: 'unique' };
const rs = new RulesState(copy(save));
const planOf = (id, r = rs) => fixedOptionsOf(id, gradeOf(r.gradeOf(id)).options);
const graded = [...rs.owned].filter(id => id !== 'none' && planOf(id).length);
check(graded.length >= 6 && graded.every(id => JSON.stringify(rs.options[id]) === JSON.stringify(planOf(id))), `서버가 기록을 읽으면 옵션이 표와 같음 (레어 이상 ${graded.length}개)`);

// 1) 무작위이던 때의 서버 기록 + 새 앱이 올린 고정 옵션 → 막지 않음
const old = copy(save); old.options = Object.fromEntries(graded.map(id => [id, ['swift', 'healBlock', 'ccResist'].slice(0, planOf(id).length)]));
const now = copy(old); now.options = Object.fromEntries(graded.map(id => [id, planOf(id)]));
let r = sc.checkSave(old, sc.mergeBundles(old, sc.bundlesOf(now)));
check(r.ok && !r.spends.length && graded.every(id => JSON.stringify(r.result.options[id]) === JSON.stringify(planOf(id))) && !Object.keys(r.assignedOptions).length,
    '예전 무작위 기록 + 새 앱: 받아 주고 고정 옵션으로 저장, 재화는 그대로', { v: r.violations, a: r.assignedOptions });
// 2) 아직 안 바꾼 앱(b37)이 무작위 옵션을 올려도 막지 않고 고정 옵션을 알려 줌
r = sc.checkSave(old, sc.mergeBundles(old, sc.bundlesOf(old)));
check(r.ok && graded.some(id => r.assignedOptions[id]) && Object.entries(r.assignedOptions).every(([id, o]) => JSON.stringify(o) === JSON.stringify(planOf(id))),
    `예전 앱: 막지 않고 고정 옵션을 돌려줌 (${Object.keys(r.assignedOptions).length}개)`, r.violations);
// 3) 지어낸 옵션은 쓰지 않음
const fake = copy(now); fake.options[graded[0]] = ['elite', 'elite', 'elite'];
r = sc.checkSave(old, sc.mergeBundles(old, sc.bundlesOf(fake)));
check(r.ok && JSON.stringify(r.result.options[graded[0]]) === JSON.stringify(planOf(graded[0])), '기기가 지어낸 옵션은 저장되지 않음', r.result?.options?.[graded[0]]);
// 4) 게스트 기록 옮기기
const g = copy(old); g.options.arm_none_x = ['elite'];
const m = checkGuestSave(g), ms = m.save || m.clean || m.state || m;
check(ms.options && !ms.options.arm_none_x && graded.filter(id => ms.owned.includes(id)).every(id => JSON.stringify(ms.options[id]) === JSON.stringify(planOf(id, new RulesState(copy(ms))))),
    '게스트 기록을 계정으로 옮길 때도 고정 옵션', Object.keys(m));
// 5) 승급 · 제작을 서버가 계산: 표의 차례대로
const up = [...rs.owned].find(id => id !== 'none' && rs.shardUpgradeCost(id)), c = rs.shardUpgradeCost(up);
const rich = { ...copy(save), shards: 99999, dm: 9e7, stones: 9999 }, nx = copy(rich); nx.levels[up] = c.needLevel; nx.grades[up] = c.grade;
r = sc.checkSave(rich, sc.mergeBundles(rich, sc.bundlesOf(nx)));
check(r.ok && JSON.stringify(r.result.options[up] || []) === JSON.stringify(fixedOptionsOf(up, gradeOf(c.grade).options)), `승급 ${up} → ${c.grade}: ${JSON.stringify(r.result?.options?.[up])}`, r.violations);
// 6) 파견 (D-201): 난수가 무엇이든 파츠는 주지 않고 DM · 조각 · 코어만 정해진 만큼
const real = Math.random; let rolled = 0; Math.random = () => { rolled++; return 0; };
const got = dispatchCollect({ ...copy(save), dispatch: [{ character: 'kaiju', zone: 4, start: 1, end: 2 }] }, { index: 0 }, Date.now()); Math.random = real;
const gr = got.result.granted;
check(gr.dm === 6000 && gr.shards === 8 && gr.cores === 7 && !gr.part && !got.items.length && rolled === 0 && [...got.save.owned].sort().join() === [...rs.owned].sort().join(),
    `파견 구역 4: DM ${gr.dm} · 조각 ${gr.shards} · 코어 ${gr.cores} 확정, 파츠 없음`, { gr, rolled, more: got.save.owned.filter(id => !rs.owned.has(id)) });
console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
