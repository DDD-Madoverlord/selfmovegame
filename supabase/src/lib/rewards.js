/* 판 밖 보상 계산 (설계_API 2-3 · D-182) — 순수 함수: 서버 기록(저장 v3) + 요청 → 새 기록 · 지급 · 감사 표시
   파견 보내기 · 받기 / 방치 보상 / 튜토리얼 보상 / 스페셜맵(보스 러시 · 오버로드의 탑 · 파괴 작전) 정산.
   게임 규칙 함수를 그대로 씀(RulesState의 startDispatch · collectDispatch, offlineReward_v2 공식, special_v2 · tower_v2 보상표).
   시각은 모두 서버 시각(now). 서버만 아는 값(방치 마지막 수령 · 광고 횟수)은 user_state.server_meta (마이그레이션 0003). */
import { RulesState } from '../../../js/engine_v2/rules/rulesState_v2.js';
import { bestOfflineStage, offlineRate, offlineDm, OFFLINE_MIN_MS, OFFLINE_HOUR_MS } from '../../../js/engine_v2/offlineReward_v2.js';
import { SPECIAL, bossReward, smashGrade } from '../../../js/engine_v2/special_v2.js';
import { TOWER, towerReward } from '../../../js/engine_v2/tower_v2.js';
import { petOf, petValue, isPetReleased } from '../../../js/engine_v2/pets_v2.js';
import { isCharacterReleased } from '../../../js/engine_v2/contentSchedule_v2.js';
import { AD_LIMITS } from '../../../js/engine_v2/shopCatalog_v2.js';
import { STAMINA, buyPrice } from '../../../js/engine_v2/stamina_v2.js';
import { kstDayKey, kstWeekKey } from '../../../js/engine_v2/kstTime_v2.js';
import { ApiError, badInput } from './http.js';
import { dmCapOf } from './battle.js';
import { STAGES } from '../../../js/engine_v2/stages_v2.js';
import { DIFFICULTIES } from '../../../js/engine_v2/difficulty_v2.js';

// 스페셜맵 처치 1기 기본 보상의 최대: 판 표의 가장 큰 처치 보상 × 가장 큰 난이도 보상 배율 (보스 러시 · 탑은 구역 판 값을 빌려 씀)
const SPECIAL_KILL_MAX = Math.max(...STAGES.map(s => s.reward.kill)) * Math.max(...DIFFICULTIES.map(d => d.reward));

const clone = v => JSON.parse(JSON.stringify(v ?? null));
const int = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo);
const notAvailable = (message, extra) => new ApiError(409, 'NOT_AVAILABLE', message, extra);

/** RulesState가 바꾼 재화 · 보유 · 등급 · 옵션 · 파견을 저장 사본에 옮김 */
function writeBack(next, rules, dmDelta = 0) {
    next.dm = (next.dm || 0) + dmDelta;
    next.cores = rules.cores;
    next.shards = rules.shards;
    next.stones = rules.stones || 0;
    next.owned = [...rules.owned];
    next.grades = clone(rules.grades);
    next.options = clone(rules.options);
    next.dispatch = clone(rules.dispatch);
    return next;
}

// ---- 파견 ----
export function dispatchStart(save, body, now) {
    const rules = new RulesState(save);
    if (typeof body.character !== 'string' || !Number.isInteger(body.zone)) throw badInput('character · zone이 필요합니다');
    const r = rules.startDispatch(body.character, body.zone, now);
    if (!r.success) throw notAvailable(r.reason);
    const next = writeBack(clone(save), rules);
    if (r.supportCleared) { next.supportCharacter = null; next.supportRandom = false; }   // 협력으로 골라 둔 캐릭터를 보내면 협력 비움 (게임과 같음)
    return { save: next, result: { dispatch: next.dispatch, supportCleared: !!r.supportCleared }, delta: {}, items: [] };
}

export function dispatchCollect(save, body, now, rnd = Math.random) {
    const rules = new RulesState(save);
    if (!Number.isInteger(body.index)) throw badInput('index가 필요합니다');
    const before = { cores: rules.cores, shards: rules.shards };
    const r = rules.collectDispatch(body.index, now, rnd);
    if (!r.success) throw notAvailable(r.reason);
    const refundDm = r.part && r.part.type === 'refund' ? r.part.dm || 0 : 0;   // 중복 파츠 환급 DM (grantPart가 기기 잔고에 더하던 몫)
    const next = writeBack(clone(save), rules, r.dm + refundDm);
    const granted = { dm: r.dm + refundDm, shards: rules.shards - before.shards, cores: rules.cores - before.cores, part: r.part || null,
        character: r.character, zone: r.zone, loot: r.loot || 0 };
    return { save: next, result: { granted, dispatch: next.dispatch },
        delta: { dark_matter: granted.dm, shards: granted.shards, cores: granted.cores },
        items: r.part && r.part.id ? [{ type: 'part', id: r.part.id, grade: r.part.grade, op: r.part.type === 'refund' ? 'refund' : 'add' }] : [] };
}

// ---- 방치 보상 ----
/** 장착 펫의 방치 DM 보너스 — 진행 조건으로 얻은 펫만 (결제 펫은 서버 결제 기록이 생기면) */
export function petOfflineBonus(save) {
    const pets = save.pets || {};
    const id = pets.equipped;
    const p = id && petOf(id);
    if (!p || p.effect !== 'offlineDm' || !isPetReleased(id) || !(pets.earned || []).includes(id)) return 0;
    return Math.min(0.25, petValue(id, (pets.levels || {})[id] || 1));
}

/**
 * 기기가 모은 방치 묶음(pool)을 서버가 다시 잼: 시간당 DM은 서버 판 기록의 최고 판, 쌓인 시간은
 * min(기기 보고, 서버 시각으로 지난 마지막 수령(또는 연동) 뒤 시간, 상한 8시간 · 패스 12시간).
 * @param {object} meta server_meta { offlineClaimAt, adDay, adCount }
 * @param {object} ctx { linkedAt, passUntil, adFree(광고 제거 · 패스), allowUnverifiedAd(개발 서버만) }
 */
export function offlineClaim(save, body, now, meta, { linkedAt = 0, passUntil = 0, adFree = false, allowUnverifiedAd = false } = {}) {
    const pool = body.pool && typeof body.pool === 'object' ? body.pool : null;
    if (!pool) throw badInput('pool이 필요합니다', { field: 'pool' });
    const rules = new RulesState(save);
    if (!rules.stage('1-1', 'normal').cleared) throw notAvailable('방치 보상이 아직 열리지 않았습니다');
    const flags = [];
    const best = bestOfflineStage(rules);
    const claimedRate = offlineRate(pool.stageId, pool.difficulty);
    const rate = rules.stage(pool.stageId, pool.difficulty).cleared ? Math.min(claimedRate, best ? best.ratePerHour : 0) : (best ? best.ratePerHour : 0);
    const capMs = (passUntil > now ? 12 : 8) * OFFLINE_HOUR_MS;
    const since = Math.max(0, now - (meta.offlineClaimAt || linkedAt || 0));   // 연동 때 offlineClaimAt에 게스트가 쌓아 둔 시간을 넣어 둠 (auth.js, D-184)
    const reported = int(pool.elapsedMs, 0, 24 * OFFLINE_HOUR_MS);
    const elapsedMs = Math.min(reported, since, capMs);
    if (reported > since + 60000) flags.push({ rule: 'offline.elapsed.v1', risk: reported > since * 2 + OFFLINE_HOUR_MS ? 'medium' : 'low', observed: `${reported}ms`, expected: `<= ${since}ms` });
    if (elapsedMs < OFFLINE_MIN_MS) throw notAvailable('받을 방치 보상이 없습니다 (10분 미만)', { elapsedMs, since });
    const dmBonus = Math.min(Number(pool.dmBonus) || 0, petOfflineBonus(save));
    const base = offlineDm({ ratePerHour: rate, elapsedMs, dmBonus });
    // 광고 2배: 하루 AD_LIMITS.idle_double번 (한국 날짜). 광고 확인(SSV)은 광고 공급자 연결 뒤 — 지금은 서버가 횟수만 셈
    const day = kstDayKey(now);
    const adCount = meta.adDay === day ? meta.adCount || 0 : 0;
    // 광고를 봤다는 기기 말만으로 2배를 주지 않음 — 광고 제거 · 패스이거나 개발 서버일 때만 (D-183)
    if (body.double && !adFree && !allowUnverifiedAd) throw notAvailable('광고 준비 중입니다');
    const double = !!body.double && adCount < AD_LIMITS.idle_double;
    if (body.double && !double) throw new ApiError(409, 'LIMIT_REACHED', '오늘 광고 2배 횟수를 다 썼어요');
    const dm = base * (double ? 2 : 1);
    const next = clone(save);
    next.dm = (next.dm || 0) + dm;
    const nextMeta = { ...meta, offlineClaimAt: now, ...(double ? { adDay: day, adCount: adCount + 1 } : {}) };
    return { save: next, meta: nextMeta, flags,
        result: { granted: { dm, base, multiplier: double ? 2 : 1, elapsedMs, ratePerHour: rate, capMs, ad: double ? (adFree ? 'entitlement' : 'unverified') : null } },
        delta: { dark_matter: dm }, items: [] };
}

// ---- 튜토리얼 보상 (끝냈고 아직 안 받았을 때 200 DM — tutorial_v2.js claimTutorialReward와 같음) ----
export const TUTORIAL_REWARD_DM = 200;
export function tutorialReward(save) {
    const t = save.tutorial || {};
    if (t.status !== 'complete') throw notAvailable('첫 성장 안내를 끝내야 받을 수 있습니다');
    if (t.rewardClaimed) throw notAvailable('이미 받은 보상입니다');
    const next = clone(save);
    next.tutorial = { ...t, rewardClaimed: true };
    next.dm = (next.dm || 0) + TUTORIAL_REWARD_DM;
    return { save: next, result: { granted: { dm: TUTORIAL_REWARD_DM } }, delta: { dark_matter: TUTORIAL_REWARD_DM }, items: [] };
}

// ---- 스페셜맵 정산 (progressSpecial_v2.js의 finish* · startSpecial 횟수와 같은 규칙, 판마다 1회 사용) ----
const SPECIAL_MODES = ['boss', 'tower', 'smash'];
export function readSpecialReport(b) {
    if (!SPECIAL_MODES.includes(b.mode)) throw badInput('mode는 boss · tower · smash', { field: 'mode' });
    if (!['win', 'lose', 'timeout', 'quit'].includes(b.result)) throw badInput('result가 올바르지 않습니다', { field: 'result' });
    return { mode: b.mode, step: int(b.step, 0, 1000), score: int(b.score, 0, 1e9), win: b.result === 'win', result: b.result,
        timeMs: int(b.clearTimeMs, 0, 3600 * 1000), kills: int(b.kills, 0, 100000), claimedDm: int(b.claimedDm, 0, 1e9), character: b.character };
}

/** at = 그 판을 시작한 시각(요청 키) — 인터넷 없이 한 판은 그날 횟수로 셈. 이미 더 뒤 날짜를 셌으면 지금으로 (날짜를 되돌려 횟수를 늘리지 못함) */
export function specialSettle(save, rep, now, at = now) {
    const rules = new RulesState(save);
    const sp = { dayKey: null, used: { boss: 0, smash: 0 }, bossBest: 0, smashBest: { week: null, score: 0 }, lastSeenAt: 0,
        tower: { best: 0, week: null, weekBest: 0 }, ...clone(save.special || {}) };
    sp.used = { boss: 0, smash: 0, ...(sp.used || {}) };
    sp.tower = { best: 0, week: null, weekBest: 0, ...(sp.tower || {}) };
    sp.smashBest = { week: null, score: 0, ...(sp.smashBest || {}) };
    if (!isCharacterReleased(rules.character) || !rules.isReady()) throw notAvailable('출격할 수 없는 캐릭터입니다');
    const when = kstDayKey(at) >= (sp.dayKey || '') ? at : now;
    const flags = [];
    let granted = { dm: 0, cores: 0, shards: 0, stones: 0 }, special;
    if (rep.mode === 'tower') {
        if (!rules.stage(TOWER.unlockStage, 'normal').cleared) throw notAvailable(`노말 ${TOWER.unlockStage}를 깨면 열립니다`);
        const floor = sp.tower.best + 1;
        if (rep.step !== floor) throw notAvailable(`지금 도전할 층은 ${floor}층입니다`, { floor });
        if (rep.win) {
            const week = [kstWeekKey(when), sp.tower.week || ''].sort()[1];
            if (sp.tower.week !== week) { sp.tower.week = week; sp.tower.weekBest = 0; }
            sp.tower.weekBest = Math.max(sp.tower.weekBest, floor);
            const r = towerReward(floor);
            sp.tower.best = floor;
            granted = { dm: r.dm, cores: r.cores, shards: r.shards, stones: r.stones };
        }
        special = { mode: 'tower', floor, victory: rep.win, first: rep.win, best: sp.tower.best, weekBest: sp.tower.weekBest };
    } else {
        if (!rules.stage(SPECIAL.unlockStage, 'normal').cleared) throw notAvailable(`노말 ${SPECIAL.unlockStage}를 깨면 열립니다`);
        const day = kstDayKey(when);
        if (sp.dayKey !== day) { sp.dayKey = day; sp.used = { boss: 0, smash: 0 }; }
        if ((sp.used[rep.mode] || 0) >= SPECIAL.daily[rep.mode]) throw new ApiError(409, 'LIMIT_REACHED', '오늘 횟수를 다 썼어요 (한국 시간 0시에 다시 채워짐)');
        sp.used[rep.mode] = (sp.used[rep.mode] || 0) + 1;
        if (rep.mode === 'boss') {
            const step = Math.min(SPECIAL.boss.steps, (sp.bossBest || 0) + 1);
            if (rep.step !== step) throw notAvailable(`지금 도전할 단계는 ${step}단계입니다`, { step });
            if (rep.win) {
                const r = bossReward(step);
                const first = step > (sp.bossBest || 0);
                sp.bossBest = Math.max(sp.bossBest || 0, step);
                granted = { dm: r.dm, cores: r.cores, shards: first ? r.shards : 0, stones: r.stones };
            }
            special = { mode: 'boss', step, victory: rep.win };
        } else {
            // 파괴 작전: 점수 → 등급 보상. 점수는 기기 보고 — 등급 보상이 정해져 있어 하루 2회 × 최고 등급이 상한
            // 작전 포기: 횟수만 쓰고 보상 · 기록 없음 (게임과 같음, D-183)
            const quit = rep.result === 'quit';
            const grade = quit ? null : smashGrade(rep.score);
            const r = quit ? { dm: 0, shards: 0 } : SPECIAL.smash.reward[grade];
            const week = [kstWeekKey(when), sp.smashBest.week || ''].sort()[1];
            const best = sp.smashBest.week === week ? sp.smashBest.score : 0;
            if (!quit && rep.score > best) sp.smashBest = { week, score: rep.score };
            granted = { dm: r.dm, cores: 0, shards: r.shards, stones: 0 };
            special = { mode: 'smash', score: rep.score, grade, newBest: !quit && rep.score > best };
        }
    }
    sp.lastSeenAt = Math.max(sp.lastSeenAt || 0, now);
    // 판 안에서 처치로 번 DM (스페셜맵은 처치 보상만 — 요새 · 기지 0): 처치 수로 상한
    const battleDm = Math.min(rep.claimedDm, dmCapOf({ reward: { kill: SPECIAL_KILL_MAX, mid: 0, final: 0 } }, Math.min(rep.kills, Math.ceil(rep.timeMs / 1000) * 3 + 50)));
    if (rep.claimedDm > battleDm) flags.push({ rule: 'battle.dm_cap.v1', risk: 'medium', observed: String(rep.claimedDm), expected: `<= ${battleDm}`, observedValue: rep.claimedDm, thresholdValue: battleDm });
    const next = clone(save);
    next.special = sp;
    next.dm = (next.dm || 0) + granted.dm + battleDm;
    next.cores = (next.cores || 0) + granted.cores;
    next.shards = (next.shards || 0) + granted.shards;
    next.stones = (next.stones || 0) + granted.stones;
    const total = { ...granted, battleDm, totalDm: granted.dm + battleDm };
    return { save: next, flags, special, granted: total,
        delta: { dark_matter: total.totalDm, cores: granted.cores, shards: granted.shards, stones: granted.stones } };
}

// ---- DM으로 피로도 충전 (progressStamina_v2.js buyStamina와 같은 값 · 하루 횟수, 피로도 값 자체는 아직 기기) ----
export function staminaBuy(save, body, now, meta) {
    const rules = new RulesState(save);
    if (!rules.stage(STAMINA.unlockStage, 'normal').cleared) throw notAvailable('아직 피로도가 없습니다');
    const day = kstDayKey(now);
    const n = meta.stamDay === day ? meta.stamCount || 0 : 0;
    const best = bestOfflineStage(rules);
    const price = buyPrice({ seen: now, buy: { day, n } }, now, best ? best.ratePerHour : offlineRate('1-1', 'normal'));
    if (price === null) throw new ApiError(409, 'LIMIT_REACHED', '오늘 DM 충전을 다 썼어요 (한국 시간 0시에 다시 채워짐)', { buy: { day, n } });
    if (body.price !== price) throw notAvailable('충전 값이 바뀌었어요. 다시 확인해 주세요', { buy: { day, n }, price });   // 다른 기기에서 이미 충전한 경우 등
    if ((save.dm || 0) < price) throw new ApiError(409, 'INSUFFICIENT_FUNDS', 'DM이 모자랍니다', { price });
    const next = clone(save);
    next.dm -= price;
    return { save: next, meta: { ...meta, stamDay: day, stamCount: n + 1 }, result: { price, buy: { day, n: n + 1 } }, delta: { dark_matter: -price }, items: [] };
}
