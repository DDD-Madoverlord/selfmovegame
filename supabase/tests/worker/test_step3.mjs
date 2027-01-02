// 3단계 검사 (D-179): 게임 모듈(api_v2 · authProvider_v2 · cloudSave_v2 · auth_v2)로 로컬 Worker에 연동 흐름을 실제로 돌림
//   node tests/worker/test_step3.mjs   (server 폴더에서)
// 브라우저 대신 tools/tests/node/shim.mjs — 화면(account_v2)은 브라우저 검사(test_title.py)가 맡음
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker } from './harness.mjs';

const { check, done } = makeChecker();
const fixture = name => readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8');
const w = await startWorker();
let code = 1;
try {
    await import('../../../tools/tests/node/shim.mjs');
    // 개발 환경 흉내 (가짜 구글 로그인 허용) + 서버 주소를 빌드가 넣은 것처럼
    globalThis.madOverlordDevTools = true;
    globalThis.madOverlordSupabase = { url: w.fake.url, key: 'test' };
    const sess = new Map();
    globalThis.sessionStorage = { getItem: k => sess.get(k) ?? null, setItem: (k, v) => sess.set(k, String(v)), removeItem: k => sess.delete(k) };
    let reloads = 0;
    globalThis.location.reload = () => { reloads++; };

    const { registerAllSets2 } = await import('../../../js/engine_v2/sets2/index.js');
    const { registerV2Parts } = await import('../../../js/engine_v2/partsExtra_v2.js');
    registerAllSets2(); registerV2Parts();
    const mid = fixture('guest_mid'), late = fixture('guest_late');
    localStorage.setItem('mo_v2_save', mid);
    const { gameState } = await import('../../../js/engine/state.js');
    const { progress } = await import('../../../js/engine_v2/progress_v2.js');
    progress.init();
    const dm0 = gameState.darkMatter;
    const { auth } = await import('../../../js/engine_v2/auth_v2.js');
    const api = await import('../../../js/engine_v2/api_v2.js');
    const cloud = await import('../../../js/engine_v2/cloudSave_v2.js');
    const { installCloud } = await import('../../../js/engine_v2/authProvider_v2.js');
    const { gameClock } = await import('../../../js/engine_v2/clock_v2.js');
    const saved = () => JSON.parse(localStorage.getItem('mo_v2_save'));
    const sessionRow = () => JSON.parse(localStorage.getItem('mo_api_session') || 'null');

    const sent = JSON.parse(localStorage.getItem('mo_v2_save'));   // 시작 때 진행 규칙이 채운 뒤의 기기 저장 (구역 기본 세트 등 — 시험 저장 파일보다 많을 수 있음)
    const boot = installCloud();
    check(boot && boot.notice === null && !api.hasSession(), '서버 켬: 공급자 끼움 · 아직 로그인 없음');
    check(api.uuidv7().length === 36 && /^[\w-]{36}$/.test(api.installId()), '요청 키 UUIDv7 · 기기 번호');

    // --- 1) 새 구글 계정: 연동 ---
    globalThis.madOverlordGoogleSignIn = async () => 'dev:alpha:alpha@example.com';
    let r = await auth.linkGoogle();
    const s1 = saved();
    check(r.status === 'linked' && r.reward === 5000 && r.serverApplied, '연동: 연동됨 · 보상 5,000(서버 지급)', r);
    check(s1.dm === sent.dm + 5000 && gameState.darkMatter === dm0, '보상은 서버 잔고로 들어와 기기 저장에 반영 · 화면 쪽에서 또 더하지 않음', { saved: s1.dm, game: gameState.darkMatter });
    check(s1.owned.length === sent.owned.length && Object.keys(s1.stages).length === Object.keys(sent.stages).length,
        '받은 서버 기록 = 올린 기기 기록 (보유 파츠 · 노말 기록 수)');
    check(reloads === 1 && auth.state().status === 'linked' && api.hasSession(), '연동 뒤 게임 다시 시작 · 계정 상태 저장 · 토큰 저장');
    check(!Object.keys(localStorage).length || ![...Array(localStorage.length).keys()].some(i => /^mo_v2_/.test(localStorage.key(i)) && /refresh/i.test(localStorage.getItem(localStorage.key(i)))),
        '토큰은 mo_v2_ 저장(백업 코드)에 안 들어감');
    const n1 = cloud.takeNotice();
    check(n1 && n1.kind === 'linked' && n1.reward === 5000 && cloud.takeNotice() === null, '다시 시작 뒤 안내: 한 번만', n1);
    check(gameClock.source() === 'server', '서버 응답으로 게임 시각 보정');

    // --- 2) 접속 확인 · 토큰 재발급 ---
    let b = await cloud.bootstrap();
    check(b.revision >= 1 && b.user.no && !b.changedElsewhere, `접속 확인: ${b.user.no} · revision ${b.revision}`);
    const real = sessionRow();
    api.setSession({ accessToken: 'broken', refreshToken: real.refreshToken, expiresIn: 900 });
    b = await cloud.bootstrap();
    check(b.revision >= 1 && sessionRow().refreshToken !== real.refreshToken, '액세스 토큰이 막히면 리프레시 토큰으로 재발급 → 다시 요청 (토큰 회전)');

    // --- 3) 세션이 사라짐 → 게스트 ---
    api.setSession({ accessToken: 'broken', refreshToken: 'gone-gone-gone', expiresIn: 900 });
    let lost = null;
    try { await cloud.bootstrap(); } catch (e) { lost = e; }
    check(lost && lost.status === 401 && !api.hasSession() && auth.state().status === 'guest', '재발급도 안 되면 토큰 지우고 게스트로 (기기 진행은 그대로)', lost && lost.code);

    // --- 4) 로그인만 풀렸던 같은 계정: 고르기 없이 하던 기록 그대로 (D-184) ---
    const kept = localStorage.getItem('mo_v2_save');
    r = await auth.linkGoogle();
    check(r.status === 'linked' && r.reward === 0 && reloads === 2 && cloud.takeNotice()?.kind === 'resumed' && JSON.parse(localStorage.getItem('mo_v2_save')).dm === JSON.parse(kept).dm,
        '로그인이 풀렸다가 같은 계정으로 → 기록 고르기 없이 그대로 이어짐', r);
    // 풀린 동안 게스트로 더 진행함 → 어느 쪽인지 물어봄
    api.setSession(null); auth.sessionLost();
    const more = JSON.parse(kept); more.dm += 777; localStorage.setItem('mo_v2_save', JSON.stringify(more));
    r = await auth.linkGoogle();
    check(r.status === 'conflict' && r.server.zone >= 1 && /월 \d+일$/.test(r.server.lastPlayed), '풀린 동안 더 진행했으면: 기록 고르기 + 서버 요약(마지막 플레이 n월 n일)', r);
    r = await auth.chooseRecord('server');
    check(r.status === 'linked' && r.reward === 0 && reloads === 3 && cloud.takeNotice()?.side === 'server', '서버 기록 고름: 보상 없음 · 다시 시작 · 안내', r);
    const snaps = w.sql("SELECT reason FROM save_snapshots WHERE reason = 'choose_record'");
    check(snaps.length === 1, '버린 이 기기 기록은 서버에 보관(choose_record)');

    // --- 5) 로그아웃 → 기기 사본을 비움 → 다시 로그인하면 서버 기록 (D-184) ---
    localStorage.setItem('mo_v2_settings', '{"sfx":0.3}');
    const wallet0 = w.sql('SELECT dark_matter AS dm FROM user_state')[0].dm;
    const sess0 = w.sql('SELECT count(*) AS n FROM auth.sessions')[0].n;
    r = await auth.signOut();
    const left = w.sql('SELECT count(*) AS n FROM auth.sessions')[0].n;
    check(r.status === 'guest' && !api.hasSession() && left === sess0 - 1 && cloud.cloudMeta() === null, '로그아웃: 서버 세션 폐기 · 이 기기 토큰 · 기억 지움', r);
    check(localStorage.getItem('mo_v2_save') === null && localStorage.getItem('mo_v2_settings') === '{"sfx":0.3}' && reloads === 4 && cloud.takeNotice()?.kind === 'signed_out',
        '로그아웃: 진행 사본만 비움 (설정은 그대로) · 다시 시작 · 안내');
    r = await auth.linkGoogle();
    check(r.status === 'linked' && saved()?.dm === wallet0 && Object.keys(saved().stages || {}).length > 0 && cloud.takeNotice()?.side === 'server', '비운 기기에서 다시 로그인 → 고르기 없이 서버 기록이 그대로 돌아옴', r);
    w.sql('DELETE FROM auth.sessions'); api.setSession(null); cloud.forgetCloud(); auth.sessionLost();

    // --- 6) 다시 연동 → 이 기기 기록으로 서버를 덮음 ---
    localStorage.setItem('mo_v2_save', late);   // 이 기기에서 더 진행했다고 침 (progress.save는 다시 시작 대기 중이라 막혀 있음)
    r = await auth.linkGoogle();
    check(r.status === 'conflict', '다시 연동: 기록이 둘');
    r = await auth.chooseRecord('device');
    const row = w.sql("SELECT progress_label FROM users WHERE status != 'deleted'")[0];
    check(r.status === 'linked' && Object.keys(saved().diffStages?.hard || {}).length > 0 && row.progress_label, `이 기기 기록 고름: 서버가 이 기기 저장으로 바뀜 (진행 ${row.progress_label})`, row);

    // --- 7) 계정 삭제 ---
    r = await auth.deleteAccount();
    const st = w.sql("SELECT status FROM users")[0].status;
    check(r.status === 'guest' && auth.state().status === 'guest' && st === 'deleted' && !api.hasSession(), '계정 삭제: 서버 계정 deleted · 게스트로');
    r = await auth.deleteAccount();
    check(r.status === 'error' && r.reason === 'relogin', '로그인 없이 계정 삭제 → 안내(relogin)', r);

    // --- 8) 구글 로그인 기능이 없는 곳 (개발 PC의 브라우저) ---
    const hook = globalThis.madOverlordGoogleSignIn;
    delete globalThis.madOverlordGoogleSignIn;
    localStorage.setItem('mo_v2_save', mid);
    r = await auth.linkGoogle();
    check(r.status === 'error' && r.reason === 'not_ready' && !api.hasSession(), '구글 로그인 기능이 없으면 준비 중 (not_ready) — 구글 로그인은 앱에서만 (D-204)', r);
    globalThis.madOverlordGoogleSignIn = hook;

    // --- 로그인 서버가 잠깐 안 될 때 ---
    await auth.linkGoogle(); if (!api.hasSession()) await auth.chooseRecord('server');
    const keepS = sessionRow();
    api.setSession({ accessToken: 'broken', refreshToken: keepS.refreshToken, expiresIn: 900 });
    w.fake.down.auth = true;
    let soft = null;
    try { await cloud.bootstrap(); } catch (e) { soft = e; }
    check(soft?.code === 'NETWORK' && api.hasSession(), '로그인 서버가 잠깐 멈춤 → 로그인은 풀리지 않음 (연결 오류로만)', soft?.code);
    w.fake.down.auth = false;
    check((await cloud.bootstrap()).revision >= 1, '돌아오면 그대로 이어짐');
    api.setSession(null); cloud.forgetCloud(); auth.sessionLost();

    // --- 9) 안 되는 경우들 ---
    r = await auth.chooseRecord('server');
    check(r.status === 'error' && r.reason === 'expired', '고를 기록이 없는데 고르기(연동 시간 지남) → expired', r);
    globalThis.madOverlordSupabase = { url: 'http://127.0.0.1:1', key: 'test' }; api._resetApiBase();
    r = await auth.linkGoogle();
    check(r.status === 'error' && r.reason === 'net', '서버에 연결 안 됨 → net (게스트 기록 그대로)', r);
    const { isolateSaveInMemory } = await import('../../../js/engine_v2/saveStore_v2.js');
    isolateSaveInMemory();
    r = await auth.linkGoogle();
    check(r.status === 'error' && r.reason === 'test_mode', '시험용 전체 해제 중에는 연동 막음 (메모리 사본을 올리지 않음)', r);

    // --- 9) 서버 주소 정하기 ---
    delete globalThis.madOverlordSupabase;
    const as = q => { globalThis.location.search = q; api._resetApiBase(); return api.serverTarget()?.url || null; };
    check(as('') === null, '주소를 안 넣으면 꺼짐 (지금까지와 같음)');
    check(as('?server=dev') === 'https://zbprmbooxbymihwdhijn.supabase.co' && as('') === 'https://zbprmbooxbymihwdhijn.supabase.co', '?server=dev → 개발용 프로젝트 · 다음 실행도 기억');
    check(as('?server=https://evil.example.com') === 'https://zbprmbooxbymihwdhijn.supabase.co', '모르는 바깥 주소는 무시');
    localStorage.setItem('mo_api_target', 'https://old-worker.example.dev');
    check(as('') === null, '예전 Cloudflare 주소를 기억하던 기기 → 꺼짐');
    check(as('?server=off') === null && localStorage.getItem('mo_api_target') === null, '?server=off → 끔 · 기억 지움');
    globalThis.madOverlordDevTools = false;   // 모듈을 읽을 때 한 번만 보므로 여기선 의미 없음 — 플레이 묶음은 test_dev_gate가 확인
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().slice(-1500));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
