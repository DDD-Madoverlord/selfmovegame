/* ==========================================================================
   PROJECT: MAD OVERLORD // 판 정산을 서버로 (서버 연동 5 ~ 7단계, D-181 ~ D-183 — 설계_API.md 2-3)
   로그인 상태(연동 계정)의 보통 판: 판이 끝나면 POST /v1/battle/settle — 서버가 전투 DM(상한) · 새 별 보너스 · 스킬 코어 · 드랍을 계산.
   게임은 그 판의 드랍 · 코어를 직접 굴리지 않고(battle/growth.js finishGrowth) 서버 값을 받아 결과 화면에 보여 줌.
   DM은 전투 중에 화면에 더해 보이던 값(기기 계산)을 서버 값으로 맞춤: 기기 DM += 서버 합계 − 기기가 이 판에서 더한 값.
   스페셜맵(보스 러시 · 탑 · 파괴 작전, D-182): 기기가 먼저 지급한 양과 서버 값의 차이만 맞춤, 서버가 거부하면 그 판 지급을 되돌림.

   모든 판 보고는 대기열(mo_api_pending) 하나를 지난다 (D-183): 넣고 → flushPendingBattles가 앞에서부터 보내고 받은 보상을 넣음.
     서버에 못 닿으면 대기열에 남고 결과 화면에 '서버 반영 대기' — 조금씩 늘려 가며(RETRY_MS) · 연결이 돌아왔을 때 · 다음 접속 · 다음 판 ·
     저장 올리기 전에 같은 requestKey로 다시 보냄. 결과 화면이 아직 떠 있으면 받은 보상으로 바꿔 보여 줌 (result.later).
   결과 화면 없이 끝나는 판도 보고한다: 작전 포기(quit — 전투 중 DM만) · 승리 연출 중에 나감(이긴 판 그대로).
     전투 중에 앱이 꺼지면: 3초마다 남기는 진행 사본(mo_api_running)을 다음 접속 때 대기열에 넣음.
   ========================================================================== */

import { gameState } from '../engine/state.js';
import { progress } from './progress_v2.js';
import { api, hasSession, serverEnabled, uuidv7 } from './api_v2.js';
import { rememberServer, hasCloudBase, holdSync, cloudMeta, requestRevert, deviceBits } from './cloudSave_v2.js';
import { saveIsolated } from './saveStore_v2.js';
import { isMockCommerce } from './commerceDev_v2.js';
import { partById } from './rules/partRules_v2.js';

const QUEUE_KEY = 'mo_api_pending';
const RUN_KEY = 'mo_api_running';
const RUN_EVERY_MS = 3000;
const QUEUE_MAX = 300;  // 인터넷 없이 이만큼까지 쌓아 둠 (서버는 7일 전 판까지 받음, D-184)
const RETRY_MS = [5000, 10000, 20000, 40000, 80000];   // 못 보낸 판을 다시 보내는 간격 — 다 쓰면 2분마다 하는 저장 올리기에 맡김
const WAIT_MS = 6000;   // 결과 화면을 이만큼만 기다림 — 넘으면 '서버 반영 대기'로 보여 주고 뒤에서 계속

function readQueue() {
    try { const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; }
}
function writeQueue(q) {
    try { if (q.length) localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-QUEUE_MAX))); else localStorage.removeItem(QUEUE_KEY); } catch (e) { /* 저장 불가 */ }
}
export const pendingBattles = () => readQueue().length;

/** 이 판을 서버로 정산하는가 — 로그인 상태 · 서버 기록 기준이 있음 · 시험 모드 아님 */
export function cloudBattleOn() {
    return serverEnabled() && hasSession() && hasCloudBase() && !saveIsolated() && !isMockCommerce();
}

const applied = new Set();   // 이번 실행에서 반영한 requestKey — 늦은 응답과 대기열 다시 보내기가 겹쳐도 한 번만

/** DM을 서버 값에 맞춰 더하거나 뺌. 지난 판의 결과가 다음 판을 싸우는 중에 오면 그 판의 시작 잔고도 같이 옮김 — 그 판에서 번 DM으로 세지 않게 */
export function addDm(n) {
    const before = gameState.darkMatter;
    gameState.darkMatter = Math.max(0, before + n);
    if (running) running.battle.stats.startDm += gameState.darkMatter - before;
}

/** 서버 결과를 기기에 넣음 — 결과 화면에 보일 loot 모양을 돌려줌. entry.deviceDm = 기기가 이 판에서 더한 DM(전투 중 + 새 별 보너스) */
function applyGranted(d, entry) {
    const key = entry.body.requestKey, g = d.granted;
    if (applied.has(key)) return null;
    applied.add(key);
    addDm(g.totalDm - entry.deviceDm);
    progress.cores += g.cores || 0;
    progress.shards += g.shards || 0;
    progress.stones = (progress.stones || 0) + (g.stones || 0);
    const drop = g.drop;
    if (drop && drop.id && (drop.type === 'new' || drop.type === 'upgrade')) {
        progress.owned.add(drop.id);
        if (drop.grade && drop.grade !== 'common') progress.grades[drop.id] = drop.grade;
        progress.options[drop.id] = [...(drop.options || [])];
    }
    // 판 기록도 서버 값으로 (목표 시간을 넘긴 세 번째 별을 서버가 끈 경우 등). 작전 포기는 기록이 없음
    if (d.stage?.record) progress.recordsOf(d.stage.difficulty)[d.stage.id] = JSON.parse(JSON.stringify(d.stage.record));
    progress.save();
    gameState.notify();
    return { cores: g.cores || 0, drop: drop ? { ...drop, name: drop.name || partById(drop.id)?.name || drop.id } : null, shards: progress.shards, stones: progress.stones || 0 };
}

/** 스페셜맵: 기기가 이미 지급한 양(local)과 서버 값의 차이만 맞추고, 서버의 스페셜 기록(횟수 · 최고 단계)을 따름 */
function applySpecial(d, local, key) {
    if (key && applied.has(key)) return null;
    if (key) applied.add(key);
    const g = d.granted;
    addDm(g.totalDm - local.dm);
    progress.cores += (g.cores || 0) - (local.cores || 0);
    progress.shards += (g.shards || 0) - (local.shards || 0);
    progress.stones = (progress.stones || 0) + (g.stones || 0) - (local.stones || 0);
    if (d.save && d.save.special) progress.special = JSON.parse(JSON.stringify(d.save.special));
    progress.save();
    gameState.notify();
    return g;
}
/** 서버가 받지 않은 스페셜 판: 기기가 먼저 준 것을 되돌림 */
function revokeSpecial(local) {
    addDm(-(local.dm || 0));
    progress.cores = Math.max(0, progress.cores - (local.cores || 0));
    progress.shards = Math.max(0, progress.shards - (local.shards || 0));
    progress.stones = Math.max(0, (progress.stones || 0) - (local.stones || 0));
    progress.save();
    gameState.notify();
}
// 다시 보내 볼 오류: 연결 · 서버 · 한도 · 이용 제한(풀리면 보냄), 로그인이 풀림(다시 연동하면 보냄), 서버를 꺼 둠
const retryable = e => ['NETWORK', 'BAD_RESPONSE', 'RATE_LIMITED', 'SERVER_ERROR', 'REVISION_CONFLICT', 'ACCOUNT_RESTRICTED', 'OFF'].includes(e.code) || e.status >= 500 || e.status === 401;

async function send(entry) {
    const d = await api('POST', entry.path || '/v1/battle/settle', { body: { ...entry.body, device: deviceBits() }, auth: true, retry: 1 });   // 피로도 · 방치 묶음도 같이 (D-184)
    rememberServer(d);
    return d;
}

const waiting = new Map();   // requestKey → 결과({ d, value } | { rejected })를 받을 함수 — 결과 화면이 기다리는 판
function arrived(key, outcome) {
    const done = waiting.get(key);
    waiting.delete(key);
    if (done) done(outcome);
}

let retryTimer = null, retryStep = 0;
/** 연결 · 서버 문제로 못 보냈으면 곧 다시 (로그인이 풀림 · 이용 제한 · 서버 꺼 둠은 기다려도 같으므로 제외) */
function retrySoon(e) {
    if (retryTimer || retryStep >= RETRY_MS.length || !(['NETWORK', 'BAD_RESPONSE', 'SERVER_ERROR'].includes(e.code) || e.status >= 500)) return;
    retryTimer = setTimeout(() => {
        retryTimer = null;
        if (pendingBattles() && !running) flushPendingBattles().catch(() => 0);   // 싸우는 중이면 그 판이 끝날 때 같이 보냄
    }, RETRY_MS[retryStep++]);
    retryTimer.unref?.();   // Node 검사가 끝나기를 붙잡지 않게
}
/** 연결이 돌아옴 · 보냄 → 다음에 끊기면 처음 간격부터 */
export function resetRetry() {
    clearTimeout(retryTimer);
    retryTimer = null;
    retryStep = 0;
}

let flushing = null;
/** 대기열을 앞에서부터 보냄. 받은 보상은 바로 넣음. 못 보내면 남겨 두고 끝 */
export function flushPendingBattles() {
    if (!hasSession()) return Promise.resolve(0);
    if (flushing) return flushing;
    const release = holdSync();
    flushing = (async () => {
        let n = 0;
        for (let entry; (entry = readQueue()[0]);) {
            const key = entry.body.requestKey, me = cloudMeta()?.userNo;
            if (entry.user && me && entry.user !== me) {   // 다른 계정으로 바꿔 로그인함 — 그 계정의 판이 아님
                writeQueue(readQueue().filter(x => x.body.requestKey !== key));
                continue;
            }
            try {
                const d = await send(entry);
                arrived(key, { d, value: entry.kind === 'special' ? applySpecial(d, entry.local, key) : applyGranted(d, entry) });
                resetRetry();
                n++;
            } catch (e) {
                if (retryable(e)) { retrySoon(e); break; }   // 나중에 다시
                console.warn('[서버] 판 보고를 서버가 받지 않음:', e.code, e.message);   // 잠긴 판 · 모양 오류 등: 다시 보내도 같음
                arrived(key, { rejected: e });
                if (entry.kind === 'special') revokeSpecial(entry.local);
                else requestRevert('rejected');   // 판 기록 · DM이 서버와 어긋남 → 전투가 아닐 때 서버 기록으로 (cloudSave_v2.js)
            }
            writeQueue(readQueue().filter(x => x.body.requestKey !== key));
        }
        return n;
    })().finally(() => { flushing = null; release(); });
    return flushing;
}

function enqueue(entry) {
    writeQueue([...readQueue().filter(x => x.body.requestKey !== entry.body.requestKey), { ...entry, user: cloudMeta()?.userNo || null }]);
}

/** 대기열에 넣고 이 판의 결과를 기다림 → { out, later }. 최대 WAIT_MS — 넘거나 못 보내면 out은 null, 나중에 받으면 later가 풀림 (보상은 대기열이 넣어 줌) */
async function settleEntry(entry) {
    const key = entry.body.requestKey;
    const later = new Promise(r => { waiting.set(key, r); });
    enqueue(entry);
    resetRetry();
    let timer;
    const timeout = new Promise(r => { timer = setTimeout(() => r(null), WAIT_MS); });
    const work = (async () => {
        await flushPendingBattles().catch(() => 0);
        if (waiting.has(key) && pendingBattles()) await flushPendingBattles().catch(() => 0);   // 이미 돌던 것이 끝난 뒤에 넣은 경우
        return null;
    })();
    const out = await Promise.race([later, work, timeout]);
    clearTimeout(timer);
    return { out, later };
}

// ---- 지금 싸우는 판 ----
let running = null;   // { battle, key, timer }
/** 전투 중인가 — 이 동안은 저장 올리기 · 잔고 맞추기 · 되돌리기를 하지 않음 */
export const cloudBattleBusy = () => !!running || pendingBattles() > 0;
export const cloudBattleRunning = () => !!running;

/** 전투 시작 (battle_v2.js startBattle) — 연동 계정이면 진행 사본을 남기기 시작 */
export function beginCloudBattle(battle) {
    endRunning();
    if (!cloudBattleOn()) return;
    running = { battle, key: uuidv7(), timer: setInterval(saveRunning, RUN_EVERY_MS) };
}
function saveRunning() {
    if (!running || !running.battle.isActive) return;
    const entry = entryOf(running.battle, running.battle.pendingResult, running.key);
    try { if (entry) localStorage.setItem(RUN_KEY, JSON.stringify({ ...entry, user: cloudMeta()?.userNo || null })); } catch (e) { /* 저장 불가 */ }
}
function endRunning() {
    if (!running) return;
    clearInterval(running.timer);
    running = null;
    try { localStorage.removeItem(RUN_KEY); } catch (e) { /* 저장 불가 */ }
}
/** 판을 기기에서 정산하고 끝냄 (전투 중에 로그인이 풀린 경우) */
export const cancelCloudBattle = () => endRunning();

/** 결과 화면 없이 나감 (battle_v2.js stopBattle): 승리가 정해졌으면 이긴 판으로, 아니면 작전 포기로 보고 */
export function leaveCloudBattle(battle) {
    if (!running || running.battle !== battle) return;
    const entry = entryOf(battle, battle.pendingResult, running.key);
    if (entry) enqueue(entry);
    endRunning();
    if (entry) flushPendingBattles().catch(() => 0);
}

/** 지난번 전투 중에 앱이 꺼졌으면 그 판을 대기열에 (접속 때 한 번). 방금 남긴 사본이면 다른 탭이 싸우는 중일 수 있어 잠시 뒤 다시 봄 */
export function recoverRunningBattle() {
    const read = () => { try { return JSON.parse(localStorage.getItem(RUN_KEY) || 'null'); } catch (e) { return null; } };
    const found = read();
    if (!found || !found.body) return;
    const take = () => {
        const now = read();
        if (now && now.body.requestKey === found.body.requestKey) {
            if (now.at !== found.at) return;   // 사본이 계속 바뀜 = 다른 탭에서 싸우는 중
            localStorage.removeItem(RUN_KEY);
        }
        enqueue(found);
    };
    if (Date.now() - found.at > RUN_EVERY_MS * 3) { take(); return; }
    setTimeout(() => { take(); flushPendingBattles().catch(() => 0); }, RUN_EVERY_MS * 3);
}

/** 판 → 보고. result가 없으면 작전 포기. 보낼 것이 없으면(번 DM 없는 포기) null */
function entryOf(battle, result, key) {
    const at = Date.now();
    const earned = Math.max(0, gameState.darkMatter - battle.stats.startDm);
    const time = result ? result.time || 0 : battle.stats.time || 0, kills = result ? result.kills || 0 : battle.stats.kills || 0;
    const outcome = !result ? 'quit' : result.victory ? 'win' : result.timeUp ? 'timeout' : 'lose';
    const common = { requestKey: key, result: outcome, clearTimeMs: Math.round(time * 1000), kills };
    if (battle.stage.special) {
        const sp = result ? result.special : { mode: battle.stage.special };
        const local = result ? { dm: result.dm || 0, cores: sp.cores || 0, shards: sp.shards || 0, stones: sp.stones || 0 } : { dm: earned, cores: 0, shards: 0, stones: 0 };
        if (!result && sp.mode === 'tower' && !earned) return null;   // 탑은 횟수가 없음 — 보스 러시 · 파괴 작전은 포기해도 오늘 횟수를 씀
        return { kind: 'special', path: '/v1/special/settle', local, at,
            body: { ...common, mode: sp.mode, step: battle.stage.specialStep || 0, score: sp.mode === 'smash' ? sp.score || 0 : 0,
                claimedDm: Math.max(0, local.dm - (result ? sp.dm || 0 : 0)), character: progress.character } };   // 전투 중 DM만 (보상 DM은 서버 표)
    }
    if (!result && !earned) return null;
    return { deviceDm: result ? result.dm || 0 : earned, at,
        body: { ...common, stageId: battle.stage.id, difficulty: battle.difficulty, character: battle.growthCharacter,
            stars: result ? [...result.starFlags] : [false, false, false],
            claimedDm: result ? Math.max(0, (result.dm || 0) - (result.bonus || 0)) : earned,   // 전투 중 DM만 (별 보너스는 서버가 계산)
            coreKills: { ...(battle.loot?.coreKills || {}) },
            detail: { overloads: battle.stats.overloads || 0, distance: Math.round(result ? result.distance || 0 : battle.distanceTraveled || 0), assist: battle.assist || 0 } } };
}
const keyFor = battle => (running && running.battle === battle ? running.key : uuidv7());

/** 서버의 답으로 결과를 고침. 아직 답이 없으면 '서버 반영 대기' + later(나중에 답이 오면 고친 결과로 풀리는 약속) */
function resultOf({ out, later }, result, settled) {
    return out ? settled(out) : { ...result, loot: { ...result.loot, pending: true }, later: later.then(settled) };
}

/**
 * 판 정산 (battle_v2.js finishBattle에서, 결과 화면 전). result를 서버 값으로 고쳐 돌려줌.
 * @param {object} battle 전투 엔진 (stage · difficulty · growthCharacter · loot · stats · starFlags)
 * @param {object} result settleBattle 결과 (dm = 기기가 이 판에서 더한 DM, bonus = 기기 새 별 보너스)
 */
export async function settleOnServer(battle, result) {
    const entry = entryOf(battle, result, keyFor(battle));
    const reply = settleEntry(entry);   // 대기열에 넣은 뒤에 진행 사본을 지움
    endRunning();
    return resultOf(await reply, result, out => {
        if (!out.d) return { ...result, loot: { ...result.loot, rejected: true } };
        const g = out.d.granted, rec = out.d.stage?.record;
        return { ...result, loot: out.value || result.loot, bonus: g.starBonus, dm: g.totalDm, serverSettled: true, serverFlags: out.d.flags || [],   // 획득 DM = 전투 + 별 보너스 + 드랍 DM (기기 계산 때와 같은 뜻)
            ...(rec ? { bestStars: [...rec.stars], newStars: out.d.stage.newStars } : {}) };
    });
}

/**
 * 스페셜맵 정산 (battle_v2.js finishSpecial에서, 결과 화면 전). 기기는 settleSpecial에서 이미 지급했음 → 서버 값으로 맞춘 result를 돌려줌.
 */
export async function settleSpecialOnServer(battle, result) {
    const sp = result.special;
    const entry = entryOf(battle, result, keyFor(battle));
    const reply = settleEntry(entry);
    endRunning();
    return resultOf(await reply, result, out => {
        if (!out.d) return { ...result, dm: 0, special: { ...sp, dm: 0, cores: 0, shards: 0, stones: 0 }, loot: { rejected: true } };
        const g = out.value || out.d.granted;
        const special = { ...sp, ...(out.d.special || {}), dm: g.dm, cores: g.cores, shards: g.shards, stones: g.stones, mode: sp.mode };
        special.left = sp.mode === 'tower' ? Infinity : progress.specialLeft(sp.mode);
        if (sp.mode === 'tower') special.nextFloor = progress.nextTowerFloor();
        return { ...result, special, dm: g.totalDm, serverSettled: true };
    });
}
