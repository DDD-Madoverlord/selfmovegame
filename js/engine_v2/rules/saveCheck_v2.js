/* ==========================================================================
   PROJECT: MAD OVERLORD // 저장 차이 검사 — A안 (서버 연동 4단계, D-164 · D-180, 설계_테이블_D1 4-2)
   게임 · 서버 공용. 이전 저장(서버 기록)과 새 저장(기기가 올린 묶음을 합친 것)을 비교해 바뀐 것마다
   허용 조건과 기대 비용(게임 비용 함수 그대로)을 계산한다.
     - 서버(PUT /v1/save): 기대 비용만큼 서버 잔고를 줄이고, 기기가 신고한 spends와 사유 · 재화별 합이 같을 때만 받음
     - 게임(cloudSave_v2.js): 올리기 전에 같은 검사를 돌려 spends를 만들고, 통과 못 할 변화(아직 서버로 정산하지 않는 판 드랍 등)면 올리지 않음
   재화 · 판 기록 · 파견 · 방치 · 스페셜 · 피로도 · 상점은 저장으로 바꾸지 않는다 (각 서버 API).
   옵션은 기기 값을 쓰지 않음 — 새 파츠 · 등급 상승으로 칸이 늘면 여기서(서버 rnd) 뽑음, 기존 옵션은 그대로.
   ========================================================================== */

import { RulesState } from './rulesState_v2.js';
import { partById, partPrice } from './partRules_v2.js';
import { toServerState, GROWTH_FIELDS, UI_FIELDS } from './saveShape_v2.js';
import { isDropOnly, minGradeOf } from '../sets_v2.js';
import { GRADES, gradeOf, gradeIndex, MODULES, RESEARCH, SKIN_STARS, skinById, skinCharacterOf, CHARACTER_ZONE } from '../growth_v2.js';
import { TRAITS, TRAIT_TIER_STARS } from '../traits_v2.js';
import { isFeatureOn, isCharacterReleased, isZoneReleased } from '../contentSchedule_v2.js';
import { PETS, petOf, isPetReleased, petUpgradeCost, PET_MAX_LEVEL } from '../pets_v2.js';
import { SLOTS, DEFAULT_CHARACTER, rosterOf, characterOfPart } from '../roster_v2.js';
import { difficultyUnlocked } from '../difficulty_v2.js';
import { STAGES } from '../stages_v2.js';

/** 게임 규칙(비용표) 버전 — 비용 함수 · 표를 바꾸면 올리고 서버 admin_settings['rules.save_check'].acceptClientRules에 더함 */
export const RULES_VERSION = 1;
/** 저장으로 올리는 묶음 (그 밖의 키가 있으면 서버가 INVALID_INPUT) */
export const SAVE_BUNDLES = ['equipment', 'growth', 'pets', 'tutorial', 'ui', 'character', 'difficulty', 'selectedStage'];
export const CURRENCIES = ['dark_matter', 'shards', 'cores', 'stones', 'stars'];   // stars = 쓴 별(spent_stars)이 늘어남

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = v => (Array.isArray(v) ? v : []);
const clone = v => JSON.parse(JSON.stringify(v ?? null));
const ints = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/** 기기 저장(v3) → 올릴 묶음 (서버 user_state 컬럼 모양) */
export function bundlesOf(save) {
    const st = toServerState(save);
    return { equipment: st.equipment, growth: st.growth, pets: st.pets, tutorial: st.tutorial, ui: st.ui,
        character: st.character_id, difficulty: st.difficulty, selectedStage: st.selected_stage };
}

/** 이전 저장(v3) + 올린 묶음 → 새 저장(v3) — 재화 · 기록 등 묶음 밖의 값은 이전 그대로 */
export function mergeBundles(prev, b) {
    const s = clone(prev);
    const eq = obj(b.equipment);
    s.equipped = obj(eq.equipped); s.owned = arr(eq.owned); s.levels = obj(eq.levels); s.loadouts = obj(eq.loadouts);
    for (const k of GROWTH_FIELDS) if (k in obj(b.growth)) s[k] = clone(b.growth[k]);
    if ('pets' in b) s.pets = clone(b.pets);
    if ('tutorial' in b) s.tutorial = clone(b.tutorial);
    for (const k of UI_FIELDS) if (k in obj(b.ui)) s[k] = clone(b.ui[k]);
    if ('character' in b) s.character = b.character;
    if ('difficulty' in b) s.difficulty = b.difficulty;
    if ('selectedStage' in b) s.selectedStage = b.selectedStage ?? null;
    return s;
}

/** spends 목록 → { '사유:재화': 합 } (0은 빼고) */
export function spendTotals(list) {
    const t = {};
    for (const s of arr(list)) {
        if (!s || typeof s.reason !== 'string' || !CURRENCIES.includes(s.currency) || !Number.isFinite(s.amount)) continue;
        const k = `${s.reason}:${s.currency}`;
        t[k] = (t[k] || 0) + s.amount;
    }
    for (const k of Object.keys(t)) if (!t[k]) delete t[k];
    return t;
}
export function sameTotals(a, b) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].every(k => (a[k] || 0) === (b[k] || 0));
}

function petConditionMet(rules, id) {
    const p = petOf(id);
    if (!p || !isPetReleased(id)) return false;
    if (p.stars) return STAGES.filter(s => isZoneReleased(s.zone)).reduce((n, s) => n + rules.starCount(s.id, 'normal'), 0) >= p.stars;
    return !!p.stage && rules.stage(p.stage, 'normal').cleared;   // 조건이 없는 펫(결제 · 패스)은 저장으로 못 얻음
}

/**
 * @param {object} prev 이전 저장 v3 (서버 기록 — fromServerState)
 * @param {object} next 새 저장 v3 (mergeBundles(prev, 올린 묶음))
 * @param {object} [o] rnd — 새 옵션 뽑기 (서버는 Math.random, 기기 검사는 상관없음)
 * @returns {{ ok, violations, spends, totals, wallet, result, assignedOptions, changes }}
 *   result = 저장할 값 { owned, options, unlockedChars, charStarRefund } (서버가 정한 것) · wallet = 줄어들 양 { dark_matter, … }
 */
export function checkSave(prev, next, { rnd = Math.random } = {}) {
    const violations = [], spends = [], changes = [];
    const bad = (field, reason, extra = {}) => { if (violations.length < 40) violations.push({ field, reason, ...extra }); };
    const pay = (reason, currency, amount, ref) => { if (amount > 0) spends.push({ reason, currency, amount, ref }); };
    let rules;
    try {
        rules = new RulesState(prev);   // 서버 기록의 판 기록으로 한도 · 잠금 · 도착을 계산 (구역 기본 세트 등 저절로 받는 것은 여기서 채워짐)
    } catch (e) {
        return { ok: false, violations: [{ field: 'prev', reason: 'shape' }], spends, totals: {}, wallet: {}, result: null, assignedOptions: {}, changes };
    }
    const prevOwnedRaw = new Set(arr(prev.owned));
    try {
        // ---- 합류 캐릭터 (구역 도착만 — D-120) ----
        const nextChars = arr(next.unlockedChars);
        for (const id of arr(prev.unlockedChars)) if (!nextChars.includes(id)) bad('growth.unlockedChars', 'removed', { ref: id });
        for (const id of nextChars) {
            if (rules.unlockedChars.includes(id)) continue;
            const ok = rosterOf(id) && isCharacterReleased(id) && (id === DEFAULT_CHARACTER || !(id in CHARACTER_ZONE) || rules.characterReached(id));
            if (!ok) bad('growth.unlockedChars', 'not_reached', { ref: id });
            else { rules.unlockedChars.push(id); changes.push({ type: 'character', id, op: 'add' }); }
        }
        // 구역 인트로를 보면 받는 기본 세트 (안내 표시는 화면 상태라 기기 값을 씀)
        rules.tips = new Set(arr(next.tips).filter(t => typeof t === 'string'));
        rules.syncStarterSets();

        // ---- 보유 파츠 ----
        const nextOwned = [...new Set(arr(next.owned))];
        for (const id of prevOwnedRaw) if (!nextOwned.includes(id)) bad('equipment.owned', 'removed', { ref: id });
        const added = nextOwned.filter(id => !rules.owned.has(id))
            .sort((a, b) => gradeIndex(rules.gradeOf(a)) - gradeIndex(rules.gradeOf(b)));   // 등급 잠금은 낮은 등급을 먼저 가져야 풀림
        for (const id of added) {
            const p = partById(id);
            if (!p || id === 'none') { bad('equipment.owned', 'unknown_part', { ref: id }); continue; }
            const lock = rules.tierLock(p);
            if (lock) { bad('equipment.owned', 'tier_locked', { ref: id }); continue; }
            if (isDropOnly(p)) {
                const c = rules.craftCost(id);
                if (!c) { bad('equipment.owned', 'not_craftable', { ref: id }); continue; }
                pay('CRAFT', 'shards', c.shards, id);
                pay('CRAFT', 'dark_matter', c.dm, id);
            } else {
                pay('PART_BUY', 'dark_matter', partPrice(id) || 0, id);
            }
            rules.owned.add(id);
            rules.ensureGradeOptions(id, rnd);
            changes.push({ type: 'part', id, op: 'add', grade: rules.gradeOf(id) });
        }

        // ---- 장착 · 캐릭터별 장착 ----
        const ownedOk = id => id === 'none' || rules.owned.has(id);
        for (const [slot, id] of Object.entries(obj(next.equipped))) {
            if (!SLOTS.includes(slot) || typeof id !== 'string' || !ownedOk(id) || (id !== 'none' && !partById(id))) bad('equipment.equipped', 'not_owned', { ref: `${slot}:${id}` });
        }
        for (const [ch, lo] of Object.entries(obj(next.loadouts))) {
            for (const [slot, id] of Object.entries(obj(lo))) {
                if (!SLOTS.includes(slot) || typeof id !== 'string' || !ownedOk(id) || (id !== 'none' && characterOfPart(partById(id)) !== ch)) {
                    bad('equipment.loadouts', 'not_owned', { ref: `${ch}.${slot}:${id}` });
                }
            }
        }

        // ---- 강화 레벨 · 등급 (등급은 지금 등급 한도까지 강화해야 올림 — 길이 하나라 비용도 하나) ----
        const nextLevels = obj(next.levels), nextGrades = obj(next.grades);
        const touched = new Set([...Object.keys(nextLevels), ...Object.keys(nextGrades), ...Object.keys(obj(prev.levels)), ...Object.keys(obj(prev.grades))]);
        for (const id of touched) {
            const lvRaw = nextLevels[id], grRaw = nextGrades[id];
            if (lvRaw !== undefined && !ints(lvRaw, 1, 30)) { bad('equipment.levels', 'shape', { ref: id }); continue; }
            if (grRaw !== undefined && !GRADES.some(g => g.id === grRaw)) { bad('growth.grades', 'shape', { ref: id }); continue; }
            const floor = gradeIndex(minGradeOf(id) || GRADES[0].id);
            const tIdx = Math.max(gradeIndex(gradeOf(grRaw).id), floor);
            const tLevel = Math.max(lvRaw || 1, gradeOf(GRADES[tIdx].id).startLevel || 1);
            const cIdx0 = gradeIndex(rules.gradeOf(id)), cLevel0 = rules.levelOf(id);
            if (tIdx === cIdx0 && tLevel === cLevel0) continue;
            if (!rules.owned.has(id)) { bad('equipment.levels', 'not_owned', { ref: id }); continue; }
            if (tIdx < cIdx0) { bad('growth.grades', 'grade_down', { ref: id }); continue; }
            if (tLevel < cLevel0) { bad('equipment.levels', 'level_down', { ref: id }); continue; }
            for (let guard = 0; guard < 80; guard++) {
                const cur = rules.levelOf(id), g = gradeIndex(rules.gradeOf(id));
                if (cur < tLevel && cur < rules.partMaxLevel(id)) {
                    const cost = rules.upgradeCost(id);
                    if (cost == null) { bad('equipment.levels', 'over_max', { ref: id }); break; }
                    pay('PART_UPGRADE', 'dark_matter', cost, id);
                    rules.levels[id] = cur + 1;
                    continue;
                }
                if (g < tIdx) {
                    const c = rules.shardUpgradeCost(id);
                    if (!c || cur < c.needLevel) { bad('growth.grades', 'need_level', { ref: id }); break; }
                    pay('GRADE_UP', 'shards', c.shards, id);
                    pay('GRADE_UP', 'dark_matter', c.dm, id);
                    pay('GRADE_UP', 'stones', c.stones, id);
                    rules.grades[id] = c.grade;
                    rules.fillOptions(id, gradeOf(c.grade).options, rnd);
                    continue;
                }
                if (cur < tLevel) bad('equipment.levels', 'over_max', { ref: id });
                break;
            }
            changes.push({ type: 'part', id, op: 'level', from: cLevel0, to: tLevel, grade: rules.gradeOf(id) });
        }

        // ---- 옵션: 기기 값은 안 씀. 이전 옵션이 바뀌어 있으면 거부 ----
        for (const [id, list] of Object.entries(obj(prev.options))) {
            const sent = arr(obj(next.options)[id]);
            if (arr(list).some((o, i) => sent[i] !== o)) bad('growth.options', 'changed', { ref: id });
        }

        // ---- 스킬 레벨 (코어 + DM) ----
        for (const [sk, lv] of Object.entries(obj(next.skillLevels))) {
            if (!ints(lv, 1, 30)) { bad('growth.skillLevels', 'shape', { ref: sk }); continue; }
            const from = rules.skillLevel(sk);
            if (lv < from) { bad('growth.skillLevels', 'level_down', { ref: sk }); continue; }
            while (rules.skillLevel(sk) < lv) {
                const c = rules.skillUpgradeCost(sk);
                if (!c) { bad('growth.skillLevels', 'over_max', { ref: sk }); break; }
                pay('SKILL_UP', 'cores', c.cores, sk);
                pay('SKILL_UP', 'dark_matter', c.dm, sk);
                rules.skillLevels[sk] = rules.skillLevel(sk) + 1;
            }
        }
        for (const sk of Object.keys(obj(prev.skillLevels))) if (!(sk in obj(next.skillLevels))) bad('growth.skillLevels', 'removed', { ref: sk });

        // ---- 전술 모듈 (사기 = 별, 강화 = DM) ----
        const nm = obj(next.modules), pmOwned = arr(obj(prev.modules).owned);
        for (const id of pmOwned) if (!arr(nm.owned).includes(id)) bad('growth.modules', 'removed', { ref: id });
        for (const id of [...new Set(arr(nm.owned))]) {
            if (rules.ownsModule(id)) continue;
            if (!MODULES[id]) { bad('growth.modules', 'unknown', { ref: id }); continue; }
            pay('MODULE_BUY', 'stars', MODULES[id].stars, id);
            rules.modules.owned.push(id);
        }
        for (const [id, lv] of Object.entries(obj(nm.levels))) {
            if (!ints(lv, 1, 30)) { bad('growth.modules', 'shape', { ref: id }); continue; }
            if (lv < rules.moduleLevel(id)) { bad('growth.modules', 'level_down', { ref: id }); continue; }
            while (rules.moduleLevel(id) < lv) {
                const c = rules.moduleUpgradeCost(id);
                if (c == null) { bad('growth.modules', 'over_max', { ref: id }); break; }
                pay('MODULE_UP', 'dark_matter', c, id);
                rules.modules.levels[id] = rules.moduleLevel(id) + 1;
            }
        }
        const eqm = arr(nm.equipped);
        const used = eqm.filter(Boolean);
        if (eqm.length > Math.max(rules.moduleSlots(), arr(obj(prev.modules).equipped).length) || new Set(used).size !== used.length
            || used.some(id => !rules.ownsModule(id))) bad('growth.modules', 'equip', {});

        // ---- 계정 연구 (별) ----
        for (const [id, lv] of Object.entries(obj(next.research))) {
            if (!RESEARCH[id] || !ints(lv, 0, 50)) { bad('growth.research', 'shape', { ref: id }); continue; }
            if (lv < rules.researchLevel(id)) { bad('growth.research', 'level_down', { ref: id }); continue; }
            while (rules.researchLevel(id) < lv) {
                const c = rules.researchCost(id);
                if (c == null) { bad('growth.research', 'over_max', { ref: id }); break; }
                pay('RESEARCH', 'stars', c, id);
                rules.research[id] = rules.researchLevel(id) + 1;
            }
        }

        // ---- 특성 (단 열기 = 별, 갈래 바꾸기 무료) ----
        const pt = obj(prev.traits), nt = obj(next.traits);
        for (const ch of Object.keys(pt)) if (arr(nt[ch]).length < arr(pt[ch]).length) bad('growth.traits', 'removed', { ref: ch });
        for (const [ch, picks] of Object.entries(nt)) {
            if (!Array.isArray(picks) || picks.some(b => b !== 0 && b !== 1)) { bad('growth.traits', 'shape', { ref: ch }); continue; }
            const from = arr(pt[ch]).length;
            if (picks.length <= from) continue;
            if (!isFeatureOn('traitTree') || !TRAITS[ch] || !rules.isCharacterUnlocked(ch)) { bad('growth.traits', 'locked', { ref: ch }); continue; }
            for (let i = from; i < picks.length; i++) {
                if (TRAIT_TIER_STARS[i] == null) { bad('growth.traits', 'over_max', { ref: ch }); break; }
                pay('TRAIT', 'stars', TRAIT_TIER_STARS[i], `${ch}:${i + 1}`);
            }
        }

        // ---- 외형 (별) ----
        const ns = obj(next.skins), ps = obj(prev.skins);
        for (const id of arr(ps.owned)) if (!arr(ns.owned).includes(id)) bad('growth.skins', 'removed', { ref: id });
        for (const id of [...new Set(arr(ns.owned))]) {
            if (arr(ps.owned).includes(id)) continue;
            if (!skinById(id)) { bad('growth.skins', 'unknown', { ref: id }); continue; }
            pay('SKIN', 'stars', SKIN_STARS, id);
        }
        for (const [ch, id] of Object.entries(obj(ns.equipped))) {
            if (!arr(ns.owned).includes(id) || skinCharacterOf(id) !== ch) bad('growth.skins', 'equip', { ref: `${ch}:${id}` });
        }

        // ---- 펫 (진행 조건 펫만 저장으로, 결제 · 패스 펫은 서버 기록이 있어야) ----
        const pp = obj(prev.pets), np = obj(next.pets);
        const pOwned = arr(pp.owned), nOwned = arr(np.owned);
        if (!Array.isArray(np.owned) || !Array.isArray(np.earned) || typeof np.levels !== 'object' || np.levels === null) bad('pets', 'shape', {});
        for (const id of pOwned) if (!nOwned.includes(id)) bad('pets.owned', 'removed', { ref: id });
        for (const id of arr(pp.earned)) if (!arr(np.earned).includes(id)) bad('pets.earned', 'removed', { ref: id });
        for (const id of [...new Set(nOwned)]) {
            if (pOwned.includes(id)) continue;
            if (!PETS[id] || !petConditionMet(rules, id)) bad('pets.owned', 'not_earned', { ref: id });
            else changes.push({ type: 'pet', id, op: 'add' });
        }
        for (const id of arr(np.earned)) if (!nOwned.includes(id)) bad('pets.earned', 'not_owned', { ref: id });
        for (const [id, lv] of Object.entries(obj(np.levels))) {
            if (!nOwned.includes(id) || !ints(lv, 1, PET_MAX_LEVEL)) { bad('pets.levels', 'shape', { ref: id }); continue; }
            const from = obj(pp.levels)[id] || 1;
            if (lv < from) { bad('pets.levels', 'level_down', { ref: id }); continue; }
            for (let l = from; l < lv; l++) {
                const c = petUpgradeCost(l);
                if (!c) { bad('pets.levels', 'over_max', { ref: id }); break; }
                pay('PET_UP', 'dark_matter', c.dm, id);
                pay('PET_UP', 'shards', c.shards, id);
            }
        }
        if (np.equipped != null && !nOwned.includes(np.equipped)) bad('pets.equipped', 'not_owned', { ref: np.equipped });

        // ---- 튜토리얼: 끝낸 단계는 늘기만, 보상은 수령 API만 ----
        const tp = obj(prev.tutorial), tn = next.tutorial;
        if (!tn || typeof tn !== 'object' || Array.isArray(tn)) bad('tutorial', 'shape', {});
        else if (Object.keys(tp).length) {
            if (arr(tp.done).some(d => !arr(tn.done).includes(d))) bad('tutorial.done', 'removed', {});
            if (!!tn.rewardClaimed !== !!tp.rewardClaimed) bad('tutorial.rewardClaimed', 'reward_via_api', {});
        }

        // ---- 화면 상태 · 선택 ----
        if (!Array.isArray(next.tips) || next.tips.length > 500 || next.tips.some(t => typeof t !== 'string' || t.length > 60)) bad('ui.tips', 'shape', {});
        if (next.supportCharacter != null && !rosterOf(next.supportCharacter)) bad('ui.supportCharacter', 'shape', {});
        if (!rosterOf(next.character) || !rules.isCharacterUnlocked(next.character)) bad('character', 'locked', { ref: next.character });
        if (typeof next.difficulty !== 'string' || !difficultyUnlocked(next.difficulty, rules)) bad('difficulty', 'locked', { ref: next.difficulty });
        if (next.selectedStage != null && (typeof next.selectedStage !== 'string' || next.selectedStage.length > 24)) bad('selectedStage', 'shape', {});
    } catch (e) {
        bad('save', 'shape', { detail: String(e && e.message).slice(0, 120) });
    }

    // ---- 잔고 ----
    const wallet = { dark_matter: 0, shards: 0, cores: 0, stones: 0, stars: 0 };
    for (const s of spends) wallet[s.currency] += s.amount;
    const have = { dark_matter: prev.dm || 0, shards: prev.shards || 0, cores: prev.cores || 0, stones: prev.stones || 0,
        stars: Math.max(0, (rules ? rules.totalStars() : 0) - (prev.spentStars || 0)) };
    for (const c of CURRENCIES) if (wallet[c] > have[c]) bad('wallet', 'insufficient', { ref: c, expected: wallet[c], sent: have[c] });

    // charStarRefund는 늘 1: 게임이 불러올 때마다 1로 채우므로, 처음 실행한 게스트의 0을 그대로 두면 같은 저장을 2분마다 다시 올림 (D-184)
    // 서버가 정한 값: 옵션(새로 뽑은 것 포함) · 보유(저절로 받은 것 포함) · 합류 캐릭터
    const options = rules ? clone(rules.options) : {};
    const assignedOptions = {};
    for (const [id, list] of Object.entries(options)) {
        if (JSON.stringify(list) !== JSON.stringify(arr(obj(next.options)[id]))) assignedOptions[id] = list;
    }
    const result = rules ? { owned: [...rules.owned], options, unlockedChars: [...rules.unlockedChars], charStarRefund: 1 } : null;
    return { ok: violations.length === 0, violations, spends, totals: spendTotals(spends), wallet, result, assignedOptions, changes };
}
