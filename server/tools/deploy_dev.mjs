// 개발 서버 한 번에 배포 (D-186): 로그인 확인 → DB 갱신 → 게임 서버 → 관리자 대시보드 → 관리자 등록 · 비밀번호 정하기 링크 → 확인
//   배포_개발서버.bat을 두 번 클릭하거나  npm run deploy:all
//   결과는 server/.wrangler/deploy_result.json · deploy_log.txt 에 남음 (git에 안 올라감). 운영 서버는 건드리지 않음
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(dir, '.wrangler');
const js = process.env.WRANGLER_JS || join(dir, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const LOG = join(out, 'deploy_log.txt'), result = { startedAt: new Date().toISOString(), steps: [] };
mkdirSync(out, { recursive: true });
writeFileSync(LOG, '');
const save = () => writeFileSync(join(out, 'deploy_result.json'), JSON.stringify(result, null, 2));
const say = t => { console.log(t); appendFileSync(LOG, t + '\n'); };
/** 도중에 묻지 않게 CI로 실행하고 화면과 기록에 같이 남김 */
function run(file, args, { quiet = false, input = undefined } = {}) {
    const r = spawnSync(process.execPath, [file, ...args], { cwd: dir, encoding: 'utf8', input, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'], env: { ...process.env, CI: '1', NO_COLOR: '1', FORCE_COLOR: '0', WRANGLER_SEND_METRICS: 'false' }, maxBuffer: 1 << 26 });
    const text = `${r.stdout || ''}${r.stderr || ''}`;
    if (quiet) appendFileSync(LOG, `[${args.slice(0, 2).join(' ')}] 종료 ${r.status}\n`); else say(text.trim());
    return { ok: r.status === 0, text, stdout: r.stdout || '' };
}
const wait = ms => new Promise(r => setTimeout(r, Number(process.env.MO_WAIT) || ms));
/** 처음 만드는 Worker는 올린 직후 잠깐 '없는 Worker'(10007)로 나올 때가 있음 (2026-12-25) → 기다렸다가 다시 */
async function deploy(args) {
    for (let i = 0; ; i++) {
        const r = run(js, ['deploy', ...args]);
        if (r.ok || i >= 3 || !r.text.includes('10007')) return r;
        say('방금 만든 서버가 아직 준비되지 않았습니다. 10초 뒤 자동으로 다시 시도합니다…');
        await wait(10000);
    }
}
class Stop extends Error {}
function step(name, r, extra = {}) {
    result.steps.push({ name, ok: r.ok, ...extra });
    save();
    if (!r.ok) throw new Stop(`'${name}'에서 멈췄습니다. 위의 내용을 Claude에게 알려 주세요.`);
}
const urlOf = t => /https:\/\/[\w.-]+\.workers\.dev/.exec(t)?.[0] || null;
const whoami = () => { const r = run(js, ['whoami', '--json'], { quiet: true }); try { return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); } catch (e) { return null; } };
async function status(url, opt) {
    for (let i = 0; i < 6; i++) {   // 배포 직후에는 잠깐 안 열릴 수 있음
        try { const r = await fetch(url, { redirect: 'manual', ...opt }); if (r.status < 500 && r.status !== 404) return r.status; } catch (e) { /* 다시 */ }
        await wait(5000);
    }
    return 0;
}

try {
    say('\n[1/6] Cloudflare 로그인 확인');
    let me = whoami();
    if (!me?.loggedIn && !me?.email) {
        say('로그인이 필요합니다. 열리는 브라우저에서 허용을 눌러 주세요.');
        spawnSync(process.execPath, [js, 'login'], { cwd: dir, stdio: 'inherit' });
        me = whoami();
    }
    step('로그인', { ok: !!(me && (me.loggedIn || me.email)) });
    say(`로그인됨: ${me.email || '(이메일 확인 안 됨)'}`);

    say('\n[2/6] DB 갱신 (개발 DB)');
    step('DB 갱신', run(js, ['d1', 'migrations', 'apply', 'mad-overlord-dev', '--remote']));

    say('\n[3/6] 게임 서버 배포 (mad-overlord-api-dev)');
    let r = await deploy(['--env=']);
    result.api = urlOf(r.text);
    step('게임 서버', r);
    const secrets = run(js, ['secret', 'list', '--env='], { quiet: true });
    result.hasJwtSecret = secrets.stdout.includes('JWT_SECRET');
    if (!result.hasJwtSecret) say('⚠ 게임 서버에 JWT_SECRET이 없습니다 — 로그인이 안 됩니다. npx wrangler secret put JWT_SECRET 으로 넣어 주세요.');

    say('\n[4/6] 관리자 대시보드 배포 (mad-overlord-admin-dev)');
    r = await deploy(['-c', 'wrangler.admin.jsonc', '--env=']);
    result.admin = urlOf(r.text);
    step('관리자 대시보드', r);
    const conf = ['-c', 'wrangler.admin.jsonc', '--env='], have = run(js, ['secret', 'list', ...conf], { quiet: true });
    if (!have.ok) step('비밀 키 확인', have);
    if (!have.stdout.includes('ADMIN_SECRET')) {   // 무작위로 만들어 바로 Cloudflare에 — 화면 · 파일에 남기지 않음. 한 번 넣으면 바꾸지 않음 (바꾸면 비밀번호를 모두 다시 정해야 함)
        say('대시보드 비밀 키를 만들어 넣습니다.');
        step('비밀 키', run(js, ['secret', 'put', 'ADMIN_SECRET', ...conf], { quiet: true, input: randomBytes(32).toString('hex') }));
    }

    say('\n[5/6] 관리자 등록 (전체 권한)');
    // 다른 이메일로 하려면 npm run deploy:all -- 이메일
    result.email = (process.argv.slice(2).find(a => a.includes('@')) || me.email || '').toLowerCase();
    // 링크가 기록 파일에 남지 않게 창에만 바로 보여 줌. 비밀번호를 이미 정했으면 링크를 새로 만들지 않음
    const add = spawnSync(process.execPath, [join(dir, 'tools', 'admin_add.mjs'), result.email, '운영자', 'owner', 'remote', 'keep', 'open'], { cwd: dir, stdio: 'inherit', env: { ...process.env, MO_ADMIN_URL: result.admin || '' } });
    step('관리자 등록', { ok: add.status === 0 });

    say('\n[6/6] 확인');
    if (result.api) result.apiStatus = await status(`${result.api}/v1/time`);
    if (result.admin) {
        result.adminStatus = await status(`${result.admin}/`);
        result.adminApiStatus = await status(`${result.admin}/admin/v1/me`);
    }
    say(`게임 서버: ${result.apiStatus === 200 ? '정상' : `확인 필요 (${result.apiStatus})`}`);
    say(`대시보드: ${result.adminStatus === 200 && result.adminApiStatus === 401 ? '정상 — 로그인해야 볼 수 있음' : `확인 필요 (${result.adminStatus} · ${result.adminApiStatus})`}`);
    result.ok = true;
    say(`\n끝났습니다.\n대시보드 주소: ${result.admin}\n등록한 관리자: ${result.email}\n비밀번호를 아직 안 정했으면 열린 브라우저(또는 위의 링크)에서 정해 주세요.\nClaude에게 "배포 끝났어"라고 알려 주세요.`);
} catch (e) {
    result.ok = false;
    result.error = String(e.message);
    say(`\n${e instanceof Stop ? e.message : e.stack}`);
    process.exitCode = 1;
} finally {
    result.finishedAt = new Date().toISOString();
    save();
}
