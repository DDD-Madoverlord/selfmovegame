/* 결제 · 환불 요청 · 상품 (설계_대시보드_데이터 3-3)
   환불: 돈을 돌려주는 것은 스토어(구글 플레이 콘솔 · PG)에서. 여기서 '환불 완료'로 바꾸면 결제 기록 · 합계 · 권한(광고 제거 · 패스 · 결제 펫)이 같이 정리됨.
   이미 받은 재화 · 펫을 거둬들이는 것은 아직 없음 → 사용 · 회수 상태와 메모로 남김. */
import { ApiError, badInput, readJson } from '../lib/http.js';
import { PASS_HOURS } from '../../../js/engine_v2/shopCatalog_v2.js';
import { logStmt } from './auth.js';
import { rangeOf, rangeView, platformOf, paging, searchOf, statusOf, NO, idOf, PAID, page, userRef, oneOf, note, deltaPct } from './query.js';

const PAY_STATUS = ['pending', 'verified', 'fulfilled', 'failed', 'refunded', 'canceled'];
const REF_STATUS = ['received', 'reviewing', 'store_processing', 'refunded', 'rejected'];
const USAGE = ['none_granted', 'checking', 'unused_pending_reclaim', 'reclaimed', 'partially_used'];
const OPEN = `('received', 'reviewing', 'store_processing')`;
const notFound = () => new ApiError(404, 'NOT_FOUND', '찾지 못했습니다');
const payRow = p => ({ id: NO.pay(p.id), user: userRef(p), product: p.product, productId: p.product_id, amount: p.amount_krw, status: p.status, platform: p.platform, isTest: !!p.is_test, at: p.created_at });
const refRow = r => ({ id: NO.ref(r.id), paymentId: NO.pay(r.purchase_id), user: userRef(r), product: r.product, reason: r.reason, amount: r.amount_krw, status: r.status, usageState: r.usage_state, usageNote: r.usage_note, platform: r.platform, isTest: !!r.is_test, at: r.created_at });

export function register(router) {
    router.add('GET', '/admin/v1/payments/summary', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), db = ctx.env.DB, span = r.t1 - r.t0;
        const [m, f, u, q] = await db.batch([
            db.prepare(`SELECT sum(CASE WHEN day >= ?1 THEN amount_krw ELSE 0 END) AS cur, sum(CASE WHEN day < ?1 THEN amount_krw ELSE 0 END) AS prev, count(*) FILTER (WHERE day >= ?1) AS n, count(*) FILTER (WHERE day < ?1) AS pn FROM purchases
                WHERE day BETWEEN ?2 AND ?3 AND is_test = 0 AND status IN ${PAID} AND (?4 = 'all' OR platform = ?4)`).bind(r.from, r.prevFrom, r.to, p),
            db.prepare(`SELECT sum(CASE WHEN refunded_at >= ?1 THEN refund_amount_krw ELSE 0 END) AS cur, sum(CASE WHEN refunded_at < ?1 THEN refund_amount_krw ELSE 0 END) AS prev FROM purchases
                WHERE status = 'refunded' AND is_test = 0 AND refunded_at >= ?2 AND refunded_at < ?3 AND (?4 = 'all' OR platform = ?4)`).bind(r.t0, r.t0 - span, r.t1, p),
            db.prepare(`SELECT count(*) AS n FROM purchases WHERE status = 'verified' AND verified_at < ?1 AND (?2 = 'all' OR platform = ?2)`).bind(ctx.now - 5 * 60000, p),
            db.prepare(`SELECT count(*) AS total, count(*) FILTER (WHERE r.status IN ${OPEN}) AS pending, sum(CASE WHEN r.status IN ${OPEN} THEN x.amount_krw ELSE 0 END) AS amount FROM refund_requests r JOIN purchases x ON x.id = r.purchase_id
                WHERE ((r.created_at >= ?1 AND r.created_at < ?2) OR r.status IN ${OPEN}) AND (?3 = 'all' OR x.platform = ?3)`).bind(r.t0, r.t1, p)
        ]);
        const a = m.results[0], b = f.results[0], c = q.results[0];
        return { range: rangeView(r), revenue: { value: a.cur || 0, deltaPct: deltaPct(a.cur || 0, a.prev || 0) }, count: { value: a.n || 0, deltaPct: deltaPct(a.n || 0, a.pn || 0) },
            refund: { value: b.cur || 0, deltaPct: deltaPct(b.cur || 0, b.prev || 0) }, unfulfilled: { value: u.results[0].n }, refunds: { total: c.total || 0, pending: c.pending || 0, pendingAmount: c.amount || 0 } };
    });

    router.add('GET', '/admin/v1/payments', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), pg = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, PAY_STATUS);
        const { results } = await ctx.env.DB.prepare(`SELECT p.*, d.name AS product, u.user_no, u.nickname FROM purchases p JOIN products d ON d.id = p.product_id LEFT JOIN users u ON u.id = p.user_id
            WHERE (p.day BETWEEN ?1 AND ?2 OR p.status = 'verified') AND (?3 = 'all' OR p.platform = ?3) AND (?4 = 'all' OR p.status = ?4)
              AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR d.name ILIKE ?6 ESCAPE '\\' OR p.order_id ILIKE ?6 ESCAPE '\\' OR p.id = ?7 OR u.user_no = ?7) ORDER BY p.id DESC LIMIT ?8 OFFSET ?9`)
            .bind(r.from, r.to, p, st, s.q, s.like, s.no, pg.limit + 1, pg.offset).all();
        const { items, ...more } = page(results, pg);
        return { items: items.map(payRow), ...more };
    });

    router.add('GET', '/admin/v1/payments/:id', async ctx => {
        const id = idOf('PAY', ctx.params.id), db = ctx.env.DB;
        const p = await db.prepare('SELECT p.*, d.name AS product, u.user_no, u.nickname FROM purchases p JOIN products d ON d.id = p.product_id LEFT JOIN users u ON u.id = p.user_id WHERE p.id = ?').bind(id).first();
        if (!p) throw notFound();
        const { results } = await db.prepare('SELECT id, status, created_at FROM refund_requests WHERE purchase_id = ? ORDER BY id DESC').bind(id).all();
        const steps = [{ name: p.store === 'mock' ? '시험 결제 확인' : '스토어 결제 검증', at: p.verified_at, ok: !!p.verified_at, note: p.verified_at ? null : '아직 확인되지 않음' },
            { name: '상품 지급', at: p.fulfilled_at, ok: !!p.fulfilled_at, note: p.fulfilled_at ? null : p.fulfill_attempts ? `${p.fulfill_attempts}번 시도 · ${p.last_error || ''}` : '아직 지급되지 않음' }];
        if (p.refunded_at) steps.push({ name: '환불', at: p.refunded_at, ok: true, note: { none: '회수할 것 없음', pending: '회수 대기', done: '회수 완료', partial: '일부 사용' }[p.reclaim_state] || null });
        return { ...payRow(p), store: p.store, orderId: p.order_id, steps, attempts: p.fulfill_attempts, lastError: p.last_error, refundRequests: results.map(x => ({ id: NO.ref(x.id), status: x.status, at: x.created_at })) };
    });

    const REF_SQL = `SELECT r.*, x.amount_krw, x.platform, x.is_test, x.status AS pay_status, d.name AS product, u.user_no, u.nickname FROM refund_requests r JOIN purchases x ON x.id = r.purchase_id JOIN products d ON d.id = x.product_id LEFT JOIN users u ON u.id = r.user_id`;
    router.add('GET', '/admin/v1/refund-requests', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), pg = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, REF_STATUS);
        const { results } = await ctx.env.DB.prepare(`${REF_SQL} WHERE ((r.created_at >= ?1 AND r.created_at < ?2) OR r.status IN ${OPEN}) AND (?3 = 'all' OR x.platform = ?3) AND (?4 = 'all' OR r.status = ?4)
              AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR d.name ILIKE ?6 ESCAPE '\\' OR r.id = ?7 OR r.purchase_id = ?7 OR u.user_no = ?7) ORDER BY r.id DESC LIMIT ?8 OFFSET ?9`)
            .bind(r.t0, r.t1, p, st, s.q, s.like, s.no, pg.limit + 1, pg.offset).all();
        const { items, ...more } = page(results, pg);
        return { items: items.map(refRow), ...more };
    });
    const oneRefund = async ctx => {
        const x = await ctx.env.DB.prepare(`${REF_SQL} WHERE r.id = ?`).bind(idOf('REF', ctx.params.id)).first();
        if (!x) throw notFound();
        return x;
    };
    router.add('GET', '/admin/v1/refund-requests/:id', async ctx => {
        const x = await oneRefund(ctx);
        const { results } = await ctx.env.DB.prepare(`SELECT actor, before_json, after_json, memo, created_at FROM admin_actions WHERE target_type = 'refund' AND target_id = ? ORDER BY id DESC LIMIT 20`).bind(NO.ref(x.id)).all();
        return { ...refRow(x), message: x.message, adminNote: x.admin_note, assignee: x.assignee, paymentStatus: x.pay_status, resolvedAt: x.resolved_at, history: results.map(h => ({ actor: h.actor, status: JSON.parse(h.after_json || '{}').status, memo: h.memo, at: h.created_at })) };
    });

    router.add('PATCH', '/admin/v1/refund-requests/:id', async ctx => {
        const body = await readJson(ctx.request, 8 * 1024), x = await oneRefund(ctx), db = ctx.env.DB;
        const status = body.status === undefined ? x.status : oneOf(body.status, REF_STATUS, 'status');
        const usage = body.usageState === undefined ? x.usage_state : oneOf(body.usageState, USAGE, 'usageState');
        const memo = note(body.adminNote), usageNote = note(body.usageNote, 300);
        if (x.status === 'refunded' && status !== 'refunded') throw new ApiError(409, 'NOT_AVAILABLE', '환불까지 끝난 요청은 되돌릴 수 없습니다');
        if (['refunded', 'rejected'].includes(status) && status !== x.status && memo.length < 2) throw badInput('처리한 근거를 메모에 적어 주세요', { field: 'adminNote' });
        const done = status === 'refunded' && x.status !== 'refunded', uid = x.user_id, pid = x.purchase_id;
        if (done && !['verified', 'fulfilled'].includes(x.pay_status)) throw new ApiError(409, 'NOT_AVAILABLE', '이미 환불됐거나 환불할 수 없는 결제입니다');
        const stmts = [db.prepare(`UPDATE refund_requests SET status = ?, usage_state = ?, usage_note = coalesce(?, usage_note), admin_note = coalesce(?, admin_note), assignee = ?, updated_at = ?, resolved_at = ? WHERE id = ? AND status = ? AND updated_at = ?`)
            .bind(status, usage, usageNote || null, memo || null, ctx.admin.email, ctx.now, ['refunded', 'rejected'].includes(status) ? x.resolved_at || ctx.now : null, x.id, x.status, x.updated_at),
        logStmt(ctx, 'refund.update', 'refund', NO.ref(x.id), { status: x.status, usageState: x.usage_state }, { status, usageState: usage }, memo)];
        if (done) {
            // 이 처리가 정말 반영됐을 때만 결제 · 합계를 바꿈 (두 관리자가 동시에 눌러 앞의 것만 반영된 경우 뒤의 것은 아무것도 안 바꿈)
            const mine = `EXISTS (SELECT 1 FROM refund_requests WHERE id = ${Number(x.id)} AND status = 'refunded' AND updated_at = ${Number(ctx.now)})`;
            const reclaim = { none_granted: 'none', reclaimed: 'done', partially_used: 'partial' }[usage] || 'pending';
            stmts.push(
                // 합계는 결제를 '환불'로 바꾸기 전에: 지급까지 끝난 진짜 결제만 (시험 결제 · 미지급은 합계에 든 적이 없음)
                db.prepare(`UPDATE users SET refunded_total_krw = refunded_total_krw + coalesce((SELECT amount_krw FROM purchases WHERE id = ?1 AND status = 'fulfilled' AND is_test = 0), 0), updated_at = ?2 WHERE id = ?3 AND ${mine}`).bind(pid, ctx.now, uid),
                db.prepare(`UPDATE purchases SET status = 'refunded', refunded_at = ?, refund_amount_krw = amount_krw, refund_source = 'admin', reclaim_state = ?, updated_at = ? WHERE id = ? AND status IN ('verified', 'fulfilled') AND ${mine}`).bind(ctx.now, reclaim, ctx.now, pid),
                // 권한을 남은 구매로 다시 계산 (게임은 다음 접속 때 반영)
                db.prepare(`UPDATE users SET has_no_ads = CASE WHEN EXISTS (SELECT 1 FROM purchases WHERE user_id = ?1 AND product_id = 'remove_ads_forever' AND status = 'fulfilled') THEN 1 ELSE 0 END,
                    pass_until = (SELECT max(fulfilled_at) + ${PASS_HOURS * 3600000} FROM purchases WHERE user_id = ?1 AND product_id = 'weekly_pass_7d' AND status = 'fulfilled') WHERE id = ?1`).bind(uid));
        }
        const res = await db.batch(stmts);
        if (res[0].meta.changes !== 1) throw new ApiError(409, 'CONFLICT', '그 사이 다른 관리자가 처리했습니다. 다시 열어 주세요');
        return { status, usageState: usage };
    }, { auth: 'operator' });

    router.add('GET', '/admin/v1/products', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx);
        const { results } = await ctx.env.DB.prepare(`SELECT d.id, d.name, d.price_krw, d.is_active, coalesce(count(*) FILTER (WHERE x.id IS NOT NULL), 0) AS n, coalesce(sum(x.amount_krw), 0) AS rev FROM products d
            LEFT JOIN purchases x ON x.product_id = d.id AND x.day BETWEEN ?1 AND ?2 AND x.is_test = 0 AND x.status IN ${PAID} AND (?3 = 'all' OR x.platform = ?3) GROUP BY d.id ORDER BY d.sort_order`).bind(r.from, r.to, p).all();
        return { items: results.map(d => ({ id: d.id, name: d.name, price: d.price_krw, isActive: !!d.is_active, sold: d.n, revenue: d.rev })) };
    });
    router.add('PATCH', '/admin/v1/products/:id', async ctx => {
        const body = await readJson(ctx.request, 1024), db = ctx.env.DB;
        if (typeof body.isActive !== 'boolean') throw badInput('isActive가 필요합니다', { field: 'isActive' });
        const d = await db.prepare('SELECT id, is_active FROM products WHERE id = ?').bind(ctx.params.id).first();
        if (!d) throw notFound();
        await db.batch([db.prepare('UPDATE products SET is_active = ?, updated_at = ? WHERE id = ?').bind(body.isActive ? 1 : 0, ctx.now, d.id), logStmt(ctx, 'product.active', 'product', d.id, { isActive: !!d.is_active }, { isActive: body.isActive })]);
        return { isActive: body.isActive };
    }, { auth: 'owner' });
}
