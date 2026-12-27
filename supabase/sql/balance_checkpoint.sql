-- 주간 잔고 스냅샷 (D-164) — 매주 월요일 00:30 KST, 하루 Cron에서. 지난 7일 안에 상태가 바뀐 유저만.
-- 바인딩: ?1 = 이번 주 월요일 'YYYY-MM-DD', ?2 = 지금(ms), ?3 = 7일 전(ms)
INSERT INTO balance_checkpoints (user_id, week, balances, battle_cursor, ledger_cursor, created_at)
SELECT s.user_id, ?1,
       jsonb_build_object('dark_matter', s.dark_matter, 'shards', s.shards, 'cores', s.cores, 'stones', s.stones,
                   'spent_stars', s.spent_stars, 'star_count', s.star_count),
       (SELECT coalesce(max(id), 0) FROM battle_logs),
       (SELECT coalesce(max(id), 0) FROM asset_ledger),
       ?2
  FROM user_state s
 WHERE s.updated_at >= ?3
ON CONFLICT DO NOTHING;
