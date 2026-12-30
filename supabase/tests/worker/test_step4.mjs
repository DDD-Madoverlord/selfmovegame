// 4단계 검사 (D-180): 저장 올리기 PUT /v1/save — A안 검사(서버가 비용을 다시 계산)
//   node tests/worker/test_step4.mjs   (server 폴더에서)
// 게임 코드(progress.upgrade · confirmCart · buyResearch …)로 실제로 쓰고 cloudSave_v2.uploadNow로 올림 + 조작한 요청을 직접 보냄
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
    globalThis.madOverlordGoogleSignIn = async () => 'dev:saver:saver@example.com';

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
    const { installCloud } = await import('../../../js/engine_v2/authProvider_v2.js');
    const sc = await import('../../../js/engine_v2/rules/saveCheck_v2.js');
    const { PARTS_DB } = await import('../../../js/data/parts.js');
    const { SLOTS, partsOfCharacter } = await import('../../../js/engine_v2/roster_v2.js');
    const { isDropOnly } = await import('../../../js/engine_v2/sets_v2.js');
    const { RESEARCH } = await import('../../../js/engine_v2/growth_v2.js');

    installCloud();
    const r = await auth.linkGoogle();
    check(r.status === 'linked', '연동 (기준 = 서버 기록)');
    // 다시 시작 흉내: 받은 저장으로 진행을 다시 읽음
    delete progress.save; delete progress.saveSoon;
    progress.loaded = false; progress.owned = new Set();
    progress.init();
    const server = () => w.sql('SELECT revision, dark_matter, shards, spent_stars, equipment, growth FROM user_state')[0];
    let s0 = server();
    check(gameState.darkMatter === s0.dark_matter, `다시 시작 뒤 기기 DM = 서버 DM (${s0.dark_matter})`);

    // --- 1) 바뀐 것 없음 → 요청 안 함 ---
    check(await cloud.uploadNow('t') === 'same' && server().revision === s0.revision, '바뀐 것 없음 → 올리지 않음');

    // --- 2) 강화 (게임 코드) ---
    const id = Object.values(gameState.equippedParts).find(x => progress.upgradeCost(x) != null && progress.upgradeCost(x) <= gameState.darkMatter);
    const cost = progress.upgradeCost(id), lv0 = progress.levelOf(id);
    progress.upgrade(id);
    let res = await cloud.uploadNow('t');
    let s1 = server();
    check(res === 't' && s1.revision === s0.revision + 1 && s1.dark_matter === s0.dark_matter - cost && JSON.parse(s1.equipment).levels[id] === lv0 + 1,
        `강화 ${id} Lv${lv0}→${lv0 + 1}: 서버가 ${cost} DM을 계산해 차감 · 레벨 저장`, { res, s0: s0.dark_matter, s1: s1.dark_matter, cost });
    const led = w.sql("SELECT action, source, currency_delta FROM asset_ledger WHERE action = 'SAVE_SYNC'");
    check(led.length === 1 && JSON.parse(led[0].currency_delta).dark_matter === -cost, '원장 SAVE_SYNC 1행 (소모 기록)', led);

    // --- 3) 파츠 구매 (장바구니) → 옵션은 파츠마다 정해져 있어 기기와 서버가 같음 (D-200) ---
    const ch = progress.character;
    const buy = SLOTS.flatMap(slot => partsOfCharacter(ch, slot).map(p => ({ slot, p })))
        .find(({ p }) => p.id !== 'none' && !progress.owned.has(p.id) && !isDropOnly(p) && p.cost > 0 && p.cost <= gameState.darkMatter && !progress.tierLock(p));
    gameState.cartParts = { ...gameState.equippedParts, [buy.slot]: buy.p.id };
    const cr = progress.confirmCart();
    const devOpt = JSON.stringify(progress.options[buy.p.id] || []);
    s0 = server();
    res = await cloud.uploadNow('t');
    s1 = server();
    const sOpt = JSON.parse(s1.growth).options[buy.p.id] || [];
    check(cr.success && s1.dark_matter === s0.dark_matter - buy.p.cost && JSON.parse(s1.equipment).owned.includes(buy.p.id),
        `구매 ${buy.p.id}: ${buy.p.cost} DM 차감 · 보유 저장`, { cr, d: s0.dark_matter - s1.dark_matter });
    check(JSON.stringify(progress.options[buy.p.id] || []) === JSON.stringify(sOpt) && devOpt === JSON.stringify(sOpt), `옵션: 기기와 서버가 같은 고정 옵션 (${devOpt} = ${JSON.stringify(sOpt)})`);

    // --- 4) 계정 연구 (별) ---
    const rid = Object.keys(RESEARCH).find(k => progress.researchCost(k) != null && progress.researchCost(k) <= progress.availableStars());
    if (rid) {
        const stars = progress.researchCost(rid);
        progress.buyResearch(rid);
        s0 = server();
        await cloud.uploadNow('t');
        s1 = server();
        check(s1.spent_stars === s0.spent_stars + stars && JSON.parse(s1.growth).research[rid] === 1, `연구 ${rid}: 별 ${stars}개 사용 기록`);
    }

    // --- 5) 조작한 요청 (게임을 거치지 않고 API로) ---
    const base = JSON.parse(localStorage.getItem('mo_api_base'));
    const rev = () => server().revision;
    const put = async (body) => { try { return { ok: true, d: await api.api('PUT', '/v1/save', { body, auth: true }) }; } catch (e) { return { ok: false, code: e.code, v: e.detail?.violations }; } };
    const free = JSON.parse(JSON.stringify(base));
    const fid = [...progress.owned].find(p => p !== 'none' && progress.upgradeCost(p) != null);   // 아직 한도 아래인 파츠
    free.levels[fid] = progress.levelOf(fid) + 1;   // 비용 없이 강화
    let x = await put({ revision: rev(), requestKey: api.uuidv7(), rulesVersion: 1, gameData: sc.bundlesOf(free), spends: [] });
    check(!x.ok && x.code === 'SAVE_REJECTED' && x.v.some(v => v.reason === 'spends_mismatch'), `비용 신고 없이 강화(${fid}) → SAVE_REJECTED (신고 소모가 계산과 다름)`, x);
    const flags = w.sql("SELECT risk FROM audit_flags WHERE rule = 'save.unexplained_change.v1'");
    check(flags.length === 1, '감사 표시 save.unexplained_change.v1', flags);
    const lie = sc.checkSave(base, sc.mergeBundles(base, sc.bundlesOf(free)));
    x = await put({ revision: rev(), requestKey: api.uuidv7(), rulesVersion: 1, gameData: sc.bundlesOf(free), spends: lie.spends.map(s => ({ ...s, amount: Math.floor(s.amount / 2) })) });
    check(!x.ok && x.code === 'SAVE_REJECTED', '비용을 반만 신고 → SAVE_REJECTED', x.code);
    const stolen = JSON.parse(JSON.stringify(base));
    const drop = SLOTS.flatMap(sl => PARTS_DB[sl] || []).find(p => isDropOnly(p) && !progress.owned.has(p.id));
    stolen.owned.push(drop.id);
    const sv = sc.checkSave(base, sc.mergeBundles(base, sc.bundlesOf(stolen)));
    x = await put({ revision: rev(), requestKey: api.uuidv7(), rulesVersion: 1, gameData: sc.bundlesOf(stolen), spends: sv.spends });
    check(!x.ok && x.code === 'SAVE_REJECTED' && x.v.some(v => ['tier_locked', 'insufficient', 'not_craftable'].includes(v.reason)), `드랍 전용 파츠 끼워 넣기(${drop.id}) → 거부 (${x.v?.map(v => v.reason).join(',')})`);
    x = await put({ revision: rev(), requestKey: api.uuidv7(), rulesVersion: 1, gameData: { ...sc.bundlesOf(base), stages: {} }, spends: [] });
    check(!x.ok && x.code === 'INVALID_INPUT', '판 기록(stages)을 저장으로 → INVALID_INPUT', x.code);
    x = await put({ revision: rev(), requestKey: api.uuidv7(), rulesVersion: 1, gameData: { ...sc.bundlesOf(base), growth: { ...sc.bundlesOf(base).growth, shards: 9999 } }, spends: [] });
    check(!x.ok && x.code === 'INVALID_INPUT', '재화(조각)를 저장으로 → INVALID_INPUT', x.code);
    x = await put({ revision: rev(), requestKey: api.uuidv7(), rulesVersion: 99, gameData: sc.bundlesOf(base), spends: [] });
    check(!x.ok && x.code === 'UPDATE_REQUIRED', '받지 않는 규칙 버전 → UPDATE_REQUIRED', x.code);
    x = await put({ revision: rev() - 1, requestKey: api.uuidv7(), rulesVersion: 1, gameData: sc.bundlesOf(base), spends: [] });
    check(!x.ok && x.code === 'REVISION_CONFLICT', '옛 revision → REVISION_CONFLICT', x.code);
    // 같은 요청 다시 (응답을 못 받은 재시도): 소모가 있던 저장은 같은 결과
    const up = JSON.parse(JSON.stringify(base));
    const uid2 = Object.values(base.equipped).find(p => p !== id && progress.upgradeCost(p) != null && progress.upgradeCost(p) <= server().dark_matter);
    if (uid2) {
        up.levels[uid2] = progress.levelOf(uid2) + 1;
        const c2 = sc.checkSave(base, sc.mergeBundles(base, sc.bundlesOf(up)));
        const key = api.uuidv7(), body = { revision: rev(), requestKey: key, rulesVersion: 1, gameData: sc.bundlesOf(up), spends: c2.spends };
        const a1 = await put(body), dm1 = server().dark_matter;
        const a2 = await put(body);
        check(a1.ok && a2.ok && a2.d.retried && server().dark_matter === dm1, '같은 requestKey 재시도 → 처음 결과 · 두 번 차감 안 함', { a1: a1.code, a2: a2.code });
        // 기기 기준을 서버 기록으로 (직접 보낸 저장이 기기에 없으므로)
        await cloud.bootstrap();
        progress.levels[uid2] = up.levels[uid2];
    }

    // --- 6) 비용으로 설명되지 않는 기기 변화(공짜 파츠) → 서버가 거부 → 서버 기록으로 되돌림 (D-183, 자세한 검사는 test_step7) ---
    const r6 = server().revision;
    progress.grantPart(drop.id, null, () => 0);
    const p6 = cloud.pendingUpload();
    res = await cloud.uploadNow('t');
    check(p6 && p6.blocked && res === 'reverted' && server().revision === r6 && !JSON.parse(localStorage.getItem('mo_v2_save')).owned.includes(drop.id), '공짜 파츠 → 서버 기록 그대로 · 기기는 서버 기록으로', { p6: p6 && (p6.blocked || []).map(v => v.reason), res });

    // --- 7) CPU: 후반 저장으로 검사 시간 ---
    const late = JSON.parse(fixture('guest_late'));
    const { toServerState, fromServerState } = await import('../../../js/engine_v2/rules/saveShape_v2.js');
    const lp = fromServerState(toServerState(late));
    const ln = JSON.parse(JSON.stringify(lp));
    for (const p of Object.keys(ln.levels).slice(0, 5)) ln.levels[p] += 1;
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) sc.checkSave(lp, sc.mergeBundles(lp, sc.bundlesOf(ln)));
    const ms = (performance.now() - t0) / 20;
    // 등급 올리기: 지금 등급 한도까지 강화 + 등급 한 칸 → 강화비 + 승급 비용(조각 · DM · 승급석) · 옵션은 서버가 고정 표로 채움
    const { RulesState } = await import('../../../js/engine_v2/rules/rulesState_v2.js');
    const { gradeOf: gOf } = await import('../../../js/engine_v2/growth_v2.js');
    const rs = new RulesState(lp);
    const gid = [...rs.owned].find(p => p !== 'none' && rs.shardUpgradeCost(p));
    const gc = rs.shardUpgradeCost(gid);
    const gn = JSON.parse(JSON.stringify(lp));
    gn.levels[gid] = gc.needLevel; gn.grades[gid] = gc.grade;
    const rich = { ...lp, shards: 9999, dm: 9e6, stones: 999 };
    const gr = sc.checkSave(rich, sc.mergeBundles(rich, sc.bundlesOf(gn)));
    const want = gOf(gc.grade).options;
    check(gr.ok && gr.totals['GRADE_UP:shards'] === gc.shards && (gr.totals['GRADE_UP:dark_matter'] || 0) === gc.dm && (gr.totals['GRADE_UP:stones'] || 0) === gc.stones
        && (gr.result.options[gid] || []).length === want,
        `등급 올리기 ${gid} → ${gc.grade}: 조각 ${gc.shards} · DM ${gc.dm} · 승급석 ${gc.stones} + 강화비, 옵션 ${want}칸 서버가 채움`, { v: gr.violations, t: gr.totals });
    // 무작위이던 때의 기록 (D-200 이전): 서버 기록의 옵션이 표와 달라도 막지 않고 고정 옵션으로 바꿈. 기기가 지어낸 옵션은 쓰지 않음
    const oldRec = JSON.parse(JSON.stringify(rich)), fake = JSON.parse(JSON.stringify(gn));
    const { fixedOptionsOf } = await import('../../../js/engine_v2/partOptions_v2.js');
    const wantOpt = JSON.stringify(fixedOptionsOf(gid, want));
    oldRec.options = { [gid]: ['swift', 'healBlock'], ...Object.fromEntries([...rs.owned].filter(p => p !== gid && gOf(rs.gradeOf(p)).options).map(p => [p, ['reflectBlock']])) };
    fake.options = { [gid]: ['elite', 'elite', 'elite', 'elite'] };
    const gr3 = sc.checkSave(oldRec, sc.mergeBundles(oldRec, sc.bundlesOf(fake)));
    check(gr3.ok && JSON.stringify(gr3.result.options[gid]) === wantOpt && JSON.stringify(gr3.assignedOptions[gid]) === wantOpt,
        `예전 무작위 옵션 기록 · 지어낸 옵션 → 막지 않고 고정 옵션 ${wantOpt}으로`, { v: gr3.violations, o: gr3.result.options[gid] });
    gn.grades[gid] = gc.grade; gn.levels[gid] = Math.max(1, gc.needLevel - 1);
    const gr2 = sc.checkSave(rich, sc.mergeBundles(rich, sc.bundlesOf(gn)));
    check(!gr2.ok && gr2.violations.some(v => v.reason === 'need_level' || v.reason === 'level_down'), '등급 한도까지 강화 안 하고 등급만 올림 → 거부', gr2.violations);
    check(ms < 5, `후반 저장 검사 ${ms.toFixed(2)}ms (Worker CPU 10ms의 절반 아래)`);
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().slice(-1500));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
