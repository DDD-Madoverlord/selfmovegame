// 매일 백업 · 되살리기 검사 (D-197)
//   node tests/worker/test_backup.mjs   (supabase 폴더에서). 되살리기는 실제로 쓰는 도구(npx supabase)로 이 컴퓨터의 시험용 DB에
import { gunzipSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startWorker, makeChecker, SERVER_DIR } from './harness.mjs';

const { check, done } = makeChecker();
const mid = JSON.parse(readFileSync(new URL('../fixtures/guest_mid.json', import.meta.url), 'utf8')), late = JSON.parse(readFileSync(new URL('../fixtures/guest_late.json', import.meta.url), 'utf8'));
const w = await startWorker({ chunk: 2 });
let admin = null, fresh = null, code = 1;
const D = 86400000, H = 3600000, one = q => w.sql(q)[0], count = t => one(`SELECT count(*) AS n FROM ${t}`).n;
const now = Date.now(), dayOf = t => new Date(t + 9 * H).toISOString().slice(0, 10), TODAY = dayOf(now), at = (hhmm, d = TODAY) => Date.parse(`${d}T${hhmm}:00+09:00`);
const v7 = (t = Date.now()) => { const h = t.toString(16).padStart(12, '0'), r = crypto.randomUUID(); return `${h.slice(0, 8)}-${h.slice(8)}-7${r.slice(15)}`; };
async function call(srv, method, path, body, token) {
    const r = await fetch(srv.base + path, { method, headers: { connection: 'close', 'content-type': 'application/json', 'x-install-id': `install-${token?.slice(-8) || 'none'}`, 'x-platform': 'web', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }), j = await r.json();
    return { status: r.status, ok: j.ok, d: j.data, error: j.error };
}
const link = async (name, save) => { const s = await w.login(name), r = await call(w, 'POST', '/v1/auth/link', { requestKey: v7(), save }, s.accessToken); if (!r.ok) throw new Error(JSON.stringify(r.error)); return { token: s.accessToken, id: one(`SELECT user_id FROM auth.identities WHERE provider_id = 'dev-${name}'`).user_id }; };
const buy = async (u, productId, orderId) => { const r = await call(w, 'POST', '/v1/iap/mock/verify', { requestKey: v7(), productId, orderId }, u.token); if (!r.ok) throw new Error(JSON.stringify(r.error)); };
const setting = (k, v) => w.sql(`INSERT INTO admin_settings (key, value, updated_at) VALUES ('${k}', '${JSON.stringify(v)}', 0) ON CONFLICT (key) DO UPDATE SET value = excluded.value`);
const tick = async t => { setting('cron.state', { hourlyAt: t, day: dayOf(t), step: 0 }); return (await w.cron(t)).status; };
/** 월요일에는 끝난 주의 기록 보관이 먼저라 몇 번 더 */
const night = async d => { for (let i = 0; i < 120 && (!backup(d) || backup(d).status === 'open'); i++) await tick(at('03:00', d) + i * 600000); };
const backup = d => one(`SELECT * FROM backups WHERE day = '${d}'`), files = () => [...w.fake.files.keys()].filter(k => k.includes('/backup/')).map(k => k.split('/archives/')[1]).sort();
const raw = d => Buffer.concat(files().filter(f => f.includes(d)).map(f => w.fake.files.get(`/storage/v1/object/archives/${f}`)));
const lines = d => gunzipSync(raw(d)).toString().trim().split('\n').map(l => JSON.parse(l));
const state = id => one(`SELECT * FROM user_state WHERE user_id = '${id}'`);
const dir = mkdtempSync(join(tmpdir(), 'mo-backup-'));
/** 되살리기 도구를 실제처럼 실행 */
const restore = (file, who, answer, db = w.state) => new Promise(ok => {
    const p = spawn(process.execPath, [join(SERVER_DIR, 'tools', 'restore.mjs'), file, who], { env: { ...process.env, MO_TEST_DB: db } }); let out = '';
    for (const x of [p.stdout, p.stderr]) x.on('data', d => { out += d; });
    p.stdin.end(`${answer}\n`); p.on('close', c => ok({ code: c, out }));
});
try {
    const a = await link('aa', mid), b = await link('bb', late), c = await link('cc', mid), x = await link('dd', mid);
    await buy(a, 'supply_small', 'mock-order-before'); await buy(b, 'weekly_pass_7d', 'mock-order-pass');
    w.sql(`UPDATE users SET nickname = '별명"따옴표\\줄' WHERE id = '${a.id}'`);
    w.sql(`INSERT INTO bug_reports (user_id, title, description, created_at, updated_at) VALUES ('${a.id}', '제목', E'첫 줄\\n둘째 줄 $b$ $do$', 1, 1)`);
    w.sql(`INSERT INTO consent_logs (install_id, kind, version, agreed, created_at) VALUES ('guest', 'terms', '1', 1, 1)`);

    console.log('[1] 매일 백업');
    await tick(at('02:50'));
    check(count('backups') === 0, '새벽 3시 전에는 하지 않음');
    await tick(at('03:00'));
    const b1 = backup(TODAY), all = lines(TODAY), of = t => all.filter(l => l.t === t).map(l => l.r), tables = JSON.parse(b1.rows);
    check(b1.status === 'done' && files().length === 4 && all.at(-1).t === '_end', '유저 4명을 두 명씩 나눠 저장하고 끝 표시까지', { b1, f: files() });
    check(Object.entries({ users: 'users', user_state: 'user_state', purchases: 'purchases', auth_users: 'auth.users', auth_identities: 'auth.identities', consent_logs: 'consent_logs', bug_reports: 'bug_reports', installs: 'installs', pass_claims: 'pass_claims', products: 'products' }).every(([k, t]) => (tables[k] || 0) === count(t)), '표마다 담은 줄 수 = DB 줄 수', tables);
    check(of('user_state').find(s => s.user_id === a.id).dark_matter === state(a.id).dark_matter && of('auth_users').some(u => u.email === 'aa@example.com'), '유저 상태와 계정(이메일)이 들어 있음');
    const text = JSON.stringify(all);
    check(!text.includes('secret-recovery') && !/"(encrypted_password|recovery_token|confirmation_token)"/.test(text) && !text.includes('admin.proxy'), '비밀번호 · 로그인 토큰 · 서버 비밀 값은 담지 않음');
    await tick(at('03:10'));
    check(files().length === 4 && backup(TODAY).done_at === b1.done_at, '하루 한 번만');

    console.log('[2] 잘못되면 끝난 것으로 치지 않음');
    const T2 = dayOf(now + D), t2 = m => at(m, T2);
    for (let i = 0; i < 40; i++) await tick(t2('01:00') + i * 60000);   // 이날이 월요일이면 끝난 주의 기록 보관부터 끝냄 (어느 요일에 돌려도 같게)
    w.fake.down.corrupt = true; await tick(t2('03:00'));
    check(backup(T2)?.status === 'open' && one(`SELECT count(*) AS n FROM backup_files WHERE day = '${T2}'`).n === 0, '저장소에 깨져 들어가면 다시');
    w.fake.down.corrupt = false; w.fake.down.storage = true; await tick(t2('03:10')); w.fake.down.storage = false;
    await tick(t2('03:20'));
    check(backup(T2).status === 'done' && lines(T2).filter(l => l.t === 'users').length === 4, '다음 차례에 이어서 끝냄');
    const T3 = dayOf(now + 2 * D);
    w.sql(`INSERT INTO backups (day, started_at, last_no, tries) VALUES ('${T3}', 0, 999, 2)`); w.sql(`INSERT INTO backup_files VALUES ('${T3}', 0, 'x', NULL, NULL, '{"users": 3}', 1, 'x')`);
    await night(T3);
    check(backup(T3).status === 'failed' && one(`SELECT count(*) AS n FROM error_groups WHERE title LIKE '%백업 유저 수%'`).n === 1, '유저 수가 세 번 다르면 실패로 표시하고 오류로 남김', backup(T3));

    console.log('[3] 오래된 백업 정리');
    for (let i = 3; i < 60; i++) await night(dayOf(now + i * D));
    const stray = `/storage/v1/object/archives/backup/${dayOf(now + 53 * D)}/part-009.jsonl.gz`; w.fake.files.set(stray, Buffer.from('x'));   // 올리다 실패해서 목록에 없는 파일
    const last = dayOf(now + 59 * D), left = w.sql('SELECT day, status FROM backups ORDER BY day DESC').map(r => r.day), age = d => Math.round((Date.parse(last) - Date.parse(d)) / D);
    check(left.slice(0, 7).every((d, i) => age(d) === i) && left.slice(7).length === 4 && left.slice(7).every(d => new Date(d).getUTCDay() === 1 && age(d) < 35), '최근 7일 + 월요일 것 4개만 남음', left);
    check(new Set(files().map(f => f.split('/')[1])).size === left.length && files().every(f => left.includes(f.split('/')[1])), '저장소의 파일도 같이 지워짐');
    await night(dayOf(now + 200 * D));
    check(count("backups WHERE status = 'done'") === 3, '오래 멈췄다 다시 돌아도 끝난 백업 3개는 남김');
    check(!w.fake.files.has(stray), '올리다 실패해서 목록에 없는 파일도 기간이 지나면 지움');

    console.log('[4] 대시보드');
    w.sql('DELETE FROM backup_files'); w.sql('DELETE FROM backups'); w.fake.files.clear();
    await tick(at('03:00'));
    admin = await startWorker({ config: 'admin', sharedState: w.state, ready: '/admin/v1/me', supabaseUrl: w.fake.url, port: 9800 + Math.floor(Math.random() * 100) });
    const get = (p, role) => fetch(`${admin.base}/admin/v1${p}`, { headers: { 'test-role': role } }), data = async p => (await (await get(p, 'viewer')).json()).data;
    let l = await data('/backups');
    check(l.items.length === 1 && l.items[0].users === 4 && l.items[0].purchases === 2 && l.items[0].parts === 4 && l.policy.daily === 7, '백업 목록', l);
    const got = []; for (let p = 0; p < l.items[0].parts; p++) got.push(Buffer.from(await (await get(`/backups/file?day=${TODAY}&part=${p}`, 'owner')).arrayBuffer()));
    const file = join(dir, '백업 받은 것.jsonl.gz'); writeFileSync(file, Buffer.concat(got));
    check(Buffer.concat(got).equals(raw(TODAY)) && one(`SELECT count(*) AS n FROM admin_actions WHERE action = 'backup.download' AND target_id = '${TODAY}'`).n === 1, '나눠 받아 하나로 · 받은 사람이 작업 이력에 한 번 남음');
    const bad = await Promise.all([get(`/backups/file?day=${TODAY}&part=0`, 'operator'), get(`/backups/file?day=${TODAY}&part=99`, 'owner'), get(`/backups/file?day=../x&part=0`, 'owner'), get(`/backups/file?day=${TODAY}`, 'owner')]);
    check(bad.map(r => r.status).join() === '403,404,400,400', '이메일이 들어 있어 전체 권한만 받음 · 틀린 주소 거부', bad.map(r => r.status));
    const issues = async () => (await data('/notifications')).items.filter(i => i.page === 'archive');
    check((await issues()).length === 0, '백업이 제때 되면 알림 없음', await issues());
    w.sql(`UPDATE backups SET done_at = ${now - 31 * H}`);
    let is = await issues(); check(is.length === 1 && is[0].title === '매일 백업이 멈춤' && is[0].kind === 'error', '하루 넘게 백업이 없으면 알림', is);
    w.sql(`UPDATE backups SET done_at = ${now}`); w.sql(`UPDATE backup_files SET bytes = 900000000 WHERE part = 0`);
    is = await issues(); check(is.length === 1 && is[0].badge === '858MB', '파일 저장소가 한도에 가까우면 알림', is);
    w.sql(`UPDATE backup_files SET bytes = 1 WHERE part = 0`);

    console.log('[5] 한 명 되살리기');
    const was = state(a.id), wasB = state(b.id), money = one('SELECT count(*) AS n, sum(amount_krw) AS s FROM purchases');
    await buy(a, 'supply_medium', 'mock-order-after');
    const paid = state(a.id).dark_matter - was.dark_matter;
    w.sql(`UPDATE user_state SET dark_matter = 7, stages = '{}', equipment = '{}', updated_at = ${Date.now()} WHERE user_id = '${a.id}'`);
    const broken = state(a.id);
    let r = await restore(file, 'mo-1', '');
    check(r.code === 1 && r.out.includes('그만뒀습니다') && r.out.includes('백업 뒤 구매') && r.out.includes("'1건'") && r.out.includes(String(was.dark_matter)), '지금과 백업을 비교해 보여 줌 · 확인하지 않으면 바꾸지 않음', r.out);
    check(state(a.id).dark_matter === 7 && !one(`SELECT to_regclass('restore_stage')::text AS t`).t, '그만두면 임시 표도 지움');
    r = await restore(file, 'MO-000001', '되살리기');
    const s = state(a.id);
    check(r.code === 0 && s.stages === was.stages && s.equipment === was.equipment && s.server_meta === was.server_meta, '진행 · 장비가 백업 때로', r.out);
    check(paid > 0 && s.dark_matter === was.dark_matter + paid, `백업 뒤에 산 재화(+${paid})는 다시 더해 줌`, [s.dark_matter, was.dark_matter, paid]);
    check(s.revision > broken.revision && JSON.stringify(state(b.id)) === JSON.stringify(wasB), '기기가 알아챌 수 있게 번호가 올라감 · 다른 유저는 그대로');
    const boot = await call(w, 'GET', '/v1/bootstrap', undefined, a.token);
    check(boot.ok && boot.d.wallet.dm === s.dark_matter && boot.d.revision === s.revision, '유저가 접속하면 되살린 기록을 받음', boot);
    check(count('purchases') === money.n + 1 && one(`SELECT payload ->> 'dark_matter' AS d FROM save_snapshots WHERE reason = 'admin_restore' AND user_id = '${a.id}'`).d === '7', '결제 내역은 그대로 · 바꾸기 전 상태를 남김');
    const led = one(`SELECT * FROM asset_ledger WHERE action = 'ADMIN_RESTORE'`);
    check(JSON.parse(led.currency_delta).dark_matter === s.dark_matter - 7 && one(`SELECT memo FROM admin_actions WHERE action = 'backup.restore'`).memo === '한 명 1명 되살림', '습득 내역 · 작업 이력에 남음', led);
    setting('cron.state', { hourlyAt: Date.now(), day: 'x', step: 2 }); await w.cron(Date.now());
    check(count("audit_flags WHERE rule = 'economy.balance_mismatch.v1'") === 0, '되살린 유저가 잔고 검사에서 의심으로 잡히지 않음');
    check(!existsSync(join(SERVER_DIR, '.temp', 'restore', 'q.sql')), '컴퓨터에 유저 정보를 남기지 않음');

    console.log('[6] 막아야 하는 것');
    await call(w, 'DELETE', '/v1/account', { requestKey: v7() }, x.token);
    r = await restore(file, 'MO-000004', '되살리기');
    check(r.code === 1 && r.out.includes('되살린 유저가 없습니다') && one(`SELECT status FROM users WHERE id = '${x.id}'`).status === 'deleted' && !one(`SELECT 1 AS n FROM auth.users WHERE id = '${x.id}'`) && !state(x.id), '스스로 삭제한 계정은 되살리지 않음 (이메일도)', r.out);
    const cut = join(dir, 'cut.gz'); writeFileSync(cut, Buffer.concat(got.slice(0, 3)));
    writeFileSync(join(dir, 'half.gz'), Buffer.concat(got).subarray(0, 3000)); writeFileSync(join(dir, 'text.gz'), 'hello');
    const no = []; for (const [f, u] of [[cut, '전체'], [join(dir, 'half.gz'), '전체'], [join(dir, 'text.gz'), '전체'], [join(dir, 'none.gz'), '전체'], [file, 'MO-000099'], [file, "1'; DROP"]]) no.push(await restore(f, u, '되살리기'));
    check(no.every(n => n.code === 1 && !n.out.includes('비교합니다')) && no[0].out.includes('끝까지 있지 않습니다') && no[4].out.includes('그 유저가 없습니다'), '덜 받은 파일 · 다른 파일 · 없는 유저는 DB에 닿기 전에 멈춤', no.map(n => n.out.trim().split('\n').at(-1)));

    console.log('[7] 전체 되살리기');
    w.sql(`UPDATE user_state SET dark_matter = 1, updated_at = updated_at - 1`); w.sql(`DELETE FROM pass_claims`); w.sql(`DELETE FROM refund_requests`); w.sql(`DELETE FROM purchases WHERE order_id = 'mock-order-pass'`);
    r = await restore(file, '전체', '되살리기');
    check(r.code === 0 && state(b.id).dark_matter === wasB.dark_matter && one(`SELECT status FROM purchases WHERE order_id = 'mock-order-pass'`)?.status === 'fulfilled', '모두의 상태를 되돌리고 없어진 결제 줄을 채움', r.out);
    check(!state(x.id) && one(`SELECT count(*) AS n FROM purchases WHERE order_id = 'mock-order-after'`).n === 1, '삭제한 계정은 그대로 · 백업 뒤 결제도 남아 있음');
    // 프로젝트가 통째로 없어진 경우: 표만 만든 새 DB에
    fresh = await startWorker();
    r = await restore(file, '전체', '되살리기', fresh.state);
    const f = q => fresh.sql(q)[0];
    check(r.code === 0 && f('SELECT count(*) AS n FROM users').n === 4 && f('SELECT count(*) AS n FROM user_state').n === 4 && f('SELECT count(*) AS n FROM auth.identities').n === 4 && f('SELECT count(*) AS n FROM purchases').n === 2, '빈 새 DB에 계정 · 상태 · 결제가 모두 들어감', r.out);
    check(f(`SELECT description AS d FROM bug_reports`).d === '첫 줄\n둘째 줄 $b$ $do$' && f(`SELECT nickname AS n FROM users WHERE id = '${a.id}'`).n === one(`SELECT nickname AS n FROM users WHERE id = '${a.id}'`).n, '특별한 글자(줄바꿈 · 따옴표 · $)도 그대로');
    check(f(`SELECT recovery_token AS t, email AS e FROM auth.users WHERE id = '${a.id}'`).t === '', '로그인 서버가 읽을 수 있게 토큰 칸은 빈 글로');
    const again = await fresh.login('aa'), me = await call(fresh, 'GET', '/v1/bootstrap', undefined, again.accessToken);
    check(me.ok && me.d.wallet.dm === was.dark_matter && me.d.user.no === 'MO-000001', '새 DB에서 구글로 다시 로그인하면 같은 유저 · 같은 기록', me);
    const nu = await fresh.login('newbie'), nl = await call(fresh, 'POST', '/v1/auth/link', { requestKey: v7(), save: mid }, nu.accessToken);
    check(nl.ok && f(`SELECT max(user_no) AS n FROM users`).n >= 5, '새 유저의 번호가 겹치지 않음', nl.error);
    code = done();
} catch (e) { console.log('  FAIL 예외:', e); console.log(w.log().slice(-1500)); } finally { await admin?.stop(); await fresh?.stop(); await w.stop(); }
process.exit(code ? 1 : 0);
