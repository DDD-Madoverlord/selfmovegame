/* ==========================================================================
   PROJECT: MAD OVERLORD // 판 밖 보상 · 상점을 서버로 (서버 연동 6 · 7단계, D-182 · D-183 — 설계_API.md 2-3 · 2-5)
   로그인 상태(연동 계정)일 때: 파견 보내기 · 받기, 방치 보상, 튜토리얼 보상, 구매 · 패스 받기 · 구매 복원, DM 피로도 충전을 서버가 계산하고 게임은 결과대로 맞춤.
   구매는 개발 서버의 시험 결제 또는 구글 플레이 결제(D-202, playBilling_v2.js). 상점 권한(광고 제거 · 패스 · 결제 펫)은 서버가 결제 기록에서 계산한 것(cloudCommerce)을 읽음 — 기기 저장의 commerce는 광고 횟수에만 씀.
   (스페셜맵 정산은 판 정산과 같은 대기열을 쓰므로 cloudBattle_v2.js)
   서버에 못 닿으면 지급하지 않고 '서버에 연결하지 못했어요'를 돌려줌 — 사람이 누르는 동작이라 바로 다시 누를 수 있음.
   ========================================================================== */

import { gameState } from '../engine/state.js';
import { progress } from './progress_v2.js';
import { api, uuidv7 } from './api_v2.js';
import { rememberServer, rememberCommerce, cloudCommerce, cloudMeta, holdSync, uploadNow } from './cloudSave_v2.js';
import { cloudBattleOn, addDm } from './cloudBattle_v2.js';
import { cloudHooks } from './cloudHooks_v2.js';
import { hasPlayBilling, playBuy, playPurchases, onPlayPurchases } from './playBilling_v2.js';

export const cloudRewardsOn = () => cloudBattleOn();

const reasonOf = e => (e.code === 'NETWORK' || e.code === 'BAD_RESPONSE' ? '서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요' : e.message || '서버에서 처리하지 못했어요');

async function call(path, body) {
    const release = holdSync();
    try {
        const d = await api('POST', path, { body: { requestKey: uuidv7(), ...body }, auth: true, retry: 2 });   // 같은 키 재시도 = 한 번만 처리
        rememberServer(d);
        return d;
    } finally {
        setTimeout(release, 0);   // 부른 쪽이 받은 값을 기기에 넣은 뒤에 풀림
    }
}

/** 서버가 준 파츠(새로 얻음 · 등급 상승)를 기기에 — 옵션은 서버 값 */
function applyPart(part) {
    if (!part || !part.id || !['new', 'upgrade'].includes(part.type)) return;
    progress.owned.add(part.id);
    if (part.grade && part.grade !== 'common') progress.grades[part.id] = part.grade;
    progress.options[part.id] = [...(part.options || [])];
}

function finish() {
    progress.save();
    gameState.notify();
}

export async function cloudDispatchStart(character, zone) {
    try {
        await uploadNow('dispatch');   // 방금 산 파츠 · 장착이 서버에 있어야 파견 조건을 통과함
        const d = await call('/v1/dispatch/start', { character, zone });
        progress.dispatch = d.dispatch.map(x => ({ ...x }));
        if (d.supportCleared && progress.supportCharacter === character) { progress.supportCharacter = null; progress.supportRandom = false; }
        finish();
        return { success: true, supportCleared: !!d.supportCleared };
    } catch (e) {
        return { success: false, reason: reasonOf(e) };
    }
}

export async function cloudDispatchCollect(index) {
    try {
        const d = await call('/v1/dispatch/collect', { index });
        const g = d.granted;
        gameState.darkMatter += g.dm || 0;
        progress.shards += g.shards || 0;
        progress.cores += g.cores || 0;
        applyPart(g.part);   // 새 서버는 파견에서 파츠를 주지 않음 (D-201) — 아직 예전 서버일 때 준 파츠만 받아 둠
        progress.dispatch = d.dispatch.map(x => ({ ...x }));
        finish();
        return { success: true, dm: g.dm, shards: g.shards, cores: g.cores, part: g.part, character: g.character, zone: g.zone, loot: g.loot };
    } catch (e) {
        return { success: false, reason: reasonOf(e) };
    }
}

/** 구매 — 서버가 알려 준 commerce.mode대로: 'test' = 개발 서버의 시험 결제(실제 청구 없음), 'play' = 구글 플레이 결제(서버가 구매 토큰을 확인할 수 있을 때, D-202) */
async function cloudPurchase(productId) {
    if (cloudCommerce()?.mode === 'play') return playPurchase(productId);
    try {
        const d = await call('/v1/iap/mock/verify', { productId, orderId: `mock-${uuidv7()}` });
        applyShop(d.granted);
        return { success: true, status: 'success', granted: true, orderId: d.purchase.orderId };
    } catch (e) {
        return { success: false, status: 'failed', reason: reasonOf(e) };
    }
}

// ---- 구글 플레이 결제 (D-202): 구글 결제 창 → 서버가 구매 토큰을 구글에 확인 → 지급 ----
/** 구글에 넘기는 계정 표시 — 유저 번호를 알아볼 수 없게 바꾼 64글자(개인정보 금지). 서버도 같은 방법으로 만들면 구매의 주인을 확인할 수 있음 */
async function playAccount() {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`mo:${cloudMeta()?.userNo || ''}`));
    return [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('');
}

async function playPurchase(productId) {
    const r = await playBuy(productId, await playAccount());
    return r.status === 'success' ? verifyPlay(r.purchase) : { success: false, ...r };
}

async function verifyPlay(p) {
    try {
        const d = await call('/v1/iap/play/verify', { productId: p.id, purchaseToken: p.token, orderId: p.orderId });
        applyShop(d.granted);
        return { success: true, status: 'success', granted: true, again: !!d.retried, orderId: p.orderId };   // again = 서버가 이미 지급했던 구매
    } catch (e) {
        if (e.code === 'PURCHASE_INVALID') return { success: false, status: 'failed', reason: reasonOf(e) };
        // 돈은 이미 냈으므로 실패라고 하지 않음. 구매는 구글에 남아 있어 게임을 켤 때 · 상점을 열 때 다시 확인을 보냄
        return { success: false, status: 'pending', reason: '결제는 됐고 서버 확인을 기다리고 있습니다. 잠시 뒤 상점을 다시 열면 지급됩니다.' };
    }
}

let settling = Promise.resolve();   // 한 번에 하나씩
/** 결제는 됐는데 지급이 안 끝난 구매를 다시 확인 → 새로 지급한 개수. all: 이미 확정된 영구 상품도(구매 복원 — 서버 기록에 없을 때) */
export function settlePurchases(all = false) {
    const run = async () => {
        if (!cloudRewardsOn() || cloudCommerce()?.mode !== 'play' || !hasPlayBilling()) return 0;
        const me = await playAccount();
        let n = 0;
        for (const p of await playPurchases()) {
            if (p.state !== 'purchased' || (p.account && p.account !== me)) continue;   // 결제 대기 중 · 다른 게임 계정으로 산 것
            if (p.acknowledged && !(all && !cloudCommerce().permanents.includes(p.id))) continue;
            const r = await verifyPlay(p);
            if (r.success && !r.again) n++;
        }
        return n;
    };
    return settling = settling.then(run, run);
}
onPlayPurchases(() => settlePurchases());   // 기다리던 결제가 게임을 하는 중에 끝남

async function cloudClaimPass() {
    try {
        const d = await call('/v1/pass/claim', {});
        applyShop(d.granted);
        return { success: true, dm: d.granted.dm, shards: d.granted.shards, claimCount: d.claimCount, petState: d.petState };
    } catch (e) {
        return { success: false, reason: reasonOf(e) };
    }
}

function applyShop(g) {
    addDm(g.dm || 0);   // 미뤄진 구매가 전투 중에 지급돼도 그 판에서 번 DM으로 세지 않게
    progress.shards += g.shards || 0;
    if (g.pet && !progress.ownsPet(g.pet)) { progress.pets.owned.push(g.pet); progress.pets.levels[g.pet] = 1; }
    finish();
}

async function cloudRestore() {
    try {
        await settlePurchases(true);
        rememberCommerce(await api('GET', '/v1/iap/restore', { auth: true, retry: 1 }));
        gameState.notify();
        return { success: true };
    } catch (e) {
        return { success: false, reason: reasonOf(e) };
    }
}

/** DM 피로도 충전: 값 · 하루 횟수는 서버가 정함. 다른 기기에서 먼저 충전해 횟수가 다르면 서버 횟수로 맞추고 다시 묻게 함 */
async function cloudStaminaBuy(price) {
    try {
        const d = await call('/v1/stamina/buy', { price });
        return { success: true, price: d.price, buy: d.buy };
    } catch (e) {
        return { success: false, reason: reasonOf(e), buy: e.detail?.buy };
    }
}

// 고리 채우기 — 모듈을 읽을 때 (진행을 읽는 progress.init이 결제 펫 권한을 바로 볼 수 있게). 부를 때마다 연동 상태를 다시 봄
Object.assign(cloudHooks, {
    on: cloudRewardsOn,
    commerce: () => (cloudRewardsOn() ? cloudCommerce() : null),
    purchase: cloudPurchase,
    claimPass: cloudClaimPass,
    restore: cloudRestore,
    settlePurchases,
    staminaBuy: cloudStaminaBuy,
    async offlineClaim(pool, double) {
        if (!cloudRewardsOn()) return null;   // null = 기기에서 지급 (게스트)
        const d = await call('/v1/offline/claim', { pool: { stageId: pool.stageId, difficulty: pool.difficulty, elapsedMs: pool.elapsedMs, dmBonus: pool.dmBonus || 0 }, double });
        return { dm: d.granted.dm };
    },
    async tutorialReward() {
        if (!cloudRewardsOn()) return null;
        await uploadNow('tutorial');   // 방금 끝낸 안내가 서버에도 '끝냄'이어야 함
        const d = await call('/v1/tutorial/reward', {});
        return { dm: d.granted.dm };
    }
});
