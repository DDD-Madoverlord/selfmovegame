// 관리자 등록 · 권한 바꾸기 · 비밀번호 정하기 링크 (D-186 · D-187)
//   npm run admin:add -- 이메일 "이름" 권한              → 내 PC의 시험용 DB
//   npm run admin:add -- 이메일 "이름" 권한 remote       → 배포한 개발 DB
//   npm run admin:add -- 이메일 "이름" 권한 prod         → 운영 DB
//   권한: owner(전체) · operator(처리) · viewer(보기만). 이미 있으면 이름 · 권한이 바뀌고, 비밀번호를 다시 정하는 링크가 나옴
//   끝에 keep을 붙이면 이미 비밀번호가 있을 때 링크를 만들지 않음, open을 붙이면 브라우저로 바로 엶 (배포_개발서버.bat이 씀)
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2).map(s => s.trim()), flags = args.filter(a => ['keep', 'open'].includes(a));
const [email = '', name = '', role = '', where = 'local'] = args.filter(a => !flags.includes(a));
const stop = m => { console.error(`${m}\n예) npm run admin:add -- me@gmail.com "홍길동" owner remote`); process.exit(1); };
if (!/^[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+$/.test(email)) stop('이메일이 올바르지 않습니다.');
if (!name || name.length > 40) stop('이름을 적어 주세요 (40자까지).');
if (!['owner', 'operator', 'viewer'].includes(role)) stop('권한은 owner · operator · viewer 중 하나입니다.');
const target = { local: ['mad-overlord-dev', '--local'], remote: ['mad-overlord-dev', '--remote'], prod: ['mad-overlord-prod', '--remote', '--env', 'prod'] }[where.replace(/^--/, '')];
if (!target) stop('어디에 등록할지는 local · remote · prod 중 하나입니다.');

const q = s => `'${s.replace(/'/g, "''")}'`, now = Date.now(), mail = email.toLowerCase();
const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
const js = process.env.WRANGLER_JS || join(dir, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const extra = process.env.MO_PERSIST ? ['--persist-to', process.env.MO_PERSIST] : [];   // 검사용
const wrangler = (sql, extraArgs = []) => execFileSync(process.execPath, [js, 'd1', 'execute', ...target, ...extra, '--yes', ...extraArgs, '--command', sql], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, CI: '1' } });
const place = where.replace(/^--/, '');
/** 대시보드 주소: 배포 파일이 알려 준 것 > 지난 배포 기록 > 로컬 */
function base() {
    if (process.env.MO_ADMIN_URL) return process.env.MO_ADMIN_URL;
    if (place === 'local') return 'http://127.0.0.1:8788';
    if (place === 'remote') try { return JSON.parse(readFileSync(join(dir, '.wrangler', 'deploy_result.json'), 'utf8')).admin || null; } catch (e) { /* 없음 */ }
    return null;
}
try {
    if (place === 'local') {   // 로컬 대시보드가 쓸 비밀 키가 없으면 .dev.vars에 넣어 줌 (git에 안 올라감)
        const f = join(dir, '.dev.vars'), had = existsSync(f) ? readFileSync(f, 'utf8') : '';
        if (!process.env.MO_PERSIST && !/^ADMIN_SECRET=/m.test(had)) appendFileSync(f, `${had && !had.endsWith('\n') ? '\n' : ''}ADMIN_SECRET=${randomBytes(32).toString('hex')}\n`);
    }
    let code = randomBytes(24).toString('base64url');
    if (flags.includes('keep')) {
        const out = wrangler(`SELECT count(*) AS n FROM admins WHERE email = ${q(mail)} AND password_hash IS NOT NULL`, ['--json']);
        if (JSON.parse(out.slice(out.indexOf('[')))[0].results[0].n) code = null;
    }
    wrangler(`INSERT INTO admins (email, name, role, is_active, created_at) VALUES (${q(mail)}, ${q(name)}, ${q(role)}, 1, ${now}) ON CONFLICT(email) DO UPDATE SET ${flags.includes('keep') ? '' : 'name = excluded.name, '}role = excluded.role, is_active = 1; `
        + (code ? `UPDATE admins SET setup_hash = ${q(createHash('sha256').update(code).digest('hex'))}, setup_expires_at = ${now + 24 * 3600000} WHERE email = ${q(mail)}; ` : '')
        + `INSERT INTO admin_actions (actor, action, target_type, target_id, after_json, memo, created_at) VALUES ('system', 'admin.set', 'admin', ${q(mail)}, ${q(JSON.stringify({ role, isActive: true }))}, '명령으로 등록', ${now})`);
    console.log(`등록했습니다: ${mail} · ${name} · ${role} (${place})`);
    if (code) {
        const link = `${base() || '<대시보드 주소>'}/#setup=${encodeURIComponent(mail)}:${code}`;
        console.log(`\n비밀번호를 정하는 링크 (한 번만 · 24시간):\n  ${link}\n`);
        if (flags.includes('open') && process.platform === 'win32' && base()) spawn('rundll32', ['url.dll,FileProtocolHandler', link], { detached: true, stdio: 'ignore' }).unref();
    } else console.log('비밀번호는 이미 정해져 있습니다.');
} catch (e) {
    console.error(`${String(e.stdout || '').slice(-1500)}${String(e.stderr || '').slice(-1500)}` || e.message);
    process.exit(1);
}
