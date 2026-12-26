// 2단계 검사 (D-166): 로그인 흐름 — 연동 · 보상 1회 · 기록 고르기 · 로그아웃 · 계정 삭제 · 게스트 업로드 검사 · 실제 구글 토큰 확인
//   node tests/worker/test_step2.mjs   (server 폴더에서)
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker } from './harness.mjs';
import { uuidv7 } from '../../src/lib/ids.js';

const { check, done } = makeChecker();
const fixture = name => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
const mid = fixture('guest_mid'), late = fixture('guest_late');

// --- 실제 구글 토큰 확인 경로 (가짜 공개키로) ---
// --- 로컬 Worker로 흐름 ---
const w = await startWorker();
const H = (extra = {}) => ({ 'content-type': 'application/json', 'x-install-id': 'install-test-0001', 'x-platform': 'web', 'x-app-version': '0.2.4', ...extra });
const call = async (method, path, body, token, install) => {
    const r = await fetch(w.base + path, { method, headers: H({ ...(token ? { authorization: `Bearer ${token}` } : {}), ...(install ? { 'x-install-id': install } : {}) }), body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, ...(await r.json()) };
};
try {
    // 1. 처음 연동: 서버 기록 없음 → link
    const sess1 = await w.login('alice');
    let r = await call('POST', '/v1/auth/check', {}, sess1.accessToken);
    check(r.ok && r.data.hasServerRecord === false && r.data.email === 'ali**@example.com', '구글 로그인 확인: 서버 기록 없음 · 이메일 가림', r);
    const key1 = uuidv7();
    r = await call('POST', '/v1/auth/link', { requestKey: key1, save: mid, consent: [{ kind: 'terms', version: '1.0' }, { kind: 'privacy', version: '1.0' }] }, sess1.accessToken);
    check(r.ok && r.data.reward === 5000 && r.data.wallet.dm === mid.dm + 5000 && /^MO-\d{6}$/.test(r.data.user.no) && r.data.adjusted.length === 0,
        `연동: 계정 ${r.data?.user?.no} · 보상 5,000 · DM ${mid.dm} + 5,000 · 조정 없음`, r.data && { reward: r.data.reward, wallet: r.data.wallet, adjusted: r.data.adjusted, err: r.error });
    check(r.data.save.owned.length === mid.owned.length && Object.keys(r.data.save.stages).length === Object.keys(mid.stages).length && r.data.save.pets.owned.length === mid.pets.owned.length,
        '연동 응답의 저장이 올린 게스트 저장과 같음 (보유 · 기록 · 펫)');
    let row = w.sql(`SELECT u.status, u.progress_label, s.star_count, s.revision FROM users u JOIN user_state s ON s.user_id = u.id`)[0];
    check(row.status === 'active' && row.progress_label === '2-B · 노말' && row.star_count === 66 && row.revision === 2, `DB: 진행도 '${row.progress_label}' · 별 ${row.star_count} · revision ${row.revision}`, row);
    const led = w.sql(`SELECT action, (currency_delta ->> 'dark_matter')::int AS dm FROM asset_ledger ORDER BY id`);
    check(led.length === 2 && led[0].action === 'MIGRATION' && led[1].action === 'LINK_REWARD' && led[1].dm === 5000, '원장: MIGRATION(올린 잔고) + LINK_REWARD 5,000', led);
    check(w.sql('SELECT count(*) AS n FROM consent_logs')[0].n === 2 && w.sql(`SELECT user_id IS NOT NULL AS linked FROM installs`)[0].linked === true, '동의 이력 2건 · 기기가 계정에 연결됨');

    // 같은 요청 재시도(응답을 못 받은 경우) → 같은 계정, 보상 두 번 없음
    r = await call('POST', '/v1/auth/link', { requestKey: key1, save: mid }, sess1.accessToken);
    check(r.ok && r.data.retried && r.data.reward === 0 && r.data.wallet.dm === mid.dm + 5000, '연동 재시도: 같은 결과 · 보상 한 번만', r.data || r.error);
    r = await call('POST', '/v1/auth/link', { requestKey: uuidv7(), save: mid }, sess1.accessToken);
    check(r.status === 409 && r.error.code === 'ALREADY_LINKED', '다른 요청으로 다시 연동 → 409 ALREADY_LINKED', r);

    // 2. 접속 · 토큰
    r = await call('GET', '/v1/bootstrap', null, sess1.accessToken);
    check(r.ok && r.data.wallet.dm === mid.dm + 5000 && r.data.revision === 2, 'bootstrap: 잔고 · revision', r.data || r.error);
    const stranger = await w.login('stranger');
    r = await call('GET', '/v1/bootstrap', null, stranger.accessToken);
    check(r.status === 401, '로그인만 하고 연동하지 않은 계정은 게임 기록에 접속 안 됨');
    const mail = await w.login('mailer', 'email');
    r = await call('POST', '/v1/auth/check', {}, mail.accessToken);
    check(r.status === 403, '구글이 아닌 방법(이메일 가입 등)으로 로그인한 계정 → 거부', r);
    r = await call('POST', '/v1/auth/link', { requestKey: uuidv7(), save: mid });
    check(r.status === 401, '로그인 없이 연동 → 401');

    // 3. 다른 기기: 같은 구글 계정 → 서버 기록 있음 → 기록 고르기
    const dev2 = await w.login('alice');
    r = await call('POST', '/v1/auth/check', {}, dev2.accessToken, 'install-test-0002');
    check(r.ok && r.data.hasServerRecord && r.data.serverSummary.zone === 2 && r.data.serverSummary.dm === mid.dm + 5000, `다른 기기: 서버 기록 요약 (구역 ${r.data?.serverSummary?.zone} · DM ${r.data?.serverSummary?.dm})`, r.data);
    r = await call('POST', '/v1/auth/choose', { side: 'server', requestKey: uuidv7(), save: late }, dev2.accessToken, 'install-test-0002');
    check(r.ok && r.data.wallet.dm === mid.dm + 5000, '기록 고르기 server: 서버 기록 유지');
    check(w.sql(`SELECT count(*) AS n FROM save_snapshots WHERE reason='choose_record'`)[0].n === 1, '버린 기기 저장은 보관(choose_record)');
    r = await call('POST', '/v1/auth/choose', { side: 'device', requestKey: uuidv7(), save: late }, dev2.accessToken, 'install-test-0002');
    check(r.ok && r.data.wallet.dm === late.dm && r.data.revision === 3 && Object.keys(r.data.save.diffStages.hard || {}).length === 33 && r.data.reward === undefined,
        `기록 고르기 device: 기기 저장으로 덮음 (DM ${late.dm} · 하드 기록 33 · 보상 없음)`, r.data && { dm: r.data.wallet?.dm, rev: r.data.revision, adj: r.data.adjusted } || r.error);
    check(w.sql(`SELECT count(*) AS n FROM save_snapshots WHERE reason='choose_record'`)[0].n === 2 && w.sql(`SELECT progress_label FROM users`)[0].progress_label === '3-B · 하드',
        '덮기 전 서버 기록 보관 · 진행도 갱신(3-B · 하드)');

    // 4. 로그아웃: 그 세션만
    check((await w.fake.logout(dev2.accessToken)).status === 204, '로그아웃 (Supabase)');
    r = await call('GET', '/v1/bootstrap', null, dev2.accessToken);
    check(r.status === 401, '로그아웃한 세션의 액세스 토큰은 바로 막힘');
    r = await call('GET', '/v1/bootstrap', null, sess1.accessToken);
    check(r.ok, '다른 기기 세션은 그대로');

    // 5. 계정 삭제 → 다시 연동해도 보상 없음
    r = await call('DELETE', '/v1/account', { requestKey: uuidv7() }, sess1.accessToken);
    check(r.ok && w.sql(`SELECT status FROM users`)[0].status === 'deleted' && w.sql('SELECT count(*) AS n FROM user_state')[0].n === 0 && w.sql(`SELECT count(*) AS n FROM auth.users WHERE email LIKE 'alice%'`)[0].n === 0,
        '계정 삭제: 상태 deleted · 게임 상태 · 로그인 계정(이메일) 삭제');
    check(w.sql(`SELECT count(*) AS n FROM asset_ledger`)[0].n >= 3 && w.sql(`SELECT count(*) AS n FROM save_snapshots WHERE reason='pre_delete'`)[0].n === 1, '원장은 보관 · 삭제 전 저장 사본');
    r = await call('GET', '/v1/bootstrap', null, sess1.accessToken);
    check(r.status === 401, '삭제한 계정의 토큰은 막힘');
    const back = await w.login('alice');
    r = await call('POST', '/v1/auth/check', {}, back.accessToken);
    check(r.ok && r.data.hasServerRecord === false, '삭제 뒤 같은 구글 계정: 서버 기록 없음');
    r = await call('POST', '/v1/auth/link', { requestKey: uuidv7(), save: mid }, back.accessToken);
    check(r.ok && r.data.reward === 0 && r.data.user.no !== undefined, `다시 연동: 새 계정 ${r.data?.user?.no} · 보상 0 (구글 계정마다 1번)`, r.data || r.error);

    // 6. 조작한 게스트 저장
    const cheat = JSON.parse(JSON.stringify(mid));
    cheat.dm = 9800000; cheat.shards = 99999;
    const lv = Object.keys(cheat.levels)[0] || cheat.equipped.arm;
    cheat.levels[lv] = 10;
    cheat.owned.push('arm_does_not_exist');
    cheat.pets.owned.push('void_eye');
    cheat.stages['9-B'] = { stars: [true, true, true], cleared: true, bestTime: 3 };
    r = await call('POST', '/v1/auth/link', { requestKey: uuidv7(), save: cheat }, (await w.login('mallory')).accessToken);
    const adj = Object.fromEntries((r.data?.adjusted || []).map(a => [a.field.split('.')[0], a]));
    check(r.ok && adj.dm && adj.dm.accepted < 9800000 && adj.shards && adj.owned && adj.pets && adj.levels,
        `조작 저장: DM 9,800,000 → ${adj.dm?.accepted?.toLocaleString?.()} · 조각 · 없는 파츠 · 강화 Lv10 · 조건 안 된 펫 조정`, r.data?.adjusted || r.error);
    check(r.data.wallet.dm === adj.dm.accepted + 5000 && !r.data.save.owned.includes('arm_does_not_exist') && !r.data.save.pets.owned.includes('void_eye') && r.data.save.levels[lv] < 10,
        '응답 저장에도 조정이 반영됨');
    const flags = w.sql(`SELECT rule, risk FROM audit_flags a JOIN users u ON u.id = a.user_id WHERE u.status = 'review'`);
    check(flags.length >= 3 && flags.every(f => f.risk), `감사 ${flags.length}건 · 계정 '검토 중' (상한 3배 초과)`, flags);
    check(w.sql(`SELECT count(*) AS n FROM save_snapshots WHERE reason='guest_upload'`)[0].n === 1, '조작 원본 저장 보관(guest_upload)');
} finally {
    await w.stop();
}
process.exit(done() ? 1 : 0);
