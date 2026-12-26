// 개발 서버 한 번에 배포 (D-190 · D-191) — 배포_개발서버.bat을 두 번 클릭하거나  npm run deploy
//   Supabase: 게임 서버 함수 'api' · 관리자 함수 'admin'   Cloudflare: 대시보드 웹서버(mad-overlord-admin-dev)
//   처음 한 번은 두 곳의 로그인이 필요할 수 있음. 표(DB)는 건드리지 않음. 기록: supabase/.temp/deploy_log.txt (git에 안 올라감, 비밀 값 · 링크는 적지 않음)
//   Supabase 계정은 개발자(Developer) 권한이면 됨 — 함수 비밀 값(Secrets)을 쓰지 않음
//   비밀번호를 잊었을 때:  npm run deploy -- 이메일 reset
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REF = 'zbprmbooxbymihwdhijn', URL_ = `https://${REF}.supabase.co`, REGION = '?forceFunctionRegion=ap-northeast-2';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(dir, '..'), web = join(root, 'admin-dashboard-v2', 'worker'), TEMP = join(dir, '.temp'), LOG = join(TEMP, 'deploy_log.txt');
mkdirSync(TEMP, { recursive: true });
writeFileSync(LOG, `${new Date().toISOString()}\n`);
const say = t => { console.log(t); appendFileSync(LOG, `${t}\n`); };
const wait = ms => new Promise(r => setTimeout(r, Number(process.env.MO_WAIT) || ms));
/** 인자에 빈칸이 없어서 명령 창을 거쳐도 안전 (npx는 Windows에서 .cmd라 필요) */
const run = (cmd, cwd, opt = {}) => {
    const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', stdio: [opt.input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'], maxBuffer: 1 << 26, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', WRANGLER_SEND_METRICS: 'false' }, ...opt });
    return { ok: r.status === 0, text: `${r.stdout || ''}${r.stderr || ''}`.trim() || r.error?.message || '', out: r.stdout || '' };
};
const sb = (args, opt) => run(`npx --yes supabase@3.8.0 ${args}`, root, opt), cf = (args, opt) => run(`npx --yes wrangler@4.172.1 ${args}`, web, opt);
class Stop extends Error {}
const need = (name, r) => { if (!r.ok) throw new Stop(`'${name}'에서 멈췄습니다.\n${r.text}`); return r; };

try {
    say('[1/6] 로그인 확인 (처음에는 도구를 내려받느라 조금 걸립니다)');
    let p = sb('projects list');
    if (!p.ok) {
        say('Supabase 로그인이 필요합니다. 브라우저에서 승인한 뒤 나오는 코드를 이 창에 붙여 넣어 주세요.');
        sb('login', { stdio: 'inherit' });
        p = need('Supabase 로그인', sb('projects list'));
    }
    if (!p.out.includes(REF)) throw new Stop('로그인한 Supabase 계정에 Mad Overlord 프로젝트가 없습니다.');
    const who = () => { const r = cf('whoami --json'); try { const j = JSON.parse(r.out.slice(r.out.indexOf('{'))); return j.loggedIn || j.email ? j : null; } catch (e) { return null; } };
    let me = who();
    if (!me) {
        say('Cloudflare 로그인이 필요합니다. 열리는 브라우저에서 허용을 눌러 주세요.');
        cf('login', { stdio: 'inherit' });
        me = who();
    }
    if (!me) throw new Stop('Cloudflare 로그인이 되지 않았습니다.');
    say('Supabase · Cloudflare 로그인됨');

    say('\n[2/6] 대시보드 비밀 값 (무작위로 만들어 바로 넣음 — 화면 · 기록에 남기지 않음)');
    // 원문은 Cloudflare에만, Supabase DB에는 해시만 (해시로는 원문을 알 수 없음). 배포할 때마다 새로 만듦
    const proxy = randomBytes(32).toString('hex'), hash = createHash('sha256').update(proxy).digest('hex');
    writeFileSync(join(TEMP, 'proxy.sql'), `INSERT INTO public.admin_settings (key, value, updated_by, updated_at) VALUES ('admin.proxy', '{"hash":"${hash}"}', 'deploy', ${Date.now()}) ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at;\n`);
    const saved = sb(`db query --remote=${REF} --file supabase/.temp/proxy.sql --yes`);
    say(saved.ok ? '넣었습니다' : `DB에 바로 넣지 못했습니다. 이 창을 닫지 말고 Claude에게 "확인 값을 넣어 줘"라고 말해 주세요 (10분까지 기다립니다).\n${saved.text}`);

    say('\n[3/6] Supabase 서버 함수 올리기 (api · admin)');
    for (const f of ['api', 'admin']) say(need(`서버 함수 ${f}`, sb(`functions deploy ${f} --remote=${REF} --use-api --no-verify-jwt --yes`)).text);
    sb(`functions delete probe --remote=${REF} --yes`);   // 점검용으로 잠깐 올렸던 함수 (없으면 그냥 넘어감)

    say('\n[4/6] Cloudflare 대시보드 웹서버 올리기');
    let d = cf('deploy');
    for (let i = 0; !d.ok && d.text.includes('10007') && i < 3; i++) { say('방금 만든 서버가 아직 준비되지 않았습니다. 10초 뒤 다시 합니다…'); await wait(10000); d = cf('deploy'); }
    say(need('대시보드 웹서버', d).text);
    const site = /https:\/\/[\w.-]+\.workers\.dev/.exec(d.text)?.[0];
    need('전달 비밀 값', cf('secret put ADMIN_PROXY_SECRET', { input: proxy }));

    say('\n[5/6] 관리자 등록 (전체 권한)');
    const args = process.argv.slice(2), email = (args.find(a => a.includes('@')) || me.email || '').toLowerCase();
    let link = null;
    for (let i = 0; ; i++) {   // 새 비밀 값이 퍼질 때까지 잠깐
        let r = null, j = {};
        try { r = await fetch(`${URL_}/functions/v1/admin/internal/admin-link${REGION}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mo-proxy': proxy }, body: JSON.stringify({ email, name: '운영자', role: 'owner', reset: args.includes('reset') }) }); j = await r.json(); } catch (e) { j = { message: e.message }; }
        if (j.ok) { link = j.code && site ? `${site}/#setup=${encodeURIComponent(j.email)}:${j.code}` : null; break; }
        if (r?.status === 400 || i >= (saved.ok ? 9 : 200)) throw new Stop(`관리자를 등록하지 못했습니다: ${r?.status || ''} ${j.message || j.error?.message || ''}`);
        await wait(3000);
    }
    say(`등록됨: ${email}`);

    say('\n[6/6] 확인');
    const get = async u => { try { const r = await fetch(u, { redirect: 'manual' }); return { s: r.status, t: await r.text() }; } catch (e) { return { s: 0, t: e.message }; } };
    let ok = false, a, b, c, row = 0;
    const files = ['login.js', 'key.js', 'dashboard.css', 'support.css'];
    for (let i = 0; i < 20 && !ok; i++) {   // 새 버전이 퍼지는 동안에는 일부 파일만 열릴 때가 있음 → 다섯 번 이어서 모두 정상일 때까지
        if (i) await wait(2000);
        const f = await Promise.all(files.map(x => get(`${site}/${x}?t=${Date.now()}`)));
        [a, b, c] = await Promise.all([get(`${URL_}/functions/v1/api/v1/health${REGION}`), get(`${site}/`), get(`${site}/admin/v1/me`)]);
        row = a.t.includes('"db":"ok"') && b.s === 200 && c.s === 401 && f.every(x => x.s === 200) ? row + 1 : 0;
        ok = row >= 5;
    }
    say(`게임 서버: ${a.t.includes('"db":"ok"') ? '정상' : `확인 필요 (${a.s})`}\n대시보드: ${b.s === 200 && c.s === 401 ? '정상 — 로그인해야 볼 수 있음' : `확인 필요 (${b.s} · ${c.s} ${c.t.slice(0, 200)})`}`);
    if (!ok) throw new Stop('올렸지만 확인이 안 됩니다.');
    say('\n끝났습니다.');
    console.log(`대시보드 주소: ${site}\n관리자: ${email}`);   // 주소 · 링크는 창에만
    if (link) {
        console.log(`\n비밀번호를 정해 주세요 (24시간 안에 한 번만 쓸 수 있는 링크 — 다른 사람에게 보내지 마세요). 브라우저가 열립니다:\n${link}`);
        if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', link], { detached: true, stdio: 'ignore' }).unref();
    } else console.log('비밀번호는 전에 정한 것을 그대로 씁니다.');
    console.log('\nClaude에게 "배포 끝났어"라고 알려 주세요.');
} catch (e) {
    say(`\n${e instanceof Stop ? e.message : e.stack}\n\n이 창의 내용을 Claude에게 알려 주세요.`);
    process.exitCode = 1;
}
