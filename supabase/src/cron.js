/* 자동 작업 (설계_테이블_D1 5장, D-185) — 예약은 10분마다 하나만 쓰고(무료 플랜은 계정 전체 5개), 여기서 할 일을 고름
     매번   미지급 결제 · 오류 급증 · 고위험 감사 → admin_settings['state.alerts'] (대시보드 알림)
     1시간  새 판 · 원장 행만 읽어 stats_economy_daily에 더함 + stats_daily(오늘 · 어제)
     하루   한국 00:30 뒤 첫 실행: stats_retention · 잔고 검사 · 월요일 주의 첫 실행이면 잔고 스냅샷 · 오래된 기록 정리
   집계는 모두 SQL 한두 문장으로 DB 안에서 (Worker CPU 10ms 한도). 한 번에 한 가지 큰 일만 함. 놓친 실행은 다음 실행이 이어서 함. */
import verifySql from '../sql/balance_verify.sql';
import checkpointSql from '../sql/balance_checkpoint.sql';
import { kstDayKey, kstWeekKey } from '../../js/engine_v2/kstTime_v2.js';
import { recordServerError } from './lib/logs.js';
import { archiveStep, prune } from './archive.js';
import { backupStep } from './backup.js';

const MIN = 60000, HOUR = 3600000, DAY = 86400000;
const CHUNK = 20000;        // 한 번에 집계할 원장 행 (id 범위)
const dayStart = day => Date.parse(`${day}T00:00:00+09:00`);

async function setting(db, key, fallback) {
    const r = await db.prepare('SELECT value FROM admin_settings WHERE key = ?').bind(key).first();
    try { return { ...fallback, ...JSON.parse(r.value) }; } catch (e) { return { ...fallback }; }
}
const saveStmt = (db, key, value, now) => db.prepare(`INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES (?1, ?2, 'system', ?3)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = 'system', updated_at = excluded.updated_at WHERE admin_settings.value <> excluded.value`).bind(key, JSON.stringify(value), now);

/** 쓰는 중인 판 · 원장 기록이 끝나길 잠깐 기다림 (batch 맨 앞에) — 번호(id)는 먼저 받고 늦게 저장된 기록이 있으면
 *  '마지막 id' 커서가 그 기록을 영영 건너뛰므로, 마지막 id를 읽는 아주 짧은 순간만 새 쓰기를 멈춤. 3초 안에 못 잡으면 다음 실행에서 */
const quiet = db => [db.prepare(`SET LOCAL lock_timeout = '3s'`), db.prepare('LOCK TABLE battle_logs, asset_ledger IN SHARE MODE')];

/** 확인이 필요한 것 (바뀌었을 때만 씀) */
export async function alerts(db, now) {
    const [spike, pay, audit] = await Promise.all([setting(db, 'alert.error_spike', { on: true, minAffected: 20 }), setting(db, 'alert.unfulfilled', { on: true, afterMinutes: 5 }), setting(db, 'alert.audit_high', { on: true })]);
    const [u, a, e] = await db.batch([
        db.prepare(`SELECT count(*) AS n FROM purchases WHERE status = 'verified' AND is_test = 0 AND verified_at < ?`).bind(now - pay.afterMinutes * MIN),
        db.prepare(`SELECT count(*) AS n FROM audit_flags WHERE status = 'open' AND risk = 'high'`),
        // 최근 1시간에 새로 걸린 기기가 기준 이상이고 그 앞 1시간의 2배가 넘는 묶음
        db.prepare(`SELECT g.id, g.title, count(*) FILTER (WHERE i.first_at >= ?1) AS now_n, count(*) FILTER (WHERE i.first_at < ?1) AS prev_n FROM error_groups g JOIN error_group_installs i ON i.group_id = g.id
            WHERE g.last_seen_at >= ?1 AND g.status IN ('new', 'investigating') AND i.first_at >= ?2 GROUP BY g.id HAVING count(*) FILTER (WHERE i.first_at >= ?1) >= ?3 AND count(*) FILTER (WHERE i.first_at >= ?1) > count(*) FILTER (WHERE i.first_at < ?1) * 2 ORDER BY now_n DESC LIMIT 5`).bind(now - HOUR, now - 2 * HOUR, spike.minAffected)
    ]);
    const value = { unfulfilled: pay.on ? u.results[0].n : 0, auditHigh: audit.on ? a.results[0].n : 0, errorSpikes: spike.on ? e.results.map(r => ({ id: r.id, title: r.title, affected: r.now_n })) : [] };
    await saveStmt(db, 'state.alerts', value, now).run();
    return value;
}

/** 원장 · 판 기록의 새 행을 경제 표에 더함 (커서와 같은 batch → 두 번 더해지지 않음) */
export async function economy(db, now) {
    const cur = await setting(db, 'cron.cursor', { battle_logs: 0, asset_ledger: 0 });
    const max = (await db.batch([...quiet(db), db.prepare('SELECT (SELECT coalesce(max(id), 0) FROM battle_logs) AS b, (SELECT coalesce(max(id), 0) FROM asset_ledger) AS l')])).at(-1).results[0];
    const next = { battle_logs: Math.min(max.b, cur.battle_logs + CHUNK), asset_ledger: Math.min(max.l, cur.asset_ledger + CHUNK) };
    if (next.battle_logs === cur.battle_logs && next.asset_ledger === cur.asset_ledger) return { rows: 0, more: false };
    const add = `ON CONFLICT(day, platform, currency, direction, reason, is_paid) DO UPDATE SET amount = s.amount + excluded.amount, tx_count = s.tx_count + excluded.tx_count, updated_at = excluded.updated_at`;
    const into = 'INSERT INTO stats_economy_daily AS s (day, platform, currency, direction, reason, is_paid, amount, tx_count, updated_at)';
    // 별 수는 재화 흐름이 아니라서 빼고, MIGRATION(연동 때 옮긴 기준값)도 획득으로 치지 않음
    const flow = `CASE WHEN j.value::bigint > 0 THEN 'earn' ELSE 'spend' END`;
    await db.batch([
        db.prepare(`${into} SELECT t.day, coalesce(t.platform, 'web'), j.key, ${flow}, 'BATTLE_' || upper(t.mode), 0, sum(abs(j.value::bigint)), count(*), ?1
            FROM battle_logs t, jsonb_each_text(t.currency_delta) j WHERE t.id > ?2 AND t.id <= ?3 AND j.value::bigint <> 0 AND j.key <> 'star_count' GROUP BY 1, 2, 3, 4, 5 ${add}`).bind(now, cur.battle_logs, next.battle_logs),
        db.prepare(`${into} SELECT t.day, coalesce(t.platform, 'web'), j.key, ${flow}, t.action, t.is_paid, sum(abs(j.value::bigint)), count(*), ?1
            FROM asset_ledger t, jsonb_each_text(t.currency_delta) j WHERE t.id > ?2 AND t.id <= ?3 AND t.action NOT IN ('SAVE_SYNC', 'MIGRATION', 'ADMIN_RESTORE') AND j.value::bigint <> 0 AND j.key <> 'star_count' GROUP BY 1, 2, 3, 4, 5, 6 ${add}`)
            .bind(now, cur.asset_ledger, next.asset_ledger),
        // 저장 올리기: 소모 경로마다 나눠서 (detail.totals = { '경로:재화': 양 }, 별은 spent_stars)
        db.prepare(`${into} SELECT t.day, coalesce(t.platform, 'web'), CASE split_part(j.key, ':', 2) WHEN 'stars' THEN 'spent_stars' ELSE split_part(j.key, ':', 2) END,
                'spend', split_part(j.key, ':', 1), 0, sum(j.value::bigint), count(*), ?1
            FROM asset_ledger t, json_each_text(t.detail -> 'totals') j WHERE t.id > ?2 AND t.id <= ?3 AND t.action = 'SAVE_SYNC' AND j.value::bigint > 0 GROUP BY 1, 2, 3, 5 ${add}`).bind(now, cur.asset_ledger, next.asset_ledger),
        saveStmt(db, 'cron.cursor', next, now)
    ]);
    return { rows: next.battle_logs - cur.battle_logs + next.asset_ledger - cur.asset_ledger, more: next.battle_logs < max.b || next.asset_ledger < max.l };
}

/** 하루 지표 (플랫폼마다 + 'all'). 값이 그대로면 쓰지 않음 */
export async function daily(db, now, day) {
    const put = `ON CONFLICT(day, platform, metric) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at WHERE stats_daily.value <> excluded.value`;
    /** src: (platform, m1, m2 …)를 돌려주는 SELECT → 지표마다 한 행씩, 플랫폼별 + 전체 */
    const metrics = (src, names) => {
        const vals = names.map((n, i) => `(${i}, '${n}')`).join(', '), pick = names.map((n, i) => `WHEN ${i} THEN ${n}`).join(' ');
        return `INSERT INTO stats_daily (day, platform, metric, value, updated_at)
            WITH s AS (${src}), r AS (SELECT * FROM s UNION ALL SELECT 'all', ${names.map(n => `coalesce(sum(${n}), 0)`).join(', ')} FROM s), k(i, name) AS (VALUES ${vals})
            SELECT ?1, r.platform, k.name, coalesce(CASE k.i ${pick} END, 0), ?2 FROM r, k WHERE true ${put}`;
    };
    const t0 = dayStart(day), t1 = t0 + DAY;
    await db.batch([
        db.prepare(metrics(`SELECT platform, count(*) AS dau, count(*) FILTER (WHERE user_id IS NOT NULL) AS dau_linked, sum(sessions) AS sessions, sum(play_sec) AS play_sec, sum(fatal_sessions) AS fatal_sessions,
            sum(error_count) AS error_events, count(*) FILTER (WHERE error_count > 0) AS error_users FROM daily_activity WHERE day = ?1 GROUP BY platform`, ['dau', 'dau_linked', 'sessions', 'play_sec', 'fatal_sessions', 'error_events', 'error_users'])).bind(day, now),
        db.prepare(metrics('SELECT platform, count(*) AS new_users FROM installs WHERE first_day = ?1 GROUP BY platform', ['new_users'])).bind(day, now),
        db.prepare(metrics(`SELECT coalesce(platform, 'web') AS platform, count(*) AS new_accounts FROM users WHERE created_at >= ?3 AND created_at < ?4 GROUP BY 1`, ['new_accounts'])).bind(day, now, t0, t1),
        db.prepare(metrics(`SELECT platform, sum(amount_krw) AS revenue_krw, count(DISTINCT user_id) AS payers, count(*) AS purchases FROM purchases
            WHERE day = ?1 AND is_test = 0 AND status IN ('verified', 'fulfilled', 'refunded') GROUP BY platform`, ['revenue_krw', 'payers', 'purchases'])).bind(day, now),
        db.prepare(metrics(`SELECT platform, sum(refund_amount_krw) AS refund_krw FROM purchases WHERE status = 'refunded' AND is_test = 0 AND refunded_at >= ?3 AND refunded_at < ?4 GROUP BY platform`, ['refund_krw'])).bind(day, now, t0, t1)
    ]);
}

/** 가입일(첫 실행일)별 D1 · D7 · D30 — 그날이 아직 안 끝났으면 NULL('집계 중') */
export async function retention(db, now) {
    const today = kstDayKey(now), from = kstDayKey(now - 31 * DAY);
    const rate = n => `CASE WHEN c.first_day + ${n} < ?1::date THEN round(1.0 * count(*) FILTER (WHERE EXISTS (SELECT 1 FROM daily_activity a WHERE a.day = c.first_day + ${n} AND a.install_id = c.install_id)) / count(*), 4) END`;
    await db.prepare(`INSERT INTO stats_retention AS t (cohort_day, platform, cohort_size, d1, d7, d30, updated_at)
        WITH c AS (SELECT first_day, install_id, platform FROM installs WHERE first_day >= ?2 AND first_day < ?1 UNION ALL SELECT first_day, install_id, 'all' FROM installs WHERE first_day >= ?2 AND first_day < ?1)
        SELECT first_day, platform, count(*), ${rate(1)}, ${rate(7)}, ${rate(30)}, ?3 FROM c GROUP BY first_day, platform
        ON CONFLICT(cohort_day, platform) DO UPDATE SET cohort_size = excluded.cohort_size, d1 = excluded.d1, d7 = excluded.d7, d30 = excluded.d30, updated_at = excluded.updated_at
            WHERE (t.cohort_size, t.d1, t.d7, t.d30) IS DISTINCT FROM (excluded.cohort_size, excluded.d1, excluded.d7, excluded.d30)`).bind(today, from, now).run();
}

/** 잔고 검사: 마지막 스냅샷 + 그 뒤 증감 ≠ 지금 잔고 → 감사 (같은 유저가 이미 열려 있으면 안 씀). 그 뒤 새 주면 스냅샷 */
export async function balances(db, now) {
    const { results } = await db.prepare(verifySql).bind(now - 25 * HOUR).all();
    const bad = results.slice(0, 30);
    if (bad.length) {
        await db.batch(bad.map(r => db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
            SELECT ?1, 'economy.balance_mismatch.v1', '스냅샷과 기록을 더한 값이 지금 잔고와 다름', 'high', ?2, ?3, ?4, ?5, 'balance', ?6, ?7, ?8
             WHERE NOT EXISTS (SELECT 1 FROM audit_flags WHERE user_id = ?1 AND rule = 'economy.balance_mismatch.v1' AND ref_id = ?6)`)
            .bind(r.user_id, `지금 ${r.actual} ${r.currency}`, `계산 ${r.expected}`, r.actual, r.expected, `${r.week}:${r.currency}`, now, kstDayKey(now))));
    }
    const week = kstWeekKey(now), cp = await setting(db, 'cron.checkpoint', { lastWeek: null });
    if (cp.lastWeek !== week) {
        await db.batch([...quiet(db), db.prepare(checkpointSql).bind(week, now, now - 7 * DAY), saveStmt(db, 'cron.checkpoint', { lastWeek: week }, now)]);
        return { mismatched: results.length, checkpoint: week };
    }
    return { mismatched: results.length };
}

/** 보관 기간이 지난 것 정리 (한 번에 표마다 2,000행까지 — 하루 쓰기 한도를 다 쓰지 않게).
 *  판 기록 · 습득 내역은 주별 파일로 저장된 것만 (D-192) */
export async function cleanup(db, now) {
    const old = n => now - n * DAY, LIMIT = 2000;
    const byId = (table, where) => `DELETE FROM ${table} WHERE id IN (SELECT id FROM ${table} WHERE ${where} LIMIT ${LIMIT})`;
    const stmts = [
        db.prepare(byId('error_events', 'created_at < ?')).bind(old(30)),
        db.prepare(byId('save_snapshots', 'expires_at < ?')).bind(now),
        db.prepare(`DELETE FROM daily_activity WHERE day < ?`).bind(kstDayKey(old(400))),
        db.prepare(`DELETE FROM balance_checkpoints WHERE week < ?`).bind(kstWeekKey(old(56))),
        db.prepare(`DELETE FROM rate_limits WHERE minute < ?`).bind(Math.floor(now / MIN) - 60),
        db.prepare(`DELETE FROM idempotency_keys WHERE created_at < ?`).bind(old(7))
    ];
    const res = await db.batch(stmts);
    return res.reduce((n, r) => n + (r.meta?.changes || 0), 0) + await prune(db, now);   // 판 기록 · 습득 내역: 파일로 저장된 것만 (archive.js)
}

/** 이번에 할 일 고르기: 하루 일 > 1시간 일 > 알림만. force(검사용) = 'hourly' | 'daily' */
export async function runCron(env, now = Date.now(), force = null) {
    const db = env.DB, day = kstDayKey(now), st = await setting(db, 'cron.state', { hourlyAt: 0, day: null, step: 0 });
    const done = [];
    const step = async (name, fn) => {
        try { const r = await fn(); done.push({ name, ...(r && typeof r === 'object' ? r : r == null ? {} : { n: r }) }); return true; } catch (e) {
            console.error('[cron]', name, e && e.stack || e);
            done.push({ name, error: String(e && e.message).slice(0, 200) });
            await recordServerError({ env, now, day, endpoint: `cron/${name}`, platform: null, appVersion: null, installId: null, user: null }, e);
            return false;
        }
    };
    const next = { ...st };
    if (force === 'daily' || (!force && st.day !== day && now >= dayStart(day) + 30 * MIN)) {
        // 하루 일은 네 번의 실행에 나눔 (실행마다 CPU 10ms · 쿼리 50개)
        const jobs = [['daily', () => daily(db, now, kstDayKey(now - DAY))], ['retention', () => retention(db, now)], ['balances', () => balances(db, now)], ['cleanup', () => cleanup(db, now)]];
        for (const [i, [name, fn]] of jobs.entries()) {
            if (!force && i !== st.step) continue;
            await step(name, fn);
        }
        next.step = force ? 0 : st.step + 1;
        if (force || next.step >= jobs.length) {
            next.step = 0; next.day = day;
            await db.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, memo, created_at) VALUES ('system', 'cron.daily', 'day', ?, '하루 집계 완료', ?)`).bind(day, now).run();
        }
    } else if (force === 'hourly' || (!force && now - st.hourlyAt >= HOUR - MIN)) {
        const eco = await step('economy', () => economy(db, now));
        await step('daily', () => daily(db, now, day));
        if (eco && !done[0].more) next.hourlyAt = now;   // 밀린 행이 남았으면 10분 뒤 이어서
    }
    else {   // 다른 큰 일이 없을 때: 끝난 주의 기록을 파일로 → 없으면 오늘 백업
        let busy = null;
        await step('archive', async () => (busy = await archiveStep(env, now)));
        if (!busy) await step('backup', () => backupStep(env, now));
    }
    await step('alerts', () => alerts(db, now));
    if (JSON.stringify(next) !== JSON.stringify(st)) await saveStmt(db, 'cron.state', next, now).run();
    return done;
}
