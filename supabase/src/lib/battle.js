/* 판 정산 계산 (설계_API 2-3 · D-181) — 순수 함수: 서버 기록(저장 v3) + 기기 보고 → 보상 · 새 기록 · 감사 표시
   게임 코드를 그대로 씀: 판 기록 합치기 · 새 별 보너스(rules/partRules_v2) · 드랍 굴림(progressGrowth_v2 rollBattleDrop) · 코어(CORES · 연구 보너스).
   전투 중 DM은 기기 보고(claimedDm)를 받되 판 최대치(dmCapOf)로 자름 — 넘으면 감사 battle.dm_cap.v1. */
import { RulesState } from '../../../js/engine_v2/rules/rulesState_v2.js';
import { mergeStageRecord, starBonusDm } from '../../../js/engine_v2/rules/partRules_v2.js';
import { STAGES, isUnlockedNormally } from '../../../js/engine_v2/stages_v2.js';
import { difficultyOf, difficultyUnlocked, stageFor, DIFFICULTIES } from '../../../js/engine_v2/difficulty_v2.js';
import { CORES } from '../../../js/engine_v2/growth_v2.js';
import { PET_DM_CAP } from '../../../js/engine_v2/pets_v2.js';
import { rosterOf } from '../../../js/engine_v2/roster_v2.js';
import { ApiError, badInput } from './http.js';

/** 판 최대 DM 계산 값 (Q-057 임시 — 실제 판 기록으로 조정). 처치 1기당 기본 처치 보상 × perKill, 보스 · 엘리트 몫 bossAllowance, 여유 margin */
export const DM_CAP = { perKill: 6, bossAllowance: 300, margin: 1.2, killsPerSec: 3, killsExtra: 50 };
const RESULTS = ['win', 'lose', 'timeout', 'quit'];
const int = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo);
const clone = v => JSON.parse(JSON.stringify(v));

/** 이 판에서 나올 수 있는 DM 상한 (처치 수 기준, DM 보너스는 최대치로) */
export function dmCapOf(stage, kills) {
    const r = stage.reward;
    return Math.round((r.mid + r.final + r.kill * (kills * DM_CAP.perKill + DM_CAP.bossAllowance)) * (1 + PET_DM_CAP) * DM_CAP.margin);
}

/** 판 결과 모양 검사 → 정리된 값 (틀리면 INVALID_INPUT) */
export function readReport(b) {
    const base = STAGES.find(s => s.id === b.stageId);
    if (!base || base.special) throw badInput('없는 판입니다', { field: 'stageId' });
    if (!DIFFICULTIES.some(d => d.id === b.difficulty)) throw badInput('난이도가 올바르지 않습니다', { field: 'difficulty' });
    if (!RESULTS.includes(b.result)) throw badInput('result는 win · lose · timeout · quit', { field: 'result' });
    if (!Number.isFinite(b.clearTimeMs) || b.clearTimeMs < 0 || b.clearTimeMs > 3600 * 1000) throw badInput('clearTimeMs가 올바르지 않습니다', { field: 'clearTimeMs' });
    if (!Array.isArray(b.stars) || b.stars.length !== 3) throw badInput('stars는 [요새, 기지, 시간] 3개', { field: 'stars' });
    if (typeof b.character !== 'string' || !rosterOf(b.character)) throw badInput('캐릭터가 올바르지 않습니다', { field: 'character' });
    const ck = b.coreKills && typeof b.coreKills === 'object' ? b.coreKills : {};
    return { base, diff: b.difficulty, result: b.result, win: b.result === 'win', timeMs: Math.floor(b.clearTimeMs), stars: b.stars.map(Boolean),
        character: b.character, kills: int(b.kills, 0, 100000), claimedDm: int(b.claimedDm, 0, 1e9),
        elites: int(ck.elite, 0, 10000), bosses: int(ck.boss, 0, 100) };
}

/**
 * @param {object} save 서버 기록 (저장 v3 — fromServerState)
 * @param {object} rep readReport 결과
 * @returns {{ save, granted, record, newStars, firstClear, flags, log }}
 */
export function settleStage(save, rep, { rnd = Math.random } = {}) {
    const rules = new RulesState(save);
    rules.difficulty = rep.diff;
    if (!difficultyUnlocked(rep.diff, rules) || !isUnlockedNormally(rep.base.id, rules)) throw new ApiError(409, 'NOT_AVAILABLE', '아직 열리지 않은 판입니다', { stageId: rep.base.id, difficulty: rep.diff });
    if (!rules.isCharacterUnlocked(rep.character)) throw new ApiError(409, 'NOT_AVAILABLE', '아직 합류하지 않은 캐릭터입니다', { character: rep.character });
    const stage = stageFor(rep.base, rep.diff);
    const flags = [];
    const sec = rep.timeMs / 1000;
    if (sec > stage.timeLimit + 30) flags.push({ rule: 'stage.clear_time.v1', risk: 'low', observed: `${sec}s`, expected: `<= ${stage.timeLimit}s` });

    // 별: 세 번째(목표 시간)는 이겼고 시간 안일 때만 — 아니면 서버가 끔
    const stars = [...rep.stars];
    if (stars[2] && !(rep.win && sec <= stage.starTime + 0.5)) {
        stars[2] = false;
        flags.push({ rule: 'stage.star_time.v1', risk: 'low', observed: `${sec}s`, expected: `<= ${stage.starTime}s` });
    }
    // 작전 포기(quit): 게임처럼 판 기록 · 연패 · 별 · 코어 · 드랍 없이 전투 중 DM만 (D-183)
    const quit = rep.result === 'quit';
    const prev = rules.stage(rep.base.id, rep.diff);
    const firstClear = rep.win && !prev.cleared;
    const { rec, newStars } = quit ? { rec: null, newStars: 0 } : mergeStageRecord(prev, { stars, cleared: rep.win, time: sec });
    if (rec) rules.recordsOf(rep.diff)[rep.base.id] = rec;
    const starBonus = starBonusDm(newStars, rep.diff);

    // 전투 중 DM: 처치 수도 시간으로 자름
    const kills = Math.min(rep.kills, Math.ceil(sec * DM_CAP.killsPerSec) + DM_CAP.killsExtra);
    const cap = dmCapOf(stage, kills);
    const dm = Math.min(rep.claimedDm, cap);
    if (rep.claimedDm > cap) flags.push({ rule: 'battle.dm_cap.v1', risk: rep.claimedDm > cap * 2 ? 'high' : 'medium', observed: String(rep.claimedDm), expected: `<= ${cap}`, observedValue: rep.claimedDm, thresholdValue: cap });

    // 스킬 코어: 엘리트 · 보스 처치 수 × 난이도 보상 (끝자리는 서버가 굴림) → 연구 보너스
    const elites = Math.min(rep.elites, kills), bosses = Math.min(rep.bosses, 3);
    const v = quit ? 0 : (elites * CORES.elite + bosses * CORES.boss) * difficultyOf(rep.diff).reward;
    const coresRaw = Math.floor(v) + (rnd() < v % 1 ? 1 : 0);
    const cores = coresRaw ? rules.addCores(coresRaw) : 0;

    // 드랍 (이긴 판만 — 게임과 같은 함수, 서버 rnd)
    const before = { shards: rules.shards || 0, stones: rules.stones || 0 };
    const drop = rep.win ? rules.rollBattleDrop({ character: rep.character, zone: rep.base.zone, difficulty: rep.diff, boss: !!rep.base.boss, firstClear }, rnd) : null;
    const dropDm = drop && drop.dm ? drop.dm : 0;
    const granted = {
        dm, starBonus, dropDm, totalDm: dm + starBonus + dropDm, cores,
        shards: (rules.shards || 0) - before.shards, stones: (rules.stones || 0) - before.stones,
        drop: drop ? { ...drop } : null
    };

    const next = clone(save);
    if (!rec) { /* 작전 포기: 기록 그대로 */ }
    else if (rep.diff === 'normal') next.stages = { ...next.stages, [rep.base.id]: rec };
    else next.diffStages = { ...(next.diffStages || {}), [rep.diff]: { ...((next.diffStages || {})[rep.diff] || {}), [rep.base.id]: rec } };
    next.dm = (next.dm || 0) + granted.totalDm;
    next.cores = rules.cores;
    next.shards = rules.shards;
    next.stones = rules.stones || 0;
    next.owned = [...rules.owned];
    next.grades = clone(rules.grades);
    next.options = clone(rules.options);
    const log = { stage, kills, cap, stars, sec };
    return { save: next, granted, record: rec, newStars, firstClear, flags, log };
}
