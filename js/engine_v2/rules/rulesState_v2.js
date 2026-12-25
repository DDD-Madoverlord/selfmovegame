/* ==========================================================================
   PROJECT: MAD OVERLORD // 서버용 진행 상태 (D-165)
   게임의 progress(progress_v2.js)와 같은 필드 · 같은 규칙 메서드를 가진 가벼운 객체.
   서버는 user_state 한 행으로 이것을 만들어 비용 · 한도 · 잠금 · 드랍을 게임과 같은 코드로 계산한다.
   붙이는 규칙: PartRuleMethods(rules/partRules_v2.js) + GrowthMethods(progressGrowth_v2.js — 비용 · 확인 메서드만 사용,
   gameState를 바꾸는 지급 메서드는 서버에서 부르지 않음)
   ========================================================================== */

import { PartRuleMethods } from './partRules_v2.js';
import { GrowthMethods, emptyGrowth } from '../progressGrowth_v2.js';
import { DEFAULT_DIFFICULTY } from '../difficulty_v2.js';
import { DEFAULT_CHARACTER, SLOTS, characterOfPart, partsOfCharacter } from '../roster_v2.js';
import { partById } from './partRules_v2.js';

export class RulesState {
    /**
     * @param {object} s  저장 v3 모양(또는 user_state를 그 모양으로 바꾼 것)
     *   { owned:[], levels:{}, stages:{}, diffStages:{}, difficulty, character, grades, options, skillLevels, modules,
     *     research, traits, skins, unlockedChars, spentStars, shards, cores, stones, dm }
     */
    constructor(s = {}) {
        Object.assign(this, emptyGrowth());
        this.owned = new Set(s.owned || []);
        this.levels = { ...(s.levels || {}) };
        this.stages = { ...(s.stages || {}) };
        this.diffStages = JSON.parse(JSON.stringify(s.diffStages || {}));
        this.difficulty = s.difficulty || DEFAULT_DIFFICULTY;
        this.character = s.character || DEFAULT_CHARACTER;
        this.tips = new Set(s.tips || []);   // 본 안내 id — 구역 인트로를 보면 기본 세트 지급 (syncStarterSets, Q-045)
        this.equipped = { ...(s.equipped || {}) };            // 장착 (출격 확인 isReady)
        this.loadouts = JSON.parse(JSON.stringify(s.loadouts || {}));   // 캐릭터별 장착 (파견 세트 효과, D-182)
        this.supportCharacter = s.supportCharacter ?? null;
        this.supportRandom = !!s.supportRandom;
        this.loadGrowth(s);   // grades · options · shards · cores · skillLevels · modules · research · spentStars · unlockedChars · dispatch · pets · skins · stones · traits
    }

    hasTip(id) {
        return this.tips.has(id);
    }

    isOwned(id) {
        return this.owned.has(id);
    }

    /** 몸통을 끼웠는가 (progress.isReady와 같음 — 서버는 저장된 장착으로) */
    isReady() {
        return !!this.equipped.body && this.equipped.body !== 'none';
    }

    /** 고른 캐릭터가 아닌 캐릭터의 장착: 기억해 둔 장착 → 없으면 부위마다 가진 첫 파츠 (progress.loadoutFor와 같은 규칙) */
    loadoutFor(character) {
        if (character === this.character) return { ...this.equipped };
        const saved = this.loadouts[character] || {};
        const out = {};
        for (const slot of SLOTS) {
            const id = saved[slot];
            const keep = id && this.owned.has(id) && characterOfPart(partById(id)) === character;
            out[slot] = keep ? id : (partsOfCharacter(character, slot).find(p => this.owned.has(p.id)) || { id: 'none' }).id;
        }
        return out;
    }
}

Object.assign(RulesState.prototype, PartRuleMethods, GrowthMethods);
