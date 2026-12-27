// 9단계 검사 (D-186 · D-195): 대시보드가 알려 준 사람 · 권한 · 관리자 API · 환불 완료 처리 · 감사 · 게임 서버와 분리
//   node tests/worker/test_step9.mjs   (supabase 폴더에서)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startWorker, makeChecker, asAdmin, PROXY_SECRET, SERVER_DIR } from './harness.mjs';
import { seedSql } from './admin_seed.mjs';

const { check, done } = makeChecker();
const left = 86400000 - ((Date.now() + 9 * 3600000) % 86400000);
if (left < 240000) { console.log(`한국 0시가 지날 때까지 ${Math.ceil(left / 1000)}초 기다림`); await new Promise(r => setTimeout(r, left + 2000)); }
const game = await startWorker();
let admin = null, code = 1;
const ME = 'local-admin@localhost';
try {
    game.sqlFile(seedSql());
    admin = await startWorker({ config: 'wrangler.admin.jsonc', sharedState: game.state, ready: '/admin/v1/me', port: 9400 + Math.floor(Math.random() * 300) });
    let as = 'owner';
    const call = async (method, path, body, who = { 'test-role': as }) => {
        const r = await fetch(`${admin.base}/admin/v1${path}`, { method, headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...who }, body: body ? JSON.stringify(body) : undefined });
        const j = await r.json();
        return { status: r.status, ok: j.ok, d: j.data, code: j.error?.code, error: j.error, ready: r.headers.get('x-mo-ready') };
    };
    const get = p => call('GET', p), role = r => { as = r; }, one = q => game.sql(q)[0];
    let r;

    console.log('[1] 대시보드가 알려 준 사람 · 권한');
    role('viewer');
    const writes = [['PATCH', '/users/MO-000004/status', { status: 'banned', reason: '시험' }], ['PATCH', '/audits/AUD-0001', { status: 'normal', note: '근거' }], ['PATCH', '/refund-requests/REF-0001', { status: 'reviewing' }], ['PATCH', '/products/supply_small', { isActive: false }],
        ['PATCH', '/errors/ERR-0001', { status: 'resolved' }], ['PATCH', '/bug-reports/BUG-0001', { status: 'resolved' }], ['PUT', '/settings', { alerts: { auditHigh: { on: false } } }]];
    let res = []; for (const [m, p, b] of writes) res.push((await call(m, p, b)).status);
    check(res.every(s => s === 403), '보기만: 바꾸는 요청 7가지 모두 거부', res);
    const reads = ['/overview', '/notifications', '/users', '/users/MO-000001', '/users/MO-000001/history', '/payments/summary', '/payments', '/payments/PAY-000001', '/refund-requests', '/refund-requests/REF-0001', '/products', '/monitoring', '/errors/ERR-0001', '/bug-reports/BUG-0001', '/audits', '/audits/AUD-0001', '/economy', '/retention', '/settings', '/admin-actions'];
    res = []; for (const p of reads) for (const q of ['', '?period=today&platform=web', '?period=30&platform=android&q=100%25']) { const x = await get(p + q); if (!x.ok) res.push([p + q, x.error]); }
    check(!res.length, `보기만: 조회 ${reads.length}가지 × 조건 3가지 모두 됨`, res);
    role('operator');
    res = []; for (const i of [0, 3, 6]) res.push((await call(...writes[i])).status);
    check(res.every(s => s === 403), '처리 가능: 유저 상태 · 상품 · 알림은 거부', res);
    check(one('SELECT count(*) AS n FROM admin_actions').n === 0, '거부된 요청은 기록도 변화도 없음');
    const fake = o => ({ 'x-mo-proxy': PROXY_SECRET, 'x-mo-admin': typeof o === 'string' ? o : Buffer.from(JSON.stringify(o)).toString('base64url') }), raw = (h, p = '/admin/v1/overview', o = {}) => fetch(admin.fn + p, { ...o, headers: h }).then(x => x.status);
    res = [await raw({ 'x-mo-proxy': PROXY_SECRET })]; for (const o of ['%%%', { email: 'a@b.co' }, { email: 'a@b.co', role: 'admin' }, { email: 'a@b.co', role: 'constructor' }, { email: "a'b@c.d", role: 'owner' }, { role: 'owner' }, null]) res.push(await raw(fake(o)));
    check(res.every(s => s === 401) && await raw(fake({ email: 'a@b.co', role: 'viewer' })) === 200, '누구인지 없거나 모양이 틀리면 거부', res);
    check(await raw({ 'x-mo-admin': asAdmin('owner') }) === 404 && await raw({ 'x-mo-proxy': 'x'.repeat(44), 'x-mo-admin': asAdmin('owner') }) === 404, '대시보드의 비밀 값이 없으면 전체 권한이라고 해도 404');
    r = await get('/nothing'); check(r.status === 404 && r.ready === '1' && (await get('/me')).status === 404 && (await get('/admins')).status === 404 && (await call('POST', '/auth/login', {})).status === 404, '로그인 · 관리자 주소는 이제 없음 · 받아들인 요청은 표시를 붙임', r);
    const gameAdmin = await fetch(`${game.base}/admin/v1/me`);
    check(gameAdmin.status === 404, '게임 서버 주소에는 관리자 API가 없음');

    console.log('[2] 게임이 알려 주는 말 · 메뉴');
    r = await get('/profile'); const words = { ...r.d.labels.currency, ...Object.fromEntries(r.d.currencies.map(c => [c.id, c.name])) }, known = one(`SELECT string_agg(DISTINCT k, ',') AS k FROM asset_ledger, jsonb_object_keys(currency_delta::jsonb) k`).k.split(',');
    const codes = [...new Set(['src/routes', 'src/lib', '../js/engine_v2/rules'].flatMap(d => readdirSync(join(SERVER_DIR, d)).map(f => readFileSync(join(SERVER_DIR, d, f), 'utf8'))).join('\n').matchAll(/(?:reason|action|pay\()\s*:?\s*'([A-Z][A-Z_]+)'/g).map(m => m[1]))];
    check(r.ok && r.d.userPrefix === 'MO' && known.every(k => words[k]) && codes.length > 8 && codes.every(c => r.d.labels.action[c]), `재화 ${known.length}가지 · 서버가 쓰는 행동 코드 ${codes.length}가지에 모두 이름이 있음`, [known.filter(k => !words[k]), codes.filter(c => !r.d.labels.action[c]), codes]);
    const wallet = (await get('/users/MO-000001')).d.wallet; check(r.d.wallet.every(w => w.id in wallet) && r.d.wallet.length === Object.keys(wallet).length && (await Promise.all(r.d.currencies.map(c => get('/economy?currency=' + c.id)))).every(x => x.d.kpis), '잔고 · 경제 화면이 알려 준 재화와 맞음');

    console.log('[3] 운영 현황');
    r = await get('/overview?period=7');
    const k = r.d.kpis;
    check(k.dau.value === 66 && k.dau.deltaPct === 11.9 && k.newUsers.value === 6 + 24, '활성 유저: 오늘은 바로 세고 어제(59)와 비교 · 신규 7일 합', k);
    check(k.revenue.value === 9900 + 5500 + 3300 + 3300 && k.payingUsers.value === 3, '매출: 시험 결제 제외', [k.revenue, k.payingUsers]);
    check(r.d.trend.users.current.length === 7 && r.d.trend.users.current[6] === 66 && r.d.trend.users.previous[6] === 53, '추이: 7일 + 앞 7일', r.d.trend.users);
    check(r.d.retention.d1 === 40 && r.d.retention.d7 === 20 && r.d.topPayers[0].no === 'MO-000001' && r.d.topPayers[0].net === 15400 && r.d.topPayers.length === 3, '유지율 · 결제 상위', [r.d.retention, r.d.topPayers]);
    check(r.d.issues.map(i => i.kind).join() === 'payment,error,audit,refund' && r.d.alert.unfulfilled === 1, '확인이 필요한 항목 4가지', r.d.issues);
    r = await get('/overview?period=today');
    check(r.d.trend.users.labels.length === 24 && r.d.trend.users.current[0] === 66, '오늘: 시간별 추이', r.d.trend.users.current);
    check((await get('/overview?period=year')).status === 400 && (await get('/overview?platform=pc')).status === 400, '없는 기간 · 플랫폼 → 400');
    r = await get('/notifications'); check(r.d.items.length === 4 && r.d.navCounts.errors === 4 && r.d.navCounts.audits === 2 && r.d.navCounts.refunds === 3, '알림 · 메뉴 숫자', r.d);

    console.log('[4] 유저');
    r = await get('/users');
    check(r.d.items.length === 4 && r.d.total === 4 && r.d.items[0].net === 15400, '목록: 결제액 순', r.d.items.map(u => [u.no, u.net]));
    const found = async s => (await get('/users?q=' + encodeURIComponent(s))).d.items.map(u => u.no).join();
    check(await found('여우') === 'MO-000001' && await found('MO-000003') === 'MO-000003' && await found('3') === 'MO-000003' && await found('0%') === 'MO-000004' && await found("' OR 1=1 --") === '', '검색: 닉네임 · 번호 · %는 글자 그대로 · 따옴표');
    r = await get('/users?limit=3'); const r2 = await get('/users?limit=3&offset=3');
    check(r.d.hasMore && r.d.items.length === 3 && !r2.d.hasMore && r2.d.items.length === 1, '나눠 보기');
    r = await get('/users/MO-000001');
    check(r.d.linkedEmailMasked === 'pla***@example.com' && r.d.wallet.stars === 8 && r.d.lifetimeNet === 15400 && r.d.recent.map(x => x.type).join() === 'ledger,battle,ledger' && r.d.recent[0].spends['PART_UPGRADE:dark_matter'] === 120, '상세: 이메일 가림 · 잔고 · 최근 활동 순서', r.d);
    check((await get('/users/MO-000099')).status === 404 && (await get('/users/abc')).status === 400, '없는 유저 404 · 틀린 번호 400');

    console.log('[5] 결제 · 환불');
    r = await get('/payments/summary?period=7');
    check(r.d.revenue.value === 22000 && r.d.count.value === 4 && r.d.refund.value === 3300 && r.d.unfulfilled.value === 1 && r.d.refunds.total === 3 && r.d.refunds.pending === 3, '요약: 매출 · 환불(환불한 날 기준) · 미지급', r.d);
    r = await get('/payments?period=today');
    check(r.d.items.some(p => p.id === 'PAY-000004' && p.status === 'verified') && (await get('/payments?q=GPA.3')).d.items[0].id === 'PAY-000003', '미지급은 기간과 상관없이 · 주문번호 검색');
    r = await get('/refund-requests?period=today'); check(r.d.items.length === 3 && r.d.items.some(x => x.isTest), '안 끝난 요청은 40일 전 것도 보임');
    check((await call('PATCH', '/refund-requests/REF-0001', { status: 'refunded', usageState: 'unused_pending_reclaim' })).status === 400, '환불 완료에는 메모가 있어야 함');
    const body = { status: 'refunded', usageState: 'unused_pending_reclaim', adminNote: '콘솔에서 환불함' };
    const both = await Promise.all([1, 2, 3].map(() => call('PATCH', '/refund-requests/REF-0001', body)));
    let u = one("SELECT * FROM users WHERE id = '00000000-0000-4000-8000-000000000001'"), p = one('SELECT * FROM purchases WHERE id = 1');
    check(both.filter(x => x.ok).length >= 1 && u.refunded_total_krw === 9900 && p.status === 'refunded' && p.refund_amount_krw === 9900 && p.refund_source === 'admin' && p.reclaim_state === 'pending', '환불 완료 3번 동시에 → 합계는 한 번만', [both.map(x => x.code || 'ok'), u.refunded_total_krw]);
    check(one("SELECT count(*) AS n FROM admin_actions WHERE target_id = 'REF-0001' AND before_json ->> 'status' = 'received'").n === 1, "'접수 → 환불 완료' 이력은 한 번만");
    check(u.has_no_ads === 0 && u.pass_until > Date.now(), '광고 제거 권한은 꺼지고 패스는 그대로', [u.has_no_ads, u.pass_until]);
    check((await call('PATCH', '/refund-requests/REF-0001', { status: 'received' })).status === 409, '끝난 환불은 되돌릴 수 없음');
    r = await call('PATCH', '/refund-requests/REF-0002', { status: 'refunded', usageState: 'none_granted', adminNote: '미지급 환불' });
    check(r.ok && one("SELECT refunded_total_krw AS n FROM users WHERE id = '00000000-0000-4000-8000-000000000004'").n === 0 && one('SELECT reclaim_state AS s FROM purchases WHERE id = 4').s === 'none', '미지급 결제 환불 → 누적 결제액이 음수로 가지 않음', r);
    r = await call('PATCH', '/refund-requests/REF-0003', { status: 'refunded', usageState: 'reclaimed', adminNote: '시험' });
    check(r.ok && one("SELECT refunded_total_krw AS n FROM users WHERE id = '00000000-0000-4000-8000-000000000002'").n === 0, '시험 결제 환불 → 합계에 안 들어감');
    r = await get('/refund-requests/REF-0001'); check(r.d.paymentStatus === 'refunded' && r.d.history.length >= 1 && r.d.history[0].memo === '콘솔에서 환불함' && r.d.assignee === 'local-admin@localhost', '이력: 누가 · 메모', r.d.history);

    console.log('[6] 오류 · 제보 · 감사');
    r = await get('/monitoring?period=7');
    check(r.d.kpis.affectedUsers.value === 3 && r.d.kpis.events.value === 6 && r.d.kpis.crashFreePct.value === 98.48 && r.d.reports.open === 2 && r.d.items.length === 3, '지표 · 자동 오류와 제보를 한 목록에', r.d);
    check((await get('/monitoring?source=user')).d.items.every(x => x.source === 'user') && (await get('/monitoring?q=%EA%B2%8C%EC%8A%A4%ED%8A%B8')).d.items[0].reporter.nickname === '게스트 · abc123', '경로 고르기 · 게스트 제보자');
    r = await call('PATCH', '/bug-reports/BUG-0001', { status: 'investigating', severity: 'high', note: '재현됨' });
    check(r.ok && one('SELECT admin_note AS n, severity FROM bug_reports WHERE id = 1').n === '재현됨' && (await call('PATCH', '/errors/ERR-0001', { status: 'resolved' })).ok && (await call('PATCH', '/errors/ERR-0001', { status: 'banana' })).status === 400, '상태 · 심각도 · 메모');
    r = await get('/audits?period=today'); check(r.d.kpis.open === 2 && r.d.kpis.high === 1 && r.d.items.length === 2, '감사 목록 · 지표', r.d);
    check((await call('PATCH', '/audits/AUD-0001', { status: 'sanction_review' })).status === 400 && (await call('PATCH', '/audits/AUD-0001', { status: 'sanction_review', note: '20판 모두 3초' })).ok && one("SELECT status FROM users WHERE id = '00000000-0000-4000-8000-000000000003'").status === 'review', '근거가 있어야 제재 검토 → 유저는 검토 중');
    role('owner');
    check((await call('PATCH', '/users/MO-000003/status', { status: 'restricted' })).status === 400, '제한에는 이유가 있어야 함');
    r = await call('PATCH', '/users/MO-000003/status', { status: 'restricted', reason: '핵 사용' });
    check(r.ok && one('SELECT status FROM audit_flags WHERE id = 1').status === 'sanctioned' && (await get('/audits/AUD-0001')).d.userStatus === 'restricted', '이용 제한 → 감사도 제재 완료');

    console.log('[7] 경제 · 유지율 · 설정');
    r = await get('/economy?currency=dark_matter');
    const special = r.d.rows.find(x => x.path === '스페셜맵');
    check(r.d.kpis.earned.value === 10000 && r.d.kpis.spent.value === 5000 && r.d.kpis.spendRatio.value === 50 && r.d.kpis.earned.deltaPct === 100 && special.amount === 3000 && r.d.rows.some(x => x.paid), '획득 · 소모 · 경로 묶음 · 유료 구분', r.d);
    r = await get('/retention'); check(r.d.cohorts.length === 30 && r.d.cohorts[0].d1 === null && r.d.cohorts[8].d7 === 20, '유지율: 아직 안 지난 칸은 비어 있음', r.d.cohorts.slice(0, 2));
    r = await call('PUT', '/settings', { alerts: { unfulfilled: { on: false } } });
    check(r.ok && r.d.alerts.unfulfilled.on === false && r.d.alerts.unfulfilled.afterMinutes === 5 && r.d.alerts.auditHigh.on, '알림 끄기 (다른 값은 그대로)', r);
    await call('PUT', '/settings', { alerts: { auditHigh: { on: false }, errorSpike: { on: false } } });
    game.sql("UPDATE purchases SET status = 'verified', verified_at = 1 WHERE id = 3; UPDATE audit_flags SET status = 'open', risk = 'high' WHERE id = 2");
    r = await get('/notifications'); const ov = await get('/overview');
    check(r.d.items.length === 0 && ov.d.issues.length === 0 && ov.d.alert.unfulfilled === 0 && r.d.navCounts.audits === 1, '끈 알림은 종 · 첫 화면에 안 나옴 (메뉴 숫자는 그대로)', [r.d, ov.d.issues]);
    r = await call('PATCH', '/products/supply_small', { isActive: false });
    check(r.ok && (await get('/products')).d.items.find(x => x.id === 'supply_small').isActive === false, '상품 판매 중지');
    r = await get('/admin-actions');
    check(r.d.items[0].action === 'product.active' && r.d.items[0].before.isActive === true && r.d.items[0].actor === ME && r.d.items.some(a => a.action === 'user.status' && a.memo === '핵 사용'), '작업 이력: 전 · 후 · 메모', r.d.items.slice(0, 2));
    code = done() ? 1 : 0;
} catch (e) { console.error(e, (admin || game).log().slice(-2500)); } finally {
    if (admin) await admin.stop();
    await game.stop();
}
process.exit(code);
