// 1단계 검사 (D-165): 응답 규격 · CORS · 시간 · 상태 · 토큰 · 요청 키
//   node tests/worker/test_step1.mjs     (server 폴더에서, npm install 후)
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker, TEST_SECRET } from './harness.mjs';
import { signToken, verifyToken, sha256Hex } from '../../src/lib/crypto.js';
import { checkRequestKey, uuidv7, uuidv7Time } from '../../src/lib/ids.js';

const { check, done } = makeChecker();

// --- 단위 검사 (Worker 없이) ---
const now = Date.now();
const t = await signToken(TEST_SECRET, { sub: 'u-1', sid: 's-1' }, 3600, now);
check((await verifyToken(TEST_SECRET, t, now)).sub === 'u-1', '토큰 발급 · 확인');
const expect = async (p, code) => { try { await p; return false; } catch (e) { return e.code === code; } };
check(await expect(verifyToken(TEST_SECRET, t, now + 3601 * 1000), 'TOKEN_EXPIRED'), '만료된 토큰 → TOKEN_EXPIRED');
check(await expect(verifyToken('other-secret-0123456789abcdef0123456789', t, now), 'UNAUTHORIZED'), '다른 키로 서명한 토큰 → UNAUTHORIZED');
const [h, b, s] = t.split('.');
const forged = `${h}.${Buffer.from(JSON.stringify({ sub: 'admin', exp: 9e9 })).toString('base64url')}.${s}`;
check(await expect(verifyToken(TEST_SECRET, forged, now), 'UNAUTHORIZED'), '내용을 바꾼 토큰 → UNAUTHORIZED');
const k = uuidv7(now);
check(/^[0-9a-f-]{36}$/.test(k) && k[14] === '7' && Math.abs(uuidv7Time(k) - now) < 2, 'UUIDv7 생성 · 시각 읽기');
check(checkRequestKey(k, now) === k, '요청 키: 정상');
check(await expect(Promise.resolve().then(() => checkRequestKey(uuidv7(now - 25 * 3600e3), now)), 'INVALID_INPUT'), '요청 키: 25시간 전 → 거부');
check(await expect(Promise.resolve().then(() => checkRequestKey('not-a-uuid', now)), 'INVALID_INPUT'), '요청 키: 모양 틀림 → 거부');
check((await sha256Hex('abc')).startsWith('ba7816bf'), 'SHA-256');

// --- 로컬 Worker ---
const w = await startWorker();
try {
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
    const tables = w.sql("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name <> 'd1_migrations'");
    check(tables[0].n === 31, `로컬 D1 마이그레이션: 테이블 ${tables[0].n}개`, tables);
} finally {
    await w.stop();
}
process.exit(done() ? 1 : 0);
