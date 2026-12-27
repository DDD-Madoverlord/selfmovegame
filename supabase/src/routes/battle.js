/* 판 정산 POST /v1/battle/settle (설계_API 2-3 · D-181)
   { requestKey, stageId, difficulty, character, result, clearTimeMs, kills, stars:[b,b,b], claimedDm, coreKills: { elite, boss }, detail?, device?: { stamina, offline } }
   서버가 보상을 계산(lib/battle.js)하고 battle_logs 1행 + user_state를 batch 하나로. 같은 requestKey면 처음 결과를 다시 돌려줌.
   응답 { granted, stage: { id, difficulty, record, newStars, firstClear }, revision, wallet, save, flags } — 게임은 granted대로 맞춤 */
import { ok, ApiError, readJson, fitJson } from '../lib/http.js';
import { checkRequestKey, BATTLE_KEY_PAST_MS } from '../lib/ids.js';
import { loadState, walletOf, replaceState, progressOfSave } from '../lib/state.js';
import { readReport, settleStage } from '../lib/battle.js';
import { paceOf, metaOf } from '../lib/pace.js';
import { applyDevice } from '../lib/device.js';
import { fromServerState, toServerState } from '../../../js/engine_v2/rules/saveShape_v2.js';

const MASK = stars => stars.reduce((m, s, i) => m | (s ? 1 << i : 0), 0);

function view(ctx, st, extra) {
    return ok(ctx, { revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...extra });
}

async function previous(db, uid, requestKey) {
    return db.prepare('SELECT detail FROM battle_logs WHERE user_id = ? AND request_key = ?').bind(uid, requestKey).first();
}

export function register(router) {
    router.add('POST', '/v1/battle/settle', async ctx => {
        const body = await readJson(ctx.request, 64 * 1024);
        const requestKey = checkRequestKey(body.requestKey, ctx.now, BATTLE_KEY_PAST_MS);
        const rep = readReport(body);
        const db = ctx.env.DB, uid = ctx.user.id;
        for (let attempt = 0; attempt < 2; attempt++) {
            const done = await previous(db, uid, requestKey);
            const st = await loadState(db, uid);
            if (!st) throw new ApiError(404, 'NOT_FOUND', '서버 기록이 없습니다');
            if (done) {
                const d = JSON.parse(done.detail || '{}');
                return view(ctx, st, { granted: d.granted, stage: d.stage, flags: d.flags || [], retried: true });
            }
            const pace = paceOf(metaOf(st), rep, ctx.now, ctx.user.created_at, ctx.day);
            const r = settleStage(fromServerState(st), rep);
            r.flags.push(...pace.flags);
            applyDevice(r.save, body.device, ctx.now);
            const stageView = { id: rep.base.id, difficulty: rep.diff, record: r.record, newStars: r.newStars, firstClear: r.firstClear };
            const flagRules = r.flags.map(f => f.rule);
            const g = r.granted;
            const delta = Object.fromEntries(Object.entries({ dark_matter: g.totalDm, cores: g.cores, shards: g.shards, stones: g.stones, star_count: r.newStars }).filter(([, v]) => v));   // 잔고 검사(balance_verify.sql)가 이 합을 씀
            const items = g.drop && g.drop.id ? [{ type: 'part', id: g.drop.id, grade: g.drop.grade, op: g.drop.type === 'refund' ? 'refund' : 'add' }] : [];
            const detail = { granted: g, stage: stageView, flags: flagRules, cap: r.log.cap };
            const ns = toServerState(r.save);
            const prog = progressOfSave(r.save);
            const stmts = [
                replaceState(db, uid, ns, ctx.now, st.revision, pace.meta),
                // 기록은 상태가 실제로 바뀌었을 때만 (위 UPDATE가 revision을 올렸는지로)
                db.prepare(`INSERT INTO battle_logs (user_id, request_key, mode, stage_id, difficulty, character_id, result, clear_time_ms, kill_count, stars_mask, new_stars,
                        detail, claimed_dm, granted_dm, currency_delta, items, balances_after, suspicious, platform, app_version, created_at, day)
                    SELECT ?, ?, 'stage', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`)
                    .bind(uid, requestKey, rep.base.id, rep.diff, rep.character, rep.result, rep.timeMs, r.log.kills, MASK(r.log.stars), r.newStars,
                        fitJson({ ...detail, report: body.detail && typeof body.detail === 'object' ? body.detail : undefined }, detail, 8000),
                        rep.claimedDm, g.dm, JSON.stringify(delta), JSON.stringify(items),
                        JSON.stringify({ dark_matter: ns.dark_matter, cores: ns.cores, shards: ns.shards, stones: ns.stones }),
                        r.flags.some(f => f.risk !== 'low') ? 1 : 0, ctx.platform, ctx.appVersion, ctx.now, ctx.day, uid, st.revision + 1),
                db.prepare('UPDATE users SET progress_rank = ?, progress_label = ?, updated_at = ? WHERE id = ? AND progress_rank < ?')
                    .bind(prog.rank, prog.label, ctx.now, uid, prog.rank),
                ...r.flags.map(f => db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
                    SELECT ?, ?, ?, ?, ?, ?, ?, ?, 'battle', ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(uid, f.rule,
                    f.rule === 'battle.dm_cap.v1' ? '판 최대 DM을 넘는 보고' : '판 기록 조건과 다른 보고',
                    f.risk, f.observed, f.expected, f.observedValue ?? null, f.thresholdValue ?? null, requestKey, ctx.now, ctx.day, uid, st.revision + 1))
            ];
            let res;
            try {
                res = await db.batch(stmts, { guard: true });
            } catch (e) {
                if (/UNIQUE/i.test(String(e.message))) continue;   // 같은 요청이 동시에 → 처음 결과를 읽어서 돌려줌
                throw e;
            }
            if (res[0].meta && res[0].meta.changes === 1) {
                const after = await loadState(db, uid);
                return view(ctx, after, { granted: g, stage: stageView, flags: flagRules });
            }
            // 그 사이 다른 저장이 revision을 올림 → 새 상태로 한 번 더 계산
        }
        throw new ApiError(409, 'REVISION_CONFLICT', '잠시 뒤 다시 시도해 주세요');
    }, { auth: 'user' });
}
