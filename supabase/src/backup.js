/* 매일 백업 (D-197): 잃으면 되돌릴 수 없는 것 — 계정(이메일 포함) · 유저 상태 · 결제 · 환불 · 패스 · 동의 — 을 하루 한 번 통째로 압축 저장
     backupStep  새벽 3시부터 10분마다 한 번씩 이어서. 유저 CHUNK명씩, 한 묶음은 SQL 한 문장으로 읽음 → 한 유저의 상태와 결제가 항상 같은 순간의 것
                 올린 파일을 다시 받아 풀어서 줄 수까지 확인. 다 담은 뒤 '파일 속 유저 수 = DB 유저 수'일 때만 done (다르면 처음부터, 세 번 실패하면 멈춤)
     정리        최근 7일 + 월요일 것은 4주. 끝난 백업이 KEEP_MIN개보다 적게 남으면 오래된 것도 지우지 않음 (백업이 멈춘 사이 마지막 것까지 지우지 않게)
   파일: backup/<날짜>/part-000.jsonl.gz — 한 줄 = { "t": 표 이름, "r": 그 줄 }. 마지막 파일의 '_end' 줄에 전체 줄 수 (받은 파일이 끝까지 다 있는지 확인용). 되살리기: tools/restore.mjs
   담지 않는 것: 판 기록 · 습득 내역(주별 파일이 따로 있음, archive.js), 오류 · 접속 기록, 비밀번호 · 로그인 토큰 */
import { kstDayKey } from '../../js/engine_v2/kstTime_v2.js';
import { gzip, hex } from './archive.js';

const DAY = 86400000, HOUR = 3600000, CHUNK = 1000, PER_RUN = 3, START_HOUR = 3, KEEP_MIN = 3;
export const POLICY = { daily: 7, weekly: 4, startHour: START_HOUR };
const SECRET = ['encrypted_password', 'confirmation_token', 'recovery_token', 'email_change_token_new', 'email_change_token_current', 'phone_change_token', 'reauthentication_token', 'confirmed_at'];

/** 유저에 딸린 표: [이름, 조건]. u = 이번 묶음의 유저(id) */
const MINE = ['user_state', 'purchases', 'refund_requests', 'pass_claims', 'ad_rewards', 'consent_logs', 'installs', 'audit_flags', 'bug_reports'];
const row = (t, from, where, json = 'row_to_json(x)::text') => `SELECT '${t}' AS t, ${json} AS r FROM ${from} x WHERE ${where}`;
const USERS_SQL = `WITH u AS MATERIALIZED (SELECT user_no, id FROM users WHERE user_no > ? ORDER BY user_no LIMIT ?)
    ${[row('users', 'users', 'x.id IN (SELECT id FROM u)'), row('auth_users', 'auth.users', 'x.id IN (SELECT id FROM u)', `(to_jsonb(x)${SECRET.map(c => ` - '${c}'`).join('')})::text`),
        row('auth_identities', 'auth.identities', 'x.user_id IN (SELECT id FROM u)', `(to_jsonb(x) - 'email')::text`), ...MINE.map(t => row(t, t, 'x.user_id IN (SELECT id FROM u)'))].join('\n    UNION ALL ')}`;
/** 유저와 상관없는 것 + 유저 번호가 비어 있는 것 (게스트의 약관 동의 등) */
const COMMON_SQL = [row('products', 'products', 'true'), row('link_reward_claims', 'link_reward_claims', 'true'), row('admin_actions', 'admin_actions', 'true'), row('stats_daily', 'stats_daily', 'true'),
    row('stats_economy_daily', 'stats_economy_daily', 'true'), row('stats_retention', 'stats_retention', 'true'), row('archive_weeks', 'archive_weeks', 'true'), row('archive_files', 'archive_files', 'true'),
    row('admin_settings', 'admin_settings', `x.key ~ '^(alert|cleanup|rules|migration)[.]'`), ...['purchases', 'refund_requests', 'consent_logs', 'bug_reports'].map(t => row(t, t, 'x.user_id IS NULL'))].join('\n    UNION ALL ');

const gunzip = async bytes => new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const pathOf = (day, part) => `backup/${day}/part-${String(part).padStart(3, '0')}.jsonl.gz`;
const add = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = (o[k] || 0) + v; return o; };
const countLines = text => { const n = {}; for (const m of text.matchAll(/^\{"t":"(\w+)"/gm)) n[m[1]] = (n[m[1]] || 0) + 1; delete n._backup; delete n._end; return n; };
const parse = s => (typeof s === 'string' ? JSON.parse(s) : s || {});
const same = (a, b) => Object.keys({ ...a, ...b }).every(k => (a[k] || 0) === (b[k] || 0));

/** 파일 하나 저장 → 다시 받아 값 · 줄 수 확인 */
async function save(env, day, part, results, from, to, end = null) {
    const rows = {};
    let text = `{"t":"_backup","r":${JSON.stringify({ version: 1, day, part, from, to })}}\n`;
    for (const x of results) { rows[x.t] = (rows[x.t] || 0) + 1; text += `{"t":"${x.t}","r":${x.r.replace(/[\r\n]+/g, ' ')}}\n`; }
    if (end) text += `{"t":"_end","r":${JSON.stringify(end)}}\n`;
    const bytes = await gzip(text), sum = await hex(bytes), path = pathOf(day, part);
    await env.STORAGE.put(path, bytes);
    const back = await env.STORAGE.get(path);
    if (await hex(back) !== sum || !same(countLines(await gunzip(back)), rows)) throw new Error(`백업 파일이 올린 것과 다름: ${path}`);
    return { path, rows, bytes: bytes.length, sum };
}

/** 오늘 백업을 이어서. 할 일이 없으면 null */
export async function backupStep(env, now) {
    if (!env.STORAGE) return null;
    const db = env.DB, day = kstDayKey(now);
    if (now < Date.parse(`${day}T00:00:00+09:00`) + START_HOUR * HOUR) return null;
    let b = await db.prepare('SELECT * FROM backups WHERE day = ?').bind(day).first();
    if (b && b.status !== 'open') return null;
    if (!b) {
        await db.batch([db.prepare(`UPDATE backups SET status = 'failed' WHERE status = 'open' AND day < ?`).bind(day), db.prepare('INSERT INTO backups (day, started_at) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(day, now)]);
        b = { last_no: 0, rows: '{}', bytes: 0, tries: 0 };
    }
    let at = b.last_no, rows = parse(b.rows), bytes = b.bytes;
    const size = env.BACKUP_CHUNK || CHUNK, put = async (part, results, from, to, end) => {
        const f = await save(env, day, part, results, from, to, end);
        rows = add(rows, f.rows); bytes += f.bytes; at = to ?? at;
        await db.batch([db.prepare(`INSERT INTO backup_files (day, part, path, from_no, to_no, rows, bytes, sha256) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT (day, part) DO UPDATE SET from_no = ?4, to_no = ?5, rows = ?6, bytes = ?7, sha256 = ?8`)
            .bind(day, part, f.path, from, to, JSON.stringify(f.rows), f.bytes, f.sum), db.prepare('UPDATE backups SET last_no = ?, rows = ?, bytes = ? WHERE day = ?').bind(at, JSON.stringify(rows), bytes, day)]);
    };
    const { n: parts } = await db.prepare('SELECT count(*) AS n FROM backup_files WHERE day = ?').bind(day).first();
    let part = parts;
    if (part === 0) { await put(0, (await db.prepare(COMMON_SQL).all()).results, null, null); part = 1; }
    for (let i = 0; i < PER_RUN; i++) {
        const next = await db.prepare('SELECT max(user_no) AS last, count(*) AS n FROM (SELECT user_no FROM users WHERE user_no > ? ORDER BY user_no LIMIT ?) x').bind(at, size).first();
        if (!next.n) return finish(env, day, now, at, rows, b.tries, () => put(part, [], at, at, rows));
        const { results } = await db.prepare(USERS_SQL).bind(at, size).all();
        await put(part++, results, at, next.last);
    }
    return { day, done: false, users: rows.users || 0 };
}

async function finish(env, day, now, at, rows, tries, close) {
    const db = env.DB, n = await db.prepare(`SELECT (SELECT count(*) FROM users WHERE user_no <= ?1) AS users, (SELECT coalesce(sum((rows ->> 'users')::bigint), 0) FROM backup_files WHERE day = ?2) AS saved`).bind(at, day).first();
    if (n.users !== n.saved) {
        const failed = tries >= 2;
        await db.batch([db.prepare('DELETE FROM backup_files WHERE day = ?').bind(day), db.prepare(`UPDATE backups SET tries = tries + 1, status = ?, last_no = 0, rows = '{}', bytes = 0 WHERE day = ?`).bind(failed ? 'failed' : 'open', day)]);
        throw new Error(`백업 유저 수가 다름 (${day}): 파일 ${n.saved} · DB ${n.users}${failed ? ' — 세 번 실패해서 오늘은 멈춤' : ''}`);
    }
    await close();
    await db.prepare(`UPDATE backups SET status = 'done', done_at = ? WHERE day = ?`).bind(now, day).run();
    return { day, done: true, users: rows.users || 0, removed: await expire(env, day) };
}

/** 기간이 지난 백업 삭제 → 지운 날짜들 */
export async function expire(env, today) {
    const db = env.DB, age = d => Math.round((Date.parse(today) - Date.parse(d)) / DAY), { results } = await db.prepare('SELECT day, status FROM backups ORDER BY day DESC').all();
    const keep = d => age(d) < POLICY.daily || (new Date(`${d}T00:00:00Z`).getUTCDay() === 1 && age(d) < POLICY.weekly * 7 + 7), out = [];
    let good = 0;
    for (const b of results) {
        if (keep(b.day) || (b.status === 'done' && good < KEEP_MIN)) { if (b.status === 'done') good++; continue; }
        // 저장소에 실제로 있는 파일을 지움 — 올리다 실패해서 목록(backup_files)에 없는 파일도 남지 않게 (유저 정보가 있으므로)
        for (let i = 0; ; i++) {
            const left = await env.STORAGE.list(`backup/${b.day}`);
            if (!left.length) break;
            if (i === 5) throw new Error(`기간이 지난 백업 파일이 지워지지 않음: ${b.day}`);
            for (const path of left) await env.STORAGE.del(path);
        }
        await db.batch([db.prepare('DELETE FROM backup_files WHERE day = ?').bind(b.day), db.prepare('DELETE FROM backups WHERE day = ?').bind(b.day)]);
        out.push(b.day);
    }
    return out;
}
