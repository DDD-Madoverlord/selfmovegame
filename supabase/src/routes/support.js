/* 구매 내역 · 환불 요청 (설계_API 2-5 · 설계_대시보드_데이터 3-3, D-160 · D-185)
     GET  /v1/purchases         내 결제 내역 (최근 50건) + 환불 요청 상태
     POST /v1/refund-requests   { requestKey, purchaseId: 'PAY-000001', reason, message }
   요청을 받기만 한다 — 실제 환불 · 회수는 관리자가 확인한 뒤 (스토어 환불 정책이 먼저). */
import { ok, ApiError, badInput, readJson } from '../lib/http.js';
import { checkRequestKey } from '../lib/ids.js';

const REASONS = ['not_received', 'duplicate', 'cancel', 'mistake', 'other'];
const OPEN = `('received', 'reviewing', 'store_processing')`;
const MAX_PER_PURCHASE = 3;
const pay = id => `PAY-${String(id).padStart(6, '0')}`, ref = id => `REF-${String(id).padStart(4, '0')}`;

export function register(router) {
    router.add('GET', '/v1/purchases', async ctx => {
        const { results } = await ctx.env.DB.prepare(`SELECT p.id, p.product_id, d.name, p.amount_krw, p.status, p.is_test, p.store, p.created_at, p.refunded_at,
                (SELECT r.id || '|' || r.status FROM refund_requests r WHERE r.purchase_id = p.id ORDER BY r.id DESC LIMIT 1) AS refund,
                (SELECT count(*) FROM refund_requests r WHERE r.purchase_id = p.id) AS asked
            FROM purchases p JOIN products d ON d.id = p.product_id WHERE p.user_id = ? ORDER BY p.created_at DESC, p.id DESC LIMIT 50`).bind(ctx.user.id).all();
        return ok(ctx, { items: results.map(r => {
            const [rid, rstatus] = r.refund ? r.refund.split('|') : [];
            const open = ['received', 'reviewing', 'store_processing'].includes(rstatus);
            return { id: pay(r.id), productId: r.product_id, name: r.name, amountKRW: r.amount_krw, status: r.status, isTest: !!r.is_test, store: r.store, at: r.created_at, refundedAt: r.refunded_at,
                refund: rid ? { id: ref(rid), status: rstatus } : null, canRequestRefund: ['verified', 'fulfilled'].includes(r.status) && !open && r.asked < MAX_PER_PURCHASE };
        }) });
    }, { auth: 'user' });

    router.add('POST', '/v1/refund-requests', async ctx => {
        const body = await readJson(ctx.request, 8 * 1024);
        checkRequestKey(body.requestKey, ctx.now);
        const id = Number((/^PAY-(\d{1,12})$/.exec(body.purchaseId || '') || [])[1]);
        if (!id) throw badInput('purchaseId가 올바르지 않습니다', { field: 'purchaseId' });
        if (!REASONS.includes(body.reason)) throw badInput('환불 사유를 골라 주세요', { field: 'reason' });
        const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1000) : '';
        if (body.reason === 'other' && message.length < 5) throw badInput('기타 사유는 내용을 적어 주세요', { field: 'message' });
        const db = ctx.env.DB, uid = ctx.user.id;
        const p = await db.prepare(`SELECT id, order_id, status FROM purchases WHERE id = ? AND user_id = ?`).bind(id, uid).first();
        if (!p) throw new ApiError(404, 'NOT_FOUND', '구매 내역을 찾지 못했습니다');
        if (!['verified', 'fulfilled'].includes(p.status)) throw new ApiError(409, 'NOT_AVAILABLE', p.status === 'refunded' ? '이미 환불된 구매입니다' : '환불을 요청할 수 없는 구매입니다');
        // 한 문장으로: 처리 중인 요청이 없고 횟수가 남았을 때만 (두 번 눌러도 한 건). 지급 기록이 없으면 '지급 이력 없음'으로 시작
        const r = await db.prepare(`INSERT INTO refund_requests (purchase_id, user_id, reason, message, usage_state, created_at, updated_at)
            SELECT ?1, ?2, ?3, ?4, CASE WHEN EXISTS (SELECT 1 FROM asset_ledger l WHERE l.user_id = ?2 AND l.action = 'IAP_GRANT' AND l.ref_id = ?5) THEN 'checking' ELSE 'none_granted' END, ?6, ?6
             WHERE NOT EXISTS (SELECT 1 FROM refund_requests x WHERE x.purchase_id = ?1 AND x.status IN ${OPEN})
               AND (SELECT count(*) FROM refund_requests x WHERE x.purchase_id = ?1) < ${MAX_PER_PURCHASE}
            ON CONFLICT DO NOTHING RETURNING id`).bind(id, uid, body.reason, message || null, p.order_id, ctx.now).run();
        if (r.meta.changes !== 1) {
            const cur = await db.prepare(`SELECT id, status FROM refund_requests WHERE purchase_id = ? AND status IN ${OPEN} ORDER BY id DESC LIMIT 1`).bind(id).first();
            if (cur) return ok(ctx, { id: ref(cur.id), status: cur.status, retried: true });
            throw new ApiError(409, 'LIMIT_REACHED', '이 구매는 환불을 더 요청할 수 없습니다. 고객센터로 문의해 주세요');
        }
        return ok(ctx, { id: ref(r.results[0].id), status: 'received' });
    }, { auth: 'user' });
}
