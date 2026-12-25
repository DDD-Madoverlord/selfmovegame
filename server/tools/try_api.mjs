// API 손으로 확인하기 (D-166): 서버 주소에 로그인 흐름을 차례로 호출하고 결과를 읽기 쉽게 보여 줌
//   node tools/try_api.mjs                         → 로컬 (npm run dev가 켜져 있어야 함, http://127.0.0.1:8787)
//   node tools/try_api.mjs https://mad-overlord-api.<계정>.workers.dev   → 배포한 개발 서버
//   node tools/try_api.mjs <주소> <이름>             → 가짜 구글 계정 이름 (기본 tester) — 같은 이름이면 두 번째부터 '서버 기록 있음' 흐름
import { readFileSync } from 'node:fs';
import { uuidv7 } from '../src/lib/ids.js';

const base = (process.argv[2] || 'http://127.0.0.1:8787').replace(/\/$/, '');
const who = process.argv[3] || 'tester';
const save = JSON.parse(readFileSync(new URL('../tests/fixtures/guest_mid.json', import.meta.url), 'utf8'));
const H = token => ({ 'content-type': 'application/json', 'x-install-id': `try-${who}-0001`, 'x-platform': 'web', 'x-app-version': '0.2.4', ...(token ? { authorization: `Bearer ${token}` } : {}) });
let n = 0;
async function step(title, method, path, body, token) {
    n++;
    let r, j;
    try {
        r = await fetch(base + path, { method, headers: H(token), body: body ? JSON.stringify(body) : undefined });
    } catch (e) {
        console.log(`\n${n}. ${title}\n   ✗ 연결 실패: ${e.message}\n   → 서버가 켜져 있는지 확인 (로컬이면 다른 창에서 npm run dev)`);
        process.exit(1);
    }
    const text = await r.text();
    try { j = JSON.parse(text); } catch (e) {
        // JSON이 아님 = 우리 Worker가 아닌 Cloudflare 안내 · 오류 페이지 (배포 직후 전파 중, 1101 · 1102 · 1027 등)
        const titleTag = /<title>([^<]*)<\/title>/i.exec(text)?.[1]?.trim();
        const code = /error code:?\s*(\d{4})|Error\s*(\d{4})/i.exec(text);
        console.log(`\n${n}. ${title}  ${method} ${path}  → HTTP ${r.status} ✗ JSON이 아닌 응답 (Cloudflare 페이지)`);
        console.log(`   제목: ${titleTag || '(없음)'}${code ? ` · 오류 코드 ${code[1] || code[2]}` : ''}`);
        console.log(`   앞부분: ${text.replace(/\s+/g, ' ').slice(0, 160)}`);
        console.log('   → 배포 직후라면 1~2분 뒤 다시 실행. 계속되면 다른 창에서 npx wrangler tail 을 켜고 다시 실행해 로그 확인');
        process.exit(1);
    }
    console.log(`\n${n}. ${title}  ${method} ${path}  → HTTP ${r.status} ${j.ok ? '✓' : '✗ ' + j.error?.code + ' · ' + j.error?.message}`);
    if (!j.ok && j.error?.detail) console.log(`   원인: ${j.error.detail}`);
    return j;
}
const show = (label, v) => console.log(`   ${label}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);

console.log(`서버: ${base} · 가짜 구글 계정: dev:${who}`);
let j = await step('상태 확인', 'GET', '/v1/health');
if (j.ok) show('결과', j.data);
if (j.ok && j.data.db !== 'ok') { console.log(`\n   ✗ DB 준비 안 됨 (${j.data.db}) — ${j.data.hint || ''}\n     서버 창에서 Ctrl+C → npm run db:local → npm run dev 다시 켠 뒤 이 명령을 다시 실행`); process.exit(1); }
j = await step('서버 시간', 'GET', '/v1/time');
if (j.ok) show('한국 날짜 · 주', `${j.data.kstDay} · ${j.data.kstWeek}`);
j = await step('구글 로그인(가짜 토큰)', 'POST', '/v1/auth/google', { idToken: `dev:${who}:${who}@example.com` });
if (!j.ok) process.exit(1);
show('이메일', j.data.email); show('서버 기록 있음', j.data.hasServerRecord);
if (j.data.serverSummary) show('서버 기록 요약', j.data.serverSummary);
const linkToken = j.data.linkToken;
let session;
if (!j.data.hasServerRecord) {
    j = await step('연동 — 게스트 저장(tests/fixtures/guest_mid.json) 올리기', 'POST', '/v1/auth/link',
        { linkToken, requestKey: uuidv7(), save, consent: [{ kind: 'terms', version: '1.0' }] });
    if (!j.ok) process.exit(1);
    show('계정 번호', j.data.user.no); show('연동 보상', `${j.data.reward} DM`); show('잔고', j.data.wallet); show('조정된 값', j.data.adjusted);
} else {
    j = await step('기록 고르기 — 서버 기록 유지', 'POST', '/v1/auth/choose', { linkToken, side: 'server', requestKey: uuidv7() });
    if (!j.ok) process.exit(1);
    show('계정 번호', j.data.user.no); show('잔고', j.data.wallet);
}
session = j.data.session;
j = await step('접속 데이터(bootstrap)', 'GET', '/v1/bootstrap', null, session.accessToken);
if (j.ok) { show('revision', j.data.revision); show('보유 파츠 수', j.data.save.owned.length); show('노말 기록 수', Object.keys(j.data.save.stages).length); }
j = await step('토큰 재발급', 'POST', '/v1/auth/refresh', { refreshToken: session.refreshToken });
if (j.ok) show('새 토큰 받음', `액세스 ${j.data.expiresIn}초`);
j = await step('로그아웃', 'POST', '/v1/auth/signout', {}, j.data.accessToken);
console.log(`\n끝. DB 확인: npx wrangler d1 execute mad-overlord-dev ${base.includes('127.0.0.1') || base.includes('localhost') ? '--local' : '--remote'} --command "SELECT user_no, status, progress_label FROM users"`);
