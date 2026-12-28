/* ==========================================================================
   PROJECT: MAD OVERLORD // 서버 기록 ↔ 기기 저장 (서버 연동 3 · 4 · 7단계, D-179 · D-180 · D-183 — 설계_API.md 2-2)
   받기: 연동 · 기록 고르기 응답의 저장(v3 모양)을 기기 저장에 넣고 다시 시작, 접속 때 GET /v1/bootstrap.
   올리기: PUT /v1/save — 장착 · 성장 · 펫 · 튜토리얼 · 화면 상태 · 선택만. 기준(base) = 마지막으로 받은 서버 기록.
     기기에서 같은 검사(rules/saveCheck_v2.js)를 먼저 돌려 spends를 만듦.
     언제: 접속 때 · 연구소를 나갈 때 · 앱이 내려갈 때 · 연결이 돌아왔을 때 · 그 밖에는 2분마다 (바뀐 게 있을 때만). 기기 저장(2초)은 그대로.
   맞추기(7단계, D-183): 재화를 얻고 쓰는 곳이 모두 서버를 거치므로 서버 기록이 진짜다.
     - 잔고: 올릴 변화도 보낼 판도 없는데 기기 잔고가 서버와 다르면 서버 값으로 (조용히)
     - 되돌리기: 서버가 저장을 거부함(SAVE_REJECTED 등) · 판 보고를 거부함 · 다른 기기에서 진행함 → 서버 기록을 받아 다시 시작 + 안내.
       서버에 없는 값(상점의 광고 횟수)과 기기가 관리하는 값(피로도 · 방치 묶음)은 기기 것을 남김 (다른 기기에서 진행했으면 그 기기가 올린 것).
     - 전투 중 · 못 보낸 판 보고가 있을 때 · 보상 요청이 오가는 중에는 하지 않음. 되돌리기는 잇달아 하지 않음(REVERT_GAP_MS)
   로그아웃(D-184): 못 올린 것을 먼저 올리고(prepareSignOut) 이 기기의 사본을 지움(clearDeviceRecord) — 다시 로그인하면 서버 기록으로 이어 함.
     피로도 · 방치 묶음은 판 보고 · 저장에 같이 실려(deviceBits) 서버에도 남아 있음.
   ========================================================================== */

import * as saveStore from './saveStore_v2.js';
import { progress } from './progress_v2.js';
import { gameState } from '../engine/state.js';
import { api, hasSession, serverEnabled, uuidv7 } from './api_v2.js';
import { isMockCommerce } from './commerceDev_v2.js';
import { bundlesOf, mergeBundles, checkSave, RULES_VERSION } from './rules/saveCheck_v2.js';
import { flushPendingBattles, cloudBattleBusy, cloudBattleRunning, pendingBattles, resetRetry } from './cloudBattle_v2.js';
import { partPrice } from './rules/partRules_v2.js';
import { stagesByDifficulty } from './rules/saveShape_v2.js';

const SAVE_KEY = 'mo_v2_save';
const META_KEY = 'mo_api_cloud';      // { userNo, revision, at } — 4단계 올리기의 기준 revision
const NOTICE_KEY = 'mo_api_notice';   // 다시 시작 뒤 한 번 보여 줄 안내 (sessionStorage)
const BASE_KEY = 'mo_api_base';       // 마지막으로 받은 서버 기록 (저장 v3) — 올리기의 기준
const UPLOAD_EVERY_MS = 120000;
const START_DM = 2500;   // 처음 시작할 때의 DM (js/engine/state.js)
const COMMERCE_KEY = 'mo_api_commerce';   // 서버가 계산한 상점 권한 (마지막으로 받은 것)
const REVERT_KEY = 'mo_api_revert';       // 마지막으로 되돌린 시각
const REVERT_GAP_MS = { rejected: 10 * 60000, other_device: 60000 };   // 되돌린 뒤 이 안에 또 필요하면 이번 실행은 올리기만 멈춤 (다시 시작이 되풀이되지 않게)

const readJson = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
/** 키 순서와 상관없이 같은 값이면 같은 글 */
const stable = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(n => [n, x[n]])) : x));

let holds = 0;
/** 서버 응답을 기기에 넣는 동안 잔고 맞추기를 막음 — 돌려준 함수를 부르면 풀림 */
export function holdSync() {
    holds++;
    let done = false;
    return () => { if (!done) { done = true; holds--; } };
}

function meta() {
    try { return JSON.parse(localStorage.getItem(META_KEY) || 'null'); } catch (e) { return null; }
}
function remember(r) {
    const before = meta();
    try {
        localStorage.setItem(META_KEY, JSON.stringify({ userNo: r.user?.no || before?.userNo || null, revision: r.revision, at: Date.now() }));
        if (r.save) localStorage.setItem(BASE_KEY, JSON.stringify(r.save));
        if (r.commerce) localStorage.setItem(COMMERCE_KEY, JSON.stringify(r.commerce));
    } catch (e) { /* 저장 불가 */ }
    if (r.commerce) commerce = r.commerce;
}
function base() {
    try { return JSON.parse(localStorage.getItem(BASE_KEY) || 'null'); } catch (e) { return null; }
}
let commerce = readJson(COMMERCE_KEY);
/** 서버가 계산한 상점 권한 (없으면 null) */
export const cloudCommerce = () => commerce;
export const cloudMeta = () => meta();
/** 서버 응답(revision · save)을 기준으로 기억 — 판 정산(cloudBattle_v2.js)도 씀 */
export const rememberServer = r => remember(r);
/** 상점 권한만 다시 받음 (구매 복원) */
export function rememberCommerce(r) {
    commerce = r.commerce;
    try { localStorage.setItem(COMMERCE_KEY, JSON.stringify(commerce)); } catch (e) { /* 저장 불가 */ }
}
export const hasCloudBase = () => !!base();
export function forgetCloud() {
    try { [META_KEY, BASE_KEY, COMMERCE_KEY, REVERT_KEY].forEach(k => localStorage.removeItem(k)); } catch (e) { /* 저장 불가 */ }
    commerce = null;
    Object.assign(sync, { paused: false, revert: null, elsewhere: false });
}

/** 지금 기기 진행 (저장 v3 모양) — 진행을 먼저 저장해 메모리 값까지 담음 */
export function deviceSave() {
    if (progress.loaded) progress.save();
    try { return JSON.parse(saveStore.load(SAVE_KEY) || 'null'); } catch (e) { return null; }
}

/** 기기가 관리하는 값 — 판 보고 · 저장 올리기에 같이 보냄 (서버는 보관만) */
export const deviceBits = () => (progress.loaded ? { stamina: progress.stamina, offline: progress.offline } : undefined);

/** 다시 시작 전까지 이 실행의 진행(메모리)이 기기 저장을 덮지 않게 */
function freezeProgress() {
    clearTimeout(progress.saveTimer);
    progress.save = progress.saveSoon = () => {};
}

/**
 * 서버가 준 기록(r.save)을 기기 저장으로. 부른 뒤에는 다시 시작해야 함 (진행 객체는 시작할 때 한 번만 저장을 읽음).
 * keep: 서버에 없거나 연동 때 값으로 멈춰 있어 이 기기 것을 남길 묶음 — 이 기기 기록으로 계속할 때 상점(광고 횟수), 되돌릴 때는 피로도 · 방치도
 */
export function applyServerSave(r, { keep = [], notice = null } = {}) {
    const save = { ...r.save };
    if (keep.length) {
        const dev = deviceSave();
        for (const k of keep) if (dev && dev[k] !== undefined) save[k] = dev[k];
    }
    remember(r);
    freezeProgress();
    saveStore.save(SAVE_KEY, JSON.stringify(save));
    if (notice) leaveNotice(notice);
}
/** 다시 시작 뒤 계정 화면에 한 번 보일 안내 */
export function leaveNotice(notice) {
    try { sessionStorage.setItem(NOTICE_KEY, JSON.stringify(notice)); } catch (e) { /* 안내만 빠짐 */ }
}

/** 다시 시작 뒤 한 번: { kind: 'linked', reward, adjusted, side? } 또는 null */
export function takeNotice() {
    try {
        const v = JSON.parse(sessionStorage.getItem(NOTICE_KEY) || 'null');
        sessionStorage.removeItem(NOTICE_KEY);
        return v;
    } catch (e) {
        return null;
    }
}

/** 접속 확인: 서버 기록 · revision · 상점 권한을 기억. 기기가 모르는 revision이면 다른 곳에서 진행한 것 (다음 올리기에서 맞춤) */
export async function bootstrap() {
    const d = await api('GET', '/v1/bootstrap', { auth: true, retry: 1 });
    const before = meta();
    remember(d);
    // 서버가 접속 때 준 결제 펫 (공개 전에 산 것 등)은 다시 시작 없이 바로
    const got = (d.commerce?.pets || []).filter(id => d.save.pets?.owned?.includes(id) && !progress.pets.owned.includes(id));
    if (got.length) {
        got.forEach(id => { progress.pets.owned.push(id); progress.pets.levels[id] = 1; });
        progress.save();
        gameState.notify();
    }
    const changedElsewhere = !!(before && before.revision != null && d.revision !== before.revision);
    if (changedElsewhere) sync.elsewhere = true;
    return { ...d, changedElsewhere };
}

// ---- 올리기 (4단계) · 맞추기 (7단계) ----
const sync = { state: 'idle', paused: false, force: false, inflight: null, lastAt: null, lastError: null, revert: null, elsewhere: false };
/** 지금 올리기 상태 (조절 패널 · 검사용) */
export const syncStatus = () => ({ state: sync.state, paused: sync.paused, lastAt: sync.lastAt, lastError: sync.lastError, revert: sync.revert });

/** 기기 진행 중 올릴 묶음과 이번 변화의 소모 — 올릴 게 없으면 null, 검사를 통과 못 하면 blocked도 */
export function pendingUpload() {
    const b = base();
    if (!b) return null;
    const dev = deviceSave();
    if (!dev) return null;
    const gameData = bundlesOf(dev);
    if (stable(gameData) === stable(bundlesOf(b))) return null;
    const check = checkSave(b, mergeBundles(b, gameData), { rnd: () => 0 });   // 옵션은 서버가 뽑음 — 기기 rnd는 상관없음
    return { gameData, spends: check.spends, ...(check.ok ? {} : { blocked: check.violations }) };
}

// ---- 로그아웃 · 다시 로그인 (D-184) ----
const diffKeys = (a, b) => Object.keys(a).flatMap(k => (a[k] && typeof a[k] === 'object' ? Object.keys(a[k]).filter(j => stable(a[k][j]) !== stable(b[k]?.[j])).map(j => `${k}.${j}`) : a[k] === b[k] ? [] : [k]));
/** 로그아웃 전에 못 올린 것을 모두 올림 → { ok } 또는 { ok: false, reason: 'battle' | 'net' | 'server' | 'test_mode' | 'reverted' } */
export async function prepareSignOut() {
    if (saveStore.saveIsolated() || isMockCommerce()) return { ok: false, reason: 'test_mode' };
    if (cloudBattleRunning()) return { ok: false, reason: 'battle' };
    if (sync.inflight) await sync.inflight;
    let r;
    for (let i = 0; i < 3; i++) {   // 올리는 사이에 또 바뀌었으면(안내를 봄 등) 한 번 더
        sync.force = true;   // 바뀐 것이 없어도 — 지금 피로도 · 방치 묶음을 남김
        r = await uploadNow('signout');
        sync.force = false;
        if (r === 'reverted') return { ok: false, reason: 'reverted' };
        if (r !== 'signout') break;
        const left = pendingUpload();
        if (!left && !pendingBattles()) return { ok: true };
        console.warn("[서버] 로그아웃 전 올리기 다시:", left ? diffKeys(left.gameData, bundlesOf(base())).join(', ') : '판 보고');
    }
    return { ok: false, reason: r === 'busy' || ['NETWORK', 'BAD_RESPONSE', 'RATE_LIMITED'].includes(sync.lastError?.code) ? 'net' : 'server' };
}

/** 이 기기의 진행 사본을 지움 (설정 · 동의는 그대로). 부른 뒤에는 다시 시작해야 함.
 *  못 보낸 판 보고(대기열)는 계정 번호가 붙어 있어 남겨 둠 — 7일 안에 같은 계정으로 돌아오면 보냄 */
export function clearDeviceRecord(notice) {
    freezeProgress();
    saveStore.remove(SAVE_KEY);
    forgetCloud();
    if (notice) leaveNotice(notice);
}

/** 이 기기에 지킬 진행이 없는가 (새로 시작했거나 로그아웃으로 비운 상태) → 다시 로그인할 때 기록을 고르지 않고 서버 기록으로 */
export function deviceIsFresh() {
    const s = deviceSave();
    if (!s) return true;
    const played = Object.values(stagesByDifficulty(s)).some(recs => Object.values(recs).some(r => r && (r.cleared || r.stars?.some(Boolean))));
    return !played && s.dm <= START_DM && !s.shards && !s.cores && !s.stones && !s.spentStars && !(s.dispatch || []).length
        && !(s.pets?.owned || []).length && (s.owned || []).every(id => id === 'none' || !partPrice(id)) && !Object.keys(s.levels || {}).length;
}

/** 로그인이 풀렸다가 같은 계정으로 돌아옴: 그 사이 서버 규칙으로 설명되는 변화뿐이면 기기 기록 그대로 이어 감 (고르기 화면 없이) */
export function canResume(userNo) {
    const b = base();
    if (!userNo || !b || meta()?.userNo !== userNo || saveStore.saveIsolated() || isMockCommerce()) return false;
    if (pendingBattles()) return true;   // 못 보낸 판이 있어 잔고가 다른 것은 보낸 뒤 맞춤
    const dev = deviceSave(), p = pendingUpload();
    if (!dev || p?.blocked || stagesKey(dev) !== stagesKey(b)) return false;
    const spent = c => (p?.spends || []).reduce((n, s) => n + (s.currency === c ? s.amount : 0), 0);
    return dev.dm === b.dm - spent('dark_matter') && dev.shards === b.shards - spent('shards') && dev.cores === b.cores - spent('cores') && (dev.stones || 0) === (b.stones || 0) - spent('stones');
}

const quiet = () => !holds && !cloudBattleBusy();
/** 판 기록 비교 (깬 판 · 별) */
const stagesKey = s => stable([s.stages, s.diffStages].map(group => Object.entries(group || {}).flatMap(([id, r]) => (r && Array.isArray(r.stars)
    ? (r.cleared || r.stars.some(Boolean) ? [[id, !!r.cleared, r.stars]] : [])
    : Object.entries(r || {}).filter(([, x]) => x.cleared || x.stars?.some(Boolean)).map(([sid, x]) => [`${id}:${sid}`, !!x.cleared, x.stars]))).sort()));
/** 서버 기록과 같은 진행인가 (잔고는 reconcile이 맞춤) */
const sameProgress = (a, b) => stable(bundlesOf(a)) === stable(bundlesOf(b)) && stagesKey(a) === stagesKey(b) && stable(a.dispatch || []) === stable(b.dispatch || []);

/** 올릴 변화가 없을 때 기기 잔고를 서버 값으로 */
function reconcile() {
    const b = base();
    if (!b || !quiet()) return false;
    const diff = { dm: b.dm - gameState.darkMatter, shards: b.shards - progress.shards, cores: b.cores - progress.cores,
        stones: (b.stones || 0) - (progress.stones || 0), spentStars: b.spentStars - progress.spentStars };
    if (!Object.values(diff).some(Boolean)) return false;
    console.info('[서버] 기기 잔고를 서버 값으로 맞춤:', JSON.stringify(diff));
    gameState.darkMatter = b.dm;
    Object.assign(progress, { shards: b.shards, cores: b.cores, stones: b.stones || 0, spentStars: b.spentStars });
    progress.save();
    gameState.notify();
    return true;
}

/** 서버 기록으로 되돌려야 함 (cloudBattle_v2.js — 판 보고 거부). 전투가 아닐 때 다음 올리기에서 함 */
export function requestRevert(kind = 'rejected') {
    if (sync.revert !== 'rejected') sync.revert = kind;
}

/** 서버 기록을 받아 기기 저장을 바꾸고 다시 시작 */
async function adoptServer(kind) {
    sync.revert = kind;
    if (!quiet()) return 'revert_wait';
    const last = Number(readJson(REVERT_KEY)) || 0;
    if (Date.now() - last < REVERT_GAP_MS[kind]) {
        console.warn('[서버] 방금 되돌렸는데 또 어긋남 — 이번 실행은 올리기를 멈춤');
        Object.assign(sync, { revert: null, paused: true, state: 'error' });
        return 'paused';
    }
    const d = await bootstrap();
    if (!quiet()) return 'revert_wait';   // 받는 사이 전투를 시작함
    try { localStorage.setItem(REVERT_KEY, String(Date.now())); } catch (e) { /* 저장 불가 */ }
    Object.assign(sync, { revert: null, elsewhere: false, paused: true, state: 'reverted' });
    // 다른 기기에서 진행했으면 피로도 · 방치도 그 기기가 올린 것으로 (기기를 바꿔 가며 피로도를 두 번 쓰지 않게)
    const theirs = kind === 'other_device' && d.save.stamina?.on !== undefined;
    applyServerSave(d, { keep: theirs ? ['commerce'] : ['commerce', 'stamina', 'offline'], notice: { kind } });
    globalThis.location?.reload?.();
    return 'reverted';
}

async function uploadOnce(reason) {
    if (sync.revert) return adoptServer(sync.revert);
    const p = pendingUpload() || (sync.force && base() ? { gameData: bundlesOf(deviceSave()), spends: [] } : null);
    if (p && p.blocked && sync.elsewhere) return adoptServer('other_device');   // 다른 기기의 진행과 겹침 → 서버 기록이 이김 (감사에 남길 일이 아님)
    if (p) {
        if (p.blocked) console.warn('[서버] 비용 · 조건으로 설명되지 않는 변화:', p.blocked.slice(0, 5));   // 그대로 보냄 → 서버가 판단 · 기록
        const body = { revision: meta()?.revision, requestKey: uuidv7(), rulesVersion: RULES_VERSION, gameData: p.gameData, spends: p.spends, device: deviceBits() };
        const d = await api('PUT', '/v1/save', { body, auth: true, retry: 2 });
        remember(d);
        const assigned = d.assigned?.options || {};
        if (Object.keys(assigned).length) {
            // 새 파츠 · 등급 상승의 옵션은 서버가 뽑은 것으로 (기기에서 뽑은 것은 버림)
            for (const [id, list] of Object.entries(assigned)) progress.options[id] = [...list];
            progress.save();
            gameState.notify();
        }
        sync.lastAt = Date.now();
        sync.lastError = null;
    }
    const b = base(), dev = deviceSave();
    if (quiet() && stable(bundlesOf(dev)) === stable(bundlesOf(b))) {   // 올리는 사이 또 바뀌었으면 다음에
        if (!sameProgress(dev, b)) return adoptServer(sync.elsewhere ? 'other_device' : 'rejected');
        sync.elsewhere = false;
        reconcile();
    }
    sync.state = p ? 'synced' : 'idle';
    return p ? reason : 'same';
}

/** 바뀐 게 있으면 올리고 잔고를 맞춤. 같은 때 두 번 부르면 하나로 */
export function uploadNow(reason = 'manual') {
    if (sync.inflight) return sync.inflight;
    if (!hasSession() || !serverEnabled() || sync.paused || saveStore.saveIsolated() || isMockCommerce() || !base()) return Promise.resolve('skip');
    sync.inflight = (async () => {
        try {
            await flushPendingBattles();   // 못 보낸 판 보고가 먼저 (기준 revision · 드랍 파츠가 서버와 맞게)
            if (cloudBattleBusy()) return 'busy';   // 전투 중 · 판 보고를 못 보냄 → 그 판으로 열린 캐릭터 등이 서버에 없어 저장도 못 함
            try {
                return await uploadOnce(reason);
            } catch (e) {
                if (e.code !== 'REVISION_CONFLICT') throw e;
                await bootstrap();   // 다른 곳에서 저장됨 → 서버 기록을 기준으로 다시 비교해 한 번 더
                return await uploadOnce(reason);
            }
        } catch (e) {
            sync.lastError = { code: e.code, message: e.message, violations: e.detail?.violations };
            sync.state = 'error';
            if (['SAVE_REJECTED', 'INSUFFICIENT_FUNDS', 'INVALID_INPUT'].includes(e.code)) {
                console.warn('[서버] 저장 거부 → 서버 기록으로:', e.code, e.detail?.violations || e.message);
                try { return await adoptServer('rejected'); } catch (x) { return 'error'; }   // 못 받으면 다음 올리기에서 다시 (sync.revert)
            }
            if (['UPDATE_REQUIRED', 'REVISION_CONFLICT'].includes(e.code)) sync.paused = true;   // 이번 실행 동안 멈춤
            return 'error';
        } finally {
            sync.inflight = null;
        }
    })();
    return sync.inflight;
}

let started = false;
/** 다른 탭에서 로그아웃함: 이 탭의 진행이 비운 저장을 되살리지 않게 멈추고 다시 시작 */
export function restartAfterOtherTab() {
    freezeProgress();
    globalThis.location?.reload?.();
}
/** 로그인 상태로 시작할 때 한 번 (authProvider_v2 installCloud) */
export function startUploads() {
    if (started) return;
    started = true;
    setInterval(() => { uploadNow('timer'); }, UPLOAD_EVERY_MS);
    try {
        // 연결이 돌아옴 · 못 보낸 판이 있는 채로 앱에 돌아옴 → 2분을 기다리지 않고 바로
        const again = reason => { resetRetry(); uploadNow(reason); };
        globalThis.addEventListener('online', () => again('online'));
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') uploadNow('hidden');
            else if (pendingBattles()) again('visible');
        });
    } catch (e) { /* 검사 환경 */ }
}
