/* 상점 · 결제 · 패스 API (설계_API 2-3 · 2-5, D-183) — 계산은 lib/shop.js
     GET  /v1/shop/products     판매 중인 상품 + 내 권한
     POST /v1/iap/mock/verify   { requestKey, productId, orderId } 시험 결제 (개발 서버 DEV_MOCK_IAP=1만, is_test=1 — 매출 숫자에 안 들어감)
     POST /v1/iap/play/verify   구글 플레이 — 계약 · 콘솔 작업 뒤 (지금은 NOT_AVAILABLE)
     GET  /v1/iap/restore       내 권한 다시 읽기
     POST /v1/pass/claim        { requestKey } */
import { ok, ApiError, badInput, readJson } from '../lib/http.js';
import { checkRequestKey } from '../lib/ids.js';
import { loadState, walletOf } from '../lib/state.js';
import { fromServerState } from '../../../js/engine_v2/rules/saveShape_v2.js';
import { productOf, PASS_HOURS } from '../../../js/engine_v2/shopCatalog_v2.js';
import { loadPurchases, commerceOf, loadCommerce, assertBuyable, grantPurchase, claimPass, mockIapOn } from '../lib/shop.js';
import { run, WHEN } from './rewards.js';

const ORDER = /^mock-[\w-]{8,64}$/;

export function register(router) {
    router.add('GET', '/v1/shop/products', async ctx => {
        const { results } = await ctx.env.DB.prepare('SELECT id, name, type, price_krw AS "priceKRW" FROM products WHERE is_active = 1 ORDER BY sort_order').all();
        return ok(ctx, { products: results, commerce: await loadCommerce(ctx.env.DB, ctx.user.id, ctx.env, ctx.now) });
    }, { auth: 'user' });

    router.add('GET', '/v1/iap/restore', async ctx => ok(ctx, { commerce: await loadCommerce(ctx.env.DB, ctx.user.id, ctx.env, ctx.now) }), { auth: 'user' });

    router.add('POST', '/v1/iap/play/verify', async () => { throw new ApiError(409, 'NOT_AVAILABLE', '결제 준비 중입니다'); }, { auth: 'user' });

    router.add('POST', '/v1/iap/mock/verify', async ctx => {
        if (!mockIapOn(ctx.env)) throw new ApiError(409, 'NOT_AVAILABLE', '결제 준비 중입니다');
        const body = await readJson(ctx.request, 4096);
        const requestKey = checkRequestKey(body.requestKey, ctx.now);
        const product = productOf(body.productId);
        if (!product) throw badInput('없는 상품입니다', { field: 'productId' });
        if (typeof body.orderId !== 'string' || !ORDER.test(body.orderId)) throw badInput('orderId가 올바르지 않습니다', { field: 'orderId' });
        const db = ctx.env.DB, uid = ctx.user.id;
        const view = async () => ({ commerce: await loadCommerce(db, uid, ctx.env, ctx.now) });
        // 같은 주문 다시: 내 것이면 지금 상태, 남의 것이면 거부
        const had = await db.prepare(`SELECT user_id, product_id, status FROM purchases WHERE store = 'mock' AND order_id = ?`).bind(body.orderId).first();
        if (had) {
            if (had.user_id !== uid || had.product_id !== product.id) throw new ApiError(422, 'PURCHASE_INVALID', '주문이 일치하지 않습니다');
            const st = await loadState(db, uid);
            return ok(ctx, { purchase: { productId: product.id, orderId: body.orderId, status: had.status }, granted: { dm: 0, shards: 0, pet: null }, retried: true,
                revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...(await view()) });
        }
        const row = await db.prepare('SELECT price_krw, is_active FROM products WHERE id = ?').bind(product.id).first();
        if (!row || !row.is_active) throw new ApiError(409, 'NOT_AVAILABLE', '지금은 판매하지 않는 상품입니다');
        return run(ctx, { action: 'IAP_GRANT', requestKey, view,
            load: () => loadPurchases(db, uid),
            compute: (save, meta, st, user, owned) => {
                assertBuyable(product, commerceOf(owned, ctx.env, ctx.now), save, ctx.now);
                const g = grantPurchase(save, product);
                return { ...g, ledger: { source: 'store', isPaid: 1, refType: 'purchase', refId: body.orderId },
                    result: { purchase: { productId: product.id, orderId: body.orderId, status: 'fulfilled' }, granted: g.granted },
                    extra: (rev) => [
                        db.prepare(`INSERT INTO purchases (user_id, platform, store, product_id, order_id, amount_krw, status, is_test, request_key, verified_at, fulfilled_at, fulfill_attempts, created_at, updated_at, day)
                            SELECT ?, ?, 'mock', ?, ?, ?, 'fulfilled', 1, ?, ?, ?, 1, ?, ?, ? ${WHEN}`).bind(uid, ctx.platform || 'web', product.id, body.orderId, row.price_krw,
                            requestKey, ctx.now, ctx.now, ctx.now, ctx.now, ctx.day, uid, rev),
                        // 시험 결제는 매출 합계(paid_total_krw · purchase_count)에 넣지 않음 — 권한 칸만
                        ...(product.id === 'remove_ads_forever' || product.type === 'pass' ? [
                            db.prepare(`UPDATE users SET has_no_ads = greatest(has_no_ads, ?), pass_until = coalesce(?, pass_until), updated_at = ? WHERE id = ? AND (SELECT revision FROM user_state WHERE user_id = ?) = ?`)
                                .bind(product.id === 'remove_ads_forever' ? 1 : 0, product.type === 'pass' ? ctx.now + PASS_HOURS * 3600000 : null, ctx.now, uid, uid, rev)] : [])
                    ] };
            } });
    }, { auth: 'user' });

    router.add('POST', '/v1/pass/claim', async ctx => {
        const body = await readJson(ctx.request, 4096);
        const requestKey = checkRequestKey(body.requestKey, ctx.now);
        const db = ctx.env.DB, uid = ctx.user.id;
        return run(ctx, { action: 'PASS_DAILY', requestKey,
            view: async () => ({ commerce: await loadCommerce(db, uid, ctx.env, ctx.now) }),
            load: () => loadPurchases(db, uid),
            compute: (save, meta, st, user, owned) => {
                const r = claimPass(save, commerceOf(owned, ctx.env, ctx.now), ctx.now);
                return { save: r.save, delta: r.delta, items: r.items, ledger: { source: 'server', isPaid: 1, refType: 'pass', refId: String(r.purchaseId) },
                    result: { granted: r.granted, claimCount: r.claimCount, petState: r.petState },
                    extra: rev => [db.prepare(`INSERT INTO pass_claims (user_id, day, purchase_id, claimed_at) SELECT ?, ?, ?, ? ${WHEN}`)
                        .bind(uid, r.day, r.purchaseId, ctx.now, uid, rev)] };
            } });
    }, { auth: 'user' });
}
