/* 관리자 화면 검사용 기록 (test_step9 · browser_admin.py 공통): 유저 4 · 결제 6 · 환불 요청 3 · 오류 · 제보 · 감사 · 집계
   node tests/worker/admin_seed.mjs → SQL 출력 */
import { createHash } from 'node:crypto';
import { kstDayKey } from '../../../js/engine_v2/kstTime_v2.js';

export const SETUP_CODE = 'test-setup-code-0123456789abcdef';
export function seedSql(now = Date.now()) {
    const D = 86400000, H = 3600000, day = n => kstDayKey(now - n * D), at = n => now - n * D, out = [];
    const q = v => (v == null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`);
    const ins = (t, o) => out.push(`INSERT INTO ${t} (${Object.keys(o).join(', ')}) VALUES (${Object.values(o).map(q).join(', ')})`);
    const user = (n, nickname, x = {}) => {
        ins('users', { user_no: n, id: `u${n}`, nickname, platform: 'web', app_version: '0.2.4', progress_rank: 0, progress_label: '2-3 · 노말', created_at: at(10), last_login_at: at(1), last_seen_at: at(0) - H, updated_at: at(1), ...x });
        ins('user_state', { user_id: `u${n}`, dark_matter: 1000 * n, shards: 5, cores: 3, stones: 2, star_count: 12, spent_stars: 4, created_at: at(10), updated_at: at(0) });
        ins('auth_identities', { provider: 'google', provider_sub: `g${n}`, user_id: `u${n}`, email: `player${n}@example.com`, email_verified: 1, linked_at: at(10), last_used_at: at(0) });
    };
    user(1, '빠른여우', { platform: 'android', paid_total_krw: 15400, purchase_count: 2, has_no_ads: 1, pass_until: at(1) + 7 * D });
    user(2, "<img src=x onerror=alert(1)>".slice(0, 16));   // 유저가 쓴 글이 화면에서 태그로 살아나면 안 됨
    user(3, "=1+1 '작은", { paid_total_krw: 3300, purchase_count: 1 });
    user(4, '100%확률');
    const buy = (id, u, product, amount, x = {}) => ins('purchases', { id, user_id: `u${u}`, platform: 'web', store: 'google_play', product_id: product, order_id: `GPA.${id}`, amount_krw: amount, status: 'fulfilled', is_test: 0, verified_at: at(1), fulfilled_at: at(1), fulfill_attempts: 1, created_at: at(1), updated_at: at(1), day: day(1), ...x });
    buy(1, 1, 'remove_ads_forever', 9900, { platform: 'android' });
    buy(2, 1, 'weekly_pass_7d', 5500, { platform: 'android' });
    buy(3, 3, 'supply_small', 3300);
    buy(4, 4, 'supply_small', 3300, { status: 'verified', fulfilled_at: null, fulfill_attempts: 2, last_error: '지급 실패', created_at: at(0) - H, verified_at: at(0) - H, day: kstDayKey(now - H) });
    buy(5, 2, 'supply_medium', 7700, { store: 'mock', is_test: 1 });
    buy(6, 3, 'supply_small', 3300, { status: 'refunded', created_at: at(9), verified_at: at(9), fulfilled_at: at(9), refunded_at: at(2), refund_amount_krw: 3300, refund_source: 'store', reclaim_state: 'none', day: day(9) });
    const ref = (id, p, u, x = {}) => ins('refund_requests', { id, purchase_id: p, user_id: `u${u}`, reason: 'mistake', message: '실수로 샀어요 <b>환불</b>', status: 'received', created_at: at(0) - H, updated_at: at(0) - H, ...x });
    ref(1, 1, 1); ref(2, 4, 4, { reason: 'not_received', usage_state: 'none_granted' }); ref(3, 5, 2, { created_at: at(40), updated_at: at(40) });   // 40일 전이지만 안 끝난 요청
    ins('error_groups', { id: 1, fingerprint: 'f1', source: 'client', code: 'CLIENT_ERROR', title: "Cannot read 'x'", severity: 'high', event_count: 40, affected_count: 25, last_platform: 'web', last_version: '0.2.4', first_seen_at: at(3), last_seen_at: at(0) - H });
    ins('error_groups', { id: 2, fingerprint: 'f2', source: 'server', code: 'SERVER_ERROR', title: '옛 오류', event_count: 1, affected_count: 1, last_platform: 'web', first_seen_at: at(60), last_seen_at: at(50) });
    ins('error_events', { group_id: 1, install_id: 'i1', platform: 'web', app_version: '0.2.4', device: 'Chrome', message: "Cannot read 'x'", stack: 'at tick (battle_v2.js:1:2)', context: '{"screen":"battle"}', created_at: at(0) - H, day: day(0) });
    ins('bug_reports', { id: 1, user_id: 'u1', install_id: 'i1', title: '버튼이 안 눌려요', description: '<script>alert(1)</script> 상점에서', steps: '["상점 열기","누르기"]', platform: 'web', device: 'Chrome', app_version: '0.2.4', related_error_id: 1, created_at: at(0) - H, updated_at: at(0) - H });
    ins('bug_reports', { id: 2, install_id: 'install-abc123', title: '게스트 제보', description: '소리가 안 나요', platform: 'android', created_at: at(0) - 2 * H, updated_at: at(0) - 2 * H });
    const flag = (id, u, x = {}) => ins('audit_flags', { id, user_id: `u${u}`, rule: 'battle.too_fast.v1', reason: '판을 너무 빨리 끝냄', risk: 'high', observed: '3초', expected: '20초 이상', created_at: at(0) - H, day: day(0), ...x });
    flag(1, 3); flag(2, 4, { risk: 'medium', rule: 'economy.dm_cap.v1', reason: '전투 DM이 상한을 넘음' }); flag(3, 1, { status: 'normal', reviewer: 'x@y.z', reviewed_at: at(20), created_at: at(20), day: day(20) });
    const key = (n, t) => `${Math.floor(t).toString(16).padStart(12, '0').replace(/^(.{8})(.{4})$/, '$1-$2')}-7000-8000-${String(n).padStart(12, '0')}`;
    ins('battle_logs', { user_id: 'u1', request_key: key(1, at(0) - 3 * H), mode: 'stage', stage_id: '2-3', difficulty: 'normal', result: 'win', clear_time_ms: 61000, currency_delta: '{"dark_matter":300,"cores":1}', items: '[{"type":"part","id":"cannon","op":"add"}]', created_at: at(0) - 3 * H, day: day(0) });
    ins('asset_ledger', { user_id: 'u1', request_key: key(2, at(0) - 2 * H), action: 'SAVE_SYNC', source: 'save_sync', currency_delta: '{"dark_matter":-120}', detail: '{"totals":{"PART_UPGRADE:dark_matter":120}}', created_at: at(0) - 2 * H, day: day(0) });
    ins('asset_ledger', { user_id: 'u1', request_key: key(3, at(1)), action: 'IAP_GRANT', source: 'store', is_paid: 1, currency_delta: '{"shards":30}', created_at: at(1), day: day(1) });
    for (let n = 0; n < 40; n++) {
        for (const p of ['all', 'web']) {
            if (n > 0) { ins('stats_daily', { day: day(n), platform: p, metric: 'dau', value: 60 - n, updated_at: now }); ins('stats_daily', { day: day(n), platform: p, metric: 'new_users', value: 4, updated_at: now }); }
            if (n > 0 && n < 32) ins('stats_retention', { cohort_day: day(n), platform: p, cohort_size: 10, d1: n > 1 ? 0.4 : null, d7: n > 7 ? 0.2 : null, d30: n > 30 ? 0.1 : null, updated_at: now });
        }
    }
    for (let i = 1; i <= 66; i++) ins('installs', { install_id: `i${i}`, first_seen_at: at(0), first_day: i <= 6 ? day(0) : day(5), platform: 'web', last_seen_at: at(0) });
    for (let i = 1; i <= 66; i++) ins('daily_activity', { day: day(0), install_id: `i${i}`, platform: 'web', sessions: 2, hours_mask: i % 2 ? 1 : 3, fatal_sessions: i <= 2 ? 1 : 0, error_count: i <= 3 ? 2 : 0, first_at: at(0), last_at: at(0) });
    const eco = (n, direction, reason, amount, x = {}) => { ins("stats_economy_daily", { day: day(n), platform: "web", currency: 'dark_matter', direction, reason, is_paid: 0, amount, tx_count: 5, updated_at: now, ...x }); };
    eco(0, 'earn', 'BATTLE_STAGE', 6000); eco(1, 'earn', 'BATTLE_BOSS', 2000); eco(1, 'earn', 'BATTLE_TOWER', 1000); eco(1, 'earn', 'IAP_GRANT', 1000, { is_paid: 1 }); eco(1, 'spend', 'PART_UPGRADE', 5000); eco(8, 'earn', 'BATTLE_STAGE', 5000);
    ins('admins', { email: 'local-admin@localhost', name: '홍길동', role: 'owner', created_at: now, setup_hash: createHash('sha256').update(SETUP_CODE).digest('hex'), setup_expires_at: now + 24 * H });
    out.push(`INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES ('state.alerts', '{"errorSpikes":[{"id":1,"title":"Cannot read ''x''","affected":25}]}', 'system', ${now}), ('cron.state', '{"hourlyAt":${now}}', 'system', ${now}) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
    return out.join(';\n') + ';';
}
if (process.argv[1]?.endsWith('admin_seed.mjs')) console.log(seedSql());
