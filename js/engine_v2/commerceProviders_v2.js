/* 공급자 교체 지점. 가짜 응답은 현재 실행의 메모리에만 남는다.
   구글 플레이 결제(D-202)는 가격만 여기서 받고, 구매는 연동 계정의 서버 확인을 거친다 (cloudRewards_v2.js) — 기기만으로는 지급하지 않음 */
import { PRODUCTS, productOf, AD_LIMITS } from './shopCatalog_v2.js';
import { isMockCommerce, commerceEnvironment } from './commerceDev_v2.js';
import { gameNow } from './clock_v2.js';
import { hasPlayBilling, loadPlayProducts, playPrice } from './playBilling_v2.js';

const handlers = new Set();
const purchases = new Map();
let nextPurchase = 'success';
let nextAd = 'success';
const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
const mock = () => isMockCommerce();
export const payment = {
    get id() { return mock() ? 'mock' : hasPlayBilling() ? 'google_play' : 'unavailable'; },
    /** 가격을 다시 받음 (구글 결제가 있는 앱만, 상점을 열 때) */
    async refresh() { if (!mock()) await loadPlayProducts(); },
    /** 화면에 보일 가격 — 구글이 알려 준 값(실제로 청구되는 값)이 있으면 그것, 없으면 상품표의 값 */
    priceText(product) { return (!mock() && playPrice(product.id)) || `${product.priceKRW.toLocaleString('ko-KR')}원`; },
    async purchase(productId, requestId = id(), now = gameNow()) {
        if (!mock()) return { status: 'failed', reason: '결제 준비 중' };
        if (!productOf(productId)) return { status: 'failed', reason: '알 수 없는 상품' };
        const result = { productId, requestId, orderId: `mock-${id()}`, provider: 'mock',
            environment: commerceEnvironment().environment, status: nextPurchase, purchasedAt: now };
        nextPurchase = 'success';
        purchases.set(result.orderId, result);
        return { ...result };
    },
    async restore() {
        return mock() ? [...purchases.values()].filter(p => p.status === 'success' && productOf(p.productId)?.type === 'permanent').map(p => ({ ...p })) : [];
    },
    onPurchaseUpdated(handler) { handlers.add(handler); return () => handlers.delete(handler); }
};
export const ads = {
    get available() { return mock(); },
    async showRewarded(placement) {
        if (!mock()) return { status: 'failed', reason: '광고 준비 중' };
        if (!AD_LIMITS[placement]) return { status: 'failed', reason: '알 수 없는 광고 위치' };   // idle_double · stamina_ad
        const result = { status: nextAd, operationId: id(), provider: 'mock' };
        nextAd = 'success';
        return result;
    }
};
export function setMockResult(kind, status) {
    if (!mock() || !['success', 'cancelled', 'failed', ...(kind === 'purchase' ? ['pending'] : [])].includes(status)) return false;
    if (kind === 'purchase') nextPurchase = status;
    else if (kind === 'ad') nextAd = status;
    else return false;
    return true;
}
export function completeMockPurchase(orderId, status = 'success') {
    const order = purchases.get(orderId);
    if (!mock() || !order || order.status !== 'pending' || !['success', 'cancelled', 'failed'].includes(status)) return false;
    order.status = status;
    handlers.forEach(handler => handler({ ...order }));
    return true;
}
