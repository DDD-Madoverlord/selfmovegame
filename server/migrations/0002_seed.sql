-- 기본 데이터: 상품 (js/engine_v2/shopCatalog_v2.js, CATALOG_VERSION 1과 같게) · 관리자 설정
INSERT INTO products (id, name, type, price_krw, grant_json, weekly_limit, sort_order, catalog_version, updated_at) VALUES
 ('remove_ads_forever',   '영구 광고 제거', 'permanent',  9900, '{}',                       NULL, 1, 1, 0),
 ('weekly_pass_7d',       '주간 패스',      'pass',       5500, '{"hours":168,"daily":{"dm":1500,"shards":3}}', NULL, 2, 1, 0),
 ('supply_small',         '소형 보급',      'consumable', 1500, '{"dm":3000,"shards":6}',   1,    3, 1, 0),
 ('supply_medium',        '중형 보급',      'consumable', 4400, '{"dm":9000,"shards":18}',  1,    4, 1, 0),
 ('pet_clockwork_keeper', '태엽 묘지기',    'permanent',  4400, '{"petId":"clockwork_keeper"}', NULL, 5, 1, 0);

INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES
 ('alert.error_spike',      '{"on":true,"minAffected":20}', 'system', 0),
 ('alert.unfulfilled',      '{"on":true,"afterMinutes":5}', 'system', 0),
 ('alert.audit_high',       '{"on":true}',                  'system', 0),
 ('cron.cursor',            '{"battle_logs":0,"asset_ledger":0}', 'system', 0),                -- 집계가 읽은 마지막 id
 ('budget.writes',          '{"warnAt":0.8,"limitAt":0.95,"dailyLimit":100000,"level":"normal"}', 'system', 0),  -- 쓰기 예산 보호 (D-163 ⑦)
 ('budget.requests',        '{"warnAt":0.8,"dailyLimit":100000,"level":"normal"}', 'system', 0),
 ('migration.caps',         '{"version":1}',                'system', 0),                 -- 게스트 업로드 상한 표 버전
 ('rules.save_check',       '{"version":1,"acceptClientRules":[1]}', 'system', 0),       -- 저장 검사 비용표 버전 (D-164), 받아줄 게임 규칙 버전
 ('cron.checkpoint',        '{"lastWeek":null}',            'system', 0);                 -- 주간 잔고 스냅샷
