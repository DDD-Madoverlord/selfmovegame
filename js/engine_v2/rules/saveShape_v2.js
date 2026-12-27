/* ==========================================================================
   PROJECT: MAD OVERLORD // 저장 모양 변환 — 기기 저장(v3, progress_v2.js save) ↔ 서버 user_state (D-166)
   게임(cloudSave_v2.js)과 서버(supabase/src)가 같이 쓴다. 순수 함수만.
   - commerce(상점 · 결제 상태)는 서버가 진짜 기록을 가지므로 서버 상태에 넣지 않음 (설계_API 2-2)
   - 별 합(star_count)은 기록에서 다시 계산 (기기 값을 믿지 않음)
   ========================================================================== */

import { DIFFICULTIES, DEFAULT_DIFFICULTY, difficultyOf } from '../difficulty_v2.js';
import { STAGES } from '../stages_v2.js';

export const SAVE_VERSION = 3;
export const STATE_JSON_COLUMNS = ['stages', 'equipment', 'growth', 'pets', 'dispatch', 'stamina', 'offline', 'special', 'tutorial', 'ui'];
export const GROWTH_FIELDS = ['grades', 'options', 'skillLevels', 'modules', 'research', 'traits', 'skins', 'unlockedChars', 'charStarRefund'];
export const UI_FIELDS = ['tips', 'supportCharacter', 'supportAuto', 'supportRandom', 'supportHelpSeen'];

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = v => (Array.isArray(v) ? v : []);
const num = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

/** 난이도별 기록 { normal: {...}, hard: {...} } — 기기 저장의 stages(노말) + diffStages(그 외) */
export function stagesByDifficulty(save) {
    const out = { [DEFAULT_DIFFICULTY]: { ...obj(save.stages) } };
    for (const d of DIFFICULTIES) if (d.id !== DEFAULT_DIFFICULTY && save.diffStages && save.diffStages[d.id]) out[d.id] = { ...obj(save.diffStages[d.id]) };
    return out;
}

/** 얻은 별 합 (모든 난이도 · 게임 totalStars와 같은 셈) */
export function countStars(byDiff) {
    let n = 0;
    for (const d of DIFFICULTIES) for (const s of STAGES) {
        const rec = byDiff[d.id] && byDiff[d.id][s.id];
        if (rec && Array.isArray(rec.stars)) n += rec.stars.filter(Boolean).length;
    }
    return n;
}

/** 대시보드 진행도: 가장 높은 난이도에서 가장 멀리 깬 판 → { rank, label } ('4-B · 헬') */
export function progressSummary(byDiff) {
    let best = null;
    DIFFICULTIES.forEach((d, di) => STAGES.forEach((s, si) => {
        const rec = byDiff[d.id] && byDiff[d.id][s.id];
        if (rec && rec.cleared) {
            const rank = (di + 1) * 10000 + si + 1;
            if (!best || rank > best.rank) best = { rank, label: `${s.id} · ${difficultyOf(d.id).name}` };
        }
    }));
    return best || { rank: 0, label: null };
}

/** 기기 저장(v3 객체) → 서버 상태 { 숫자 컬럼 + JSON 컬럼(객체) } */
export function toServerState(save) {
    const s = obj(save);
    const byDiff = stagesByDifficulty(s);
    return {
        save_version: Number.isInteger(s.v) ? s.v : SAVE_VERSION,
        save_id: typeof s.saveId === 'string' ? s.saveId.slice(0, 64) : null,
        client_saved_at: Number.isFinite(s.savedAt) ? s.savedAt : null,
        dark_matter: num(s.dm), shards: num(s.shards), cores: num(s.cores), stones: num(s.stones), spent_stars: num(s.spentStars),
        star_count: countStars(byDiff),
        character_id: typeof s.character === 'string' ? s.character : 'mech',
        difficulty: typeof s.difficulty === 'string' ? s.difficulty : DEFAULT_DIFFICULTY,
        selected_stage: typeof s.selectedStage === 'string' ? s.selectedStage : null,
        stages: byDiff,
        equipment: { equipped: obj(s.equipped), owned: arr(s.owned), levels: obj(s.levels), loadouts: obj(s.loadouts) },
        growth: Object.fromEntries(GROWTH_FIELDS.filter(k => k in s).map(k => [k, s[k]])),
        pets: obj(s.pets),
        dispatch: arr(s.dispatch),
        stamina: obj(s.stamina),
        offline: obj(s.offline),
        special: obj(s.special),
        tutorial: obj(s.tutorial),
        ui: Object.fromEntries(UI_FIELDS.filter(k => k in s).map(k => [k, s[k]]))
    };
}

/** 서버 상태(JSON 컬럼은 객체 또는 문자열) → 기기 저장(v3 객체). commerce는 호출자가 붙임 */
export function fromServerState(st) {
    const j = k => (typeof st[k] === 'string' ? JSON.parse(st[k]) : st[k]) || {};
    const byDiff = j('stages'), eq = j('equipment'), growth = j('growth'), ui = j('ui');
    const diffStages = Object.fromEntries(Object.entries(byDiff).filter(([d]) => d !== DEFAULT_DIFFICULTY));
    const save = {
        v: SAVE_VERSION,
        savedAt: st.client_saved_at || st.updated_at || Date.now(),
        saveId: st.save_id || null,
        dm: st.dark_matter,
        equipped: eq.equipped || {}, owned: eq.owned || [], levels: eq.levels || {}, loadouts: eq.loadouts || {},
        stages: byDiff[DEFAULT_DIFFICULTY] || {}, diffStages,
        difficulty: st.difficulty, selectedStage: st.selected_stage, character: st.character_id,
        tips: ui.tips || [], supportCharacter: ui.supportCharacter ?? null, supportAuto: !!ui.supportAuto,
        supportRandom: !!ui.supportRandom, supportHelpSeen: !!ui.supportHelpSeen,
        offline: j('offline'), tutorial: j('tutorial'), special: j('special'), stamina: j('stamina'),
        ...growth,
        shards: st.shards, cores: st.cores, stones: st.stones, spentStars: st.spent_stars,
        dispatch: (typeof st.dispatch === 'string' ? JSON.parse(st.dispatch) : st.dispatch) || [],
        pets: j('pets')
    };
    return save;
}
