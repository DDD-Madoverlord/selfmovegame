// 9단계 검사 (D-186 · D-187): 관리자 로그인 · 비밀번호 · 역할 · 관리자 API · 환불 완료 처리 · 감사 · 게임 서버와 분리
//   node tests/worker/test_step9.mjs   (server 폴더에서)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startWorker, makeChecker, SERVER_DIR, PROXY_SECRET } from './harness.mjs';
import { seedSql, SETUP_CODE } from './admin_seed.mjs';

const { check, done } = makeChecker();
const left = 86400000 - ((Date.now() + 9 * 3600000) % 86400000);
if (left < 240000) { console.log(`한국 0시가 지날 때까지 ${Math.ceil(left / 1000)}초 기다림`); await new Promise(r => setTimeout(r, left + 2000)); }
const game = await startWorker();
let admin = null, open = null, code = 1;
// 화면(key.js)과 같은 계산으로 비밀번호를 바꿈
const { adminKey, passwordProblem } = new Function(`${readFileSync(join(SERVER_DIR, '../admin-dashboard-v2/dist/key.js'), 'utf8')}; return { adminKey, passwordProblem };`)();
const ME = 'local-admin@localhost', PW = '파란 고래가 춤춘다 77';
try {
    game.sqlFile(seedSql());
    admin = await startWorker({ config: 'wrangler.admin.jsonc', sharedState: game.state, ready: '/admin/v1/me', port: 9400 + Math.floor(Math.random() * 300) });
    let cookie = '', ip = 1;
    const call = async (method, path, body, headers = { 'x-admin': '1' }, jar = cookie) => {
        const r = await fetch(`${admin.base}/admin/v1${path}`, { method, headers: { ...(body ? { 'content-type': 'application/json' } : {}), 'cf-connecting-ip': `10.9.0.${ip}`, ...(jar ? { cookie: jar } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
        const j = await r.json();
        return { status: r.status, ok: j.ok, d: j.data, code: j.error?.code, error: j.error, set: r.headers.get('set-cookie') || '' };
    };
    const get = p => call('GET', p), role = r => game.sql(`UPDATE admins SET role = '${r}' WHERE email = 'local-admin@localhost'`), one = q => game.sql(q)[0];
    let r;

    console.log('[0] 비밀번호 · 로그인');
    const key = await adminKey(ME, PW), jarOf = x => x.set.split(';')[0];
    check(key.length === 64 && key !== await adminKey(ME, PW + ' ') && key === await adminKey(' Local-Admin@LOCALHOST', PW), '비밀번호 → 보낼 값: 이메일 대소문자 · 앞뒤 빈칸은 무시, 비밀번호는 그대로');
    check(passwordProblem(ME, 'short', 'short') && passwordProblem(ME, 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa') && passwordProblem(ME, 'xx-local-admin-xx', 'xx-local-admin-xx') && passwordProblem(ME, PW, PW + '1') && !passwordProblem(ME, PW, PW), '쉬운 비밀번호는 화면에서 막음');
    r = await get('/me'); check(r.status === 401 && (await call('POST', '/auth/login', { email: ME, key })).status === 401, '로그인 전 · 비밀번호를 정하기 전 → 막음', r);
    ip++;
    check((await call('POST', '/auth/setup', { email: ME, code: 'wrong-code-0123456789abcdef', key })).code === 'SETUP_EXPIRED', '틀린 링크 → 막음');
    const twice = await Promise.all([1, 2].map(() => call('POST', '/auth/setup', { email: ME, code: SETUP_CODE, key })));
    check(twice.filter(x => x.ok).length === 1, '비밀번호 정하기 링크는 동시에 눌러도 한 번만', twice.map(x => x.code || 'ok'));
    r = twice.find(x => x.ok); cookie = jarOf(r);
    check(/HttpOnly/.test(r.set) && /SameSite=Strict/.test(r.set) && /Max-Age=43200/.test(r.set), '쿠키: 스크립트가 못 읽음 · 다른 사이트에서 안 붙음 · 12시간', r.set);
    const stored = one(`SELECT password_hash AS p, setup_hash AS s FROM admins WHERE email = '${ME}'`), sess = one('SELECT token_hash AS t FROM admin_sessions');
    check(stored.p && stored.p !== key && !stored.s && !cookie.includes(sess.t), 'DB에는 비밀번호 값도 쿠키 값도 그대로 있지 않음');
    ip++;
    r = await call('POST', '/auth/login', { email: ME.toUpperCase(), key }, undefined, ''); const jar2 = jarOf(r);
    check(r.ok && (await call('GET', '/me', null, {}, jar2)).ok, '로그인 → 다른 기기에서도 됨');
    const bad = await adminKey(ME, 'wrong password 1234'), wrong = [await call('POST', '/auth/login', { email: ME, key: bad }), await call('POST', '/auth/login', { email: 'nobody@example.com', key })];
    check(wrong.every(x => x.status === 401 && x.error.message === wrong[0].error.message), '비밀번호가 틀려도 없는 계정이어도 같은 답');
    ip++;
    let many = await Promise.all(Array.from({ length: 9 }, () => call('POST', '/auth/login', { email: ME, key: bad })));
    check(many.filter(x => x.status === 401).length === 5 && many.filter(x => x.status === 429).length === 4 && (await call('POST', '/auth/login', { email: ME, key })).status === 429, '동시에 9번 틀림 → 5번까지만 받고 그 주소는 15분 막음 (맞는 비밀번호도)', many.map(x => x.status));
    ip++;
    check((await call('POST', '/auth/login', { email: ME, key }, undefined, '')).ok, '다른 주소의 진짜 관리자는 계속 로그인됨');
    ip++;
    check((await call('POST', '/auth/login', { email: ME, key }, {}, '')).status === 403 && (await call('POST', '/auth/login', { email: ME, key }, { 'x-admin': '1', origin: 'https://evil.example' }, '')).status === 403, '다른 사이트에서 보낸 로그인 → 거부');
    const PW2 = '초록 거북이 88 마리', key2 = await adminKey(ME, PW2);
    check((await call('POST', '/auth/password', { key: bad, next: key2 })).code === 'WRONG_LOGIN', '비밀번호 바꾸기: 지금 비밀번호가 틀리면 안 됨');
    r = await call('POST', '/auth/password', { key, next: key2 }); const old = cookie; cookie = jarOf(r);
    check(r.ok && (await get('/me')).ok && !(await call('GET', '/me', null, {}, old)).ok && !(await call('GET', '/me', null, {}, jar2)).ok, '비밀번호를 바꾸면 다른 로그인은 모두 풀림');
    r = await call('POST', '/auth/login', { email: ME, key: key2 }, undefined, ''); const jar3 = jarOf(r);
    r = await call('POST', '/auth/logout', {}, undefined, jar3);
    check(r.ok && /Max-Age=0/.test(r.set) && (await call('GET', '/me', null, {}, jar3)).status === 401 && (await get('/me')).ok, '로그아웃 → 그 기기만 풀림');
    game.sql('UPDATE admin_sessions SET expires_at = 1'); check((await get('/me')).status === 401, '시간이 지난 로그인 → 다시 로그인');
    game.sql(`UPDATE admin_sessions SET expires_at = ${Date.now() + 3600000}`);
    game.sql("DELETE FROM admin_actions");

    console.log('[1] 로그인 · 역할');
    r = await get('/me');
    check(r.ok && r.d.role === 'owner' && r.d.environment === 'dev' && r.d.name === '홍길동', '등록된 관리자 → 역할', r);
    game.sql("UPDATE admins SET is_active = 0"); r = await get('/overview');
    check(r.status === 401, '꺼진 관리자 → 로그인돼 있어도 바로 막힘', r);
    game.sql("UPDATE admins SET is_active = 1");
    role('viewer');
    const writes = [['PATCH', '/users/MO-000004/status', { status: 'banned', reason: '시험' }], ['PATCH', '/audits/AUD-0001', { status: 'normal', note: '근거' }], ['PATCH', '/refund-requests/REF-0001', { status: 'reviewing' }], ['PATCH', '/products/supply_small', { isActive: false }],
        ['PATCH', '/errors/ERR-0001', { status: 'resolved' }], ['PATCH', '/bug-reports/BUG-0001', { status: 'resolved' }], ['PUT', '/settings', { alerts: { auditHigh: { on: false } } }], ['PUT', '/admins', { email: 'a@b.co', name: 'a', role: 'owner' }], ['GET', '/admins']];
    let res = []; for (const [m, p, b] of writes) res.push((await call(m, p, b)).status);
    check(res.every(s => s === 403), '보기만: 바꾸는 요청 9가지 모두 거부', res);
    const reads = ['/overview', '/notifications', '/users', '/users/MO-000001', '/users/MO-000001/history', '/payments/summary', '/payments', '/payments/PAY-000001', '/refund-requests', '/refund-requests/REF-0001', '/products', '/monitoring', '/errors/ERR-0001', '/bug-reports/BUG-0001', '/audits', '/audits/AUD-0001', '/economy', '/retention', '/settings', '/admin-actions'];
    res = []; for (const p of reads) for (const q of ['', '?period=today&platform=web', '?period=30&platform=android&q=100%25']) { const x = await get(p + q); if (!x.ok) res.push([p + q, x.error]); }
    check(!res.length, `보기만: 조회 ${reads.length}가지 × 조건 3가지 모두 됨`, res);
    role('operator');
    res = []; for (const i of [0, 3, 6, 7, 8]) res.push((await call(...writes[i])).status);
    check(res.every(s => s === 403), '처리 가능: 유저 상태 · 상품 · 알림 · 관리자는 거부', res);
    check(one('SELECT count(*) AS n FROM admin_actions').n === 0, '거부된 요청은 기록도 변화도 없음');
    r = await call('PATCH', '/errors/ERR-0001', { status: 'investigating' }, {});
    check(r.status === 403 && one('SELECT status FROM error_groups WHERE id = 1').status === 'new', '화면 표시(X-Admin)가 없는 변경 → 거부 (다른 사이트에서 보낸 요청)');
    const pre = await fetch(`${admin.base}/admin/v1/me`, { method: 'OPTIONS', headers: { origin: 'https://evil.example', 'access-control-request-method': 'PATCH' } });
    check(!pre.headers.get('access-control-allow-origin'), '다른 사이트에 CORS를 열지 않음');
    const gameAdmin = await fetch(`${game.base}/admin/v1/me`);
    check(gameAdmin.status === 404, '게임 서버 주소에는 관리자 API가 없음');

    console.log('[2] 화면 파일');
    const view = (path, jar = '') => fetch(`${admin.base}${path}`, { headers: jar ? { cookie: jar } : {} });
    for (const [name, jar] of [['로그인 전', ''], ['로그인 뒤', cookie]]) {
        const home = await view('/', jar), html = await home.text();
        check(home.status === 200 && html.includes(jar ? 'id="page-content"' : 'id="password"') && /script-src 'self'/.test(home.headers.get('content-security-policy')) && home.headers.get('x-frame-options') === 'DENY' && home.headers.get('cache-control') === 'no-store', `${name}: 맞는 화면 + 보안 헤더`);
        res = []; for (const f of [...html.matchAll(/(?:src|href)="((?!data:|http|#)[^"]+)"/g)].map(m => m[1])) { const x = await view('/' + f, jar); if (x.status !== 200) res.push([f, x.status]); }
        check(!res.length && !/https?:\/\/(?!www\.w3\.org)/.test(html), `${name}: 화면이 부르는 파일이 모두 있음 · 바깥 주소 없음`, res);
    }
    check((await view('/dashboard.js')).status === 401 && (await view('/api.js')).status === 401 && (await view('/wrangler.jsonc', cookie)).status === 404, '로그인 전에는 대시보드 파일을 안 줌 · 정한 파일 말고는 없음');
    open = await startWorker({ config: 'wrangler.admin.jsonc', sharedState: game.state, ready: '/', port: 9750 + Math.floor(Math.random() * 200), noSecret: true });
    const a1 = await fetch(`${open.base}/`, { headers: { cookie } }), a2 = await fetch(`${open.base}/admin/v1/me`, { headers: { cookie } });
    check(a1.status === 503 && a2.status === 503, '비밀 키가 없으면 로그인돼 있어도 열리지 않음', [a1.status, a2.status]);
    // 웹서버를 거치지 않고 서버 함수를 바로 부르기 (D-191)
    const raw = (h, p = '/admin/v1/me', o = {}) => fetch(admin.fn + p, { ...o, headers: { cookie, ...h } }).then(x => x.status);
    check(await raw({}) === 404 && await raw({ 'x-mo-proxy': 'x'.repeat(44), 'x-mo-origin': admin.base }) === 404 && await raw({}, '/internal/admin-link', { method: 'POST', body: '{}' }) === 404, '서버 함수를 바로 부르면 로그인 쿠키가 있어도 404 (전달 값이 없거나 틀림)');
    check((await fetch(`${admin.base}/admin/internal/admin-link`, { method: 'POST', headers: { 'x-admin': '1', cookie }, body: '{}' })).status === 404 && (await fetch(`${admin.base}/internal/admin-link`, { method: 'POST', headers: { cookie }, body: '{}' })).status === 404
        && (await fetch(`${admin.base}/admin/v1/../../internal/admin-link`, { method: 'POST', headers: { 'x-admin': '1', cookie }, body: '{}' })).status === 404, '관리자 등록용 주소는 웹서버로는 못 부름');
    const mk = b => fetch(`${admin.fn}/internal/admin-link`, { method: 'POST', headers: { 'x-mo-proxy': PROXY_SECRET }, body: JSON.stringify(b) }).then(async x => ({ s: x.status, ...await x.json() }));
    const l1 = await mk({ email: 'New@Example.com', name: '새 관리자' }), l3 = await mk({ email: "a'b@c.d" });
    check(l1.code?.length === 32 && l1.email === 'new@example.com' && l3.s === 400, '배포 도구: 새 관리자는 링크 코드, 틀린 이메일 거부', [l1.s, l3.s]);
    const k9 = await adminKey('new@example.com', PW);
    check((await call('POST', '/auth/setup', { email: 'new@example.com', key: k9, code: l1.code }, { 'x-admin': '1', 'cf-connecting-ip': '10.9.1.1' }, '')).ok, '그 코드로 비밀번호를 정하면 로그인됨');
    const l2 = await mk({ email: 'new@example.com' }), l4 = await mk({ email: 'new@example.com', reset: true });
    check(l2.s === 200 && l2.code === null && l4.code?.length === 32, '이미 비밀번호가 있으면 링크를 만들지 않음 · 잊었을 때(reset)만 새로', [l2, l4.s]);
    game.sql("DELETE FROM admin_sessions WHERE email = 'new@example.com'"); game.sql("DELETE FROM admins WHERE email = 'new@example.com'"); game.sql("DELETE FROM admin_actions WHERE target_id = 'new@example.com' AND actor = 'system'");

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
    check((await call('PUT', '/admins', { email: 'local-admin@localhost', name: '나', role: 'viewer' })).status !== 200 && (await call('PUT', '/admins', { email: 'Kim@Example.com', name: '김', role: 'operator' })).ok && (await get('/admins')).d.items.some(a => a.email === 'kim@example.com' && a.role === 'operator' && !a.hasPassword), '관리자 추가 · 자기 권한은 못 내림');
    r = await call('PUT', '/admins', { email: 'lee@example.com', name: '이', role: 'viewer' }); const code1 = r.d.setupCode;
    check(code1 && !(await call('PUT', '/admins', { email: 'lee@example.com', name: '이', role: 'viewer' })).d.setupCode, '새 관리자 → 비밀번호 정하기 코드 한 번만');
    const code2 = (await call('PUT', '/admins', { email: 'lee@example.com', name: '이', role: 'viewer', newLink: true })).d.setupCode, lee = await adminKey('lee@example.com', PW); ip++;
    check((await call('POST', '/auth/setup', { email: 'lee@example.com', code: code1, key: lee }, undefined, '')).code === 'SETUP_EXPIRED', '새 링크를 만들면 옛 링크는 못 씀');
    game.sql("UPDATE admins SET setup_expires_at = 1 WHERE email = 'lee@example.com'");
    check((await call('POST', '/auth/setup', { email: 'lee@example.com', code: code2, key: lee }, undefined, '')).code === 'SETUP_EXPIRED', '24시간이 지난 링크는 못 씀');
    game.sql(`UPDATE admins SET setup_expires_at = ${Date.now() + 60000} WHERE email = 'lee@example.com'`);
    const leeJar = jarOf(await call('POST', '/auth/setup', { email: 'lee@example.com', code: code2, key: lee }, undefined, ''));
    check((await call('GET', '/me', null, {}, leeJar)).d?.role === 'viewer' && (await call('PUT', '/admins', { email: 'lee@example.com', name: '이', role: 'viewer', isActive: false })).ok && (await call('GET', '/me', null, {}, leeJar)).status === 401 && one("SELECT count(*) AS n FROM admin_sessions WHERE email = 'lee@example.com'").n === 0, '받은 사람이 정하고 들어옴 · 막으면 바로 풀림');
    r = await call('PATCH', '/products/supply_small', { isActive: false });
    check(r.ok && (await get('/products')).d.items.find(x => x.id === 'supply_small').isActive === false, '상품 판매 중지');
    r = await get('/admin-actions');
    check(r.d.items[0].action === 'product.active' && r.d.items[0].before.isActive === true && r.d.items[0].actorName === '홍길동' && r.d.items.some(a => a.action === 'user.status' && a.memo === '핵 사용'), '작업 이력: 전 · 후 · 메모', r.d.items.slice(0, 2));
    code = done() ? 1 : 0;
} catch (e) { console.error(e, (admin || game).log().slice(-2500)); } finally {
    if (open) await open.stop();
    if (admin) await admin.stop();
    await game.stop();
}
process.exit(code);
