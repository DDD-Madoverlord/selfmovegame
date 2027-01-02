/* ==========================================================================
   PROJECT: MAD OVERLORD // 구글 플레이 결제 — 앱 쪽 (D-202)
   플레이판 앱에만 있는 PlayBilling 플러그인(app/android/app/src/play/…/PlayBillingPlugin.java)과 짝. 개발판 앱 · 개발 PC에는 없음 → '결제 준비 중'.
   구글과 이야기하는 일만 한다: 가격 받기 · 결제 창 띄우기 · 처리 안 끝난 구매 읽기.
   기기가 '결제됨'이라고 한 것만으로는 지급하지 않음 — 서버가 구매 토큰을 구글에 확인한 뒤 지급 (cloudRewards_v2.js, MD/설계_API.md 2-5).
   ========================================================================== */

import { PRODUCTS } from './shopCatalog_v2.js';
import { reportError } from './errorLog_v2.js';

const plugin = () => globalThis.Capacitor?.Plugins?.PlayBilling || null;
export const hasPlayBilling = () => !!plugin()?.products;

const store = { state: 'idle', items: new Map(), missing: [], code: '' };   // 구글에서 마지막으로 받은 상품 — idle · loading · ready · error
let loading = null;

/** 구글에 등록된 상품과 가격을 받음 (상점을 열 때마다). 못 받아도 오류를 던지지 않음 */
export function loadPlayProducts() {
    if (!hasPlayBilling()) return Promise.resolve();
    return loading ||= (async () => {
        if (store.state !== 'ready') store.state = 'loading';
        try {
            const r = await plugin().products({ ids: PRODUCTS.map(p => p.id) });
            Object.assign(store, { state: 'ready', items: new Map(r.items.map(x => [x.id, x])), missing: r.missing, code: '' });
        } catch (e) {
            Object.assign(store, { state: 'error', code: e?.code || 'FAILED' });
        } finally {
            loading = null;
        }
    })();
}

/** 구글이 알려 준 가격 글자(실제로 청구되는 값) — 모르면 '' */
export const playPrice = productId => store.items.get(productId)?.price || '';

/** 구글 결제로 지금 살 수 없는 이유 — 살 수 있으면 null */
export function playBlocked(productId) {
    if (store.items.has(productId)) return null;
    return ['idle', 'loading'].includes(store.state) && hasPlayBilling() ? '가격 확인 중' : '결제 준비 중';
}

const WHY = { UNAVAILABLE: '플레이 스토어 로그인 확인', NETWORK: '인터넷 연결 확인' };
const MISSING = { 3: '콘솔에 없음', 4: '활성 상태 아님' };   // 플러그인이 준 UnfetchedProduct.StatusCode
/** 상품 등록이 잘 됐는지 보는 한 줄 — 개발 서버에 붙은 상점에만 보임. 플러그인이 없으면 '' */
export function playStoreNote() {
    if (!hasPlayBilling()) return '';
    if (store.state === 'error') return `구글 플레이 결제에 연결하지 못함 (${WHY[store.code] || store.code})`;
    if (store.state !== 'ready') return '구글 플레이 상품을 확인하는 중…';
    if (store.items.size === PRODUCTS.length) return `구글 플레이 상품 ${PRODUCTS.length}개 모두 확인됨`;
    return `구글 플레이 상품 ${PRODUCTS.length}개 중 ${store.items.size}개 확인됨 · 안 보이는 상품: ${store.missing.map(m => `${m.id}(${MISSING[m.code] || m.code})`).join(', ')}`;
}

const BUY_FAIL = {
    OWNED: '이 구글 계정으로 이미 산 상품입니다. 구매 복원을 눌러 주세요',
    NO_ITEM: '지금은 구글 플레이에서 살 수 없는 상품입니다',
    UNAVAILABLE: '구글 플레이 결제를 쓸 수 없습니다. 플레이 스토어에 로그인했는지 확인해 주세요',
    NETWORK: '구글 플레이에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요'
};
/**
 * 구글 결제 창을 띄움. account = 계정을 알아볼 수 없게 바꾼 값 (개인정보 금지)
 * @returns {{ status: 'success', purchase } | { status: 'pending' | 'cancelled' } | { status: 'failed', reason }}
 *   success = 구글이 결제됨이라고 함 → 서버 확인이 남음. pending = 구글이 결제를 기다림(편의점 결제 등) → 지급하지 않음
 */
export async function playBuy(productId, account) {
    try {
        const { purchases } = await plugin().buy({ id: productId, account });
        const mine = purchases.find(p => p.id === productId);
        return mine?.state === 'purchased' ? { status: 'success', purchase: mine } : { status: 'pending' };
    } catch (e) {
        if (e?.code === 'CANCELED') return { status: 'cancelled' };
        reportError(new Error(`구글 결제 실패: ${e?.code || '?'} · ${String(e?.data?.detail || e?.message || '').slice(0, 160)}`), 'play_billing');
        return { status: 'failed', reason: BUY_FAIL[e?.code] || '결제하지 못했습니다. 잠시 뒤 다시 시도해 주세요' };
    }
}

/** 구글에 남아 있는 구매 (대기 중 · 처리 안 끝난 것 · 영구 상품) — 못 읽으면 빈 목록 */
export async function playPurchases() {
    try {
        return (await plugin().purchases()).purchases;
    } catch (e) {
        console.warn('[결제] 구글 구매 목록을 읽지 못함:', e?.code, e?.message);
        return [];
    }
}

/** 기다리던 결제가 게임을 하는 중에 끝나면 알림 (플러그인이 없으면 아무것도 안 함) */
export function onPlayPurchases(handler) {
    plugin()?.addListener?.('purchases', d => handler(d.purchases));
}
