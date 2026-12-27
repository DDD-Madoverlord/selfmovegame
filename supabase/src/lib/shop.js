/* 상점 · 결제 권한 (설계_API 2-5 · D-183) — 결제 원장(purchases) · 패스 수령(pass_claims)이 진짜 기록.
   권한(광고 제거 · 패스 · 결제 펫)은 저장하지 않고 매번 '지급된 구매'에서 계산 → 환불되면 바로 빠짐.
   상품 구성은 게임과 같은 표(shopCatalog_v2.js), 판매 중지는 DB products.is_active.
   지금 되는 결제: 시험 결제(store 'mock', 개발 서버 DEV_MOCK_IAP=1)만. 구글 플레이 · 웹 결제는 계약 · 콘솔 작업 뒤
   확인 단계만 붙이고 지급(grantPurchase)은 그대로 씀. */
import { productOf, PASS_HOURS, PASS_DAILY } from '../../../js/engine_v2/shopCatalog_v2.js';
import { kstDayKey, kstWeekKey } from '../../../js/engine_v2/kstTime_v2.js';
import { isPetReleased } from '../../../js/engine_v2/pets_v2.js';
import { ApiError } from './http.js';

export const PASS_PET = 'clockwork_keeper';   // 패스 7회째 (progressCommerce_v2.js claimPass와 같음)
export const PASS_CLAIMS = 7;
const PASS_ID = 'weekly_pass_7d';
const clone = v => JSON.parse(JSON.stringify(v ?? null));
const notAvailable = (message, extra) => new ApiError(409, 'NOT_AVAILABLE', message, extra);

export const mockIapOn = env => env.DEV_MOCK_IAP === '1' && env.ENVIRONMENT === 'dev';

/** 유저의 지급된 구매 · 패스 수령 */
export async function loadPurchases(db, userId) {
    const [p, c] = await db.batch([
        db.prepare(`SELECT id, product_id, order_id, fulfilled_at FROM purchases WHERE user_id = ? AND status = 'fulfilled' ORDER BY fulfilled_at`).bind(userId),
        db.prepare('SELECT purchase_id, count(*) AS n, max(day) AS last FROM pass_claims WHERE user_id = ? GROUP BY purchase_id').bind(userId)
    ]);
    return { purchases: p.results || [], claims: Object.fromEntries((c.results || []).map(r => [r.purchase_id, r])) };
}

/** 구매 기록 → 지금 권한 (게임에 내려보내는 모양 = commerce) */
export function commerceOf({ purchases, claims }, env, now) {
    const week = kstWeekKey(now);
    const passes = purchases.filter(p => p.product_id === PASS_ID);
    const last = passes[passes.length - 1];
    const permanents = [...new Set(purchases.filter(p => productOf(p.product_id)?.type === 'permanent').map(p => p.product_id))];
    const pets = new Set(permanents.map(id => productOf(id).grant.petId).filter(Boolean));
    if (passes.some(p => (claims[p.id]?.n || 0) >= PASS_CLAIMS)) pets.add(PASS_PET);
    return {
        mode: mockIapOn(env) ? 'test' : 'off',
        permanents, pets: [...pets],
        pass: last ? { purchaseId: last.id, startsAt: last.fulfilled_at, expiresAt: last.fulfilled_at + PASS_HOURS * 3600000,
            claimCount: claims[last.id]?.n || 0, lastClaimDay: claims[last.id]?.last || null } : null,
        weekly: { week, products: purchases.filter(p => productOf(p.product_id)?.type === 'consumable' && kstWeekKey(p.fulfilled_at) === week).map(p => p.product_id) }
    };
}
export async function loadCommerce(db, userId, env, now) {
    return commerceOf(await loadPurchases(db, userId), env, now);
}
const passActive = (c, now) => !!c.pass && now >= c.pass.startsAt && now < c.pass.expiresAt;

/** 저장(v3)에 펫 추가 — 이미 있으면 false */
export function addPet(save, id) {
    const p = { owned: [], earned: [], levels: {}, equipped: null, ...clone(save.pets || {}) };
    if (p.owned.includes(id)) return false;
    p.owned.push(id);
    p.levels[id] = 1;
    save.pets = p;
    return true;
}
/** 권한은 있는데 아직 못 받은 펫(공개 전에 산 것 · 기록 고르기로 빠진 것) */
export const missingPets = (save, commerce, now) => commerce.pets.filter(id => isPetReleased(id, now) && !(save.pets?.owned || []).includes(id));

/** 살 수 있는지 (게임 commerceProductState와 같은 규칙) — 안 되면 던짐 */
export function assertBuyable(product, commerce, save, now) {
    if (product.type === 'permanent' && commerce.permanents.includes(product.id)) throw notAvailable('이미 보유한 상품입니다');
    if (product.grant.petId && !isPetReleased(product.grant.petId, now)) throw notAvailable('아직 공개되지 않은 상품입니다');
    if (product.grant.petId && (save.pets?.owned || []).includes(product.grant.petId)) throw notAvailable('이미 보유한 펫입니다');
    if (product.type === 'pass' && passActive(commerce, now)) throw notAvailable('이미 이용 중인 패스가 있습니다');
    if (product.type === 'consumable' && commerce.weekly.products.includes(product.id)) throw new ApiError(409, 'LIMIT_REACHED', '이번 주에 이미 구매했습니다');
}

/** 구매 지급: 저장에 재화 · 펫 */
export function grantPurchase(save, product) {
    const next = clone(save);
    const dm = product.grant.dm || 0, shards = product.grant.shards || 0;
    next.dm = (next.dm || 0) + dm;
    next.shards = (next.shards || 0) + shards;
    const pet = product.grant.petId && addPet(next, product.grant.petId) ? product.grant.petId : null;
    return { save: next, granted: { dm, shards, pet }, delta: { dark_matter: dm, shards },
        items: pet ? [{ type: 'pet', id: pet, op: 'add' }] : [] };
}

/** 패스 하루 수령 (한국 날짜 하루 1회 · 7회까지 · 7회째 펫, 이미 있으면 조각 1개) */
export function claimPass(save, commerce, now) {
    if (!passActive(commerce, now)) throw notAvailable('이용 중인 패스가 없습니다');
    const day = kstDayKey(now), p = commerce.pass;
    if (p.claimCount >= PASS_CLAIMS) throw notAvailable('패스 보상을 모두 받았습니다');
    if (p.lastClaimDay && day <= p.lastClaimDay) throw notAvailable('오늘 받을 패스 보상이 없습니다');
    const next = clone(save), claimCount = p.claimCount + 1;
    let shards = PASS_DAILY.shards, pet = null, petState = null;
    if (claimCount === PASS_CLAIMS) {
        if ((next.pets?.owned || []).includes(PASS_PET)) { shards += 1; petState = 'duplicate'; }
        else if (isPetReleased(PASS_PET, now)) { addPet(next, PASS_PET); pet = PASS_PET; petState = 'new'; }
        else petState = 'later';   // 공개되면 접속할 때 지급 (missingPets)
    }
    next.dm = (next.dm || 0) + PASS_DAILY.dm;
    next.shards = (next.shards || 0) + shards;
    return { save: next, day, purchaseId: p.purchaseId, granted: { dm: PASS_DAILY.dm, shards, pet }, claimCount, petState,
        delta: { dark_matter: PASS_DAILY.dm, shards }, items: pet ? [{ type: 'pet', id: pet, op: 'add' }] : [] };
}
