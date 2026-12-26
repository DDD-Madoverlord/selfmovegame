// 5단계 검사 (D-181): 판 정산 POST /v1/battle/settle — 서버가 전투 DM(상한) · 새 별 보너스 · 코어 · 드랍을 계산
//   node tests/worker/test_step5.mjs   (server 폴더에서)
// API를 직접 부르는 부분 + 게임 모듈(cloudBattle_v2.settleOnServer · 대기열)로 기기에 반영되는 부분
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker } from './harness.mjs';

const { check, done } = makeChecker();
const fixture = name => readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8');
const w = await startWorker();
let code = 1;
try {
    await import('../../../tools/tests/node/shim.mjs');
    globalThis.madOverlordDevTools = true;
    globalThis.madOverlordSupabase = { url: w.fake.url, key: 'test' };
    const sess = new Map();
    globalThis.sessionStorage = { getItem: k => sess.get(k) ?? null, setItem: (k, v) => sess.set(k, String(v)), removeItem: k => sess.delete(k) };
    globalThis.location.reload = () => {};
    globalThis.madOverlordGoogleSignIn = async () => 'dev:fighter:fighter@example.com';

    const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
    const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
    registerAllSets2(); registerV2Parts();
    localStorage.setItem('mo_v2_save', fixture('guest_mid'));
    const { gameState } = await import('../../../js/engine/state.js');
    const { progress } = await import('../../../js/engine_v2/progress_v2.js');
    progress.init();
    const { auth } = await import('../../../js/engine_v2/auth_v2.js');
    const api = await import('../../../js/engine_v2/api_v2.js');
    const cloud = await import('../../../js/engine_v2/cloudSave_v2.js');
    const cb = await import('../../../js/engine_v2/cloudBattle_v2.js');
    const { installCloud } = await import('../../../js/engine_v2/authProvider_v2.js');
    const { STAGES } = await import('../../../js/engine_v2/stages_v2.js');
    const { stageFor } = await import('../../../js/engine_v2/difficulty_v2.js');
    const { starBonusDm } = await import('../../../js/engine_v2/rules/partRules_v2.js');
    const { dmCapOf } = await import('../../src/lib/battle.js');

    installCloud();
    check((await auth.linkGoogle()).status === 'linked', '연동');
    delete progress.save; delete progress.saveSoon;
    progress.loaded = false; progress.owned = new Set();
    progress.init();
    check(cb.cloudBattleOn(), '연동 계정 → 판을 서버로 정산');

    const server = () => w.sql('SELECT revision, dark_matter, cores, shards, stones, stages, equipment FROM user_state')[0];
    const settle = async body => { try { return { ok: true, d: await api.api('POST', '/v1/battle/settle', { body, auth: true }) }; } catch (e) { return { ok: false, code: e.code, e }; } };
    const front = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    const report = (stage, extra = {}) => ({ requestKey: api.uuidv7(), stageId: stage.id, difficulty: 'normal', character: progress.character, result: 'win',
        clearTimeMs: Math.round(stage.starTime * 1000) - 2000, kills: 40, stars: [true, true, true], claimedDm: 2500, coreKills: { elite: 1, boss: 0 }, ...extra });

    // --- 1) 이긴 판: 전투 DM · 새 별 보너스 · 기록 ---
    let s0 = server();
    let body = report(front);
    let x = await settle(body);
    let s1 = server();
    const bonus = starBonusDm(3, 'normal');
    const rec = JSON.parse(s1.stages).normal[front.id];
    check(x.ok && x.d.granted.dm === 2500 && x.d.granted.starBonus === bonus && x.d.stage.newStars === 3 && x.d.stage.firstClear,
        `${front.id} 승리: 전투 DM 2,500 + 새 별 3개 보너스 ${bonus}`, x.ok ? x.d.granted : x.code);
    check(rec && rec.cleared && rec.stars.every(Boolean) && s1.revision === s0.revision + 1, '서버 판 기록 · revision+1');
    check(s1.dark_matter === s0.dark_matter + x.d.granted.totalDm && s1.cores === s0.cores + x.d.granted.cores && s1.shards === s0.shards + x.d.granted.shards,
        `서버 잔고 = 이전 + 지급 (DM +${x.d.granted.totalDm} · 코어 +${x.d.granted.cores} · 조각 +${x.d.granted.shards})`);
    const logs = w.sql('SELECT stage_id, result, claimed_dm, granted_dm, stars_mask, new_stars FROM battle_logs');
    check(logs.length === 1 && logs[0].stars_mask === 7 && logs[0].granted_dm === 2500, '판 기록 battle_logs 1행 (핵 판별용)', logs);

    // --- 2) 같은 요청 다시 → 처음 결과 · 두 번 지급 안 함 ---
    const dmA = server().dark_matter;
    x = await settle(body);
    check(x.ok && x.d.retried && server().dark_matter === dmA && w.sql('SELECT count(*) AS n FROM battle_logs')[0].n === 1, '같은 requestKey → 처음 결과, 지급 한 번');

    // --- 3) DM 상한 · 별 시간 ---
    const nextSt = STAGES[STAGES.indexOf(front) + 1];
    const cap = dmCapOf(stageFor(nextSt, 'normal'), 40);
    x = await settle(report(nextSt, { claimedDm: 9999999, clearTimeMs: Math.round(nextSt.starTime * 1000) + 15000 }));
    const flags = w.sql("SELECT rule, risk FROM audit_flags WHERE ref_type = 'battle'");
    check(x.ok && x.d.granted.dm === cap && flags.some(f => f.rule === 'battle.dm_cap.v1' && f.risk === 'high'), `전투 DM 999만 보고 → 판 상한 ${cap}만 · 감사(높음)`, { g: x.d?.granted?.dm, flags });
    check(x.ok && x.d.stage.record.stars[2] === false && flags.some(f => f.rule === 'stage.star_time.v1'), '목표 시간을 넘겼는데 세 번째 별 → 서버가 끔 · 감사(낮음)');

    // --- 4) 안 되는 판 ---
    const far = STAGES.find(s => s.zone === 4);
    x = await settle(report(far));
    check(!x.ok && x.code === 'NOT_AVAILABLE', `아직 안 열린 판(${far.id}) → NOT_AVAILABLE`, x.code);
    x = await settle(report(front, { stageId: 'zz-9' }));
    check(!x.ok && x.code === 'INVALID_INPUT', '없는 판 → INVALID_INPUT', x.code);
    x = await settle(report(front, { result: 'lose', stars: [true, false, false], claimedDm: 300 }));
    check(x.ok && !x.d.granted.drop && x.d.granted.dm === 300, '진 판: 드랍 없음 · 전투 DM만');

    // --- 5) 드랍: 게임과 같은 함수를 서버 rnd로 (rnd 0 = 반드시 드랍) ---
    const { settleStage, readReport } = await import('../../src/lib/battle.js');
    const { fromServerState } = await import('../../../js/engine_v2/rules/saveShape_v2.js');
    const cur = fromServerState({ ...w.sql('SELECT * FROM user_state')[0] });
    const nx = STAGES.find(s => !(cur.stages[s.id] && cur.stages[s.id].cleared));
    const sr = settleStage(cur, readReport(report(nx)), { rnd: () => 0 });
    const dr = sr.granted.drop;
    check(dr && (dr.shards > 0 || dr.dm > 0 || dr.stones > 0 || dr.id) && sr.save.shards === cur.shards + sr.granted.shards,
        `드랍 굴림 (rnd 0): ${dr?.type} ${dr?.shards ?? dr?.dm ?? dr?.id} → 저장에 반영`, dr);
    const sr2 = settleStage(cur, readReport(report(nx)), { rnd: () => 0.999 });
    check(!sr2.granted.drop, '드랍 확률 밖 (rnd 0.999) → 드랍 없음');

    // --- 6) 게임에서: 결과를 서버 값으로 맞춤 ---
    await cloud.bootstrap();   // 위에서 API로 직접 보낸 판들은 기기에 없으므로 기준을 서버로
    const b2 = await (async () => { const d = await api.api('GET', '/v1/bootstrap', { auth: true }); return d; })();
    // 기기 진행을 서버 기록에 맞춤 (다시 시작 흉내)
    localStorage.setItem('mo_v2_save', JSON.stringify(b2.save));
    progress.loaded = false; progress.owned = new Set(); progress.stages = {}; progress.diffStages = {};
    progress.init();
    const g6 = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    const dm6 = gameState.darkMatter, cores6 = progress.cores, shards6 = progress.shards, srv6a = server();
    const battle = { stage: g6, difficulty: 'normal', growthCharacter: progress.character, loot: { cores: 0, coreKills: { elite: 2, boss: 0 } }, stats: { kills: 30, time: 70, startDm: dm6 } };
    // 기기는 판 중에 DM을 더해 보여 줌 (1,800) + 새 별 보너스(기기 계산)
    gameState.darkMatter += 1800;
    const rec6 = progress.recordStage(g6.id, { stars: [true, true, false], cleared: true, time: 70 }, 'normal');
    const local = { victory: true, timeUp: false, time: 70, kills: 30, starFlags: [true, true, false], dm: 1800 + rec6.bonus, bonus: rec6.bonus, loot: { server: true }, nav: {} };
    const res6 = await cb.settleOnServer(battle, local);
    const srv6 = server();
    check(res6.serverSettled && gameState.darkMatter === dm6 + res6.dm && srv6.dark_matter - srv6a.dark_matter === res6.dm,
        `기기 결과를 서버 값으로: 기기 판 DM(전투 중 1,800 + 별 보너스) → 서버가 준 ${res6.dm}`, { dev: gameState.darkMatter - dm6, srv: srv6.dark_matter - srv6a.dark_matter, res: res6.dm });
    check(progress.cores - cores6 === srv6.cores - srv6a.cores && progress.shards - shards6 === srv6.shards - srv6a.shards && cb.pendingBattles() === 0,
        `코어 · 조각: 기기에 더한 양 = 서버가 지급한 양 (코어 +${progress.cores - cores6}) · 대기열 비움`, { dev: [progress.cores - cores6, progress.shards - shards6], srv: [srv6.cores - srv6a.cores, srv6.shards - srv6a.shards] });
    check(JSON.parse(localStorage.getItem('mo_api_cloud')).revision === srv6.revision, '기준 revision을 서버 응답으로');

    // --- 7) 서버에 못 닿음 → 대기열 → 다시 보냄 ---
    const dmGap = gameState.darkMatter - server().dark_matter;   // 기기에만 있는 수입(방치 보상 등 — 아직 기기)
    globalThis.madOverlordSupabase = { url: 'http://127.0.0.1:1', key: 'test' }; api._resetApiBase();
    const g7 = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    gameState.darkMatter += 1500;
    const rec7 = progress.recordStage(g7.id, { stars: [true, true, false], cleared: true, time: 80 }, 'normal');
    const res7 = await cb.settleOnServer({ ...battle, stage: g7 }, { ...local, dm: 1500 + rec7.bonus, bonus: rec7.bonus });
    check(res7.loot.pending && cb.pendingBattles() === 1, '서버 연결 안 됨 → 결과는 "서버 반영 대기" · 대기열 1');
    globalThis.madOverlordSupabase = { url: w.fake.url, key: 'test' }; api._resetApiBase();
    const n = await cb.flushPendingBattles();
    const srv7 = server();
    check(n === 1 && cb.pendingBattles() === 0 && gameState.darkMatter - srv7.dark_matter === dmGap && JSON.parse(srv7.stages).normal[g7.id]?.cleared,
        '다시 연결 → 같은 요청을 보내 반영 · 서버 지급대로 맞춤 · 대기열 비움', { n, gap: gameState.darkMatter - srv7.dark_matter, dmGap });

    // --- 8) 판 뒤 저장 올리기가 막히지 않음 (드랍 파츠는 서버가 준 것이라 기준에 있음) ---
    progress.selectStage(g7.id);
    gameState.equippedParts = { ...gameState.equippedParts };
    const up = await cloud.uploadNow('t');
    check(['t', 'same'].includes(up), `판 정산 뒤 저장 올리기 통과 (${up})`, cloud.syncStatus());
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().slice(-1500));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
