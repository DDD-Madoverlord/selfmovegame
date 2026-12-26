// 전체 점검 검사 (D-184): 0 ~ 7단계를 처음부터 다시 읽고 찾은 문제 + 기본 방어
//   node tests/worker/test_audit.mjs   (server 폴더에서)
import { readFileSync } from 'node:fs';
import { startWorker, makeChecker } from './harness.mjs';

const { check, done } = makeChecker();
const fixture = name => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
const w = await startWorker();
let code = 1;
const v7 = (now = Date.now()) => {
    const b = crypto.getRandomValues(new Uint8Array(16));
    let t = Math.floor(now);
    for (let i = 5; i >= 0; i--) { b[i] = t % 256; t = Math.floor(t / 256); }
    b[6] = (b[6] & 0x0f) | 0x70; b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
async function call(method, path, body, token) {
    const r = await fetch(w.base + path, { method, headers: { 'content-type': 'application/json', 'x-install-id': 'audit-install-1', 'x-platform': 'web', ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json();
    return { status: r.status, ok: j.ok, d: j.data, code: j.error?.code, error: j.error };
}
/** 새 계정 연동 → { token, refresh, d } */
async function link(name, save) {
    const s = await w.login(name);
    const r = await call('POST', '/v1/auth/link', { requestKey: v7(), save }, s.accessToken);
    if (!r.ok) throw new Error(`연동 실패 ${name}: ${JSON.stringify(r.error)}`);
    return { token: s.accessToken, refresh: s.refreshToken, d: r.d, id: w.sql(`SELECT user_id FROM auth.identities WHERE provider_id = 'dev-${name}'`)[0].user_id };
}
const settle = (u, extra = {}) => call('POST', '/v1/battle/settle', { requestKey: v7(), stageId: '1-1', difficulty: 'normal', character: 'mech', result: 'win', clearTimeMs: 60000, kills: 20,
    stars: [true, true, true], claimedDm: 300, coreKills: {}, ...extra }, u.token);
/** 서버 시계를 못 돌리므로, 시간이 지난 것처럼 user_state의 기준 시각을 당김 */
const passTime = (u, ms) => w.sql(`UPDATE users SET created_at = created_at - ${ms} WHERE id = '${u.id}'`)
    && w.sql(`UPDATE user_state SET server_meta = jsonb_set(server_meta::jsonb, '{playAt}', to_jsonb(coalesce((server_meta ->> 'playAt')::numeric, 0) - ${ms}))::json WHERE user_id = '${u.id}'`);
try {
    const mid = fixture('guest_mid'), late = fixture('guest_late');

    console.log('[1] 판 보고');
    const a = await link('aa', mid);
    passTime(a, 3600000);
    const bigKey = v7();
    let r = await settle(a, { requestKey: bigKey, detail: { note: 'x'.repeat(20000) } });
    check(r.ok, '긴 상세가 붙은 판 보고도 정산됨 (기록을 자르다 JSON이 깨지지 않음)', r.error);
    r = await settle(a, { requestKey: bigKey });
    check(r.ok && r.d.retried, '그 판을 같은 요청 키로 다시 보내도 처음 결과', r.error);
    r = await settle(a, { requestKey: v7(Date.now() - 3 * 86400000) });
    check(r.ok, '사흘 동안 인터넷 없이 한 판도 받음', r.error);
    r = await settle(a, { requestKey: v7(Date.now() - 8 * 86400000) });
    check(!r.ok && r.code === 'INVALID_INPUT', '일주일이 넘은 판은 거부 (판 기록 보관 14일 안쪽이라 두 번 지급 안 됨)', r.code);
    const quick = await settle(a, { clearTimeMs: 0, kills: 0 });
    check(!quick.ok || w.sql(`SELECT count(*) AS n FROM audit_flags WHERE rule = 'stage.clear_time.v1' AND risk != 'low'`)[0].n > 0, '0초에 이긴 판 → 감사에 남음', { ok: quick.ok });

    console.log('[2] 판을 시간보다 빨리 찍어내기');
    const b = await link('bb', mid);
    let okN = 0, limited = null;
    for (let i = 0; i < 40 && !limited; i++) { const x = await settle(b, { clearTimeMs: 60000 }); if (x.ok) okN++; else limited = x; }
    check(limited?.code === 'RATE_LIMITED' && okN <= 24, `1분짜리 판을 쉬지 않고 연달아 보고 → 지난 시간만큼만 받음 (${okN}판 뒤 멈춤)`, { okN, code: limited?.code });
    passTime(b, 600000);
    check((await settle(b)).ok, '시간이 지나면 다시 받음');
    const c10 = await link('cc', mid); passTime(c10, 3600000);
    const same = v7(), par = await Promise.all(Array.from({ length: 6 }, () => settle(c10, { requestKey: same })));
    const n1 = w.sql(`SELECT count(*) AS n FROM battle_logs WHERE user_id = '${c10.id}'`)[0].n;
    check(n1 === 1 && par.filter(x => x.ok).length >= 1, '같은 판을 동시에 6번 → 한 번만 기록', { n1, codes: par.map(x => x.code || 'ok') });

    console.log('[3] 게스트 기록 연동 검사');
    const hack = structuredClone(mid);
    hack.skillLevels = { ...(hack.skillLevels || {}), no_such_skill: 999 };
    for (const k of Object.keys(late.skillLevels || {})) hack.skillLevels[k] = 999;
    hack.research = { dropRate: 999, dmBoost: 999, coreBoost: 999, dispatchSlot: 50, nope: 3 };
    hack.modules = { owned: ['purify', 'barrier', 'repair', 'orbital', 'timeWarp', 'overcharge', 'nope'], equipped: ['purify'], levels: { purify: 99 } };
    hack.spentStars = 0;
    hack.dispatch = Array.from({ length: 60 }, () => ({ character: 'kaiju', zone: 4, start: 0, end: 1 }));
    const h = await link('hack', hack);
    const hs = h.d.save;
    check(Object.values(hs.skillLevels || {}).every(v => v >= 1 && v <= 5), '스킬 레벨 한도(5)까지만', hs.skillLevels);
    check((hs.research.dropRate || 0) <= 3 && !hs.research.nope && (hs.research.dispatchSlot || 0) <= 1, '연구 단계 한도까지만 · 없는 연구 제거', hs.research);
    check(!hs.modules.owned.includes('nope') && Object.values(hs.modules.levels || {}).every(v => v <= 3), '모듈 한도까지만 · 없는 모듈 제거', hs.modules);
    check(hs.dispatch.length <= 4, `파견은 칸 수까지만 (${hs.dispatch.length}건)`);
    check(hs.spentStars > 0 || (!hs.modules.owned.length && !Object.keys(hs.research).length), '연구 · 모듈에 쓴 별을 0으로 고친 것 → 다시 계산', { spent: hs.spentStars, stars: h.d.wallet.stars });
    check(w.sql(`SELECT count(*) AS n FROM audit_flags WHERE user_id = '${h.id}'`)[0].n > 0, '감사에 남음');

    console.log('[4] 연동 직전까지 쌓인 방치 보상');
    const off = structuredClone(mid);
    off.offline = { lastSeenAt: Date.now() - 1000, awayAt: null, lastClaimId: null, adPending: false,
        pool: { id: 'pool-1', stageId: '1-1', difficulty: 'normal', ratePerHour: 100, capMs: 8 * 3600000, elapsedMs: 5 * 3600000, readyReported: false, dmBonus: 0 } };
    const o = await link('off', off);
    r = await call('POST', '/v1/offline/claim', { requestKey: v7(), pool: { stageId: '1-1', difficulty: 'normal', elapsedMs: 5 * 3600000 + 1000, dmBonus: 0 }, double: false }, o.token);
    check(r.ok && r.d.granted.elapsedMs >= 5 * 3600000, '게스트 때 5시간 쌓아 둔 방치 보상을 연동 뒤에도 받음', r.error || r.d?.granted);
    r = await call('POST', '/v1/offline/claim', { requestKey: v7(), pool: { stageId: '1-1', difficulty: 'normal', elapsedMs: 5 * 3600000, dmBonus: 0 }, double: false }, o.token);
    check(!r.ok, '바로 또 받기는 안 됨', r.d);

    console.log('[5] 로그인 유지 · 로그아웃');
    const twice = await w.login('off');
    check((await call('GET', '/v1/bootstrap', undefined, twice.accessToken)).ok && (await call('GET', '/v1/bootstrap', undefined, o.token)).ok, '두 기기에서 같이 로그인');
    await w.fake.logout(twice.accessToken);
    check((await call('GET', '/v1/bootstrap', undefined, twice.accessToken)).status === 401 && (await call('GET', '/v1/bootstrap', undefined, o.token)).ok, '한 기기 로그아웃 → 그 토큰은 만료 전이라도 바로 막힘 · 다른 기기는 그대로');

    console.log('[6] 피로도 · 방치를 서버에도 남김 (로그아웃 · 기기 바꾸기)');
    const now = Date.now();
    const device = { stamina: { on: true, v: 7, at: now, seen: now, pending: null, buy: { day: null, n: 0 } }, offline: { lastSeenAt: now, awayAt: null, pool: null, lastClaimId: 'p9', adPending: false } };
    r = await settle(o, { result: 'quit', clearTimeMs: 5000, device });
    let boot = await call('GET', '/v1/bootstrap', undefined, o.token);
    check(boot.d.save.stamina?.v === 7 && boot.d.save.offline?.lastClaimId === 'p9', '판 보고에 실려 온 피로도 7이 서버 기록에', boot.d.save.stamina);
    await settle(o, { result: 'quit', clearTimeMs: 5000, device: { stamina: { on: true, v: 99999, at: 'x' }, offline: 5 } });
    boot = await call('GET', '/v1/bootstrap', undefined, o.token);
    check(boot.d.save.stamina?.v === 7, '모양이 틀린 피로도는 무시', boot.d.save.stamina);

    console.log('[7] 기본 방어');
    const parts = o.token.split('.');
    const forged = [parts[0], Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(parts[1], 'base64url')), sub: a.id })).toString('base64url'), parts[2]].join('.');
    check((await call('GET', '/v1/bootstrap', undefined, forged)).status === 401, '남의 계정으로 고친 토큰 → 401');
    const none = [Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url'), parts[1], ''].join('.');
    check((await call('GET', '/v1/bootstrap', undefined, none)).status === 401, '서명 없는 토큰(alg none) → 401');
    for (const [m, p, body] of [['GET', '/v1/bootstrap'], ['PUT', '/v1/save', {}], ['POST', '/v1/battle/settle', {}], ['POST', '/v1/special/settle', {}], ['POST', '/v1/dispatch/start', {}], ['POST', '/v1/dispatch/collect', {}],
        ['POST', '/v1/offline/claim', {}], ['POST', '/v1/tutorial/reward', {}], ['POST', '/v1/stamina/buy', {}], ['POST', '/v1/iap/mock/verify', {}], ['POST', '/v1/pass/claim', {}], ['GET', '/v1/iap/restore'], ['GET', '/v1/shop/products'],
        ['POST', '/v1/auth/check', {}], ['POST', '/v1/auth/link', {}], ['POST', '/v1/auth/choose', {}], ['DELETE', '/v1/account', {}]]) {
        const x = await call(m, p, body);
        if (x.status !== 401) check(false, `로그인 없이 ${m} ${p} → 401`, x.status);
    }
    check(true, '로그인이 필요한 API 17개: 로그인 없이는 모두 401');
    r = await settle(a, { stageId: "1-1'; DROP TABLE users; --" });
    check(!r.ok && r.code === 'INVALID_INPUT' && w.sql('SELECT count(*) AS n FROM users')[0].n > 0, 'SQL을 끼운 값 → 거부');
    let bad = 0;
    for (const v of [{ kills: -5 }, { kills: 'abc' }, { claimedDm: -100000 }, { claimedDm: 1e300 }, { clearTimeMs: null }, { stars: 'yes' }, { coreKills: [] }, { character: '__proto__' }, { stageId: 'constructor' }, { difficulty: '__proto__' }]) {
        const x = await settle(a, { ...v, result: 'quit' });
        if (x.status >= 500) { bad++; console.log('      ', JSON.stringify(v), x.status, x.error); }
    }
    check(bad === 0, '이상한 값 10가지: 서버 오류(500) 없음', bad);
    check(w.sql('SELECT min(dark_matter) AS m FROM user_state')[0].m >= 0, '음수 잔고 없음');
    check((await call('GET', '/v1/health')).ok && (await fetch(w.base + '/v1/%E0%A4%A')).status === 404, '깨진 주소 → 404');

    console.log('[8] 후반 저장 크기');
    const L = await link('late', late);
    const len = w.sql(`SELECT length(stages::text)+length(equipment::text)+length(growth::text)+length(pets::text)+length(special::text)+length(ui::text) AS n FROM user_state WHERE user_id = '${L.id}'`)[0].n;
    check(len < 40000, `후반 기록 한 줄 크기 ${(len / 1024).toFixed(1)}KB (기준 40KB 안쪽)`);
    code = done();
} catch (e) {
    console.log('  FAIL 예외:', e.stack || e);
    console.log(w.log().slice(-1500));
} finally {
    await w.stop();
}
process.exit(code ? 1 : 0);
