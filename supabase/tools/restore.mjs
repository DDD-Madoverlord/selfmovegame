// 백업 되살리기 (D-197) — 대시보드에서 받은 백업 파일을 백업_되살리기.bat에 끌어다 놓거나
//   node tools/restore.mjs <백업.jsonl.gz> <MO-000001 | 전체> [--project=새 프로젝트 번호]
//   지금과 백업을 나란히 보여 주고, '되살리기'라고 적어야만 바꿈. 배포와 같은 Supabase 로그인을 씀 (DB 비밀번호가 필요 없음)
//
// 되살리는 것: 유저 상태(재화 · 장비 · 진행)를 백업 때로 바꿈. 계정 · 결제 · 환불 · 패스 · 동의 등은 '없어진 줄만' 채움 (지금 있는 줄은 그대로)
//   - 백업 뒤에 산 것 · 받은 패스 보상의 재화는 다시 더해 줌 (결제한 것을 잃지 않게)
//   - 바꾸기 전의 상태는 save_snapshots에 30일 남김 · 습득 내역과 관리자 작업 이력에 기록
//   - 지금 '삭제'된 계정은 되살리지 않음 · 하나라도 어긋나면 전부 취소 (마지막 문장 하나로 한꺼번에 적용)
// 순서: 백업을 임시 표 restore_stage에 나눠 올림 → 비교(읽기만) → 확인 → 적용하면서 임시 표 삭제
import { spawnSync } from 'node:child_process';
import { createReadStream, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REF = 'zbprmbooxbymihwdhijn';   // 개발 서버 (tools/deploy.mjs와 같음)
export class Stop extends Error {}
const FILL = ['products', 'link_reward_claims', 'users', 'auth.users:auth_users', 'auth.identities:auth_identities', 'user_state', 'installs', 'purchases', 'refund_requests', 'pass_claims', 'ad_rewards', 'consent_logs',
    'audit_flags', 'bug_reports', 'admin_actions', 'admin_settings', 'stats_daily', 'stats_economy_daily', 'stats_retention', 'archive_weeks', 'archive_files'];
const WALLET = ['dark_matter', 'shards', 'cores', 'stones', 'spent_stars', 'star_count'];
const owner = x => (x.t === 'users' || x.t === 'auth_users' ? x.r.id : x.r.user_id);

/** 파일 읽기 → { day, lines: [원래 줄], users: 유저 수 }. 끝까지 다 받은 파일인지 줄 수로 확인. userNo가 있으면 그 유저의 줄만 */
export async function readBackup(file, userNo = null) {
    const all = [], n = {};
    let day = null, end = null, part = 0, id = null;
    const src = createReadStream(file), gz = createGunzip(), bad = e => new Stop(e.code === 'ENOENT' ? `파일이 없습니다: ${file}` : `백업 파일을 읽지 못했습니다. 다시 내려받아 주세요 (${e.message})`);
    let broken = null; src.on('error', e => gz.destroy(e)); gz.on('error', e => { broken = e; });
    try {
        for await (const line of createInterface({ input: src.pipe(gz), crlfDelay: Infinity })) {
            if (!line) continue;
            const x = JSON.parse(line);
            if (x.t === '_backup') { if (x.r.version !== 1 || x.r.part !== part++ || (day && day !== x.r.day)) throw new Error('파일 순서가 다름'); day = x.r.day; continue; }
            if (x.t === '_end') { end = x.r; continue; }
            n[x.t] = (n[x.t] || 0) + 1;
            if (userNo && x.t === 'users' && x.r.user_no === userNo) id = x.r.id;
            if (!userNo) all.push(line); else if (x.r.user_id || x.t === 'users' || x.t === 'auth_users') { if (!all[owner(x)]) all[owner(x)] = []; all[owner(x)].push(line); }
        }
    } catch (e) { throw bad(broken || e); }
    if (broken) throw bad(broken);
    if (!end || Object.keys({ ...end, ...n }).some(k => (end[k] || 0) !== (n[k] || 0))) throw new Stop('백업 파일이 끝까지 있지 않습니다. 대시보드에서 다시 내려받아 주세요.');
    if (userNo && !id) throw new Stop(`이 백업(${day})에는 그 유저가 없습니다. 유저 번호나 날짜를 확인해 주세요.`);
    return { day, users: userNo ? 1 : n.users || 0, lines: userNo ? all[id] : all };
}

/** 백업의 줄을 임시 표에 넣는 문장들 (한 문장에 약 700KB, 글 속에 없는 구분 기호로 감쌈). 임시 표도 게임 쪽에서는 읽을 수 없게 잠금 */
const STAGE = 'restore_stage', DROP = `DROP TABLE IF EXISTS ${STAGE}`;
export function loadSql(lines, max = 700000) {
    const out = [`DO $do$ BEGIN ${DROP}; CREATE TABLE ${STAGE} (t text NOT NULL, r json NOT NULL, uid uuid); ALTER TABLE ${STAGE} ENABLE ROW LEVEL SECURITY; REVOKE ALL ON ${STAGE} FROM anon, authenticated; END $do$;`];
    for (let i = 0; i < lines.length;) {
        let size = 0, j = i;
        while (j < lines.length && (j === i || size + Buffer.byteLength(lines[j]) < max)) size += Buffer.byteLength(lines[j++]);
        const text = `[${lines.slice(i, j).join(',')}]`;
        let tag; do tag = `$b${randomUUID().slice(0, 8)}$`; while (text.includes(tag));
        out.push(`INSERT INTO ${STAGE} (t, r, uid) SELECT x ->> 't', x -> 'r', (CASE WHEN x ->> 't' IN ('users', 'auth_users') THEN x -> 'r' ->> 'id' ELSE x -> 'r' ->> 'user_id' END)::uuid FROM json_array_elements(${tag}${text}${tag}::json) x;`);
        i = j;
    }
    return out;
}
const kst = c => `to_char(to_timestamp(${c} / 1000.0) AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI')`;
/** 백업 뒤에 돈을 내고 받은 재화: 백업 상태가 저장된 시각 뒤의 구매 지급 · 패스 보상 */
const PAID = `asset_ledger l JOIN restore_stage b ON b.t = 'user_state' AND b.uid = l.user_id WHERE l.action IN ('IAP_GRANT', 'PASS_DAILY') AND l.created_at > (b.r ->> 'updated_at')::bigint`;

/** 읽기만: 지금과 백업을 나란히 */
export function checkSql({ day }, one) {
    const now = one ? c => `coalesce((SELECT ${c}::text FROM user_state s JOIN restore_stage b ON b.t = 'user_state' AND b.uid = s.user_id), '없음')` : c => `(SELECT coalesce(sum(${c}), 0)::text FROM user_state)`;
    const then = one ? c => `coalesce((SELECT r ->> '${c}' FROM restore_stage WHERE t = 'user_state'), '없음')` : c => `(SELECT coalesce(sum((r ->> '${c}')::bigint), 0)::text FROM restore_stage WHERE t = 'user_state')`;
    const rows = one
        ? [['유저', `coalesce((SELECT coalesce(u.nickname, '별명 없음') || ' (' || u.status || ')' FROM users u JOIN restore_stage b ON b.t = 'users' AND b.uid = u.id), '없음')`, `(SELECT coalesce(r ->> 'nickname', '별명 없음') || ' (' || (r ->> 'status') || ')' FROM restore_stage WHERE t = 'users')`],
            ['진행', `coalesce((SELECT u.progress_label FROM users u JOIN restore_stage b ON b.t = 'users' AND b.uid = u.id), '-')`, `coalesce((SELECT r ->> 'progress_label' FROM restore_stage WHERE t = 'users'), '-')`],
            ['마지막 저장(한국 시각)', `coalesce((SELECT ${kst('s.updated_at')} FROM user_state s JOIN restore_stage b ON b.t = 'user_state' AND b.uid = s.user_id), '없음')`, `coalesce((SELECT ${kst(`(r ->> 'updated_at')::bigint`)} FROM restore_stage WHERE t = 'user_state'), '없음')`]]
        : [['유저 수', '(SELECT count(*)::text FROM users)', `(SELECT count(*)::text FROM restore_stage WHERE t = 'users')`], ['상태가 있는 유저', '(SELECT count(*)::text FROM user_state)', `(SELECT count(*)::text FROM restore_stage WHERE t = 'user_state')`],
            ['결제 건수', '(SELECT count(*)::text FROM purchases)', `(SELECT count(*)::text FROM restore_stage WHERE t = 'purchases')`]];
    rows.push(...[['DM', 'dark_matter'], ['조각', 'shards'], ['코어', 'cores'], ['승급석', 'stones'], ['얻은 별', 'star_count']].map(([k, c]) => [k, now(c), then(c)]),
        ['백업 뒤 구매 · 패스로 받은 것 (다시 더해 줌)', `(SELECT count(*)::text || '건' FROM ${PAID})`, `'-'`], ['지금 삭제된 계정 (되살리지 않음)', `(SELECT count(*)::text || '명' FROM users u JOIN restore_stage b ON b.t = 'users' AND b.uid = u.id WHERE u.status = 'deleted')`, `'-'`]);
    return rows.map(([k, a, b], i) => `${i ? 'UNION ALL ' : ''}SELECT ${i + 1} AS "순서", '${k}' AS "항목", ${a} AS "지금", ${b} AS "백업 ${day}"`).join('\n') + '\nORDER BY 1;';
}

/** 적용: DO 문장 하나 = 하나라도 어긋나면 전부 취소 */
export function restoreSql({ day }, one, at = Date.now()) {
    const today = new Date(at + 9 * 3600000).toISOString().slice(0, 10), monday = new Date(Date.parse(today) - (new Date(today).getUTCDay() + 6) % 7 * 86400000).toISOString().slice(0, 10), hex = at.toString(16).padStart(12, '0');
    const key = `'${hex.slice(0, 8)}-${hex.slice(8)}-7000-8000-' || substr(md5(random()::text), 1, 12) || ':restore'`, obj = f => `jsonb_build_object(${WALLET.map(c => `'${c}', ${f(c)}`).join(', ')})`;
    const body = [
        `SET LOCAL lock_timeout = '10s'; LOCK TABLE user_state IN EXCLUSIVE MODE;`,   // 되살리는 몇 초 동안 게임의 저장은 기다림 (사이에 끼어든 저장이 사라지지 않게)
        `DELETE FROM restore_stage WHERE uid IN (SELECT id FROM users WHERE status = 'deleted');`,
        `UPDATE restore_stage _b SET r = (r::jsonb || '{"related_error_id": null}')::json WHERE t = 'bug_reports' AND NOT EXISTS (SELECT 1 FROM error_groups g WHERE g.id = (_b.r ->> 'related_error_id')::bigint);`,
        // 로그인 서버(Supabase Auth)는 이 칸들이 비어 있으면(NULL) 로그인할 때 오류를 냄 → 빈 글로
        `UPDATE restore_stage _b SET r = (r::jsonb || '{"confirmation_token": "", "recovery_token": "", "email_change_token_new": "", "email_change_token_current": "", "phone_change_token": "", "reauthentication_token": ""}' || jsonb_build_object('email_change', coalesce(r ->> 'email_change', '')))::json WHERE t = 'auth_users';`,
        `CREATE TEMP TABLE _was ON COMMIT DROP AS SELECT s.* FROM user_state s JOIN restore_stage b ON b.t = 'user_state' AND b.uid = s.user_id;`,
        `CREATE TEMP TABLE _paid ON COMMIT DROP AS SELECT l.user_id, ${WALLET.map(c => `coalesce(sum((l.currency_delta ->> '${c}')::bigint), 0) AS ${c}`).join(', ')} FROM ${PAID} GROUP BY l.user_id;`,
        `INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) SELECT user_id, 'admin_restore', revision, row_to_json(w), ${at}, ${at + 30 * 86400000} FROM _was w;`,
        `DELETE FROM user_state WHERE user_id IN (SELECT user_id FROM _was);`,
        `FOREACH x IN ARRAY ARRAY[${FILL.map(t => `'${t}'`).join(', ')}] LOOP
        tbl := split_part(x, ':', 1); src := coalesce(nullif(split_part(x, ':', 2), ''), tbl);
        SELECT string_agg(quote_ident(c.column_name), ', ') INTO cols FROM information_schema.columns c
         WHERE c.table_schema = CASE WHEN tbl LIKE 'auth.%' THEN 'auth' ELSE 'public' END AND c.table_name = replace(tbl, 'auth.', '') AND c.is_generated = 'NEVER'
           AND c.column_name IN (SELECT DISTINCT k FROM restore_stage _b, json_object_keys(_b.r) k WHERE _b.t = src);
        IF cols IS NOT NULL THEN
            EXECUTE format('INSERT INTO %s (%s) SELECT %s FROM (SELECT p.* FROM restore_stage _b, json_populate_record(NULL::%s, _b.r) p WHERE _b.t = %L) q ON CONFLICT DO NOTHING', tbl, cols, cols, tbl, src);
        END IF;
        IF src = 'users' AND EXISTS (SELECT 1 FROM restore_stage _b LEFT JOIN users u ON u.id = _b.uid WHERE _b.t = 'users' AND u.id IS NULL) THEN RAISE EXCEPTION '유저 번호나 별명을 지금 다른 유저가 쓰고 있어서 멈췄습니다'; END IF;
        IF src = 'auth_identities' AND EXISTS (SELECT 1 FROM restore_stage _b LEFT JOIN auth.identities i ON i.user_id = _b.uid AND i.provider = _b.r ->> 'provider' WHERE _b.t = src AND i.user_id IS NULL) THEN RAISE EXCEPTION '같은 구글 계정으로 새로 가입한 유저가 있어서 멈췄습니다'; END IF;
    END LOOP;
    -- 번호가 이어지게 (새로 채운 번호와 겹치지 않게)
    FOREACH x IN ARRAY ARRAY['users:user_no', 'purchases:id', 'refund_requests:id', 'consent_logs:id', 'ad_rewards:id', 'audit_flags:id', 'bug_reports:id', 'admin_actions:id'] LOOP
        tbl := split_part(x, ':', 1); src := split_part(x, ':', 2);
        EXECUTE format('SELECT setval(pg_get_serial_sequence(%L, %L), greatest((SELECT max(%I) FROM %I), nextval(pg_get_serial_sequence(%L, %L))))', tbl, src, src, tbl, tbl, src);
    END LOOP;`,
        `UPDATE user_state s SET revision = greatest(s.revision, coalesce((SELECT w.revision FROM _was w WHERE w.user_id = s.user_id), 0)) + 1, updated_at = ${at}${WALLET.map(c => `, ${c} = s.${c} + coalesce((SELECT p.${c} FROM _paid p WHERE p.user_id = s.user_id), 0)`).join('')}
 WHERE s.user_id IN (SELECT uid FROM restore_stage WHERE t = 'user_state');`,
        `UPDATE users u SET progress_rank = (b.r ->> 'progress_rank')::int, progress_label = b.r ->> 'progress_label', updated_at = ${at} FROM restore_stage b WHERE b.t = 'users' AND b.uid = u.id;`,
        `INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, balances_after, detail, created_at, day)
SELECT s.user_id, ${key}, 'ADMIN_RESTORE', 'admin', CASE WHEN w.user_id IS NULL THEN '{}' ELSE ${obj(c => `s.${c} - w.${c}`)} END, ${obj(c => `s.${c}`)}, '{"backup":"${day}"}', ${at}, '${today}'
  FROM user_state s LEFT JOIN _was w ON w.user_id = s.user_id WHERE s.user_id IN (SELECT uid FROM restore_stage WHERE t = 'user_state');`,
        // 잔고 검사(D-164)의 기준을 되살린 상태로 다시 잡음
        `DELETE FROM balance_checkpoints WHERE user_id IN (SELECT uid FROM restore_stage WHERE t = 'user_state');`,
        `INSERT INTO balance_checkpoints (user_id, week, balances, battle_cursor, ledger_cursor, created_at)
SELECT s.user_id, '${monday}', ${obj(c => `s.${c}`)}, (SELECT coalesce(max(id), 0) FROM battle_logs), (SELECT coalesce(max(id), 0) FROM asset_ledger), ${at} FROM user_state s WHERE s.user_id IN (SELECT uid FROM restore_stage WHERE t = 'user_state');`,
        `INSERT INTO admin_actions (actor, action, target_type, target_id, memo, created_at) SELECT 'system', 'backup.restore', 'backup', '${day}', '${one ? '한 명' : '전체'} ' || (SELECT count(*) FROM restore_stage WHERE t = 'user_state') || '명 되살림', ${at};`,
        `${DROP}; DROP TABLE _was; DROP TABLE _paid;`];
    return `DO $do$\nDECLARE x text; tbl text; src text; cols text;\nBEGIN\n${body.join('\n')}\nEND $do$;`;
}
export const doneSql = at => `SELECT 'MO-' || lpad(u.user_no::text, 6, '0') AS "되살린 유저", ${[['DM', 'dark_matter'], ['조각', 'shards'], ['코어', 'cores'], ['승급석', 'stones'], ['얻은 별', 'star_count']].map(([k, c]) => `(l.balances_after ->> '${c}')::int AS "${k}"`).join(', ')}
  FROM asset_ledger l JOIN users u ON u.id = l.user_id WHERE l.action = 'ADMIN_RESTORE' AND l.created_at = ${at} ORDER BY u.user_no LIMIT 50;`;

/** Supabase 도구로 SQL 실행 → 줄들. target = 프로젝트 번호 (시험할 때만 이 컴퓨터의 DB 주소) */
const DIR = join(dirname(fileURLToPath(import.meta.url)), '..'), TEMP = join(DIR, '.temp', 'restore');
export function runner(target) {
    return (sql, readOnly = false) => {
        mkdirSync(TEMP, { recursive: true });
        const f = join(TEMP, 'q.sql');
        writeFileSync(f, sql);
        try {   // 주소에 빈칸이 없는 상대 주소로 (폴더 이름에 빈칸이 있어도 됨)
            const r = spawnSync(`npx --yes supabase@3.8.0 db query --remote=${target} --file supabase/.temp/restore/q.sql --output-format json ${readOnly ? '--read-only' : '--yes'}`, { cwd: join(DIR, '..'), shell: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26, env: { ...process.env, NO_COLOR: '1' } });
            if (r.status !== 0) {
                let e = null; try { e = JSON.parse(r.stdout.trim().split('\n').at(-1)).error; } catch (x) { /* 글 그대로 */ }
                if (e?.code === 'DbQueryLoginRequiredError') throw new Stop('Supabase 로그인이 필요합니다. 먼저 배포_개발서버.bat을 한 번 실행해 로그인해 주세요.');
                throw new Error(e?.message || `${r.stdout}${r.stderr}`.trim() || r.error?.message);
            }
            try { return JSON.parse(r.stdout).rows || []; } catch (e) { return []; }
        } finally { rmSync(f, { force: true }); }   // 유저 정보가 남지 않게
    };
}

async function main() {
    const args = process.argv.slice(2), opt = args.find(a => a.startsWith('--project='))?.slice(10), [fileArg, whoArg] = args.filter(a => !a.startsWith('--')), io = createInterface({ input: process.stdin, output: process.stdout });
    const typed = [], waiting = []; io.on('line', l => (waiting.length ? waiting.shift()(l.trim()) : typed.push(l.trim()))); io.on('close', () => waiting.splice(0).forEach(f => f('')));
    const ask = q => { process.stdout.write(q); return typed.length ? Promise.resolve(typed.shift()) : new Promise(r => waiting.push(r)); };
    let run = null, staged = false;
    try {
        const file = resolve((fileArg || await ask('백업 파일을 이 창에 끌어다 놓고 Enter: ')).replace(/^"|"$/g, '')), who = (whoArg || await ask('되살릴 유저 번호 (예: MO-000001, 모두면 전체): ')).toUpperCase();
        const m = /^(?:MO-?)?0*(\d{1,9})$/.exec(who), one = !!m, target = process.env.MO_TEST_DB || opt || REF;
        if (!one && who !== '전체') throw new Stop("유저 번호는 MO-000001 모양으로, 모두 되살리려면 '전체'라고 적어 주세요.");
        if (!process.env.MO_TEST_DB && !/^[a-z]{20}$/.test(target)) throw new Stop('프로젝트 번호가 올바르지 않습니다.');
        const b = await readBackup(file, one ? Number(m[1]) : null), load = loadSql(b.lines);
        console.log(`\n${b.day} 백업 · ${one ? `MO-${m[1].padStart(6, '0')} 한 명` : `전체 ${b.users}명`}${opt ? ` · 프로젝트 ${opt}` : ''}`);
        run = runner(target);
        for (const [i, q] of load.entries()) { run(q); staged = true; if (load.length > 4) console.log(`백업을 임시로 올리는 중 ${i + 1}/${load.length}`); }
        console.log('\n지금과 백업을 비교합니다 (아직 바뀐 것은 없습니다)');
        console.table(run(checkSql(b, one), true).map(({ 순서, ...x }) => x));
        if (!one) console.log('※ 전체를 되살리면 모든 유저의 진행이 백업 때로 돌아갑니다. 점검 중으로 하고 진행하세요.');
        if (await ask("\n되살리려면 '되살리기'라고 적고 Enter (그만두려면 그냥 Enter): ") !== '되살리기') throw new Stop('그만뒀습니다. 바뀐 것은 없습니다.');
        const at = Date.now();
        run(restoreSql(b, one, at)); staged = false;
        const done = run(doneSql(at), true);
        if (!done.length) throw new Stop('되살린 유저가 없습니다. 지금 삭제된 계정이거나 백업에 진행 기록이 없습니다.');
        console.log('\n되살렸습니다.'); console.table(done);
        console.log('유저가 게임을 다시 열면 되살린 기록이 보입니다. 받은 백업 파일은 유저 정보가 있으니 다 썼으면 지워 주세요.');
    } catch (e) { console.error(`\n${e instanceof Stop ? e.message : `되살리지 못했습니다. 유저 정보는 바뀌지 않았습니다.\n${e.message}`}`); process.exitCode = 1; } finally {
        if (staged) try { run(`${DROP};`); } catch (e) { console.error('임시 표 restore_stage를 지우지 못했습니다. 다음에 되살리기를 실행하면 지워집니다.'); process.exitCode = 1; }
        io.close();
    }
}
if (process.argv[1] && basename(process.argv[1]) === 'restore.mjs') await main();
