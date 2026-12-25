/* 운영 현황 · 알림 · 경제 · 유지율 (설계_대시보드_데이터 2장의 계산식) — 읽기만 */
import { load as loadAlerts } from './settings.js';
import { rangeOf, rangeView, platformOf, deltaPct, PAID, NO, parse, userRef } from './query.js';

const sum = (rows, days, key = 'value') => { const m = Object.fromEntries(rows.map(r => [r.day, r[key] || 0])); return days.reduce((n, d) => n + (m[d] || 0), 0); };
const series = (rows, days, key = 'value') => { const m = Object.fromEntries(rows.map(r => [r.day, r[key] || 0])); return days.map(d => m[d] || 0); };
const kpi = (value, prev, spark) => ({ value, deltaPct: deltaPct(value, prev), spark });

/** 운영 현황과 유저 관리가 같이 쓰는 지표 4개 (오늘 값은 바로 셈 — 집계는 1시간마다라서) */
export async function mainKpis(ctx, r, p) {
    const db = ctx.env.DB, all = p === 'all';
    const plat = all ? '' : ' AND platform = ?4';
    const bind = (q, ...a) => (all ? db.prepare(q).bind(...a) : db.prepare(q).bind(...a, p));
    const [st, today, fresh, pay, payers] = await db.batch([
        db.prepare(`SELECT day, metric, value FROM stats_daily WHERE day BETWEEN ? AND ? AND platform = ? AND metric IN ('dau', 'new_users')`).bind(r.prevFrom < r.prevTo ? r.prevFrom : r.prevTo, r.to, p),
        all ? db.prepare('SELECT count(*) AS n FROM daily_activity WHERE day = ?').bind(r.to) : db.prepare('SELECT count(*) AS n FROM daily_activity WHERE day = ? AND platform = ?').bind(r.to, p),
        all ? db.prepare('SELECT count(*) AS n FROM installs WHERE first_day = ?').bind(r.to) : db.prepare('SELECT count(*) AS n FROM installs WHERE first_day = ? AND platform = ?').bind(r.to, p),
        bind(`SELECT day, sum(amount_krw) AS value, count(*) AS n FROM purchases WHERE day BETWEEN ?1 AND ?2 AND is_test = ?3 AND status IN ${PAID}${plat} GROUP BY day`, r.prevFrom, r.to, 0),
        bind(`SELECT count(DISTINCT CASE WHEN day >= ?1 THEN user_id END) AS cur, count(DISTINCT CASE WHEN day < ?1 THEN user_id END) AS prev FROM purchases WHERE day BETWEEN ?2 AND ?3 AND is_test = 0 AND status IN ${PAID}${plat}`, r.from, r.prevFrom, r.to)
    ]);
    const pick = (m, live) => [...st.results.filter(x => x.metric === m && x.day !== r.to), { day: r.to, value: live }];
    const dau = pick('dau', today.results[0].n), nu = pick('new_users', fresh.results[0].n), rev = pay.results;
    const last = series(dau, [...r.prevDays, ...r.days]).slice(-2);
    const pr = payers.results[0];
    return {
        dau: kpi(last[1], last[0], series(dau, r.days)), newUsers: kpi(sum(nu, r.days), sum(nu, r.prevDays), series(nu, r.days)),
        revenue: kpi(sum(rev, r.days), sum(rev, r.prevDays), series(rev, r.days)), payingUsers: kpi(pr.cur, pr.prev, series(rev, r.days, 'n')),
        _: { dau, rev }
    };
}

export async function retentionSummary(db, p, now) {
    // 관찰이 끝난 코호트의 가중 평균: 최근 30개 · 그 앞 30개
    const { results } = await db.prepare(`SELECT cohort_day, cohort_size, d1, d7, d30 FROM stats_retention WHERE platform = ? ORDER BY cohort_day DESC LIMIT 60`).bind(p).all();
    const avg = (rows, k) => { const ok = rows.filter(x => x[k] != null), n = ok.reduce((a, x) => a + x.cohort_size, 0); return n ? Math.round(ok.reduce((a, x) => a + x[k] * x.cohort_size, 0) / n * 1000) / 10 : null; };
    const cur = results.slice(0, 30), prev = results.slice(30);
    const d1 = avg(cur, 'd1'), p1 = avg(prev, 'd1');
    return { d1, d1Delta: d1 != null && p1 != null ? Math.round((d1 - p1) * 10) / 10 : null, d7: avg(cur, 'd7'), d30: avg(cur, 'd30'), rows: cur };
}

async function generatedAt(db) {
    const r = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'cron.state'`).first();
    return parse(r?.value, {}).hourlyAt || null;
}

/** 확인이 필요한 것 (지금 상태) */
async function openIssues(ctx) {
    const db = ctx.env.DB, on = await loadAlerts(db);   // 관리자 설정에서 끈 알림은 넣지 않음
    const [pay, audit, al, nav] = await db.batch([
        db.prepare(`SELECT count(*) AS n, max(verified_at) AS at FROM purchases WHERE status = 'verified' AND verified_at < ?`).bind(ctx.now - (on.unfulfilled.afterMinutes || 5) * 60000),
        db.prepare(`SELECT count(*) AS n, max(created_at) AS at, (SELECT reason FROM audit_flags WHERE status = 'open' AND risk = 'high' ORDER BY created_at DESC LIMIT 1) AS reason FROM audit_flags WHERE status = 'open' AND risk = 'high'`),
        db.prepare(`SELECT value, updated_at FROM admin_settings WHERE key = 'state.alerts'`),
        db.prepare(`SELECT (SELECT count(*) FROM error_groups WHERE status IN ('new', 'investigating')) + (SELECT count(*) FROM bug_reports WHERE status IN ('received', 'investigating', 'need_info')) AS errors,
            (SELECT count(*) FROM audit_flags WHERE status IN ('open', 'reviewing')) AS audits, (SELECT count(*) FROM refund_requests WHERE status IN ('received', 'reviewing', 'store_processing')) AS refunds`)
    ]);
    const list = [], p = pay.results[0], a = audit.results[0], spikes = on.errorSpike.on ? parse(al.results[0]?.value, {}).errorSpikes || [] : [], n = nav.results[0];
    if (p.n && on.unfulfilled.on) list.push({ kind: 'payment', title: '결제 후 상품 미지급', desc: '결제는 끝났지만 상품이 지급되지 않았습니다', badge: `${p.n}건`, at: p.at });
    for (const s of spikes) list.push({ kind: 'error', id: NO.err(s.id), title: '오류 증가', desc: `${s.title} · 최근 1시간 ${s.affected}명`, badge: '높음', at: al.results[0].updated_at });
    if (a.n && on.auditHigh.on) list.push({ kind: 'audit', title: '고위험 의심 계정', desc: a.reason, badge: `${a.n}건`, at: a.at });
    if (n.refunds) list.push({ kind: 'refund', title: '처리할 환불 요청', desc: '접수 · 검토 · 스토어 처리 중', badge: `${n.refunds}건`, at: null });
    return { list, unfulfilled: on.unfulfilled.on ? p.n : 0, navCounts: { errors: n.errors, audits: n.audits, refunds: n.refunds } };
}

async function hourly(db, day, p) {
    const hours = JSON.stringify(Array.from({ length: 24 }, (_, i) => i)), all = p === 'all';
    const [u, m] = await db.batch([
        db.prepare(`SELECT h.value AS h, sum((a.hours_mask >> h.value) & 1) AS n FROM daily_activity a, json_each(?1) h WHERE a.day = ?2 AND (?3 = 'all' OR a.platform = ?3) GROUP BY 1`).bind(hours, day, p),
        db.prepare(`SELECT ((created_at / 3600000) + 9) % 24 AS h, sum(amount_krw) AS n FROM purchases WHERE day = ?1 AND is_test = 0 AND status IN ${PAID} AND (?2 = 'all' OR platform = ?2) GROUP BY 1`).bind(day, all ? 'all' : p)
    ]);
    const fill = rows => { const o = Object.fromEntries(rows.map(r => [r.h, r.n])); return Array.from({ length: 24 }, (_, i) => o[i] || 0); };
    return { users: fill(u.results), revenue: fill(m.results) };
}

const PATHS = {   // 원장 사유 → 대시보드 경로 (설계_테이블_D1 3장)
    BATTLE_STAGE: '스테이지 클리어', BATTLE_BOSS: '스페셜맵', BATTLE_TOWER: '스페셜맵', BATTLE_SMASH: '스페셜맵', OFFLINE: '파견 · 오프라인 보상', DISPATCH_START: '파견 · 오프라인 보상', DISPATCH_COLLECT: '파견 · 오프라인 보상',
    PASS_DAILY: '결제 · 패스', IAP_GRANT: '결제 · 패스', PART_BUY: '파츠 구매 · 강화', PART_UPGRADE: '파츠 구매 · 강화', GRADE_UP: '파츠 구매 · 강화', CRAFT: '파츠 구매 · 강화',
    SKILL_UP: '연구 · 스킬 강화', MODULE_BUY: '연구 · 스킬 강화', MODULE_UP: '연구 · 스킬 강화', RESEARCH: '연구 · 스킬 강화', CHAR_UNLOCK: '별 사용', TRAIT: '별 사용', SKIN: '별 사용',
    LINK_REWARD: '연동 · 튜토리얼 보상', TUTORIAL: '연동 · 튜토리얼 보상', PET_UP: '펫 강화', STAMINA_BUY: '피로도 충전',
    ADMIN_GRANT: '운영 지급 · 회수', ADMIN_RECLAIM: '운영 지급 · 회수', REFUND_RECLAIM: '운영 지급 · 회수'
};

export function register(router) {
    router.add('GET', '/admin/v1/me', async ctx => ({ ...ctx.admin, environment: ctx.env.ENVIRONMENT }));

    router.add('GET', '/admin/v1/notifications', async ctx => {
        const i = await openIssues(ctx);
        return { items: i.list, navCounts: i.navCounts };
    });

    router.add('GET', '/admin/v1/overview', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), db = ctx.env.DB;
        const [k, ret, issues, top, at] = await Promise.all([mainKpis(ctx, r, p), retentionSummary(db, p, ctx.now), openIssues(ctx),
            db.prepare(`SELECT u.user_no, u.nickname, u.status, u.last_seen_at, sum(p.amount_krw - CASE WHEN p.status = 'refunded' THEN p.refund_amount_krw ELSE 0 END) AS net, count(*) AS n
                FROM purchases p JOIN users u ON u.id = p.user_id WHERE p.day BETWEEN ?1 AND ?2 AND p.is_test = 0 AND p.status IN ${PAID} AND (?3 = 'all' OR p.platform = ?3)
                GROUP BY u.user_no ORDER BY net DESC, n DESC LIMIT 5`).bind(r.from, r.to, p).all(), generatedAt(db)]);
        const { dau, rev } = k._;
        delete k._;
        let trend;
        if (r.n === 1) {
            const [cur, prev] = await Promise.all([hourly(db, r.to, p), hourly(db, r.prevTo, p)]);
            const upto = Math.floor(((ctx.now + 9 * 3600000) % 86400000) / 3600000) + 1, labels = Array.from({ length: 24 }, (_, i) => `${i}시`);
            trend = Object.fromEntries(['users', 'revenue'].map(m => [m, { labels, current: cur[m].slice(0, upto), previous: prev[m] }]));
        } else {
            const labels = r.days;
            trend = { users: { labels, current: series(dau, r.days), previous: series(dau, r.prevDays) }, revenue: { labels, current: series(rev, r.days), previous: series(rev, r.prevDays) } };
        }
        return { range: rangeView(r), generatedAt: at, kpis: k, trend, retention: { d1: ret.d1, d1Delta: ret.d1Delta, d7: ret.d7, d30: ret.d30 },
            topPayers: top.results.map((u, i) => ({ rank: i + 1, ...userRef(u), net: u.net, count: u.n, status: u.status, lastSeenAt: u.last_seen_at })), issues: issues.list, alert: { unfulfilled: issues.unfulfilled } };
    });

    router.add('GET', '/admin/v1/economy', async ctx => {
        const r = rangeOf(ctx), p = platformOf(ctx), db = ctx.env.DB;
        const cur = ctx.url.searchParams.get('currency') || 'dark_matter';
        if (!['dark_matter', 'shards', 'cores', 'stones', 'spent_stars'].includes(cur)) return { rows: [] };
        const [e, s, at] = await Promise.all([
            db.prepare(`SELECT day >= ?1 AS cur, direction, reason, is_paid, sum(amount) AS n, sum(tx_count) AS tx FROM stats_economy_daily WHERE day BETWEEN ?2 AND ?3 AND currency = ?4 AND (?5 = 'all' OR platform = ?5) GROUP BY 1, 2, 3, 4`)
                .bind(r.from, r.prevFrom, r.to, cur, p).all(),
            db.prepare(`SELECT count(*) AS n FROM audit_flags WHERE rule LIKE 'economy.%' AND created_at >= ? AND created_at < ?`).bind(r.t0, r.t1).first(), generatedAt(db)]);
        const tot = (c, d) => e.results.filter(x => x.cur === c && x.direction === d).reduce((n, x) => n + x.n, 0);
        const earned = tot(1, 'earn'), spent = tot(1, 'spend'), pe = tot(0, 'earn'), ps = tot(0, 'spend');
        const g = new Map();
        for (const x of e.results) {
            if (x.cur !== 1) continue;
            const path = PATHS[x.reason] || '기타', key = `${x.direction}|${path}|${x.is_paid}`, had = g.get(key) || { direction: x.direction, path, paid: !!x.is_paid, amount: 0, count: 0 };
            had.amount += x.n; had.count += x.tx; g.set(key, had);
        }
        const rows = [...g.values()].map(x => ({ ...x, sharePct: Math.round(x.amount / ((x.direction === 'earn' ? earned : spent) || 1) * 1000) / 10 })).sort((a, b) => a.direction.localeCompare(b.direction) || b.amount - a.amount);
        const ratio = earned ? Math.round(spent / earned * 1000) / 10 : null, pr = pe ? ps / pe * 100 : null;
        return { range: rangeView(r), generatedAt: at, currency: cur, kpis: { earned: { value: earned, deltaPct: deltaPct(earned, pe) }, spent: { value: spent, deltaPct: deltaPct(spent, ps) },
            spendRatio: { value: ratio, deltaPoint: ratio != null && pr != null ? Math.round((ratio - pr) * 10) / 10 : null }, suspicious: { value: s.n } }, rows };
    });

    router.add('GET', '/admin/v1/retention', async ctx => {
        const s = await retentionSummary(ctx.env.DB, platformOf(ctx), ctx.now), pct = v => (v == null ? null : Math.round(v * 1000) / 10);
        return { summary: { d1: s.d1, d7: s.d7, d30: s.d30 }, cohorts: s.rows.map(c => ({ day: c.cohort_day, size: c.cohort_size, d1: pct(c.d1), d7: pct(c.d7), d30: pct(c.d30) })) };
    });
}
