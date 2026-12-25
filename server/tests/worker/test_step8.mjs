// 8단계 검사 (D-185): 활동 · 오류 · 버그 제보 · 구매 내역 · 환불 요청 · 자동 집계와 정리
//   node tests/worker/test_step8.mjs   (server 폴더에서)
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker } from './harness.mjs';
import { kstDayKey, kstWeekKey } from '../../../js/engine_v2/kstTime_v2.js';

const { check, done } = makeChecker();
const fixture = name => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
// 날짜를 세는 검사라 도중에 한국 0시가 지나면 '오늘'이 바뀜 → 0시 4분 전부터는 지난 뒤에 시작
const left = 86400000 - ((Date.now() + 9 * 3600000) % 86400000);
if (left < 240000) { console.log(`한국 0시가 지날 때까지 ${Math.ceil(left / 1000)}초 기다림`); await new Promise(r => setTimeout(r, left + 2000)); }
const w = await startWorker();
let code = 1, seq = 0;
const v7 = (now = Date.now()) => {
    const b = crypto.getRandomValues(new Uint8Array(16)); let t = Math.floor(now);
    for (let i = 5; i >= 0; i--) { b[i] = t % 256; t = Math.floor(t / 256); }
    b[6] = (b[6] & 0x0f) | 0x70; b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
async function call(method, path, body, { token, install = 'install-guest-1', platform = 'web', ip = `10.0.0.${++seq % 250}`, version = '2.1.0' } = {}) {
    const r = await fetch(w.base + path, { method, headers: { 'content-type': 'application/json', ...(install ? { 'x-install-id': install } : {}), 'x-platform': platform, 'x-app-version': version, 'cf-connecting-ip': ip,
        ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json();
    return { status: r.status, ok: j.ok, d: j.data, code: j.error?.code, error: j.error };
}
const one = q => w.sql(q)[0];
const cron = async (at = Date.now()) => { const r = await fetch(`${w.base}/cdn-cgi/handler/scheduled?cron=${encodeURIComponent('*/10 * * * *')}&time=${at}`); await new Promise(x => setTimeout(x, 200)); return r.status; };
const stat = (day, metric, platform = 'all') => one(`SELECT value FROM stats_daily WHERE day = '${day}' AND metric = '${metric}' AND platform = '${platform}'`)?.value;
try {
    await import('../../../tools/tests/node/shim.mjs');
    const today = kstDayKey(Date.now()), dayAgo = n => kstDayKey(Date.now() - n * 86400000);

    console.log('[1] 활동');
    let r = await call('POST', '/v1/events', { kind: 'start', sessionId: 's1', attribution: { utm_source: 'tiktok', junk: 'x' } }, { install: null });
    check(!r.ok && r.code === 'INVALID_INPUT', '기기 번호 없는 호출 → 거부');
    r = await call('POST', '/v1/events', { kind: 'start', sessionId: 's1', attribution: { utm_source: 'tiktok', junk: 'x' } });
    const inst = one("SELECT * FROM installs WHERE install_id = 'install-guest-1'");
    check(r.ok && inst.first_day === today && inst.first_version === '2.1.0' && inst.attribution === '{"utm_source":"tiktok"}', '게스트 첫 실행 → 기기 · 유입 정보(정해진 것만)', inst);
    await call('POST', '/v1/events', { kind: 'end', sessionId: 's1', playSec: 600, counts: { stage_start: 5 } });
    await call('POST', '/v1/events', { kind: 'start', sessionId: 's2' });
    await call('POST', '/v1/events', { kind: 'end', sessionId: 's2', playSec: 999999999 });
    let act = one("SELECT * FROM daily_activity WHERE install_id = 'install-guest-1'");
    check(act.sessions === 2 && act.play_sec === 600 + 6 * 3600 && act.hours_mask > 0 && act.user_id === null, '하루 1행: 세션 2번 · 플레이 시간(한 번에 6시간까지)', act);

    console.log('[2] 오류');
    const err = (n, extra = {}) => ({ message: `Cannot read properties of undefined (reading 'x${n}')`, stack: `TypeError: x\n at tick (/js/engine_v2/battle_v2.js:${600 + n}:12)`, at: `/js/engine_v2/battle_v2.js:${600 + n}:12`, screen: 'battle', where: 'error', count: 1, ...extra });
    r = await call('POST', '/v1/errors', { sessionId: 's2', device: 'Android 14 · SM-S911N', errors: [err(1, { count: 3 }), err(2), { message: '다른 오류', where: 'promise' }, null, { message: '' }] });
    let gs = w.sql('SELECT * FROM error_groups ORDER BY id');
    check(r.ok && gs.length === 2 && gs[0].event_count === 4 && gs[0].affected_count === 1 && gs[0].severity === 'medium', '숫자만 다른 같은 오류는 한 묶음 (4건) · 다른 오류는 따로', gs.map(g => [g.title, g.event_count]));
    for (let i = 0; i < 7; i++) await call('POST', '/v1/errors', { errors: [err(1)] });
    check(one(`SELECT count(*) AS n FROM error_events WHERE group_id = ${gs[0].id}`).n === 5 && one(`SELECT event_count AS n FROM error_groups WHERE id = ${gs[0].id}`).n === 11, '표본은 묶음마다 하루 5건, 건수는 모두 셈');
    w.sql(`UPDATE error_groups SET status = 'resolved' WHERE id = ${gs[0].id}`);
    await call('POST', '/v1/errors', { errors: [err(1, { fatal: true, message: err(1).message })], fatalSession: true }, { install: 'install-guest-2', platform: 'app' });
    gs = w.sql('SELECT * FROM error_groups ORDER BY id');
    const fatal = gs.find(g => g.code === 'CLIENT_FATAL') || gs[0];
    check(gs.some(g => g.is_fatal === 1 && g.severity === 'high'), '게임이 멈춘 오류 → 심각도 높음', gs.map(g => [g.code, g.severity]));
    await call('POST', '/v1/errors', { errors: [err(1)] }, { install: 'install-guest-3', platform: 'app' });
    const g0 = one(`SELECT * FROM error_groups WHERE id = ${gs[0].id}`);
    check(g0.affected_count === 2 && g0.status === 'new' && g0.last_platform === 'android', '다른 기기에서 또 → 영향 2명 · 해결됨이 다시 "확인 필요"로', g0);
    act = one("SELECT * FROM daily_activity WHERE install_id = 'install-guest-2'");
    check(act.fatal_sessions === 1 && act.error_count === 1 && act.sessions === 0, '충돌한 세션 · 오류 수가 활동에', act);
    r = await call('POST', '/v1/errors', { errors: Array.from({ length: 50 }, (_, i) => ({ message: `종류 ${String.fromCharCode(97 + i % 26)}${String.fromCharCode(97 + Math.floor(i / 26))}` })) });
    check(r.ok && r.d.accepted === 10, '한 번에 서로 다른 오류 10개까지 (쿼리 한도)', r.d || r.error);

    console.log('[3] 버그 제보');
    const bug = { title: '보스전에서 멈춤', description: '2-B 보스가 나올 때 화면이 멈춰요', steps: ['2-B 출격', '보스 등장', ''], expected: '전투가 이어짐', frequency: 'often', device: 'SM-S911N', lastError: err(1) };
    r = await call('POST', '/v1/reports/bug', bug);
    const b0 = one('SELECT * FROM bug_reports');
    check(r.ok && /^BUG-\d{4}$/.test(r.d.id) && b0.user_id === null && b0.steps === '["2-B 출격","보스 등장"]' && b0.related_error_id === gs[0].id, `게스트 제보 ${r.d?.id} · 마지막 오류 묶음과 연결`, b0);
    r = await call('POST', '/v1/reports/bug', bug);
    check(r.ok && r.d.retried && one('SELECT count(*) AS n FROM bug_reports').n === 1, '같은 제보를 두 번 → 한 건');
    check((await call('POST', '/v1/reports/bug', { title: 'x', description: '짧음' })).error?.field === 'title', '제목이 너무 짧음 → 안내');
    for (let i = 0; i < 4; i++) await call('POST', '/v1/reports/bug', { ...bug, title: `제보 ${i}` });
    check((await call('POST', '/v1/reports/bug', { ...bug, title: '여섯 번째' })).code === 'LIMIT_REACHED', '하루 5건 넘음 → 안내');
    let blocked = 0;
    for (let i = 0; i < 40; i++) if ((await call('POST', '/v1/events', { kind: 'end', playSec: 0 }, { ip: '9.9.9.9', install: 'install-spam-01' })).status === 429) blocked++;
    check(blocked > 0, `같은 곳에서 1분에 30번 넘게 → 막음 (40번 중 ${blocked}번)`);

    console.log('[4] 구매 내역 · 환불 요청');
    const g = await call('POST', '/v1/auth/google', { idToken: 'dev:step8:step8@example.com' });
    const L = await call('POST', '/v1/auth/link', { linkToken: g.d.linkToken, requestKey: v7(), save: fixture('guest_mid') }, { install: 'install-user-1' });
    const me = { token: L.d.session.accessToken, install: 'install-user-1' }, uid = one('SELECT id FROM users').id;
    await call('POST', '/v1/iap/mock/verify', { requestKey: v7(), productId: 'supply_small', orderId: 'mock-step8-order' }, me);
    r = await call('GET', '/v1/purchases', undefined, me);
    const it = r.d?.items?.[0];
    check(r.ok && it.id === 'PAY-000001' && it.name === '소형 보급' && it.amountKRW === 1500 && it.isTest && it.canRequestRefund && it.refund === null, '구매 내역 1건', it);
    check((await call('GET', '/v1/purchases')).status === 401, '로그인 없이 구매 내역 → 401');
    r = await call('POST', '/v1/refund-requests', { requestKey: v7(), purchaseId: 'PAY-000001', reason: 'other', message: '' }, me);
    check(r.error?.field === 'message', '기타 사유에 내용이 없음 → 안내', r.error);
    const reqs = await Promise.all([1, 2, 3].map(() => call('POST', '/v1/refund-requests', { requestKey: v7(), purchaseId: 'PAY-000001', reason: 'mistake', message: '잘못 눌렀어요' }, me)));
    const rf = w.sql('SELECT * FROM refund_requests');
    check(rf.length === 1 && reqs.every(x => x.ok && x.d.id === 'REF-0001') && rf[0].usage_state === 'checking' && rf[0].status === 'received', '환불 요청: 동시에 세 번 눌러도 한 건 · 지급 기록이 있어 "확인 중"', rf);
    r = await call('GET', '/v1/purchases', undefined, me);
    check(r.d.items[0].refund?.status === 'received' && !r.d.items[0].canRequestRefund, '구매 내역에 요청 상태가 보임');
    const g2 = await call('POST', '/v1/auth/google', { idToken: 'dev:other:other@example.com' });
    const O = await call('POST', '/v1/auth/link', { linkToken: g2.d.linkToken, requestKey: v7(), save: fixture('guest_mid') }, { install: 'install-user-2' });
    r = await call('POST', '/v1/refund-requests', { requestKey: v7(), purchaseId: 'PAY-000001', reason: 'mistake' }, { token: O.d.session.accessToken, install: 'install-user-2' });
    check(r.status === 404, '남의 구매는 환불 요청 못 함', r.code);
    w.sql(`INSERT INTO purchases (user_id, platform, store, product_id, order_id, amount_krw, status, created_at, updated_at, day) VALUES ('${uid}', 'web', 'mock', 'supply_medium', 'unpaid-1', 4400, 'verified', 1, 1, '2026-01-01')`);
    r = await call('POST', '/v1/refund-requests', { requestKey: v7(), purchaseId: 'PAY-000002', reason: 'not_received' }, me);
    check(r.ok && one("SELECT usage_state AS u FROM refund_requests WHERE purchase_id = 2").u === 'none_granted', '지급 안 된 구매 → "지급 이력 없음"으로 접수', r.error);

    console.log('[5] 1시간 집계');
    const win = await call('POST', '/v1/battle/settle', { requestKey: v7(), stageId: '1-1', difficulty: 'normal', character: 'mech', result: 'win', clearTimeMs: 60000, kills: 20, stars: [true, true, true], claimedDm: 300, coreKills: {} }, me);
    const boot = await call('GET', '/v1/bootstrap', undefined, me);
    const sc = await import('../../../js/engine_v2/rules/saveCheck_v2.js');
    const { RulesState } = await import('../../../js/engine_v2/rules/rulesState_v2.js');
    const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js'); const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
    registerAllSets2(); registerV2Parts();
    const s0 = boot.d.save, rules = new RulesState(s0), pid = [...rules.owned].find(p => p !== 'none' && rules.upgradeCost(p) != null && rules.upgradeCost(p) < s0.dm), cost = rules.upgradeCost(pid);
    const s1 = structuredClone(s0); s1.levels[pid] = rules.levelOf(pid) + 1;
    r = await call('PUT', '/v1/save', { revision: boot.d.revision, requestKey: v7(), rulesVersion: 1, gameData: sc.bundlesOf(s1), spends: [{ reason: 'PART_UPGRADE', currency: 'dark_matter', amount: cost }] }, me);
    check(win.ok && r.ok, '준비: 판 1번 · 강화 1번', r.error || win.error);
    await call('POST', '/v1/events', { kind: 'start' }, { ...me, platform: 'app' });
    w.sql(`UPDATE admin_settings SET value = '{}' WHERE key = 'cron.state'`);
    w.sql(`INSERT INTO admin_settings (key, value, updated_at) VALUES ('cron.state', '{"hourlyAt":0,"day":"${today}","step":0}', 0) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
    check(await cron() === 200, '예약 실행');
    const eco = (reason, cur = 'dark_matter') => one(`SELECT sum(amount) AS a, max(direction) AS d, max(is_paid) AS p FROM stats_economy_daily WHERE reason = '${reason}' AND currency = '${cur}'`);
    check(eco('BATTLE_STAGE').a === win.d.granted.totalDm && eco('IAP_GRANT').a === 3000 && eco('IAP_GRANT').p === 1 && eco('LINK_REWARD').a === 10000, '경제 표: 판 보상 · 결제 지급(유료) · 연동 보상', [eco('BATTLE_STAGE'), eco('IAP_GRANT'), eco('LINK_REWARD')]);
    check(eco('PART_UPGRADE').a === cost && eco('PART_UPGRADE').d === 'spend' && !eco('SAVE_SYNC').a && !eco('MIGRATION').a, `저장 올리기는 소모 경로로 나눠서 (강화 ${cost}) · 연동 때 옮긴 잔고는 획득으로 안 침`);
    check(stat(today, 'dau') >= 4 && stat(today, 'dau', 'android') === 3 && stat(today, 'new_accounts') === 2 && stat(today, 'revenue_krw') === 0 && stat(today, 'fatal_sessions') === 1, '하루 지표: 활성 · 새 계정 · 시험 결제는 매출 0', { dau: stat(today, 'dau'), a: stat(today, 'dau', 'android'), n: stat(today, 'new_accounts') });
    const before = JSON.stringify(w.sql('SELECT * FROM stats_economy_daily ORDER BY reason, currency'));
    w.sql(`UPDATE admin_settings SET value = json_set(value, '$.hourlyAt', 0) WHERE key = 'cron.state'`);
    await cron();
    check(JSON.stringify(w.sql('SELECT * FROM stats_economy_daily ORDER BY reason, currency')) === before, '다시 실행해도 두 번 더하지 않음');

    console.log('[6] 알림');
    w.sql(`UPDATE purchases SET is_test = 0, verified_at = 1 WHERE order_id = 'unpaid-1'`);
    w.sql(`INSERT INTO error_group_installs (group_id, install_id, first_at) SELECT ${gs[0].id}, 'spike-' || value, ${Date.now()} FROM json_each('${JSON.stringify(Array.from({ length: 25 }, (_, i) => i))}')`);
    await cron();
    const al = JSON.parse(one("SELECT value FROM admin_settings WHERE key = 'state.alerts'").value);
    check(al.unfulfilled === 1 && al.errorSpikes.length === 1 && al.errorSpikes[0].affected >= 25, '돈은 냈는데 못 받은 결제 1건 · 급증한 오류 1개', al);

    console.log('[7] 하루 집계 · 잔고 검사 · 정리');
    // 어제 · 8일 전 · 31일 전 가입한 기기들
    const coh = (n, id, days) => { w.sql(`INSERT INTO installs (install_id, first_seen_at, first_day, platform, last_seen_at) VALUES ('${id}', 0, '${dayAgo(n)}', 'web', 0)`);
        for (const d of days) w.sql(`INSERT INTO daily_activity (day, install_id, platform, sessions, first_at, last_at) VALUES ('${dayAgo(n - d)}', '${id}', 'web', 1, 0, 0)`); };
    coh(8, 'co-a', [0, 1, 7]); coh(8, 'co-b', [0, 1]); coh(8, 'co-c', [0]); coh(1, 'co-d', [0]);
    w.sql(`INSERT INTO daily_activity (day, install_id, platform, sessions, first_at, last_at) VALUES ('${dayAgo(500)}', 'old', 'web', 1, 0, 0)`);
    w.sql(`INSERT INTO save_snapshots (user_id, reason, payload, created_at, expires_at) VALUES ('${uid}', 'guest_upload', '{}', 0, 1)`);
    w.sql(`INSERT INTO battle_logs (user_id, request_key, mode, result, clear_time_ms, created_at, day) VALUES ('${uid}', 'old-battle', 'stage', 'lose', 1, 1, '2026-01-01')`);
    const daily = async () => { w.sql(`UPDATE admin_settings SET value = json_set(value, '$.day', 'x', '$.step', 0) WHERE key = 'cron.state'`); const at = Date.parse(`${today}T12:00:00+09:00`); for (let i = 0; i < 4; i++) await cron(at); };
    await daily();
    const rt = one(`SELECT * FROM stats_retention WHERE cohort_day = '${dayAgo(8)}' AND platform = 'all'`), rt1 = one(`SELECT * FROM stats_retention WHERE cohort_day = '${dayAgo(1)}' AND platform = 'all'`);
    check(rt?.cohort_size === 3 && Math.abs(rt.d1 - 0.6667) < 0.001 && Math.abs(rt.d7 - 0.3333) < 0.001 && rt.d30 === null, '유지율: 8일 전 가입 3명 → D1 66.7% · D7 33.3% · D30 집계 중', rt);
    check(rt1?.cohort_size === 1 && rt1.d1 === null, '어제 가입 → D1은 오늘이 끝나야 함', rt1);
    check(w.sql('SELECT * FROM balance_checkpoints').length === 2 && JSON.parse(one("SELECT value FROM admin_settings WHERE key = 'cron.checkpoint'").value).lastWeek === kstWeekKey(Date.now()), '이번 주 잔고 스냅샷 (유저 2명)');
    check(!one("SELECT 1 AS x FROM daily_activity WHERE install_id = 'old'") && !one("SELECT 1 AS x FROM save_snapshots WHERE expires_at = 1"), '보관 기간이 지난 활동 · 저장 사본 삭제');
    check(!!one("SELECT 1 AS x FROM battle_logs WHERE request_key = 'old-battle'"), '판 기록은 파일 보관이 준비되기 전에는 지우지 않음');
    check(one("SELECT count(*) AS n FROM admin_actions WHERE action = 'cron.daily'").n === 1, '작업 이력 1줄');
    // 정상 플레이 → 잔고 검사에 안 걸림 (판 · 저장 · 상점 · 방치 · 기록 고르기까지)
    w.sql(`UPDATE users SET created_at = created_at - 7200000`);
    const nextStage = JSON.parse(one(`SELECT stages FROM user_state WHERE user_id = '${uid}'`).stages).normal;
    const { STAGES } = await import('../../../js/engine_v2/stages_v2.js');
    const front = STAGES.find(s => !nextStage[s.id]?.cleared);
    const w2 = await call('POST', '/v1/battle/settle', { requestKey: v7(), stageId: front.id, difficulty: 'normal', character: 'mech', result: 'win', clearTimeMs: 60000, kills: 30, stars: [true, true, true], claimedDm: 400, coreKills: { elite: 2, boss: 0 } }, me);
    check(w2.ok && w2.d.stage.newStars === 3, `준비: 새 판 ${front.id} 별 3개`, w2.error);
    await call('POST', '/v1/iap/mock/verify', { requestKey: v7(), productId: 'weekly_pass_7d', orderId: 'mock-step8-pass' }, me);
    await call('POST', '/v1/pass/claim', { requestKey: v7() }, me);
    const gg = await call('POST', '/v1/auth/google', { idToken: 'dev:other:other@example.com' });
    const ch = await call('POST', '/v1/auth/choose', { linkToken: gg.d.linkToken, requestKey: v7(), side: 'device', save: { ...fixture('guest_mid'), dm: 1234 } }, { install: 'install-user-2' });
    check(ch.ok && ch.d.wallet.dm === 1234, '준비: 다른 계정은 기기 기록으로 덮음');
    await daily();
    let mm = w.sql("SELECT * FROM audit_flags WHERE rule = 'economy.balance_mismatch.v1'");
    check(mm.length === 0, '정상 플레이(판 · 새 별 · 결제 · 패스 · 기록 고르기)는 잔고 검사에 안 걸림', mm.map(m => [m.observed, m.expected]));
    w.sql(`UPDATE user_state SET dark_matter = dark_matter + 777, updated_at = ${Date.now()} WHERE user_id = '${uid}'`);
    await daily(); await daily();
    mm = w.sql("SELECT * FROM audit_flags WHERE rule = 'economy.balance_mismatch.v1'");
    check(mm.length === 1 && mm[0].observed_value - mm[0].threshold_value === 777 && mm[0].risk === 'high', '기록 없이 잔고만 777 늘어남 → 고위험 감사 1건 (다음 날 또 쌓이지 않음)', mm.map(m => [m.observed, m.expected]));

    check(!one("SELECT 1 AS x FROM error_groups WHERE source = 'server'"), '여기까지 자동 작업 · API에서 서버 오류 없음', w.sql("SELECT title FROM error_groups WHERE source = 'server'"));
    console.log('[8] 서버 오류도 모니터링에');
    w.sql('ALTER TABLE products RENAME TO products_x');
    const boom = await call('GET', '/v1/shop/products', undefined, me);
    await new Promise(x => setTimeout(x, 400));
    w.sql('ALTER TABLE products_x RENAME TO products');
    const se = one("SELECT g.*, (SELECT endpoint FROM error_events e WHERE e.group_id = g.id) AS ep FROM error_groups g WHERE source = 'server' ORDER BY id DESC LIMIT 1");
    check(boom.status === 500 && se && se.ep === 'GET /v1/shop/products', '서버에서 난 오류 → 오류 묶음(server) · 주소', se);
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().split('\n').filter(l => /rror/.test(l)).slice(-15).join('\n'));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
