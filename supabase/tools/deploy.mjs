// 게임 개발 서버 배포 (D-190 · D-193) — 배포_개발서버.bat을 두 번 클릭하거나  npm run deploy
//   Supabase 서버 함수 두 개: 게임 서버 'api' · 관리자 함수 'admin'. 표(DB)는 건드리지 않음. 대시보드 화면 · 웹서버는 대시보드 git에서 따로 배포
//   처음 한 번은 로그인이 필요할 수 있음. 계정은 개발자(Developer) 권한이면 됨. 기록: supabase/.temp/deploy_log.txt (git에 안 올라감)
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REF = 'zbprmbooxbymihwdhijn', URL_ = `https://${REF}.supabase.co/functions/v1`, REGION = '?forceFunctionRegion=ap-northeast-2';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(dir, '..'), TEMP = join(dir, '.temp'), LOG = join(TEMP, 'deploy_log.txt');
mkdirSync(TEMP, { recursive: true });
writeFileSync(LOG, `${new Date().toISOString()}\n`);
const say = t => { console.log(t); appendFileSync(LOG, `${t}\n`); };
const wait = ms => new Promise(r => setTimeout(r, Number(process.env.MO_WAIT) || ms));
/** 인자에 빈칸이 없어서 명령 창을 거쳐도 안전 (npx는 Windows에서 .cmd라 필요) */
const sb = (args, opt = {}) => {
    const r = spawnSync(`npx --yes supabase@3.8.0 ${args}`, { cwd: root, shell: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }, ...opt });
    return { ok: r.status === 0, text: `${r.stdout || ''}${r.stderr || ''}`.trim() || r.error?.message || '', out: r.stdout || '' };
};
class Stop extends Error {}
const need = (name, r) => { if (!r.ok) throw new Stop(`'${name}'에서 멈췄습니다.\n${r.text}`); return r; };

try {
    say('[1/3] 로그인 확인 (처음에는 도구를 내려받느라 조금 걸립니다)');
    let p = sb('projects list');
    if (!p.ok) {
        say('Supabase 로그인이 필요합니다. 브라우저에서 승인한 뒤 나오는 코드를 이 창에 붙여 넣어 주세요.');
        sb('login', { stdio: 'inherit' });
        p = need('Supabase 로그인', sb('projects list'));
    }
    if (!p.out.includes(REF)) throw new Stop('로그인한 Supabase 계정에 Mad Overlord 프로젝트가 없습니다.');
    say('로그인됨');

    say('\n[2/3] 서버 함수 올리기 (api · admin)');
    for (const f of ['api', 'admin']) say(need(`서버 함수 ${f}`, sb(`functions deploy ${f} --remote=${REF} --use-api --no-verify-jwt --yes`)).text);

    say('\n[3/3] 확인');
    const get = async u => { try { const r = await fetch(u); return { s: r.status, t: await r.text() }; } catch (e) { return { s: 0, t: e.message }; } };
    let a, b, good = false;
    for (let i = 0; i < 10 && !good; i++) {
        if (i) await wait(2000);
        [a, b] = await Promise.all([get(`${URL_}/api/v1/health${REGION}`), get(`${URL_}/admin${REGION}`)]);
        good = a.t.includes('"db":"ok"') && b.s === 404;   // 관리자 함수는 대시보드가 아닌 곳에서 부르면 404가 정상
    }
    say(`게임 서버: ${a.t.includes('"db":"ok"') ? '정상' : `확인 필요 (${a.s})`}\n관리자 함수: ${b.s === 404 ? '정상 — 대시보드만 부를 수 있음' : `확인 필요 (${b.s})`}`);
    if (!good) throw new Stop('올렸지만 확인이 안 됩니다.');
    say('\n끝났습니다. Claude에게 "배포 끝났어"라고 알려 주세요.');
} catch (e) {
    say(`\n${e instanceof Stop ? e.message : e.stack}\n\n이 창의 내용을 Claude에게 알려 주세요.`);
    process.exitCode = 1;
}
