// 6단계 검사 (D-182): 판 밖 보상을 서버로 — 파견 보내기 · 받기 / 방치 보상 / 튜토리얼 보상 / 스페셜맵 정산
//   node tests/worker/test_step6.mjs   (server 폴더에서)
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
    globalThis.madOverlordGoogleSignIn = async () => 'dev:rewarder:rewarder@example.com';

    const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
    const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
    registerAllSets2(); registerV2Parts();
    localStorage.setItem('mo_v2_save', fixture('guest_mid'));
    const { gameState } = await import('../../../js/engine/state.js');
    const { progress } = await import('../../../js/engine_v2/progress_v2.js');
    progress.init();
    const { auth } = await import('../../../js/engine_v2/auth_v2.js');
    const api = await import('../../../js/engine_v2/api_v2.js');
    const cr = await import('../../../js/engine_v2/cloudRewards_v2.js');
    const cb = await import('../../../js/engine_v2/cloudBattle_v2.js');
    const { installCloud } = await import('../../../js/engine_v2/authProvider_v2.js');
    const { bossReward, SPECIAL } = await import('../../../js/engine_v2/special_v2.js');
    const { towerReward } = await import('../../../js/engine_v2/tower_v2.js');
    const { DISPATCH } = await import('../../../js/engine_v2/growth_v2.js');
    const { bestOfflineStage, offlineDm, OFFLINE_HOUR_MS } = await import('../../../js/engine_v2/offlineReward_v2.js');

    installCloud();
    check((await auth.linkGoogle()).status === 'linked', '연동');
    delete progress.save; delete progress.saveSoon;
    progress.loaded = false; progress.owned = new Set();
    progress.init();
    check(cr.cloudRewardsOn(), '연동 계정 → 판 밖 보상도 서버');

    const server = () => w.sql('SELECT revision, dark_matter, cores, shards, stones, dispatch, special, tutorial, server_meta FROM user_state')[0];
    const post = async (path, body) => { try { return { ok: true, d: await api.api('POST', path, { body: { requestKey: api.uuidv7(), ...body }, auth: true }) }; } catch (e) { return { ok: false, code: e.code, e }; } };

    // --- 1) 파견: 보내기 → 아직 진행 중 → (시간을 당김) → 받기 ---
    const who = progress.unlockedChars.find(c => c !== progress.character && !progress.dispatchReason(c));
    const zone = progress.dispatchZones()[0];
    let r = await cr.cloudDispatchStart(who, zone);
    let s = server();
    const sd = JSON.parse(s.dispatch);
    check(r.success && sd.length === 1 && sd[0].character === who && sd[0].end - sd[0].start === progress.dispatchMs() && JSON.stringify(progress.dispatch) === JSON.stringify(sd),
        `파견 보내기 ${who} → 구역 ${zone}: 서버 시각으로 기록 · 기기와 같음`, { r, sd });
    let x = await post('/v1/dispatch/start', { character: who, zone });
    check(!x.ok && x.code === 'NOT_AVAILABLE', '같은 캐릭터 또 보내기 → NOT_AVAILABLE (게임 규칙 그대로)', x.code);
    r = await cr.cloudDispatchCollect(0);
    check(!r.success && /진행 중/.test(r.reason), '끝나기 전에 받기 → 안 됨', r.reason);
    w.sql(`UPDATE user_state SET dispatch = jsonb_set(dispatch::jsonb, '{0,end}', '1000')::json`);   // 서버 시각으로 끝난 것처럼
    progress.dispatch[0].end = 1000;
    const s0 = server(), dm0 = gameState.darkMatter, sh0 = progress.shards, co0 = progress.cores;
    r = await cr.cloudDispatchCollect(0);
    const s1 = server();
    const base = DISPATCH.reward(zone);
    check(r.success && r.dm >= base.dm && s1.dark_matter - s0.dark_matter === r.dm && gameState.darkMatter - dm0 === r.dm
        && s1.shards - s0.shards === progress.shards - sh0 && s1.cores - s0.cores === progress.cores - co0 && JSON.parse(s1.dispatch).length === 0,
        `파견 받기: DM +${r.dm} · 조각 +${r.shards} · 코어 +${r.cores}${r.part ? ` · 파츠 ${r.part.id}` : ''} — 기기 = 서버`, { r, dDm: s1.dark_matter - s0.dark_matter });

    // --- 2) 방치 보상: 시간은 서버 시각 상한 ---
    const best = bestOfflineStage(progress);
    const ago = h => w.sql(`UPDATE user_state SET server_meta = jsonb_set(server_meta::jsonb, '{offlineClaimAt}', '${Date.now() - h * OFFLINE_HOUR_MS}')::json`);
    ago(3);   // 3시간 전에 마지막으로 받은 것처럼
    const pool = { stageId: best.stageId, difficulty: best.difficulty, elapsedMs: 5 * OFFLINE_HOUR_MS, dmBonus: 0 };
    let o0 = server().dark_matter;
    x = await post('/v1/offline/claim', { pool });
    const want3h = offlineDm({ ratePerHour: best.ratePerHour, elapsedMs: x.ok ? x.d.granted.elapsedMs : 0 });
    check(x.ok && Math.abs(x.d.granted.elapsedMs - 3 * OFFLINE_HOUR_MS) < 60000 && x.d.granted.dm === want3h && server().dark_matter - o0 === want3h,
        `기기가 5시간이라 보고 → 서버는 지난 3시간만 인정 (${want3h.toLocaleString()} DM)`, x.ok ? x.d.granted : x.code);
    const of = w.sql("SELECT rule, risk FROM audit_flags WHERE rule = 'offline.elapsed.v1'");
    check(of.length === 1, '보고가 서버 시간을 넘음 → 감사 offline.elapsed.v1', of);
    x = await post('/v1/offline/claim', { pool });
    check(!x.ok && x.code === 'NOT_AVAILABLE', '바로 또 받기 → 서버 시각으로 10분 안 됨 → NOT_AVAILABLE', x.code);
    ago(2);
    x = await post('/v1/offline/claim', { pool: { ...pool, elapsedMs: 2 * OFFLINE_HOUR_MS }, double: true });
    check(x.ok && x.d.granted.multiplier === 2 && x.d.granted.dm === 2 * x.d.granted.base, '광고 2배 (하루 2번 · 서버가 셈)', x.ok ? x.d.granted : x.code);
    ago(2); await post('/v1/offline/claim', { pool: { ...pool, elapsedMs: 2 * OFFLINE_HOUR_MS }, double: true });
    ago(2);
    x = await post('/v1/offline/claim', { pool: { ...pool, elapsedMs: 2 * OFFLINE_HOUR_MS }, double: true });
    check(!x.ok && x.code === 'LIMIT_REACHED', '광고 2배 세 번째 → LIMIT_REACHED', x.code);
    // 게임 코드로: 방치 묶음 받기 → 서버 값
    ago(1);
    progress.offline.pool = { id: 'p-test', stageId: best.stageId, difficulty: best.difficulty, ratePerHour: best.ratePerHour, capMs: 8 * OFFLINE_HOUR_MS,
        elapsedMs: 6 * OFFLINE_HOUR_MS, readyReported: false, dmBonus: 0 };
    progress.offline.lastClaimId = null;
    o0 = server().dark_matter;
    const g0 = gameState.darkMatter;
    const rc = await progress.claimOfflineReward(false);
    check(rc.success && rc.grantedDm === server().dark_matter - o0 && gameState.darkMatter - g0 === rc.grantedDm && rc.grantedDm < offlineDm(progress.offline.pool || { ratePerHour: best.ratePerHour, elapsedMs: 6 * OFFLINE_HOUR_MS }),
        `게임의 방치 받기 → 서버가 1시간만 인정 (${rc.grantedDm} DM, 기기 계산 6시간보다 적음) · 묶음 비움`, { rc, srv: server().dark_matter - o0 });

    // --- 3) 튜토리얼 보상 ---
    x = await post('/v1/tutorial/reward', {});
    check(!x.ok && x.code === 'NOT_AVAILABLE', '안내를 안 끝냄 → NOT_AVAILABLE', x.code);
    // 위에서 API로 직접 보낸 보상은 기기에 없음 → 먼저 서버 값으로 맞춤
    const cloud = await import('../../../js/engine_v2/cloudSave_v2.js');
    await cloud.bootstrap(); await cloud.uploadNow('t');
    // 안내를 방금 끝냄 = 서버는 아직 모름 → 받기 전에 저장을 먼저 올려야 받을 수 있음 (D-183)
    progress.tutorial.status = 'complete'; progress.tutorial.rewardClaimed = false;
    o0 = server().dark_matter;
    const t0 = gameState.darkMatter;
    const ok = await progress.claimTutorialReward();
    check(ok === true && server().dark_matter - o0 === 200 && gameState.darkMatter - t0 === 200 && JSON.parse(server().tutorial).rewardClaimed, '튜토리얼 보상: 서버가 200 DM · 받음 표시');
    check(await progress.claimTutorialReward() === false, '두 번째 → 안 받음');

    // --- 4) 스페셜맵 ---
    const step = (progress.special.bossBest || 0) + 1;
    x = await post('/v1/special/settle', { mode: 'boss', step: step + 2, result: 'win', clearTimeMs: 60000, kills: 10, claimedDm: 300 });
    check(!x.ok && x.code === 'NOT_AVAILABLE', '보스 러시: 서버 기록과 다른 단계 → NOT_AVAILABLE', x.code);
    // 게임처럼: 들어가기(기기 횟수) → 이김(기기가 먼저 지급) → 서버 정산 → 서버 값으로
    progress.startSpecial('boss');
    const before = { dm: gameState.darkMatter, cores: progress.cores, shards: progress.shards, stones: progress.stones || 0 };
    const sv0 = server();
    gameState.darkMatter += 700;   // 판 중 처치 DM
    const sb = progress.finishSpecialBoss(step, true);
    const local = { victory: true, timeUp: false, time: 60, kills: 25, dm: gameState.darkMatter - before.dm, special: { mode: 'boss', ...sb } };
    const res = await cb.settleSpecialOnServer({ stage: { special: 'boss', specialStep: step }, stats: { kills: 25, time: 60, startDm: before.dm } }, local);
    const sv1 = server();
    const br = bossReward(step);
    check(res.serverSettled && res.special.dm === br.dm && res.dm === br.dm + 700 && sv1.dark_matter - sv0.dark_matter === br.dm + 700
        && gameState.darkMatter - before.dm === res.dm && progress.stones - before.stones === sv1.stones - sv0.stones,
        `보스 러시 ${step}단계 승리: 보상 ${br.dm} DM + 처치 700 · 승급석 ${br.stones} — 기기 = 서버`, { res: res.special, d: sv1.dark_matter - sv0.dark_matter });
    const ssp = JSON.parse(sv1.special);
    check(ssp.bossBest === step && ssp.used.boss === 1 && progress.special.bossBest === step, '서버 스페셜 기록(최고 단계 · 오늘 횟수)을 기기가 따름');
    for (let i = 0; i < SPECIAL.daily.boss - 1; i++) await post('/v1/special/settle', { mode: 'boss', step: ssp.bossBest + 1, result: 'lose', clearTimeMs: 30000, kills: 5, claimedDm: 0 });   // 진 판은 최고 단계 그대로
    x = await post('/v1/special/settle', { mode: 'boss', step: ssp.bossBest + 1, result: 'win', clearTimeMs: 30000, kills: 5, claimedDm: 0 });
    check(!x.ok && x.code === 'LIMIT_REACHED', `보스 러시 하루 ${SPECIAL.daily.boss}번 넘음 → LIMIT_REACHED`, x.code);
    x = await post('/v1/special/settle', { mode: 'tower', step: 1, result: 'win', clearTimeMs: 50000, kills: 20, claimedDm: 400 });
    const tr = towerReward(1);
    check(x.ok && x.d.granted.dm === tr.dm && x.d.special.best === 1, `탑 1층 승리: 처음 깬 층 보상 ${tr.dm} DM`, x.ok ? x.d.granted : x.code);
    x = await post('/v1/special/settle', { mode: 'tower', step: 1, result: 'win', clearTimeMs: 50000, kills: 20, claimedDm: 0 });
    check(!x.ok && x.code === 'NOT_AVAILABLE', '탑: 깬 층 다시 보고 → 다음 층이어야 함', x.code);
    x = await post('/v1/special/settle', { mode: 'smash', score: 999999, result: 'win', clearTimeMs: 60000, kills: 0, claimedDm: 99999999 });
    check(x.ok && x.d.special.grade === 'S' && x.d.granted.battleDm < 99999999 && w.sql("SELECT count(*) AS n FROM audit_flags WHERE rule = 'battle.dm_cap.v1'")[0].n >= 1,
        '파괴 작전: 등급 보상 + 처치 DM 상한 · 감사', x.ok ? x.d.granted : x.code);
    const logs = w.sql("SELECT mode, count(*) AS n FROM battle_logs GROUP BY mode");
    check(logs.some(l => l.mode === 'boss') && logs.some(l => l.mode === 'tower') && logs.some(l => l.mode === 'smash'), '스페셜 판도 battle_logs에 (mode · 단계 · 점수)', logs);

    // --- 5) 같은 요청 다시 → 한 번만 ---
    w.sql(`UPDATE user_state SET dispatch = '[]'`);
    const key = api.uuidv7();
    ago(1);
    const a1 = await api.api('POST', '/v1/offline/claim', { body: { requestKey: key, pool: { ...pool, elapsedMs: OFFLINE_HOUR_MS } }, auth: true });
    const dmA = server().dark_matter;
    const a2 = await api.api('POST', '/v1/offline/claim', { body: { requestKey: key, pool: { ...pool, elapsedMs: OFFLINE_HOUR_MS } }, auth: true });
    check(a2.retried && a2.granted.dm === a1.granted.dm && server().dark_matter === dmA, '같은 requestKey → 처음 결과 · 한 번만 지급');
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().slice(-1500));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
