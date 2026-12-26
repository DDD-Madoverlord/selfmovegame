// 1단계 검사 (D-165): 응답 규격 · CORS · 시간 · 상태 · 토큰 · 요청 키
//   node tests/worker/test_step1.mjs     (server 폴더에서, npm install 후)
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker } from './harness.mjs';
import { sha256Hex } from '../../src/lib/crypto.js';
import { verifyLogin } from '../../src/lib/login.js';
import { checkRequestKey, uuidv7, uuidv7Time } from '../../src/lib/ids.js';

const { check, done } = makeChecker();

// --- 단위 검사 (Worker 없이) ---
const now = Date.now();
const expect = async (p, code) => { try { await p; return false; } catch (e) { return e.code === code; } };
const k = uuidv7(now);
check(/^[0-9a-f-]{36}$/.test(k) && k[14] === '7' && Math.abs(uuidv7Time(k) - now) < 2, 'UUIDv7 생성 · 시각 읽기');
check(checkRequestKey(k, now) === k, '요청 키: 정상');
check(await expect(Promise.resolve().then(() => checkRequestKey(uuidv7(now - 25 * 3600e3), now)), 'INVALID_INPUT'), '요청 키: 25시간 전 → 거부');
check(await expect(Promise.resolve().then(() => checkRequestKey('not-a-uuid', now)), 'INVALID_INPUT'), '요청 키: 모양 틀림 → 거부');
check((await sha256Hex('abc')).startsWith('ba7816bf'), 'SHA-256');

// --- 로컬 Worker ---
const w = await startWorker();
try {
    // 로그인 토큰 확인 (Supabase가 서명 — D-190)
    const env = { SUPABASE_URL: w.fake.url }, uid = '11111111-1111-4111-8111-111111111111', sid = '22222222-2222-4222-8222-222222222222', base = w.fake.claimsOf(uid, sid);
    const tok = await w.fake.sign(base), other = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])).privateKey;
    check((await verifyLogin(env, tok)).uid === uid, '로그인 토큰 확인');
    check(await expect(verifyLogin(env, tok, Date.now() + 3601e3), 'TOKEN_EXPIRED'), '만료된 토큰 → TOKEN_EXPIRED');
    check(await expect(verifyLogin(env, await w.fake.sign(base, {}, other)), 'UNAUTHORIZED'), '다른 키로 서명한 토큰 → UNAUTHORIZED');
    const [h, , sg] = tok.split('.'), enc = o => Buffer.from(JSON.stringify(o)).toString('base64url');
    check(await expect(verifyLogin(env, `${h}.${enc({ ...base, sub: sid })}.${sg}`), 'UNAUTHORIZED'), '내용을 바꾼 토큰 → UNAUTHORIZED');
    check(await expect(verifyLogin(env, `${enc({ alg: 'none', kid: 'test-key' })}.${enc(base)}.`), 'UNAUTHORIZED') && await expect(verifyLogin(env, `${enc({ alg: 'HS256', kid: 'test-key' })}.${enc(base)}.${sg}`), 'UNAUTHORIZED'), '서명 없는 토큰 · 다른 방식 → 거부');
    const bad = [];
    for (const x of [{ iss: 'https://other.supabase.co/auth/v1' }, { aud: 'anon' }, { role: 'anon' }, { is_anonymous: true }, { session_id: undefined }]) if (!await expect(verifyLogin(env, await w.fake.sign({ ...base, ...x })), 'UNAUTHORIZED')) bad.push(x);
    check(!bad.length, '다른 프로젝트 · 로그인 안 한 키 · 익명 로그인 · 세션 없는 토큰 → 거부', bad);
    const get = (p, headers = {}) => fetch(w.base + p, { headers });
    let r = await get('/v1/health'), j = await r.json();
    const hash = JSON.parse(readFileSync(new URL('../../src/generated/game_data.json', import.meta.url), 'utf8')).hash;
    check(r.status === 200 && j.ok && j.data.db === 'ok' && j.data.gameData === hash && j.data.env === 'dev' && Number.isFinite(j.serverTime), `health: DB ok · 게임 데이터 ${hash}`, j);
    r = await get('/v1/time'); j = await r.json();
    check(j.ok && /^\d{4}-\d{2}-\d{2}$/.test(j.data.kstDay) && Math.abs(j.data.serverTime - Date.now()) < 60e3, `time: ${j.data.kstDay} (주 ${j.data.kstWeek})`, j);
    r = await get('/v1/nope'); j = await r.json();
    check(r.status === 404 && j.ok === false && j.error.code === 'NOT_FOUND', '없는 API → 404 NOT_FOUND', j);
    r = await fetch(w.base + '/v1/time', { method: 'POST' }); j = await r.json();
    check(r.status === 405 && j.error.code === 'METHOD_NOT_ALLOWED', '잘못된 방법 → 405', j);
    r = await fetch(w.base + '/v1/time', { method: 'OPTIONS', headers: { origin: 'http://localhost:8099', 'access-control-request-method': 'GET' } });
    check(r.status === 204 && r.headers.get('access-control-allow-origin') === 'http://localhost:8099', 'CORS: 게임 주소 허용');
    r = await get('/v1/time', { origin: 'https://evil.example' });
    check(!r.headers.get('access-control-allow-origin'), 'CORS: 모르는 주소는 허용 헤더 없음');
    const tables = w.sql("SELECT count(*) AS n FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'rate_limits'");
    check(tables[0].n === 31, `표 만들기(migrations): 테이블 ${tables[0].n}개`, tables);
} finally {
    await w.stop();
}
process.exit(done() ? 1 : 0);
