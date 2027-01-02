/* ==========================================================================
   PROJECT: MAD OVERLORD // 판 밖 보상 · 상점을 서버로 (서버 연동 6 · 7단계, D-182 · D-183 — 설계_API.md 2-3 · 2-5)
   로그인 상태(연동 계정)일 때: 파견 보내기 · 받기, 방치 보상, 튜토리얼 보상, 구매 · 패스 받기 · 구매 복원, DM 피로도 충전을 서버가 계산하고 게임은 결과대로 맞춤.
   상점 권한(광고 제거 · 패스 · 결제 펫)은 서버가 결제 기록에서 계산한 것(cloudCommerce)을 읽음 — 기기 저장의 commerce는 광고 횟수에만 씀.
   (스페셜맵 정산은 판 정산과 같은 대기열을 쓰므로 cloudBattle_v2.js)
   서버에 못 닿으면 지급하지 않고 '서버에 연결하지 못했어요'를 돌려줌 — 사람이 누르는 동작이라 바로 다시 누를 수 있음.
   ========================================================================== */

import { gameState } from '../engine/state.js';
import { progress } from './progress_v2.js';
import { api, uuidv7 } from './api_v2.js';
import { rememberServer, rememberCommerce, cloudCommerce, holdSync, uploadNow } from './cloudSave_v2.js';
import { cloudBattleOn } from './cloudBattle_v2.js';
import { cloudHooks } from './cloudHooks_v2.js';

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

/** 구매. 지금은 개발 서버의 시험 결제만 (commerce.mode 'test' — 실제 청구 없음). 스토어 결제가 붙으면 영수증 확인 주소만 바뀜 */
async function cloudPurchase(productId) {
    try {
        const d = await call('/v1/iap/mock/verify', { productId, orderId: `mock-${uuidv7()}` });
        applyShop(d.granted);
        return { success: true, status: 'success', granted: true, orderId: d.purchase.orderId };
    } catch (e) {
        return { success: false, status: 'failed', reason: reasonOf(e) };
    }
}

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
    gameState.darkMatter += g.dm || 0;
    progress.shards += g.shards || 0;
    if (g.pet && !progress.ownsPet(g.pet)) { progress.pets.owned.push(g.pet); progress.pets.levels[g.pet] = 1; }
    finish();
}

async function cloudRestore() {
    try {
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
