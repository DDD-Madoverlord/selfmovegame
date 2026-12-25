/* ==========================================================================
   PROJECT: MAD OVERLORD // 게임 규칙 — 기록 · 강화 레벨 · 강화 한도 · 강화 비용 · 등급 잠금 · 별 보너스 (v2, D-165)
   게임(progress_v2.js)과 서버(server/, Cloudflare Worker)가 같은 코드를 쓰도록 progress_v2.js에서 옮김.
   화면 · 저장소 · 구버전 gameState를 쓰지 않는 순수 규칙만 둔다 (this = progress 또는 서버의 RulesState).
   필요한 필드: owned(Set) · levels · stages · diffStages · difficulty · grades(GrowthMethods.gradeOf)
   ========================================================================== */

import { PARTS_DB } from '../../data/parts.js';
import { SLOTS, characterOfPart, partsOfCharacter } from '../roster_v2.js';
import { DEFAULT_DIFFICULTY, difficultyOf, highestDifficulty } from '../difficulty_v2.js';
import { gradeOf, TIER_UNLOCK, UP_EXP } from '../growth_v2.js';
import { dropGroupOf } from '../sets_v2.js';
import { isUnlockedNormally, GROUP_FIRST } from '../stages_v2.js';

export const STAR_BONUS_DM = 300;     // 새로 얻은 별 하나마다 보너스 (난이도 보상 배율을 곱함)

export function partOf(slot, id) {
    return (PARTS_DB[slot] || []).find(p => p.id === id) || null;
}

export function slotOf(id) {
    return SLOTS.find(s => partOf(s, id));
}

export function partById(id) {
    const slot = slotOf(id);
    return slot ? partOf(slot, id) : null;
}

/** 상점에서 살 때 가격 (드랍 전용 · 없는 파츠는 null) */
export function partPrice(id) {
    const p = partById(id);
    return p ? p.cost || 0 : null;
}

/**
 * 판 결과를 이전 기록에 합침 (기록 갱신 · 새 별 수). 기록 객체를 새로 돌려주고 원래 것은 건드리지 않음.
 * @returns {{ rec, newStars }}
 */
export function mergeStageRecord(prev, { stars, cleared, time }) {
    const merged = prev.stars.map((had, i) => had || !!stars[i]);
    const newStars = merged.filter(Boolean).length - prev.stars.filter(Boolean).length;
    const rec = {
        stars: merged,
        cleared: prev.cleared || !!cleared,
        bestTime: cleared ? Math.min(prev.bestTime ?? Infinity, time) : prev.bestTime
    };
    if (!rec.cleared) rec.losses = (prev.losses || 0) + 1;   // 못 깬 판에서 짐 → 연패 +1 (연패 보정), 깨면 지움
    return { rec, newStars };
}

/** 새 별 보너스 DM (난이도 보상 배율) */
export function starBonusDm(newStars, diff) {
    return Math.round(newStars * STAR_BONUS_DM * difficultyOf(diff).reward);
}

export const PartRuleMethods = {
    /** 그 난이도의 기록 저장소 (노말 = stages) */
    recordsOf(diff = this.difficulty) {
        if (diff === DEFAULT_DIFFICULTY) return this.stages;
        return (this.diffStages[diff] ||= {});
    },

    /** 스테이지 기록. diff를 안 주면 지금 고른 난이도 */
    stage(id, diff = this.difficulty) {
        const rec = diff === DEFAULT_DIFFICULTY ? this.stages[id] : this.diffStages[diff] && this.diffStages[diff][id];
        return rec || { stars: [false, false, false], cleared: false, bestTime: null };
    },

    starCount(id, diff = this.difficulty) {
        return this.stage(id, diff).stars.filter(Boolean).length;
    },

    /** 강화 레벨: 저장된 레벨과 그 파츠 등급의 시작 레벨(GRADES startLevel — 레어 3 · 유니크 5 · 레전더리 6, 회의 ⑦) 중 큰 쪽 */
    levelOf(id) {
        const start = id && id !== 'none' ? gradeOf(this.gradeOf(id)).startLevel || 1 : 1;
        return Math.max(this.levels[id] || 1, start);
    },

    /** 강화 한도: 열린 난이도 중 가장 높은 난이도의 한도 + 숨김 그룹 첫 판(7-1 · 9-1)이 노말에서 열릴 때마다 +2 (D-119 8번) */
    maxLevel() {
        const groups = [2, 3].filter(g => this.groupReached(g)).length;
        return highestDifficulty(this).maxLevel + 2 * groups;
    },

    /** 숨김 그룹 첫 판이 노말에서 열렸는지 (고른 난이도와 상관없이) */
    groupReached(group) {
        const diff = this.difficulty;
        this.difficulty = DEFAULT_DIFFICULTY;
        try { return isUnlockedNormally(GROUP_FIRST[group], this); } finally { this.difficulty = diff; }
    },

    /** 이 파츠의 강화 한도: 계정 한도와 등급 한도 중 작은 쪽 (D-124) */
    partMaxLevel(id) {
        return Math.min(this.maxLevel(), gradeOf(this.gradeOf(id)).maxLevel);
    },

    /** 다음 레벨 강화 비용 (한도면 null) */
    upgradeCost(id) {
        const lv = this.levelOf(id);
        if (lv >= this.partMaxLevel(id) || id === 'none') return null;
        const p = partOf(slotOf(id), id);
        // 강화 기준값 = 가격 (가격 없는 유니크 세트는 1200 — 레어 세트 부위 값보다 조금 위, 레전더리 세트는 1600)
        const base = Math.max(p ? p.cost || ({ unique: 1200, legendary: 1600 }[dropGroupOf(p)] || 0) : 0, 200);
        const grade = gradeOf(this.gradeOf(id)).upCost;   // 등급 배율 (growth_v2.js GRADES upCost)
        return Math.round((base * 0.6 * Math.pow(lv, UP_EXP) * grade) / 10) * 10;   // 레벨^1.6 (D-124)
    },

    /** 등급 단계 잠김 (growth_v2.js TIER_UNLOCK): 안 가진 파츠가 아직 못 여는 등급이면 { tier, from, need, have }, 열렸으면 null */
    tierLock(part) {
        if (!part || part.id === 'none' || this.owned.has(part.id)) return null;
        const tierOf = p => (dropGroupOf(p) === 'base' ? 'common' : dropGroupOf(p));
        const tier = tierOf(part), rule = TIER_UNLOCK[tier];
        if (!rule) return null;
        const pool = SLOTS.flatMap(slot => partsOfCharacter(characterOfPart(part), slot)).filter(p => tierOf(p) === rule.from);
        const need = Math.min(rule.need, pool.length);
        const have = pool.filter(p => this.owned.has(p.id)).length;
        return have >= need ? null : { tier, from: rule.from, need, have };
    }
};
