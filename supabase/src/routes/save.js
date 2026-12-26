/* 저장 올리기 — A안 검사 (설계_API 2-2 · 설계_테이블_D1 4-2, D-164 · D-180)
   PUT /v1/save { revision, requestKey, rulesVersion, gameData: { equipment, growth, pets, tutorial, ui, character, difficulty, selectedStage }, spends: [],
     device?: { stamina, offline } — 기기가 관리하는 값, 모양만 보고 보관 (lib/device.js, D-184) }
   서버 기록(이전)과 올린 묶음(새)의 차이를 게임 비용 함수로 다시 계산 → 기기가 신고한 spends와 사유 · 재화별 합이 같고 잔고가 되면 받음.
   재화는 저장 값을 받지 않고 서버가 계산한 비용만큼 줄임. 옵션은 서버가 뽑음(assigned). */
import { ok, ApiError, badInput, readJson, fitJson } from '../lib/http.js';
import { checkRequestKey } from '../lib/ids.js';
import { loadState, walletOf } from '../lib/state.js';
import { applyDevice } from '../lib/device.js';
import { fromServerState, GROWTH_FIELDS, UI_FIELDS } from '../../../js/engine_v2/rules/saveShape_v2.js';
import { checkSave, mergeBundles, spendTotals, sameTotals, SAVE_BUNDLES } from '../../../js/engine_v2/rules/saveCheck_v2.js';

const MAX_SPENDS = 500;
const COLUMN = { dark_matter: 'dark_matter', shards: 'shards', cores: 'cores', stones: 'stones' };

async function acceptedRules(db) {
    const row = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'rules.save_check'`).first();
    try { return JSON.parse(row?.value || '{}').acceptClientRules || [1]; } catch (e) { return [1]; }
}

/** 받지 않는 묶음 · 모양이 틀린 요청은 검사 전에 거부 */
function checkShape(body) {
    const gd = body.gameData;
    if (!gd || typeof gd !== 'object' || Array.isArray(gd)) throw badInput('gameData가 필요합니다', { field: 'gameData' });
    const extra = Object.keys(gd).filter(k => !SAVE_BUNDLES.includes(k));
    if (extra.length) throw badInput('저장으로 바꿀 수 없는 묶음입니다 (재화 · 판 기록 · 파견 · 방치 · 스페셜 · 피로도 · 상점은 각 API로)', { fields: extra });
    const growthExtra = Object.keys(gd.growth || {}).filter(k => !GROWTH_FIELDS.includes(k));
    const uiExtra = Object.keys(gd.ui || {}).filter(k => !UI_FIELDS.includes(k));
    if (growthExtra.length || uiExtra.length) throw badInput('묶음 안에 받지 않는 값이 있습니다', { fields: [...growthExtra.map(k => `growth.${k}`), ...uiExtra.map(k => `ui.${k}`)] });
    if (!Number.isInteger(body.revision)) throw badInput('revision이 필요합니다', { field: 'revision' });
    if (body.spends !== undefined && (!Array.isArray(body.spends) || body.spends.length > MAX_SPENDS)) throw badInput('spends 모양이 올바르지 않습니다', { field: 'spends' });
}

function respondState(ctx, st, extra = {}) {
    return ok(ctx, { revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...extra });
}

export function register(router) {
    router.add('PUT', '/v1/save', async ctx => {
        const body = await readJson(ctx.request);
        const requestKey = checkRequestKey(body.requestKey, ctx.now);
        checkShape(body);
        const db = ctx.env.DB, uid = ctx.user.id;
        const accept = await acceptedRules(db);
        if (!accept.includes(body.rulesVersion)) throw new ApiError(426, 'UPDATE_REQUIRED', '앱을 업데이트해 주세요', { accept });
        const st = await loadState(db, uid);
        if (!st) throw new ApiError(404, 'NOT_FOUND', '서버 기록이 없습니다');
        if (body.revision !== st.revision) {
            // 응답을 못 받은 같은 요청의 재시도면 그때 결과(지금 상태)를 돌려줌 — 소모가 있던 저장만 원장에 남으므로 그때만 알 수 있음
            const done = await db.prepare('SELECT 1 FROM asset_ledger WHERE user_id = ? AND request_key = ?').bind(uid, requestKey).first();
            if (done) return respondState(ctx, st, { assigned: { options: {} }, retried: true });
            throw new ApiError(409, 'REVISION_CONFLICT', '다른 곳에서 저장된 기록이 있습니다', { revision: st.revision });
        }
        const prev = fromServerState(st);
        const next = mergeBundles(prev, body.gameData);
        const r = checkSave(prev, next);
        const sent = spendTotals(body.spends);
        if (!sameTotals(sent, r.totals)) r.violations.push({ field: 'spends', reason: 'spends_mismatch', expected: r.totals, sent });
        if (r.violations.length) {
            const onlyAmount = r.violations.every(v => v.reason === 'spends_mismatch');
            const flag = db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, ref_type, ref_id, created_at, day)
                VALUES (?, 'save.unexplained_change.v1', ?, ?, ?, ?, 'save', ?, ?, ?)`).bind(uid,
                onlyAmount ? '신고한 소모와 계산한 비용이 다름' : '비용 · 조건으로 설명되지 않는 저장 변화',
                onlyAmount ? 'low' : 'high',
                JSON.stringify(r.violations.slice(0, 10)).slice(0, 2000), JSON.stringify(r.totals).slice(0, 1000),
                requestKey, ctx.now, ctx.day);
            // 기기는 서버 기록으로 되돌아가므로 올린 묶음을 보관 (문의 대응, 하루 1개 · 30일)
            const keep = db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at)
                SELECT ?, 'sync_conflict', ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM save_snapshots WHERE user_id = ? AND reason = 'sync_conflict' AND created_at > ?)`)
                .bind(uid, st.revision, JSON.stringify(body.gameData), ctx.now, ctx.now + 30 * 86400000, uid, ctx.now - 86400000);
            await db.batch([flag, keep]);
            throw new ApiError(409, 'SAVE_REJECTED', '저장 변화가 비용과 맞지 않습니다', { violations: r.violations.slice(0, 20), revision: st.revision });
        }
        // 저장할 묶음: 보유 · 옵션 · 합류 캐릭터는 서버가 정한 값
        const eq = { equipped: next.equipped, owned: r.result.owned, levels: next.levels, loadouts: next.loadouts };
        const growth = Object.fromEntries(GROWTH_FIELDS.map(k => [k, next[k]]).filter(([, v]) => v !== undefined));
        Object.assign(growth, { options: r.result.options, unlockedChars: r.result.unlockedChars, charStarRefund: r.result.charStarRefund });
        const ui = Object.fromEntries(UI_FIELDS.map(k => [k, next[k]]).filter(([, v]) => v !== undefined));
        const w = r.wallet;
        const kept = {}, keys = applyDevice(kept, body.device, ctx.now);
        const stmts = [db.prepare(`UPDATE user_state SET equipment = ?, growth = ?, pets = ?, tutorial = ?, ui = ?, character_id = ?, difficulty = ?, selected_stage = ?,
                dark_matter = dark_matter - ?, shards = shards - ?, cores = cores - ?, stones = stones - ?, spent_stars = spent_stars + ?,
                ${keys.map(k => `${k} = ?, `).join('')}revision = revision + 1, client_saved_at = ?, updated_at = ? WHERE user_id = ? AND revision = ?`)
            .bind(JSON.stringify(eq), JSON.stringify(growth), JSON.stringify(next.pets || {}), JSON.stringify(next.tutorial || {}), JSON.stringify(ui),
                next.character, next.difficulty, next.selectedStage ?? null,
                w.dark_matter, w.shards, w.cores, w.stones, w.stars, ...keys.map(k => JSON.stringify(kept[k])), ctx.now, ctx.now, uid, st.revision)];
        if (r.spends.length) {
            const delta = Object.fromEntries(Object.entries(COLUMN).filter(([c]) => w[c]).map(([c, col]) => [col, -w[c]]));
            if (w.stars) delta.spent_stars = w.stars;
            const items = r.changes.filter(c => c.type === 'part' || c.type === 'pet').slice(0, 60);
            // 원장은 저장이 실제로 적용됐을 때만 (같은 batch 안 — 위 UPDATE가 revision을 올렸는지로 확인)
            stmts.push(db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, items, detail, platform, app_version, created_at, day)
                SELECT ?, ?, 'SAVE_SYNC', 'save_sync', ?, ?, ?, ?, ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`)
                .bind(uid, requestKey, JSON.stringify(delta), JSON.stringify(items),
                    fitJson({ spends: r.spends.slice(0, 200), totals: r.totals, assigned: Object.keys(r.assignedOptions) }, { totals: r.totals }, 60000),
                    ctx.platform, ctx.appVersion, ctx.now, ctx.day, uid, st.revision + 1));
        }
        let res;
        try {
            res = await db.batch(stmts, { guard: true });
        } catch (e) {
            if (/CHECK constraint.*(dark_matter|shards|cores|stones)/i.test(String(e.message))) throw new ApiError(409, 'INSUFFICIENT_FUNDS', '잔고가 부족합니다');
            throw e;
        }
        if (!res[0].meta || res[0].meta.changes !== 1) throw new ApiError(409, 'REVISION_CONFLICT', '다른 곳에서 저장된 기록이 있습니다');
        const after = await loadState(db, uid);
        return respondState(ctx, after, { assigned: { options: r.assignedOptions }, spent: r.totals });
    }, { auth: 'user' });
}
