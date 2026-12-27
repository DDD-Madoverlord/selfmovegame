/* 판 밖 보상 API (설계_API 2-3 · D-182) — 계산은 lib/rewards.js
     POST /v1/dispatch/start   { requestKey, character, zone }
     POST /v1/dispatch/collect { requestKey, index }
     POST /v1/offline/claim    { requestKey, pool: { stageId, difficulty, elapsedMs, dmBonus }, double }
     POST /v1/tutorial/reward  { requestKey }
     POST /v1/special/settle   { requestKey, mode, step, score, result, clearTimeMs, kills, claimedDm }
     POST /v1/stamina/buy      { requestKey, price } DM으로 피로도 충전 — 값 · 하루 횟수는 서버 (D-183)
   공통: batch 하나 = user_state(revision 확인) + 기록 1행(원장 asset_ledger, 스페셜은 battle_logs) (+ server_meta · 감사).
   같은 requestKey면 처음 결과를 다시 돌려줌. 응답 { result…, revision, wallet, save } — 게임은 결과대로 맞춤 */
import { ok, ApiError, readJson } from '../lib/http.js';
import { checkRequestKey, uuidv7Time, BATTLE_KEY_PAST_MS } from '../lib/ids.js';
import { loadState, walletOf, replaceState } from '../lib/state.js';
import { paceOf, metaOf } from '../lib/pace.js';
import { applyDevice } from '../lib/device.js';
import { fromServerState, toServerState } from '../../../js/engine_v2/rules/saveShape_v2.js';
import { dispatchStart, dispatchCollect, offlineClaim, tutorialReward, readSpecialReport, specialSettle, staminaBuy } from '../lib/rewards.js';

const after = (uid, rev) => [uid, rev];   // 조건 문장 뒤에 붙는 값: 상태가 실제로 바뀌었을 때만 (revision = 이전 + 1)
export const WHEN = 'WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?';

function auditStmts(db, ctx, uid, rev, requestKey, refType, flags) {
    return flags.map(f => db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
        SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${WHEN}`).bind(uid, f.rule, '보고 값이 서버 계산을 넘음', f.risk, f.observed, f.expected,
        f.observedValue ?? null, f.thresholdValue ?? null, refType, requestKey, ctx.now, ctx.day, ...after(uid, rev)));
}

/**
 * 공통 실행: 이미 처리한 요청이면 그 결과, 아니면 compute → batch. revision이 그 사이 바뀌면 한 번 더 계산.
 * compute(save, meta, st, user) → { save, result, delta, items, flags?, meta? }
 * log: 'ledger'(asset_ledger, action) 또는 함수 (battle_logs 등)
 * 상점(routes/shop.js)도 씀: load() = 계산 전에 더 읽을 것(compute의 다섯째 값), view() = 응답에 더할 것,
 *   compute 결과의 extra(rev) = 같은 batch에 넣을 문장, ledger = 원장의 source · is_paid · ref
 */
export async function run(ctx, { action, requestKey, compute, log = 'ledger', previous, load, view }) {
    const db = ctx.env.DB, uid = ctx.user.id;
    for (let attempt = 0; attempt < 2; attempt++) {
        const done = previous ? await previous(db, uid, requestKey)
            : await db.prepare('SELECT detail FROM asset_ledger WHERE user_id = ? AND request_key = ?').bind(uid, requestKey).first();
        const st = await loadState(db, uid);
        if (!st) throw new ApiError(404, 'NOT_FOUND', '서버 기록이 없습니다');
        if (done) return ok(ctx, { ...(JSON.parse(done.detail || '{}').result || {}), retried: true, revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...(view ? await view() : {}) });
        const r = compute(fromServerState(st), metaOf(st), st, ctx.user, load ? await load() : null);   // ctx.user = 로그인 확인 때 읽은 created_at · pass_until · has_no_ads
        const ns = toServerState(r.save);
        const rev = st.revision + 1;
        const detail = JSON.stringify({ result: r.result, flags: (r.flags || []).map(f => f.rule) });   // 결과는 서버가 만든 작은 값 (자르지 않음 — 깨진 JSON은 DB가 거부)
        const stmts = [replaceState(db, uid, ns, ctx.now, st.revision, r.meta || null)];
        if (log === 'ledger') {
            stmts.push(db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, is_paid, ref_type, ref_id, currency_delta, items, detail, balances_after, platform, app_version, created_at, day)
                SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${WHEN}`).bind(uid, requestKey, action,
                r.ledger?.source || 'server', r.ledger?.isPaid || 0, r.ledger?.refType || null, r.ledger?.refId || null,
                JSON.stringify(Object.fromEntries(Object.entries(r.delta || {}).filter(([, v]) => v))), JSON.stringify(r.items || []), detail,
                JSON.stringify({ dark_matter: ns.dark_matter, shards: ns.shards, cores: ns.cores, stones: ns.stones }),
                ctx.platform, ctx.appVersion, ctx.now, ctx.day, ...after(uid, rev)));
        } else {
            stmts.push(log(db, uid, rev, r, detail, ns, ctx, requestKey));
        }
        if (r.extra) stmts.push(...r.extra(rev));
        stmts.push(...auditStmts(db, ctx, uid, rev, requestKey, action.toLowerCase(), r.flags || []));
        let res;
        try {
            res = await db.batch(stmts, { guard: true });
        } catch (e) {
            if (/UNIQUE/i.test(String(e.message))) continue;   // 같은 요청이 동시에 → 처음 결과를 읽어서
            throw e;
        }
        if (res[0].meta && res[0].meta.changes === 1) {
            const now = await loadState(db, uid);
            return ok(ctx, { ...r.result, revision: now.revision, wallet: walletOf(now), save: fromServerState(now), ...(view ? await view() : {}) });
        }
    }
    throw new ApiError(409, 'REVISION_CONFLICT', '잠시 뒤 다시 시도해 주세요');
}

export function register(router) {
    const post = (path, action, compute, opts = {}, pastMs = undefined) => router.add('POST', path, async ctx => {
        const body = await readJson(ctx.request, 16 * 1024);
        const requestKey = checkRequestKey(body.requestKey, ctx.now, pastMs);
        return run(ctx, { action, requestKey, compute: (save, meta, st, user) => compute(save, body, ctx, meta, user), ...opts(body, ctx) });
    }, { auth: 'user' });
    const none = () => ({});

    post('/v1/dispatch/start', 'DISPATCH_START', (save, body, ctx) => dispatchStart(save, body, ctx.now), none);
    post('/v1/dispatch/collect', 'DISPATCH_COLLECT', (save, body, ctx) => dispatchCollect(save, body, ctx.now), none);
    post('/v1/offline/claim', 'OFFLINE', (save, body, ctx, meta, user) =>
        offlineClaim(save, body, ctx.now, meta, { linkedAt: user.created_at || 0, passUntil: user.pass_until || 0,
            adFree: !!user.has_no_ads || (user.pass_until || 0) > ctx.now, allowUnverifiedAd: ctx.env.ENVIRONMENT === 'dev' }), none);
    post('/v1/stamina/buy', 'STAMINA_BUY', (save, body, ctx, meta) => staminaBuy(save, body, ctx.now, meta), none);
    post('/v1/tutorial/reward', 'TUTORIAL', save => tutorialReward(save), none);

    // 스페셜맵: 판 기록(battle_logs)에 mode · 단계 · 점수와 함께 (핵 판별 · 대시보드 '스페셜맵' 경로)
    post('/v1/special/settle', 'BATTLE_SPECIAL', (save, body, ctx, meta, user) => {
        const rep = readSpecialReport(body);
        const pace = paceOf(meta, rep, ctx.now, user.created_at, ctx.day);
        const r = specialSettle(save, rep, ctx.now, Math.min(ctx.now, uuidv7Time(body.requestKey)));
        applyDevice(r.save, body.device, ctx.now);
        return { save: r.save, meta: pace.meta, flags: [...r.flags, ...pace.flags], result: { granted: r.granted, special: r.special }, delta: r.delta, items: [], rep };
    }, () => ({
        previous: (db, uid, key) => db.prepare('SELECT detail FROM battle_logs WHERE user_id = ? AND request_key = ?').bind(uid, key).first(),
        log: (db, uid, rev, r, detail, ns, ctx, requestKey) => db.prepare(`INSERT INTO battle_logs (user_id, request_key, mode, step, score, character_id, result, clear_time_ms, kill_count,
                detail, claimed_dm, granted_dm, currency_delta, balances_after, suspicious, platform, app_version, created_at, day)
            SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${WHEN}`).bind(uid, requestKey, r.rep.mode,
            r.result.special.step ?? r.result.special.floor ?? null, r.rep.mode === 'smash' ? r.rep.score : null, ns.character_id, r.rep.result,
            r.rep.timeMs, r.rep.kills, detail, r.rep.claimedDm, r.result.granted.battleDm, JSON.stringify(Object.fromEntries(Object.entries(r.delta).filter(([, v]) => v))),
            JSON.stringify({ dark_matter: ns.dark_matter, shards: ns.shards, cores: ns.cores, stones: ns.stones }),
            (r.flags || []).length ? 1 : 0, ctx.platform, ctx.appVersion, ctx.now, ctx.day, ...after(uid, rev))
    }), BATTLE_KEY_PAST_MS);
}
