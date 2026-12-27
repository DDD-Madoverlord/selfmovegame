// 로컬 Worker 검사 도구: 임시 D1에 마이그레이션 → wrangler dev 띄우기 → 검사 → 끄기
// wrangler는 명령 창(cmd)을 거치지 않고 Node로 직접 실행 — Windows에서 폴더 이름에 공백이 있어도 됨 ('D:\\0. Project\\…', 12-16)
// WRANGLER_JS 환경 변수로 wrangler.js 경로를 바꿀 수 있음 (기본: server/node_modules/wrangler/bin/wrangler.js)
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SERVER_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TEST_SECRET = 'test-secret-0123456789abcdef0123456789abcdef';
const isWin = process.platform === 'win32';

function wranglerJs() {
    if (process.env.WRANGLER_JS) return process.env.WRANGLER_JS;
    const local = join(SERVER_DIR, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
    if (existsSync(local)) return local;
    throw new Error('wrangler가 없습니다 — server 폴더에서 npm install');
}

const ENV = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' };

function wrangler(args, opts = {}) {
    try {
        return execFileSync(process.execPath, [wranglerJs(), ...args], { cwd: SERVER_DIR, env: ENV, stdio: 'pipe', ...opts }).toString();
    } catch (e) {
        throw new Error(`wrangler ${args.slice(0, 3).join(' ')} 실패:\n${(e.stderr || '').toString()}${(e.stdout || '').toString()}`);
    }
}

/** config: 다른 설정 파일(관리자 Worker), sharedState: 이미 만든 임시 DB를 같이 씀 */
export async function startWorker({ port = 8787 + Math.floor(Math.random() * 500), config = null, sharedState = null, ready = '/v1/time', noSecret = false } = {}) {
    const state = sharedState || mkdtempSync(join(tmpdir(), 'mo-d1-'));
    if (!sharedState) wrangler(['d1', 'migrations', 'apply', 'mad-overlord-dev', '--local', '--persist-to', state]);
    const proc = spawn(process.execPath, [wranglerJs(), 'dev', ...(config ? ['-c', config, '--env='] : []), '--local', '--port', String(port), '--ip', '127.0.0.1', '--persist-to', state,
        '--var', `JWT_SECRET:${TEST_SECRET}`, '--var', 'DEV_FAKE_GOOGLE:1', ...(config ? ['--var', `ADMIN_SECRET:${noSecret ? 'short' : TEST_SECRET}`] : []), '--show-interactive-dev-session=false'],
        { cwd: SERVER_DIR, env: ENV, stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    proc.stdout.on('data', d => { log += d; });
    proc.stderr.on('data', d => { log += d; });
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 120; i++) {
        try { const r = await fetch(`${base}${ready}`); if (r.status) break; } catch (e) { /* 아직 */ }
        if (proc.exitCode != null) throw new Error('wrangler dev 종료:\n' + log);
        await new Promise(r => setTimeout(r, 500));
        if (i === 119) throw new Error('wrangler dev가 뜨지 않음:\n' + log);
    }
    return {
        base, state, log: () => log,
        sql: (command) => JSON.parse(wrangler(['d1', 'execute', 'mad-overlord-dev', '--local', '--persist-to', state, '--json', '--command', command]))[0].results,
        /** 긴 SQL은 파일로 (명령줄 길이 제한) */
        sqlFile: (text) => { const f = join(state, 'seed.sql'); writeFileSync(f, text); wrangler(['d1', 'execute', 'mad-overlord-dev', '--local', '--persist-to', state, '--yes', '--file', f]); },
        async stop() {
            if (isWin) { try { execFileSync('taskkill', ['/pid', String(proc.pid), '/T', '/F']); } catch (e) { /* 이미 끝남 */ } }
            else proc.kill('SIGTERM');
            await new Promise(r => setTimeout(r, 300));
            if (!sharedState) try { rmSync(state, { recursive: true, force: true }); } catch (e) { /* 잠김 */ }
        }
    };
}

export function makeChecker() {
    let fail = 0;
    const check = (ok, msg, detail) => { console.log(`${ok ? '  OK  ' : '  FAIL'} ${msg}${!ok && detail !== undefined ? ' → ' + JSON.stringify(detail) : ''}`); if (!ok) fail++; };
    return { check, done: () => { console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); return fail; } };
}
