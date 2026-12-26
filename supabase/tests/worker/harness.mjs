// 로컬 검사 도구 (D-188): 임시 Postgres DB에 migrations 적용 → 서버 함수를 Deno로 띄우기 → 검사 → 지우기
//   PG_URL = 로컬 시험용 Postgres 주소 (기본 postgres://motest:motest@127.0.0.1:5432). DB를 새로 만들고 지우므로 실제 Supabase 주소는 쓰지 않음
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, mkdtempSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '../../tools/build.mjs';
import { startFake } from './fake_supabase.mjs';

export const SERVER_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TEST_SECRET = 'test-secret-0123456789abcdef0123456789abcdef';
const PG = process.env.PG_URL || 'postgres://motest:motest@127.0.0.1:5432';
if (!/@(127\.0\.0\.1|localhost)[:/]?/.test(PG)) throw new Error('PG_URL은 이 컴퓨터의 시험용 Postgres만 됩니다');
const DENO = process.env.DENO || join(SERVER_DIR, 'node_modules', 'deno', process.platform === 'win32' ? 'deno.exe' : 'deno');

const runSql = (url, sql, mode = 'one') => {
    try { return JSON.parse(execFileSync(process.execPath, [join(SERVER_DIR, 'tests', 'sqlrun.mjs'), mode], { env: { ...process.env, DB_URL: url }, input: sql, stdio: 'pipe', maxBuffer: 1 << 28 }).toString()); } catch (e) { throw new Error((e.stderr || e).toString()); }
};
export function newDb() {
    const name = `mo_test_${process.pid}_${Math.floor(Math.random() * 1e6)}`, url = `${PG}/${name}`;
    runSql(`${PG}/postgres`, `CREATE DATABASE ${name}`, 'file');
    runSql(url, readFileSync(join(SERVER_DIR, 'tests', 'stub_supabase.sql'), 'utf8') + readFileSync(join(SERVER_DIR, 'tests', 'stub_auth.sql'), 'utf8'), 'file');
    for (const f of readdirSync(join(SERVER_DIR, 'migrations')).sort()) runSql(url, readFileSync(join(SERVER_DIR, 'migrations', f), 'utf8'), 'file');
    return url;
}

/** config: 관리자 화면, sharedState: 이미 만든 임시 DB를 같이 씀 */
export async function startWorker({ port = 8787 + Math.floor(Math.random() * 500), config = null, sharedState = null, ready = '/v1/time', chunk = 0, supabaseUrl = '', origins = 'http://localhost:8099,http://127.0.0.1:8099,https://localhost,http://localhost' } = {}) {
    const state = sharedState || newDb(), dir = mkdtempSync(join(tmpdir(), 'mo-fn-')), out = join(dir, 'index.js');
    if (config) return startAdmin({ port, state, dir, out, ready, supabaseUrl });
    await bundle('src/entry_edge.js', out);
    const fake = await startFake(state, port);
    const env = { ...process.env, SUPABASE_URL: fake.url, SUPABASE_SERVICE_ROLE_KEY: 'test-service-key', ARCHIVE_CHUNK: String(chunk || ''), BACKUP_CHUNK: String(chunk || ''), DB_URL: state, LOCAL_PORT: String(port), ENVIRONMENT: 'dev', CRON_SECRET: TEST_SECRET,
        DEV_MOCK_IAP: '1', ALLOWED_ORIGINS: origins };
    const proc = spawn(DENO, ['run', '--allow-net', '--allow-env', '--allow-read', '--allow-sys', '--no-lock', out], { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    proc.stdout.on('data', d => { log += d; });
    proc.stderr.on('data', d => { log += d; });
    const base = `${fake.url}/functions/v1/api`;
    for (let i = 0; ; i++) {
        try { const r = await fetch(`${base}${ready}`); if (r.status && r.status !== 502) break; } catch (e) { /* 아직 */ }
        if (proc.exitCode != null || i > 120) throw new Error('서버 함수가 뜨지 않음:\n' + log);
        await new Promise(r => setTimeout(r, 250));
    }
    return {
        base, state, log: () => log, fake, login: (name, provider) => fake.login(name, provider),
        sql: command => runSql(state, command),
        sqlFile: text => { runSql(state, text, 'file'); },
        cron: at => fetch(`${base}/internal/cron?time=${at}`, { method: 'POST', headers: { 'x-cron-secret': TEST_SECRET } }),
        async stop() {
            await fake.stop();
            proc.kill('SIGTERM');
            await new Promise(r => setTimeout(r, 200));
            if (!sharedState) try { runSql(`${PG}/postgres`, `DROP DATABASE ${state.split('/').pop()} WITH (FORCE)`, 'file'); } catch (e) { /* 남아도 됨 */ }
        }
    };
}

/** 관리자: 서버 함수 'admin'(Deno) + 대시보드 웹서버 흉내(누가 보냈는지 붙여 전달만 함 — 시험은 요청 헤더 test-role · test-mail로 고름). 진짜 대시보드 화면 · 웹서버의 시험은 대시보드 git에 있음 (D-193) */
export const PROXY_SECRET = 'test-proxy-secret-0123456789abcdef0123456789';
export const asAdmin = (role, email = 'local-admin@localhost', name = '홍길동') => Buffer.from(JSON.stringify({ email, name, role })).toString('base64url');
async function startAdmin({ port, state, dir, out, ready, supabaseUrl }) {
    await bundle('src/entry_admin.js', out);
    runSql(state, `INSERT INTO admin_settings (key, value, updated_at) VALUES ('admin.proxy', '{"hash":"${createHash('sha256').update(PROXY_SECRET).digest('hex')}"}', 0) ON CONFLICT (key) DO UPDATE SET value = excluded.value`, 'file');
    const fnPort = port + 1000, logs = [], base = `http://127.0.0.1:${port}`, fn = `http://127.0.0.1:${fnPort}/functions/v1/admin`;
    const run = (file, args, opt) => { const p = spawn(file, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opt }); for (const s of [p.stdout, p.stderr]) s.on('data', d => logs.push(d)); return p; };
    const procs = [run(DENO, ['run', '--allow-net', '--allow-env', '--allow-read', '--allow-sys', '--no-lock', out], { cwd: dir, env: { ...process.env, DB_URL: state, LOCAL_PORT: String(fnPort), ENVIRONMENT: 'dev', SUPABASE_URL: supabaseUrl, SUPABASE_SERVICE_ROLE_KEY: 'test-service-key' } })];
    const web = createServer((req, res) => {
        const parts = []; req.on('data', d => parts.push(d));
        req.on('end', async () => {
            const headers = { 'x-mo-proxy': PROXY_SECRET, ...(req.headers['test-role'] ? { 'x-mo-admin': asAdmin(req.headers['test-role'], req.headers['test-mail']) } : {}) };
            if (req.headers['content-type']) headers['content-type'] = req.headers['content-type'];
            try {
                const r = await fetch(`${fn}${req.url}`, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(parts) });
                res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'text/plain', 'x-mo-ready': r.headers.get('x-mo-ready') || '' });
                res.end(Buffer.from(await r.arrayBuffer()));
            } catch (e) { res.writeHead(502, { 'content-type': 'application/json' }); res.end('{"ok":false}'); }
        });
    });
    await new Promise(r => web.listen(port, '127.0.0.1', r));
    for (let i = 0; ; i++) {
        try { if ((await fetch(`${base}${ready}`)).status && (await fetch(fn)).status) break; } catch (e) { /* 아직 */ }
        if (procs.some(p => p.exitCode != null) || i > 160) throw new Error('관리자 서버가 뜨지 않음:\n' + logs.join(''));
        await new Promise(r => setTimeout(r, 250));
    }
    for (let i = 0; i < 40 && (await fetch(`${base}/admin/v1/me`)).status === 502; i++) await new Promise(r => setTimeout(r, 250));
    return { base, fn, state, log: () => logs.join(''), async stop() { web.closeAllConnections(); web.close(); for (const p of procs) p.kill('SIGTERM'); await new Promise(r => setTimeout(r, 300)); } };
}

export function makeChecker() {
    let fail = 0;
    const check = (ok, msg, detail) => { console.log(`${ok ? '  OK  ' : '  FAIL'} ${msg}${!ok && detail !== undefined ? ' → ' + JSON.stringify(detail) : ''}`); if (!ok) fail++; };
    return { check, done: () => { console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); return fail; } };
}
