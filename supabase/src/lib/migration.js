/* ==========================================================================
   게스트 저장 업로드 검사 (설계_테이블_D1 4-1, D-163 · D-166) — 연동(link) · 기록 고르기(device) 때
   게스트는 모든 걸 기기에서 처리하므로 조작된 저장이 올라올 수 있다. 진행도로 계산한 상한을 넘는 값은 상한까지만 인정.
   상한 계수는 임시값 (Q-053) — 비공개 테스트 데이터로 조정.
   ========================================================================== */
import { PARTS_DB } from '../../../js/data/parts.js';
import { STAGES, isUnlockedNormally } from '../../../js/engine_v2/stages_v2.js';
import { DIFFICULTIES, difficultyOf } from '../../../js/engine_v2/difficulty_v2.js';
import { GRADES, gradeOf, gradeIndex, OPTIONS, SKILL_LEVEL, MODULES, MODULE_MAX_LEVEL, RESEARCH, SKIN_STARS, skinById } from '../../../js/engine_v2/growth_v2.js';
import { minGradeOf } from '../../../js/engine_v2/sets_v2.js';
import { PETS, PET_MAX_LEVEL } from '../../../js/engine_v2/pets_v2.js';
import { TRAIT_TIER_STARS } from '../../../js/engine_v2/traits_v2.js';
import { SPECIAL } from '../../../js/engine_v2/special_v2.js';
import { applyDevice } from './device.js';
import { isZoneReleased } from '../../../js/engine_v2/contentSchedule_v2.js';
import { RulesState } from '../../../js/engine_v2/rules/rulesState_v2.js';
import { stagesByDifficulty, countStars } from '../../../js/engine_v2/rules/saveShape_v2.js';
import { badInput } from './http.js';

export const MIGRATION_CAPS_VERSION = 1;
// 임시 상한 계수 (Q-053)
export const CAPS = {
    dmBase: 30000,          // 튜토리얼 · 방치 · 파견 등 판 밖 수입 여유
    dmReplay: 3,            // 깬 판 보상 × 다시 하기 여유
    killsPerStage: 60,      // 판당 처치 수 여유
    shards: [100, 15],      // 기본 + 깬 판당
    cores: [50, 8],
    stones: [20, 3],
    minClearSec: 10,        // 이보다 빠른 클리어 기록은 의심 표시
    reviewRatio: 3          // 상한의 3배 넘게 올라오면 계정을 '검토 중'으로
};

const PART_IDS = () => new Set(Object.values(PARTS_DB).flat().map(p => p.id));
const partOf = id => Object.values(PARTS_DB).flat().find(p => p.id === id) || null;
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

function cleanRecord(r) {
    if (!obj(r) || !Array.isArray(r.stars) || r.stars.length !== 3) return null;
    const rec = { stars: r.stars.map(Boolean), cleared: !!r.cleared, bestTime: Number.isFinite(r.bestTime) && r.bestTime > 0 ? r.bestTime : null };
    if (!rec.cleared && Number.isInteger(r.losses) && r.losses > 0) rec.losses = Math.min(r.losses, 999);
    if (rec.cleared && rec.bestTime == null) rec.bestTime = 999;
    return rec;
}

/**
 * @param {object} raw 기기 저장(v3)
 * @param {number} now
 * @param {object} [o] paidPets — 이 계정이 결제 · 패스로 받은 펫 (기록 고르기 때)
 * @returns {{ save, adjusted: Array<{field, sent, accepted, reason}>, flags: Array<{rule, risk, reason, observed, expected, observedValue?, thresholdValue?}>, review: boolean }}
 */
export function checkGuestSave(raw, now = Date.now(), { paidPets = [] } = {}) {
    if (!obj(raw) || raw.v !== 3) throw badInput('저장 형식이 올바르지 않습니다 (v3)', { field: 'save' });
    if (JSON.stringify(raw).length > 200 * 1024) throw badInput('저장이 너무 큽니다', { field: 'save' });
    const save = JSON.parse(JSON.stringify(raw));
    const adjusted = [], flags = [];
    let review = false;
    const adjust = (field, sent, accepted, reason) => adjusted.push({ field, sent, accepted, reason });

    // 1. 스테이지 기록: 모양 · 없는 판 · 공개 전 구역 정리, 빠른 클리어 · 순서 표시
    const known = new Set(STAGES.map(s => s.id));
    const byDiff = stagesByDifficulty(save);
    let droppedRecs = 0, fastClears = 0;
    for (const d of DIFFICULTIES) {
        const recs = byDiff[d.id] || {};
        for (const [id, r] of Object.entries(recs)) {
            const st = STAGES.find(s => s.id === id);
            const rec = known.has(id) && isZoneReleased(st.zone, now) ? cleanRecord(r) : null;
            if (!rec) { delete recs[id]; droppedRecs++; continue; }
            if (rec.cleared && rec.bestTime < CAPS.minClearSec) fastClears++;
            recs[id] = rec;
        }
    }
    if (droppedRecs) adjust('stages', droppedRecs, 0, 'unknown_or_hidden_stage');
    if (fastClears) flags.push({ rule: 'stage.clear_time.v1', risk: 'medium', reason: '게스트 기록에 너무 빠른 클리어', observed: `${fastClears}판 < ${CAPS.minClearSec}초`, expected: `${CAPS.minClearSec}초 이상`, observedValue: fastClears });
    save.stages = byDiff.normal || {};
    save.diffStages = Object.fromEntries(Object.entries(byDiff).filter(([d]) => d !== 'normal'));

    const rs = new RulesState(save);
    let orderBreaks = 0;
    for (const d of DIFFICULTIES) {
        rs.difficulty = d.id;
        for (const s of STAGES) if (rs.stage(s.id, d.id).cleared && !isUnlockedNormally(s.id, rs)) orderBreaks++;
    }
    rs.difficulty = save.difficulty || 'normal';
    if (orderBreaks) flags.push({ rule: 'migration.suspicious.v1', risk: 'high', reason: '열리지 않은 판을 깬 기록', observed: `${orderBreaks}판`, expected: '앞 판을 깬 뒤에만', observedValue: orderBreaks });

    // 2. 재화 상한 (진행도 기준, 임시값)
    let earnable = CAPS.dmBase, cleared = 0;
    for (const d of DIFFICULTIES) {
        const mul = difficultyOf(d.id).reward;
        for (const s of STAGES) {
            const rec = rs.stage(s.id, d.id);
            if (!rec.cleared) continue;
            cleared++;
            const r = s.reward || { kill: 0, mid: 0, final: 0 };
            earnable += (r.final + r.mid + r.kill * CAPS.killsPerStage) * mul * CAPS.dmReplay + 300 * 3 * mul;
        }
    }
    const caps = { dm: Math.round(earnable), shards: CAPS.shards[0] + CAPS.shards[1] * cleared, cores: CAPS.cores[0] + CAPS.cores[1] * cleared, stones: CAPS.stones[0] + CAPS.stones[1] * cleared };
    for (const [k, cap] of Object.entries(caps)) {
        const sent = Number.isFinite(save[k]) && save[k] >= 0 ? Math.floor(save[k]) : 0;
        if (sent > cap) {
            adjust(k, sent, cap, 'over_progress_cap');
            flags.push({ rule: 'migration.suspicious.v1', risk: 'high', reason: `게스트 저장의 ${k}가 진행도 기준 상한 초과`, observed: `${k} ${sent.toLocaleString('en-US')}`, expected: `진행도 기준 상한 ${cap.toLocaleString('en-US')}`, observedValue: sent, thresholdValue: cap });
            if (sent > cap * CAPS.reviewRatio) review = true;
            save[k] = cap;
        } else save[k] = sent;
    }

    // 3. 별: 기록에서 다시 계산, 쓴 별이 얻은 별보다 많으면 표시
    const stars = countStars(byDiff);
    if ((save.spentStars || 0) > stars) {
        flags.push({ rule: 'migration.suspicious.v1', risk: 'high', reason: '얻은 별보다 쓴 별이 많음', observed: `쓴 별 ${save.spentStars}`, expected: `얻은 별 ${stars} 이하`, observedValue: save.spentStars, thresholdValue: stars });
        review = true;
    }

    // 4. 파츠: 없는 파츠 제거 · 강화 한도 · 등급 바닥 · 옵션
    const ids = PART_IDS();
    const owned = (Array.isArray(save.owned) ? save.owned : []).filter(id => typeof id === 'string');
    const unknown = owned.filter(id => !ids.has(id));
    if (unknown.length) adjust('owned', unknown.length, 0, 'unknown_part');
    save.owned = owned.filter(id => ids.has(id));
    for (const slot of Object.keys(save.equipped || {})) {
        const id = save.equipped[slot];
        if (id !== 'none' && !ids.has(id)) { save.equipped[slot] = 'none'; adjust(`equipped.${slot}`, id, 'none', 'unknown_part'); }
    }
    const grades = obj(save.grades) || {};
    for (const [id, g] of Object.entries(grades)) {
        if (!ids.has(id) || !GRADES.some(x => x.id === g)) { delete grades[id]; continue; }
        if (gradeIndex(g) < gradeIndex(minGradeOf(partOf(id)))) grades[id] = minGradeOf(partOf(id));
    }
    save.grades = grades;
    const rsParts = new RulesState(save);
    const levels = obj(save.levels) || {};
    let overLevels = 0;
    for (const [id, lv] of Object.entries(levels)) {
        if (!ids.has(id) || !Number.isInteger(lv) || lv < 1) { delete levels[id]; continue; }
        const max = rsParts.partMaxLevel(id);
        if (lv > max) { levels[id] = max; overLevels++; adjust(`levels.${id}`, lv, max, 'over_level_limit'); }
    }
    save.levels = levels;
    if (overLevels) flags.push({ rule: 'migration.suspicious.v1', risk: 'high', reason: '강화 한도를 넘은 파츠', observed: `${overLevels}개`, expected: '열린 난이도 한도 이하', observedValue: overLevels });
    const options = obj(save.options) || {};
    for (const [id, list] of Object.entries(options)) {
        const n = gradeOf(rsParts.gradeOf(id)).options || 0;
        const clean = (Array.isArray(list) ? list : []).filter((o, i, a) => typeof o === 'string' && OPTIONS[o] && a.indexOf(o) === i).slice(0, n);
        if (!ids.has(id) || !clean.length) delete options[id];
        else options[id] = clean;
    }
    save.options = options;

    // 5. 펫: 조건을 못 채운 펫 제거 (게스트는 결제 · 패스가 없으므로 기록 조건으로만)
    const pets = obj(save.pets);
    if (pets && Array.isArray(pets.owned)) {
        const normalStars = STAGES.reduce((n, s) => n + rs.stage(s.id, 'normal').stars.filter(Boolean).length, 0);
        const ok = id => {
            const p = PETS[id];
            if (!p) return false;
            if (paidPets.includes(id)) return true;
            if (p.stage) return rs.stage(p.stage, 'normal').cleared;
            if (p.stars) return normalStars >= p.stars;
            return false;
        };
        const removed = pets.owned.filter(id => !ok(id));
        if (removed.length) {
            adjust('pets.owned', removed, [], 'condition_not_met');
            flags.push({ rule: 'migration.suspicious.v1', risk: 'medium', reason: '조건을 채우지 않은 펫', observed: removed.join(', '), expected: '판 클리어 · 별 조건' });
            pets.owned = pets.owned.filter(ok);
            pets.earned = (pets.earned || []).filter(ok);
            for (const id of Object.keys(pets.levels || {})) if (!ok(id)) delete pets.levels[id];
            if (pets.equipped && !ok(pets.equipped)) pets.equipped = null;
        }
        for (const [id, lv] of Object.entries(obj(pets.levels) || {})) if (!Number.isInteger(lv) || lv < 1 || lv > PET_MAX_LEVEL) pets.levels[id] = Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(Number(lv) || 1)));
    }

    // 6. 스킬 · 연구 · 모듈 · 특성 · 외형: 없는 것 제거 · 한도까지, 별로 산 것의 값은 다시 계산 (D-184)
    let over = 0;
    const lvIn = (v, lo, hi) => { const n = Math.max(lo, Math.min(hi, Math.floor(Number(v) || lo))); if (n !== v) over++; return n; };
    save.skillLevels = Object.fromEntries(Object.entries(obj(save.skillLevels) || {}).filter(([k]) => k.length <= 60).slice(0, 300).map(([k, v]) => [k, lvIn(v, 1, SKILL_LEVEL.max)]));
    save.research = Object.fromEntries(Object.entries(obj(save.research) || {}).filter(([k]) => Object.hasOwn(RESEARCH, k) || !++over).map(([k, v]) => [k, lvIn(v, 0, RESEARCH[k].max)]));
    const mods = obj(save.modules) || {};
    const mOwned = [...new Set(Array.isArray(mods.owned) ? mods.owned : [])].filter(id => Object.hasOwn(MODULES, id) || !++over);
    save.modules = { owned: mOwned, equipped: (Array.isArray(mods.equipped) ? mods.equipped : []).slice(0, 2).map(id => (mOwned.includes(id) ? id : null)),
        levels: Object.fromEntries(Object.entries(obj(mods.levels) || {}).filter(([id]) => mOwned.includes(id)).map(([id, v]) => [id, lvIn(v, 1, MODULE_MAX_LEVEL)])) };
    const g = new RulesState(save);   // 특성 · 외형은 불러올 때 모양이 정리됨 (loadGrowth)
    save.traits = g.traits;
    save.skins = { owned: [...new Set(g.skins.owned)].filter(skinById), equipped: g.skins.equipped };
    for (const [c, id] of Object.entries(save.skins.equipped)) if (!save.skins.owned.includes(id)) delete save.skins.equipped[c];
    const sum = list => list.reduce((a, b) => a + b, 0);
    const spent = sum(mOwned.map(id => MODULES[id].stars)) + sum(Object.entries(save.research).map(([k, lv]) => sum(RESEARCH[k].stars.slice(0, lv))))
        + sum(Object.values(save.traits).map(v => sum(TRAIT_TIER_STARS.slice(0, v.length)))) + save.skins.owned.length * SKIN_STARS;
    save.spentStars = Number.isFinite(save.spentStars) && save.spentStars > 0 ? Math.floor(save.spentStars) : 0;
    if (spent > stars) {
        flags.push({ rule: 'migration.suspicious.v1', risk: 'high', reason: '얻은 별로 살 수 없는 연구 · 모듈 · 특성 · 외형', observed: `별 ${spent}개어치`, expected: `얻은 별 ${stars} 이하`, observedValue: spent, thresholdValue: stars });
        review = true;
    }
    const spentFixed = Math.max(save.spentStars, Math.min(spent, stars));
    if (spentFixed !== save.spentStars) { adjust('spentStars', save.spentStars, spentFixed, 'recomputed'); save.spentStars = spentFixed; }
    if (over) {
        adjust('growth', over, 0, 'over_level_limit');
        flags.push({ rule: 'migration.suspicious.v1', risk: 'high', reason: '한도를 넘거나 없는 스킬 · 연구 · 모듈', observed: `${over}개`, expected: '한도 이하', observedValue: over });
    }

    // 7. 파견: 깬 구역 · 캐릭터 한 번씩 · 칸 수까지 (D-184)
    const zones = g.dispatchZones(), sent = Array.isArray(save.dispatch) ? save.dispatch : [], away = new Set();
    save.dispatch = sent.filter(d => obj(d) && zones.includes(d.zone) && g.isCharacterUnlocked(d.character) && Number.isFinite(d.start) && Number.isFinite(d.end)
        && !away.has(d.character) && away.add(d.character)).slice(0, g.dispatchSlots()).map(d => ({ character: d.character, zone: d.zone, start: d.start, end: d.end }));
    if (save.dispatch.length < sent.length) {
        adjust('dispatch', sent.length, save.dispatch.length, 'over_slots');
        flags.push({ rule: 'migration.suspicious.v1', risk: 'medium', reason: '보낼 수 없는 파견', observed: `${sent.length}건`, expected: `${save.dispatch.length}건`, observedValue: sent.length });
    }

    // 8. 스페셜 기록 · 피로도 · 방치 묶음의 모양
    if (obj(save.special) && save.special.bossBest > SPECIAL.boss.steps) save.special.bossBest = SPECIAL.boss.steps;
    const device = { stamina: save.stamina, offline: save.offline };
    delete save.stamina; delete save.offline;
    applyDevice(save, device, now);

    // 9. 상점 상태는 서버가 진짜 — 게스트 값은 버림
    delete save.commerce;
    return { save, adjusted, flags, review };
}
