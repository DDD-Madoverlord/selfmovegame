// Supabase로 옮기며 새로 생기는 위험 검사 (D-188): 게임이 표를 직접 건드리기 · 동시 요청 · 집계 중 쓰기 · 옛 구성 정리
//   node tests/worker/test_pg.mjs   (supabase 폴더에서)
import { readFileSync, readdirSync } from 'node:fs';
import pg from 'pg';
import { startWorker, makeChecker, newDb, SERVER_DIR } from './harness.mjs';
import { toPg } from '../../src/lib/db.js';
import { uuidv7 } from '../../src/lib/ids.js';

const { check, done } = makeChecker();
const fixture = name => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
const w = await startWorker();
const pool = new pg.Pool({ connectionString: w.state, max: 4 });
const q = async (sql, ...a) => (await pool.query(sql, a)).rows;
let code = 1;
async function call(method, path, body, token) {
    const r = await fetch(w.base + path, { method, headers: { 'content-type': 'application/json', 'x-install-id': 'pg-install-1', 'x-platform': 'web', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json();
    return { status: r.status, ok: j.ok, d: j.data, code: j.error?.code, error: j.error };
}
async function link(name, save) {
    const s = await w.login(name);
    const r = await call('POST', '/v1/auth/link', { requestKey: uuidv7(), save }, s.accessToken);
    if (!r.ok) throw new Error(`연동 실패: ${JSON.stringify(r.error)}`);
    const id = (await q('SELECT user_id FROM auth.identities WHERE provider_id = $1', `dev-${name}`))[0].user_id;
    await q('UPDATE users SET created_at = created_at - 7200000 WHERE id = $1', id);
    await q(`UPDATE user_state SET server_meta = '{}' WHERE user_id = $1`, id);
    return { token: s.accessToken, id };
}
const settle = (u, requestKey = uuidv7()) => call('POST', '/v1/battle/settle', { requestKey, stageId: '1-1', difficulty: 'normal', character: 'mech', result: 'win', clearTimeMs: 60000, kills: 20, stars: [true, true, true], claimedDm: 300, coreKills: {} }, u.token);
try {
    console.log('[1] 게임(공개 키)이 표를 직접 건드리기');
    const priv = await q(`SELECT count(*)::int AS n FROM pg_class c, unnest(ARRAY['anon', 'authenticated']) r, unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) p
        WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'v') AND has_table_privilege(r, c.oid, p)`);
    check(priv[0].n === 0, '로그인 안 한 사람 · 로그인한 유저 모두 어떤 표에도 권한 없음', priv);
    const as = async (role, sql, grant) => {
        const c = await pool.connect();
        try { await c.query('BEGIN'); if (grant) await c.query(grant); await c.query(`SET LOCAL ROLE ${role}`); const r = await c.query(sql); return r.rowCount; } catch (e) { return e.code; } finally { await c.query('ROLLBACK'); c.release(); }
    };
    const a = await link('aa', fixture('guest_mid'));
    check(await as('authenticated', 'UPDATE user_state SET dark_matter = 50000000') === '42501' && await as('anon', 'SELECT * FROM users') === '42501', '재화 직접 고치기 · 유저 목록 읽기 → 거부');
    check(await as('authenticated', 'UPDATE user_state SET dark_matter = 50000000', 'GRANT ALL ON user_state TO authenticated') === 0
        && await as('anon', 'SELECT * FROM users', 'GRANT SELECT ON users TO anon') === 0, '권한이 실수로 열려도 행 보안이 0행으로 막음 (두 번째 벽)');
    await q('CREATE TABLE later_table (id int)');
    check(await as('authenticated', 'SELECT * FROM later_table') === '42501', '나중에 만드는 표도 기본은 닫힘');
    await q('DROP TABLE later_table');

    console.log('[2] 동시 요청');
    const state = async () => (await q('SELECT revision, dark_matter AS dm FROM user_state WHERE user_id = $1', a.id))[0];
    let lost = 0, wrong = 0, conflict = 0;
    for (let i = 0; i < 12; i++) {
        await q(`UPDATE user_state SET server_meta = '{}' WHERE user_id = $1`, a.id);
        const s0 = await state(), n0 = (await q('SELECT count(*)::int AS n FROM battle_logs'))[0].n;
        const rs = await Promise.all([settle(a), settle(a)]);
        const s1 = await state(), logs = await q(`SELECT (currency_delta ->> 'dark_matter')::int AS dm FROM battle_logs ORDER BY id OFFSET $1`, n0);
        if (rs.some(r => r.d?.retried)) lost++;
        conflict += rs.filter(r => r.code === 'REVISION_CONFLICT').length;
        if (s1.dm - s0.dm !== logs.reduce((n, l) => n + (l.dm || 0), 0) || s1.revision - s0.revision !== logs.length || logs.length !== rs.filter(r => r.ok).length) wrong++;
    }
    check(wrong === 0 && lost === 0, `서로 다른 판 두 개를 동시에 (12번) → 받은 보상 = 기록 = 잔고 (어긋남 ${wrong} · 사라짐 ${lost} · 다시 시도 안내 ${conflict})`);
    await q(`UPDATE user_state SET server_meta = '{}' WHERE user_id = $1`, a.id);
    const key = uuidv7(), same = await Promise.all(Array.from({ length: 5 }, () => settle(a, key)));
    check(same.every(r => r.ok) && new Set(same.map(r => r.d.granted.totalDm)).size === 1 && (await q('SELECT count(*)::int AS n FROM battle_logs WHERE request_key = $1', key))[0].n === 1, '같은 판을 5번 동시에 → 보상 한 번, 답은 모두 같음', same.map(r => r.code));
    const g = await Promise.all([0, 1, 2].map(() => w.login('twin')));
    const twin = await Promise.all(g.map(x => call('POST', '/v1/auth/link', { requestKey: uuidv7(), save: fixture('guest_mid') }, x.accessToken)));
    check(twin.filter(r => r.ok).length === 1 && twin.filter(r => r.code === 'ALREADY_LINKED').length === 2 && (await q('SELECT count(*)::int AS n FROM users'))[0].n === 2, '같은 구글 계정 연동을 3번 동시에 → 계정 하나 · 보상 한 번', twin.map(r => r.code));
    const [pay] = await q(`INSERT INTO purchases (user_id, platform, store, product_id, order_id, amount_krw, status, verified_at, fulfilled_at, created_at, updated_at, day) VALUES ($1, 'web', 'mock', 'supply_small', 'o1', 1500, 'fulfilled', 1, 1, 1, 1, '2026-01-01') RETURNING id`, a.id);
    const ref = await Promise.all([0, 1, 2, 3].map(() => call('POST', '/v1/refund-requests', { requestKey: uuidv7(), purchaseId: `PAY-${String(pay.id).padStart(6, '0')}`, reason: 'mistake' }, a.token)));
    check(ref.every(r => r.ok) && (await q('SELECT count(*)::int AS n FROM refund_requests'))[0].n === 1, '환불 요청을 4번 동시에 → 한 건', ref.map(r => r.code));
    const errs = Array.from({ length: 8 }, (_, i) => ({ code: 'CLIENT_ERROR', message: `오류 ${'abcdefgh'[i]}`, at: `f${i}.js` }));
    const many = await Promise.all(Array.from({ length: 12 }, (_, i) => call('POST', '/v1/errors', { errors: i % 2 ? errs : [...errs].reverse() })));
    check(many.every(r => r.ok) && (await q('SELECT min(event_count)::int AS a, max(event_count)::int AS b FROM error_groups'))[0].a === 12, '오류 묶음 여러 개를 엇갈려 동시에 → 서로 기다리다 멈추지 않음 · 건수 정확', many.map(r => r.code));

    console.log('[3] 집계 중 쓰기');
    await q(`INSERT INTO admin_settings (key, value, updated_at) VALUES ('cron.state', '{"hourlyAt":0,"day":"x","step":0}', 0) ON CONFLICT (key) DO UPDATE SET value = excluded.value`);
    const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    const hourly = async () => { await q(`UPDATE admin_settings SET value = $1::jsonb WHERE key = 'cron.state'`, JSON.stringify({ hourlyAt: 0, day: today, step: 0 })); return (await w.cron(Date.now())).status; };
    const sum = async () => Number((await q(`SELECT coalesce(sum(amount), 0) AS n FROM stats_economy_daily WHERE currency = 'dark_matter' AND reason = 'BATTLE_STAGE'`))[0].n);
    const put = `INSERT INTO battle_logs (user_id, request_key, mode, result, clear_time_ms, currency_delta, platform, created_at, day) VALUES ('${a.id}', gen_random_uuid(), 'stage', 'win', 1, '{"dark_matter":1000}', 'web', ${Date.now()}, '${today}')`;
    await hourly();
    const before = await sum(), slow = await pool.connect();
    await slow.query('BEGIN');
    await slow.query(put);                         // 번호를 먼저 받고 아직 저장이 안 끝난 기록
    await q(put);                                  // 뒤 번호가 먼저 저장됨
    const running = hourly();
    await new Promise(r => setTimeout(r, 700));
    await slow.query('COMMIT'); slow.release();
    await running;
    check(await sum() - before === 2000, '번호는 앞인데 늦게 저장된 기록도 집계에서 빠지지 않음', { before, after: await sum() });

    console.log('[4] 글자 · 옛 구성 정리');
    const nul = String.fromCharCode(0), odd = { ...fixture('guest_mid'), memo: `a${nul}b` };
    odd.pets = { ...odd.pets, owned: [...(odd.pets?.owned || []), 'no_such_pet'] };
    check(!!(await link('nul', odd)).id, '저장 안에 이상한 글자(NUL)가 있어도 연동됨');
    check((await call('POST', '/v1/reports/bug', { title: `제목${nul}입니다`, description: "작은'따옴표 ? 물음표 $1", device: `x${nul}y` })).ok && (await q('SELECT description, device FROM bug_reports'))[0].device === 'xy', '글 속 따옴표 · 물음표 · NUL 안전');
    check(toPg(`SELECT '?' , ?, ?2 WHERE x ILIKE ? ESCAPE '\\'`) === `SELECT '?' , $1, $2 WHERE x ILIKE $2 ESCAPE '\\'`, '물음표 자리 바꾸기: 글 안의 물음표는 그대로');
    const ddl = [...readFileSync(new URL('../../../MD/설계_DBDDL.md', import.meta.url), 'utf8').matchAll(/```sql\n([\s\S]*?)```/g)].map(m => m[1]);
    const old = new pg.Client({ connectionString: newDb() });   // 새 구성을 비우고 11월 구성을 넣은 뒤 다시 적용
    await old.connect();
    await old.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT USAGE ON SCHEMA public TO anon, authenticated;');
    for (const s of ddl) await old.query(s);
    await old.query(`INSERT INTO auth.users (email) VALUES ('old@b.c')`);
    const had = (await old.query('SELECT count(*)::int AS n FROM users')).rows[0].n;
    for (const f of readdirSync(`${SERVER_DIR}/migrations`).sort()) await old.query(readFileSync(`${SERVER_DIR}/migrations/${f}`, 'utf8'));
    await old.query(`INSERT INTO auth.users (email) VALUES ('new@b.c')`);
    const left = (await old.query(`SELECT to_regclass('public.user_wallets') AS t, (SELECT count(*)::int FROM users) AS u, (SELECT count(*)::int FROM auth.users) AS a, (SELECT count(*)::int FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname IN ('settle_battle', 'handle_new_user_init')) AS f`)).rows[0];
    check(had >= 1 && left.t === null && left.u === 0 && left.a === 2 && left.f === 0, '11월 구성 위에 적용: 옛 표 · 함수 · 트리거 정리, 로그인 계정은 그대로, 새 로그인도 됨', left);
    const oldName = (await old.query('SELECT current_database() AS n')).rows[0].n;
    await old.end();
    await q(`DROP DATABASE ${oldName} WITH (FORCE)`);
    code = done();
} catch (e) { console.log('  FAIL 예외:', e); console.log(w.log().slice(-1500)); } finally { await pool.end(); await w.stop(); }
process.exit(code ? 1 : 0);
