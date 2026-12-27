-- 잔고 검사 (D-164) — 매일 00:30 KST 하루 Cron. 어제 상태가 바뀐 유저만:
--   마지막 스냅샷 잔고 + 그 뒤 판 보상·원장 증감 합 = 지금 잔고 인지 확인하고, 다른 것만 돌려줌 → Worker가 audit_flags(economy.balance_mismatch.v1)
-- 바인딩: ?1 = 검사 시작 시각(ms) — 이 뒤에 상태가 바뀐 유저만
WITH active AS (
    SELECT user_id FROM user_state WHERE updated_at >= ?1
), cp AS (
    SELECT c.user_id, c.week, c.balances, c.battle_cursor, c.ledger_cursor
      FROM balance_checkpoints c JOIN active a ON a.user_id = c.user_id
     WHERE c.week = (SELECT max(c2.week) FROM balance_checkpoints c2 WHERE c2.user_id = c.user_id)
), deltas AS (
    SELECT b.user_id, b.currency_delta AS d FROM battle_logs b JOIN cp ON cp.user_id = b.user_id AND b.id > cp.battle_cursor
    UNION ALL
    SELECT l.user_id, l.currency_delta FROM asset_ledger l JOIN cp ON cp.user_id = l.user_id AND l.id > cp.ledger_cursor
), sums AS (
    SELECT x.user_id, j.key AS currency, sum(j.value) AS amount
      FROM deltas x, json_each(x.d) j GROUP BY x.user_id, j.key
), k AS (   -- D1은 UNION ALL을 5개까지만 이을 수 있어 재화 목록을 행으로 폄 (12-24)
    SELECT value AS currency FROM json_each('["dark_matter","shards","cores","stones","spent_stars","star_count"]')
), cmp AS (
    SELECT cp.user_id, cp.week, k.currency,
           coalesce(json_extract(cp.balances, '$.' || k.currency), 0) + coalesce(u.amount, 0) AS expected,
           CASE k.currency WHEN 'dark_matter' THEN s.dark_matter WHEN 'shards' THEN s.shards WHEN 'cores' THEN s.cores
                           WHEN 'stones' THEN s.stones WHEN 'spent_stars' THEN s.spent_stars ELSE s.star_count END AS actual
      FROM cp JOIN k JOIN user_state s ON s.user_id = cp.user_id
      LEFT JOIN sums u ON u.user_id = cp.user_id AND u.currency = k.currency
)
SELECT user_id, week, currency, expected, actual, actual - expected AS diff
  FROM cmp WHERE actual <> expected
 ORDER BY user_id, currency;
