// 7단계 검사 (D-183): 상점 · 시험 결제 · 패스 · DM 피로도 충전 · 작전 포기 정산 · 잔고 맞추기 · 되돌리기
//   node tests/worker/test_step7.mjs   (server 폴더에서)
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
    let reloads = 0;
    globalThis.location.reload = () => { reloads++; };
    globalThis.madOverlordGoogleSignIn = async () => 'dev:buyer:buyer@example.com';

    const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
    const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
    registerAllSets2(); registerV2Parts();
    localStorage.setItem('mo_v2_save', fixture('guest_mid'));
    const { gameState } = await import('../../../js/engine/state.js');
    const { progress } = await import('../../../js/engine_v2/progress_v2.js');
    const { auth } = await import('../../../js/engine_v2/auth_v2.js');
    const api = await import('../../../js/engine_v2/api_v2.js');
    const cloud = await import('../../../js/engine_v2/cloudSave_v2.js');
    const cb = await import('../../../js/engine_v2/cloudBattle_v2.js');
    const { installCloud } = await import('../../../js/engine_v2/authProvider_v2.js');
    const { STAGES } = await import('../../../js/engine_v2/stages_v2.js');
    const { PASS_DAILY } = await import('../../../js/engine_v2/shopCatalog_v2.js');
    const { kstDayKey } = await import('../../../js/engine_v2/kstTime_v2.js');
    progress.init();
    /** 다시 시작 흉내: 받은 저장으로 진행을 다시 읽음 */
    const relaunch = () => { delete progress.save; delete progress.saveSoon; progress.loaded = false; progress.owned = new Set(); progress.stages = {}; progress.diffStages = {}; progress.init(); };

    installCloud();
    check((await auth.linkGoogle()).status === 'linked', '연동');
    relaunch();
    const row = q => w.sql(q)[0];
    const server = () => row('SELECT revision, dark_matter, shards, cores, stones, stages, pets, special, server_meta FROM user_state');
    const same = () => { const s = server(); return gameState.darkMatter === s.dark_matter && progress.shards === s.shards && progress.cores === s.cores; };
    const post = async (path, body) => { try { return { ok: true, d: await api.api('POST', path, { body: { requestKey: api.uuidv7(), ...body }, auth: true }) }; } catch (e) { return { ok: false, code: e.code, e }; } };
    await cloud.uploadNow('t');
    check(same(), '시작: 기기 잔고 = 서버 잔고');

    // --- 1) 시험 결제 ---
    check(progress.commerceProductState('supply_small') === null && progress.commerceProductState('pet_clockwork_keeper') === null, '상점: 개발 서버 시험 결제 켜짐');
    let d0 = gameState.darkMatter, h0 = progress.shards;
    let r = await progress.purchaseProduct('supply_small');
    check(r.success && gameState.darkMatter - d0 === 3000 && progress.shards - h0 === 6 && same(), '소형 보급: 3,000 DM · 조각 6 — 기기 = 서버', r);
    const pur = row('SELECT * FROM purchases');
    check(pur.status === 'fulfilled' && pur.is_test === 1 && pur.amount_krw === 1500 && row('SELECT paid_total_krw AS p FROM users').p === 0
        && row("SELECT is_paid FROM asset_ledger WHERE action = 'IAP_GRANT'").is_paid === 1, '결제 원장 1행(시험 표시) · 매출 합계에는 안 들어감 · 자산 원장 유료 표시');
    check((await progress.purchaseProduct('supply_small')).reason === '이번 주 구매 완료', '같은 주 두 번째 → 기기에서 막음');
    let x = await post('/v1/iap/mock/verify', { productId: 'supply_small', orderId: 'mock-second-order' });
    check(!x.ok && x.code === 'LIMIT_REACHED', '기기를 거치지 않고 두 번째 → 서버도 막음', x.code);
    let dmA = server().dark_matter;
    x = await post('/v1/iap/mock/verify', { productId: 'supply_small', orderId: pur.order_id });
    check(x.ok && x.d.retried && x.d.granted.dm === 0 && server().dark_matter === dmA, '같은 주문을 새 요청으로 다시 → 지급 한 번');
    x = await post('/v1/iap/mock/verify', { productId: 'supply_medium', orderId: pur.order_id });
    check(!x.ok && x.code === 'PURCHASE_INVALID', '주문 번호에 다른 상품 → PURCHASE_INVALID', x.code);
    x = await post('/v1/iap/play/verify', {});
    check(!x.ok && x.code === 'NOT_AVAILABLE', '구글 플레이 결제는 아직 → NOT_AVAILABLE');

    // --- 2) 광고 제거 · 패스 ---
    r = await progress.purchaseProduct('remove_ads_forever');
    check(r.success && progress.hasAdRemoval() && progress.canSkipAd('idle_double') && row('SELECT has_no_ads AS n FROM users').n === 1, '영구 광고 제거 → 권한 바로');
    check(progress.commerceProductState('remove_ads_forever') === '보유 중' && !(await post('/v1/iap/mock/verify', { productId: 'remove_ads_forever', orderId: 'mock-ads-again' })).ok, '두 번 못 삼 (기기 · 서버)');
    r = await progress.purchaseProduct('weekly_pass_7d');
    check(r.success && progress.activePass() && progress.offlineCapHours() === 12 && progress.canClaimPass() && row('SELECT pass_until AS u FROM users').u > Date.now(), '주간 패스 → 이용 중 · 방치 상한 12시간');
    d0 = gameState.darkMatter;
    r = await progress.claimPass();
    check(r.success && r.claimCount === 1 && gameState.darkMatter - d0 === PASS_DAILY.dm && same() && !progress.canClaimPass(), '패스 오늘 받기: 1,500 DM · 조각 3 — 기기 = 서버', r);
    x = await post('/v1/pass/claim', {});
    check(!x.ok && x.code === 'NOT_AVAILABLE', '오늘 두 번째 → 서버도 막음', x.code);
    const pid = row("SELECT id FROM purchases WHERE product_id = 'weekly_pass_7d'").id;
    const uid = row('SELECT id FROM users').id;
    w.sql(`DELETE FROM pass_claims`);
    const dayAgo = n => kstDayKey(Date.now() - n * 86400000);
    w.sql(`INSERT INTO pass_claims (user_id, day, purchase_id, claimed_at) VALUES ${[1, 2, 3, 4, 5, 6].map(n => `('${uid}', '${dayAgo(n)}', ${pid}, 0)`).join(',')}`);
    x = await post('/v1/pass/claim', {});
    check(x.ok && x.d.claimCount === 7 && x.d.petState === 'new' && x.d.save.pets.owned.includes('clockwork_keeper') && x.d.commerce.pets.includes('clockwork_keeper'), '7회째 → 태엽 묘지기 지급', x.d && { c: x.d.claimCount, p: x.d.petState });
    w.sql(`UPDATE purchases SET fulfilled_at = ${Date.now() - 8 * 86400000} WHERE id = ${pid}`);
    await progress.restorePurchases();
    check(!progress.activePass() && progress.hasAdRemoval(), '구매 복원: 7일 지난 패스는 끝남 · 광고 제거는 그대로');
    w.sql(`UPDATE purchases SET status = 'refunded' WHERE product_id = 'remove_ads_forever'`);
    await progress.restorePurchases();
    check(!progress.hasAdRemoval(), '환불된 구매는 권한에서 빠짐');
    await cloud.bootstrap(); await cloud.uploadNow('t');
    check(same(), '직접 보낸 요청으로 벌어진 잔고 → 올리기 때 서버 값으로 맞춤');

    check(progress.ownsPet('clockwork_keeper') && progress.canUsePet('clockwork_keeper') && progress.commerceProductState('pet_clockwork_keeper') === '보유 중', '결제 펫: 기기에도 있음 · 쓸 수 있음 · 상점은 보유 중');
    check(progress.equipPet('clockwork_keeper').success && await cloud.uploadNow('t') === 't', '결제 펫 장착 → 저장 검사 통과');
    // 기록 고르기 등으로 서버 기록에서 결제 펫이 빠짐 → 접속할 때 다시 지급
    w.sql(`UPDATE user_state SET pets = (pets::jsonb || '{"owned":["scrap_drone"],"levels":{"scrap_drone":1},"equipped":null}')::json, revision = revision + 1`);
    const boot = await cloud.bootstrap();
    check(boot.save.pets.owned.includes('clockwork_keeper') && row("SELECT count(*) AS n FROM asset_ledger WHERE action = 'PET_GRANT'").n === 1, '권한은 있는데 빠진 펫 → 접속할 때 서버가 다시 지급');
    w.sql(`UPDATE user_state SET pets = '${JSON.stringify(progress.pets)}'`); await cloud.bootstrap();

    // --- 3) DM 피로도 충전 ---
    const price = progress.staminaBuyPrice(), v0 = progress.stamina.v;
    d0 = gameState.darkMatter;
    r = await progress.buyStamina();
    check(r.success && r.price === price && gameState.darkMatter === d0 - price && progress.stamina.v === v0 + r.added && r.added === 40 && same(), `피로도 +40: 서버가 ${price} DM 차감`, r);
    w.sql(`UPDATE user_state SET server_meta = jsonb_set(server_meta::jsonb, '{stamCount}', '2')::json`);   // 다른 기기에서 한 번 더 충전한 것처럼
    r = await progress.buyStamina();
    check(!r.success && /바뀌었어요/.test(r.reason) && progress.stamina.buy.n === 2 && same(), '다른 기기에서 이미 충전 → 값을 다시 확인하게 · 횟수는 서버 값', r);
    r = await progress.buyStamina();
    check(r.success && progress.staminaBuyLeft() === 0, '새 값으로 충전 → 오늘 횟수 끝');
    x = await post('/v1/stamina/buy', { price });
    check(!x.ok && x.code === 'LIMIT_REACHED', '하루 3번 넘음 → LIMIT_REACHED', x.code);

    // --- 4) 결과 화면 없이 끝나는 판 ---
    const front = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    const battleOf = (stage, extra = {}) => ({ isActive: true, stage, difficulty: 'normal', growthCharacter: progress.character, assist: 0, distanceTraveled: 100, pendingResult: null,
        loot: { cores: 0, coreKills: { elite: 1, boss: 0 } }, stats: { kills: 20, time: 30, startDm: gameState.darkMatter, marks: {} }, ...extra });
    let b = battleOf(front);
    cb.beginCloudBattle(b);
    check(cb.cloudBattleBusy() && await cloud.uploadNow('t') === 'busy', '전투 중에는 저장 올리기 · 맞추기를 하지 않음');
    let s0 = server();
    gameState.darkMatter += 640;
    cb.leaveCloudBattle(b);
    await cb.flushPendingBattles();
    let s1 = server();
    check(s1.dark_matter - s0.dark_matter === 640 && same() && s1.stages === s0.stages && s1.cores === s0.cores && row("SELECT result FROM battle_logs ORDER BY id DESC LIMIT 1").result === 'quit',
        '작전 포기: 번 DM만 서버에 · 판 기록 · 연패 · 코어 그대로', { d: s1.dark_matter - s0.dark_matter });
    // 승리가 정해진 뒤(연출 중) 나감
    b = battleOf(front);
    cb.beginCloudBattle(b);
    gameState.darkMatter += 900;
    const rec = progress.recordStage(front.id, { stars: [true, true, false], cleared: true, time: 80 }, 'normal');
    b.pendingResult = { victory: true, time: 80, kills: 30, starFlags: [true, true, false], bonus: rec.bonus, dm: 900 + rec.bonus, distance: 900, loot: { server: true } };
    cb.leaveCloudBattle(b);
    await cb.flushPendingBattles();
    check(JSON.parse(server().stages).normal[front.id]?.cleared && same() && cb.pendingBattles() === 0, '승리 연출 중에 나감 → 이긴 판으로 서버에 (별 보너스 · 드랍 포함)');
    // 전투 중 앱이 꺼짐
    const nx = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    b = battleOf(nx);
    localStorage.setItem('mo_api_running', JSON.stringify({ user: cloud.cloudMeta().userNo, deviceDm: 300, at: Date.now() - 60000,
        body: { requestKey: api.uuidv7(), result: 'quit', clearTimeMs: 20000, kills: 12, stageId: nx.id, difficulty: 'normal', character: progress.character, stars: [false, false, false], claimedDm: 300, coreKills: {} } }));
    gameState.darkMatter += 300;
    s0 = server();
    cb.recoverRunningBattle();
    await cb.flushPendingBattles();
    check(server().dark_matter - s0.dark_matter === 300 && same() && !localStorage.getItem('mo_api_running'), '전투 중 앱 꺼짐 → 다음 접속 때 그 판의 DM이 서버에');
    // 보스 러시 포기 = 횟수만
    const used0 = JSON.parse(server().special || '{}').used?.boss || 0;
    b = battleOf({ id: 'SP-boss-1', special: 'boss', specialStep: (progress.special.bossBest || 0) + 1 });
    cb.beginCloudBattle(b); cb.leaveCloudBattle(b);
    await cb.flushPendingBattles();
    check(JSON.parse(server().special).used.boss === used0 + 1 && same(), '보스 러시 포기 → 오늘 횟수만 씀');
    x = await post('/v1/special/settle', { mode: 'smash', score: 999999, result: 'quit', clearTimeMs: 9000, kills: 0, claimedDm: 0 });
    check(x.ok && x.d.granted.totalDm === 0 && x.d.granted.shards === 0, '파괴 작전 포기 → 점수를 보내도 보상 없음', x.d?.granted);
    await cloud.bootstrap(); await cloud.uploadNow('t');

    // --- 5) 서버가 세 번째 별을 끔 → 기기 기록도 ---
    const st5 = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    b = battleOf(st5);
    cb.beginCloudBattle(b);
    const late = st5.starTime + 10;
    const rec5 = progress.recordStage(st5.id, { stars: [true, true, true], cleared: true, time: late }, 'normal');
    const res5 = await cb.settleOnServer(b, { victory: true, time: late, kills: 30, starFlags: [true, true, true], bonus: rec5.bonus, dm: rec5.bonus, loot: { server: true } });
    check(res5.serverSettled && progress.stage(st5.id, 'normal').stars[2] === false && res5.newStars === 2 && same(), '목표 시간을 넘긴 세 번째 별: 서버가 끄면 기기 기록 · 결과 화면도', { stars: progress.stage(st5.id, 'normal').stars });

    // --- 6) 잔고만 고침 → 조용히 맞춤 ---
    gameState.darkMatter += 5000000;
    check(await cloud.uploadNow('t') === 'same' && same() && reloads === 1, '기기 DM만 500만 늘림 → 서버 값으로 (다시 시작 없음)');

    // --- 7) 설명 안 되는 변화 → 거부 · 감사 · 보관 · 되돌리기 ---
    const up = [...progress.owned].find(p => p !== 'none' && progress.upgradeCost(p) != null);
    const lv = progress.levelOf(up);
    const drop = (await import('../../../js/engine_v2/sets_v2.js'));
    const { PARTS_DB } = await import('../../../js/data/parts.js');
    const hidden = Object.values(PARTS_DB).flat().find(p => drop.isDropOnly(p) && !progress.owned.has(p.id));
    progress.owned.add(hidden.id);   // 드랍 전용 파츠를 끼워 넣음
    progress.levels[up] = lv + 1; gameState.darkMatter -= 1;
    const flags0 = row("SELECT count(*) AS n FROM audit_flags WHERE rule = 'save.unexplained_change.v1'").n;
    progress.stamina.v = 77;
    let res = await cloud.uploadNow('t');
    const saved = JSON.parse(localStorage.getItem('mo_v2_save'));
    check(res === 'reverted' && reloads === 2 && !saved.owned.includes(hidden.id) && saved.dm === server().dark_matter && (saved.levels[up] || 1) <= lv, '파츠 끼워 넣기 + 공짜 강화 → 서버가 거부 → 서버 기록으로 되돌리고 다시 시작', { res });
    check(saved.stamina.v === 77, '피로도처럼 서버에 없는 값은 기기 것을 남김');
    check(row("SELECT count(*) AS n FROM audit_flags WHERE rule = 'save.unexplained_change.v1'").n === flags0 + 1 && row("SELECT count(*) AS n FROM save_snapshots WHERE reason = 'sync_conflict'").n === 1, '감사 1건 · 올린 묶음 보관');
    check(cloud.takeNotice()?.kind === 'rejected', '다시 시작 뒤 안내');
    relaunch();
    // 새 실행 흉내 — 멈춤 상태를 풂
    const reopen = async () => { const m = localStorage.getItem('mo_api_cloud'), bs = localStorage.getItem('mo_api_base'), c = localStorage.getItem('mo_api_commerce'), rv = localStorage.getItem('mo_api_revert');
        cloud.forgetCloud(); localStorage.setItem('mo_api_cloud', m); localStorage.setItem('mo_api_base', bs); localStorage.setItem('mo_api_commerce', c); if (rv) localStorage.setItem('mo_api_revert', rv); };
    await reopen();
    progress.owned.add(hidden.id);
    res = await cloud.uploadNow('t');
    check(res === 'paused' && reloads === 2 && await cloud.uploadNow('t') === 'skip', '10분 안에 또 → 다시 시작을 되풀이하지 않고 올리기만 멈춤', res);
    progress.owned.delete(hidden.id);

    // --- 8) 다른 기기에서 진행 → 그 기록으로 (감사에 안 남음) ---
    await reopen(); localStorage.removeItem('mo_api_revert');
    await cloud.bootstrap();
    check(await cloud.uploadNow('t') !== 'error' && same(), '맞는 상태로 돌아옴');
    const flags1 = row("SELECT count(*) AS n FROM audit_flags WHERE rule = 'save.unexplained_change.v1'").n;
    const other = STAGES.find(s => !progress.stage(s.id, 'normal').cleared);
    await post('/v1/battle/settle', { stageId: other.id, difficulty: 'normal', character: progress.character, result: 'win', clearTimeMs: 60000, kills: 20, stars: [true, true, false], claimedDm: 500, coreKills: {} });
    await cloud.bootstrap();
    res = await cloud.uploadNow('start');
    const s8 = JSON.parse(localStorage.getItem('mo_v2_save'));
    check(res === 'reverted' && s8.stages[other.id]?.cleared && cloud.takeNotice()?.kind === 'other_device'
        && row("SELECT count(*) AS n FROM audit_flags WHERE rule = 'save.unexplained_change.v1'").n === flags1, '다른 기기에서 판을 깸 → 그 기록으로 다시 시작 · 부정 감사 없음', res);

    // --- 9) 모든 원장의 합 = 잔고 ---
    const sums = {};
    for (const l of w.sql('SELECT currency_delta FROM asset_ledger UNION ALL SELECT currency_delta FROM battle_logs')) for (const [k, v] of Object.entries(JSON.parse(l.currency_delta))) sums[k] = (sums[k] || 0) + v;
    const fin = server();
    check(sums.dark_matter === fin.dark_matter && sums.shards === fin.shards && (sums.cores || 0) === fin.cores, `원장 합 = 서버 잔고 (DM ${fin.dark_matter} · 조각 ${fin.shards} · 코어 ${fin.cores})`, { sums, fin: [fin.dark_matter, fin.shards, fin.cores] });
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().slice(-1500));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
