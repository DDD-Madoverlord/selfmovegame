-- =============================================================================
-- MAD OVERLORD // Cloudflare D1 초기 스키마 (D-161 · D-162 · D-163 · D-164)
-- 설계 문서: MD/설계_테이블_D1.md · 대시보드 연결: MD/설계_대시보드_데이터.md · 한도: MD/설계_무료한도_점검.md
--
-- 규칙
--   시각   : *_at = INTEGER, UTC 밀리초 (Date.now())
--   날짜   : day / *_day = TEXT 'YYYY-MM-DD' (한국시간 KST — 하루 초기화·통계와 같은 기준)
--   참/거짓 : INTEGER 0/1
--   JSON   : TEXT + CHECK (json_valid(...))
--   updated_at은 트리거 없이 Worker가 채운다
--   D1은 BEGIN/COMMIT을 쓰지 않는다 — 원자성은 Worker의 db.batch()로
--   관리자 화면 번호(MO-·PAY-·REF-·ERR-·BUG-·AUD-)는 INTEGER id에 API가 앞자리를 붙인다
--
-- 쓰기 비용 규칙 (D-163, D1은 인덱스 갱신도 쓰기 행으로 센다 · 행 크기는 상관없다)
--   1) 자주 쓰는 표는 인덱스를 최소로: user_state 0개, battle_logs·asset_ledger는 UNIQUE(user_id, request_key) 1개
--      → 이 UNIQUE가 '중복 요청 막기'와 '유저별 최근 기록(UUIDv7 키 = 시간순)'을 같이 맡는다
--   2) 복합 기본키 표는 WITHOUT ROWID (기본키 인덱스 쓰기 1행 절약)
--   3) Cron 집계는 인덱스 대신 'id 커서'(마지막으로 읽은 id 다음부터)로 읽는다
--   4) 유저 상태(재화·성장·기록)는 한 행(user_state) — 판 1번에 이 행 1번만 고친다
-- =============================================================================

-- -----------------------------------------------------------------------------
-- A. 계정 · 기기
-- -----------------------------------------------------------------------------

-- 유저. user_no = 화면 번호(MO-000001). id = 토큰·참조에 쓰는 UUID
CREATE TABLE users (
    user_no            INTEGER PRIMARY KEY AUTOINCREMENT,
    id                 TEXT    NOT NULL UNIQUE,
    nickname           TEXT    UNIQUE CHECK (nickname IS NULL OR length(nickname) BETWEEN 2 AND 16),
    status             TEXT    NOT NULL DEFAULT 'active'
                       CHECK (status IN ('active','review','restricted','banned','deleted')),
    status_reason      TEXT,
    platform           TEXT    CHECK (platform IN ('android','ios','web')),      -- 마지막 접속 플랫폼
    app_version        TEXT,
    install_id         TEXT,                                                    -- 연동한 기기
    has_no_ads         INTEGER NOT NULL DEFAULT 0 CHECK (has_no_ads IN (0,1)),
    pass_until         INTEGER,                                                 -- 주간 패스 만료
    -- 대시보드 요약 (결제·진행도가 바뀔 때만 같은 batch에서 갱신)
    paid_total_krw     INTEGER NOT NULL DEFAULT 0 CHECK (paid_total_krw >= 0),
    refunded_total_krw INTEGER NOT NULL DEFAULT 0 CHECK (refunded_total_krw >= 0),
    purchase_count     INTEGER NOT NULL DEFAULT 0 CHECK (purchase_count >= 0),
    first_paid_at      INTEGER,
    last_paid_at       INTEGER,
    progress_rank      INTEGER NOT NULL DEFAULT 0,  -- 정렬용: 난이도순위*10000 + 구역*100 + 판
    progress_label     TEXT,                        -- 화면용: '4-B · 헬'
    created_at         INTEGER NOT NULL,
    last_login_at      INTEGER NOT NULL,
    last_seen_at       INTEGER NOT NULL,            -- 인덱스 없음, 1시간에 한 번만 갱신
    updated_at         INTEGER NOT NULL,
    deleted_at         INTEGER
);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_paid   ON users(paid_total_krw DESC);   -- 결제 때만 바뀜

-- 로그인 수단 (지금은 google만)
CREATE TABLE auth_identities (
    provider       TEXT    NOT NULL CHECK (provider IN ('google')),
    provider_sub   TEXT    NOT NULL,
    user_id        TEXT    NOT NULL REFERENCES users(id),
    email          TEXT,
    email_verified INTEGER NOT NULL DEFAULT 0 CHECK (email_verified IN (0,1)),
    linked_at      INTEGER NOT NULL,
    last_used_at   INTEGER NOT NULL,
    PRIMARY KEY (provider, provider_sub),
    UNIQUE (user_id, provider)
) WITHOUT ROWID;

-- 연동 보상 수령 기록 (구글 계정마다 1회, D-106). 계정을 지워도 남도록 users와 연결하지 않음
CREATE TABLE link_reward_claims (
    provider     TEXT    NOT NULL,
    sub_hash     TEXT    NOT NULL,               -- SHA-256(provider_sub)
    claimed_at   INTEGER NOT NULL,
    amount_dm    INTEGER NOT NULL,
    PRIMARY KEY (provider, sub_hash)
) WITHOUT ROWID;

-- 세션 (리프레시 토큰은 해시만)
CREATE TABLE auth_sessions (
    id            TEXT    PRIMARY KEY,
    user_id       TEXT    NOT NULL REFERENCES users(id),
    refresh_hash  TEXT    NOT NULL UNIQUE,
    install_id    TEXT,
    platform      TEXT    CHECK (platform IN ('android','ios','web')),
    app_version   TEXT,
    created_at    INTEGER NOT NULL,
    last_used_at  INTEGER NOT NULL,
    expires_at    INTEGER NOT NULL,
    revoked_at    INTEGER,
    revoke_reason TEXT
);
CREATE INDEX idx_sessions_user ON auth_sessions(user_id, created_at DESC);

-- 설치(기기). 게스트도 여기서 셈 → 신규 유저·유지율의 기준
CREATE TABLE installs (
    install_id     TEXT    PRIMARY KEY,           -- analytics_v2의 mo_install_id
    first_seen_at  INTEGER NOT NULL,
    first_day      TEXT    NOT NULL,              -- 가입 코호트 (KST)
    platform       TEXT    NOT NULL CHECK (platform IN ('android','ios','web')),
    first_version  TEXT,
    last_seen_at   INTEGER NOT NULL,              -- 하루 첫 활동 때만 갱신
    last_version   TEXT,
    attribution    TEXT    CHECK (attribution IS NULL OR json_valid(attribution)),
    user_id        TEXT    REFERENCES users(id),
    linked_at      INTEGER
);
CREATE INDEX idx_installs_first_day ON installs(first_day, platform);   -- 처음 넣을 때만 씀

-- 약관·개인정보·통계 동의 이력
CREATE TABLE consent_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    install_id  TEXT,
    user_id     TEXT    REFERENCES users(id),
    kind        TEXT    NOT NULL CHECK (kind IN ('terms','privacy','analytics','marketing')),
    version     TEXT    NOT NULL,
    agreed      INTEGER NOT NULL CHECK (agreed IN (0,1)),
    created_at  INTEGER NOT NULL
);

-- -----------------------------------------------------------------------------
-- B. 게임 데이터
-- -----------------------------------------------------------------------------

-- 유저 상태 한 행: 재화(제약으로 보호) + 성장·장착·시스템 JSON + 스테이지 기록 (D-163 ①)
-- 판 정산·저장·수령은 이 행을 revision 조건으로 한 번 고친다
CREATE TABLE user_state (
    user_id         TEXT    PRIMARY KEY REFERENCES users(id),
    revision        INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
    save_version    INTEGER NOT NULL DEFAULT 3,
    save_id         TEXT,
    -- 재화 (잔고 부족이면 CHECK 실패 → batch 전체 되돌림)
    dark_matter     INTEGER NOT NULL DEFAULT 2500 CHECK (dark_matter BETWEEN 0 AND 50000000),
    shards          INTEGER NOT NULL DEFAULT 0 CHECK (shards >= 0),
    cores           INTEGER NOT NULL DEFAULT 0 CHECK (cores >= 0),
    stones          INTEGER NOT NULL DEFAULT 0 CHECK (stones >= 0),       -- 승급석 (D-123)
    spent_stars     INTEGER NOT NULL DEFAULT 0 CHECK (spent_stars >= 0),
    star_count      INTEGER NOT NULL DEFAULT 0 CHECK (star_count >= 0),   -- 얻은 별 합 (stages에서 계산해 같이 저장)
    -- 선택 상태
    character_id    TEXT    NOT NULL DEFAULT 'mech',
    difficulty      TEXT    NOT NULL DEFAULT 'normal',
    selected_stage  TEXT,
    -- 묶음 JSON (저장 v3)
    stages     TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(stages)),     -- {normal:{'1-1':{stars,cleared,bestTime,losses}}, hard:{…}, …}
    equipment  TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(equipment)),  -- equipped·owned·levels·loadouts
    growth     TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(growth)),     -- grades·options·skillLevels·modules·research·traits·skins·unlockedChars·charStarRefund
    pets       TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(pets)),
    dispatch   TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(dispatch)),   -- 진행 중인 파견 (이력은 asset_ledger)
    stamina    TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(stamina)),
    offline    TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(offline)),
    special    TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(special)),    -- 보스 러시·탑·부수기
    tutorial   TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(tutorial)),
    ui         TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(ui)),         -- tips·support*
    client_saved_at INTEGER,
    created_at      INTEGER NOT NULL,
    updated_at      INTEGER NOT NULL
);

-- 판 기록 (일반 판 + 스페셜맵) = 판 보상 내역 + 핵 판별 근거 (D-163 ②③, 보강)
-- request_key = 기기가 만든 UUIDv7(시간순) → UNIQUE 하나로 중복 정산 막기 + 유저별 최근 기록 조회
CREATE TABLE battle_logs (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,         -- Cron 커서
    user_id       TEXT    NOT NULL REFERENCES users(id),
    request_key   TEXT    NOT NULL,
    mode          TEXT    NOT NULL CHECK (mode IN ('stage','boss','tower','smash')),
    stage_id      TEXT,
    step          INTEGER,                                  -- 보스 단계·탑 층
    difficulty    TEXT,
    character_id  TEXT,
    result        TEXT    NOT NULL CHECK (result IN ('win','lose','quit','timeout')),
    clear_time_ms INTEGER NOT NULL CHECK (clear_time_ms >= 0),
    kill_count    INTEGER NOT NULL DEFAULT 0,
    stars_mask    INTEGER NOT NULL DEFAULT 0,               -- 비트 0·1·2 = 요새·기지·체력50%
    new_stars     INTEGER NOT NULL DEFAULT 0,
    score         INTEGER,                                  -- 부수기 점수
    -- 핵 판별 근거
    power         INTEGER,                                  -- 판 시작 때 전투력 (서버가 장착 상태로 다시 계산)
    loadout       TEXT    CHECK (loadout IS NULL OR json_valid(loadout)),   -- {parts:[{slot,id,grade,level}], pet, support, modules}
    detail        TEXT    CHECK (detail  IS NULL OR json_valid(detail)),    -- {damageTaken, maxDps, skills:{id:n}, supportCalls, hpEndPct}
    claimed_dm    INTEGER NOT NULL DEFAULT 0,               -- 기기가 보고한 전투 중 DM
    granted_dm    INTEGER NOT NULL DEFAULT 0,               -- 서버가 인정한 DM (상한 적용 후)
    -- 보상 내역 (자산 원장과 같은 모양)
    currency_delta TEXT   NOT NULL DEFAULT '{}' CHECK (json_valid(currency_delta) AND json_type(currency_delta) = 'object'),
    items          TEXT   NOT NULL DEFAULT '[]' CHECK (json_valid(items) AND json_type(items) = 'array'),
    balances_after TEXT   CHECK (balances_after IS NULL OR json_valid(balances_after)),
    suspicious    INTEGER NOT NULL DEFAULT 0 CHECK (suspicious IN (0,1)),
    platform      TEXT,
    app_version   TEXT,
    created_at    INTEGER NOT NULL,
    day           TEXT    NOT NULL,
    UNIQUE (user_id, request_key)
);

-- 자산 원장: 판 밖의 모든 획득·소모 (재화 + 파츠·펫·모듈·외형 + 파견 이력) — 행동 1건 = 1행 (D-163)
CREATE TABLE asset_ledger (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,        -- Cron 커서
    user_id        TEXT    NOT NULL REFERENCES users(id),
    request_key    TEXT    NOT NULL,
    action         TEXT    NOT NULL,                          -- 행동 코드 (설계_테이블_D1 3장)
    source         TEXT    NOT NULL CHECK (source IN ('server','save_sync','admin','migration','store')),
    is_paid        INTEGER NOT NULL DEFAULT 0 CHECK (is_paid IN (0,1)),
    currency_delta TEXT    NOT NULL DEFAULT '{}' CHECK (json_valid(currency_delta) AND json_type(currency_delta) = 'object'),  -- 키: dark_matter·shards·cores·stones·spent_stars·star_count (user_state 컬럼과 같은 이름)
    items          TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(items) AND json_type(items) = 'array'),           -- [{type:'part',id,grade,op:'add'|'remove'|'level',from,to}]
    balances_after TEXT    CHECK (balances_after IS NULL OR json_valid(balances_after)),
    detail         TEXT    CHECK (detail IS NULL OR json_valid(detail)),   -- 파견 {character,zone,startAt,endAt} · 저장 동기화 spends[] · 연동 검사 결과
    ref_type       TEXT,                                      -- 'purchase'·'ad'·'dispatch'·'pass' …
    ref_id         TEXT,
    platform       TEXT,
    app_version    TEXT,
    created_at     INTEGER NOT NULL,
    day            TEXT    NOT NULL,
    UNIQUE (user_id, request_key)
);

-- 습득 내역 한눈에: 판 보상 + 자산 원장 (관리자 유저 상세 · 문의 대응)
CREATE VIEW asset_history AS
    SELECT user_id, request_key, created_at, day,
           'BATTLE_' || upper(mode) AS action, 'server' AS source, 0 AS is_paid,
           currency_delta, items, balances_after,
           json_object('stage', stage_id, 'step', step, 'difficulty', difficulty, 'result', result) AS detail,
           'battle' AS ref_type, CAST(id AS TEXT) AS ref_id
      FROM battle_logs
    UNION ALL
    SELECT user_id, request_key, created_at, day,
           action, source, is_paid, currency_delta, items, balances_after, detail, ref_type, ref_id
      FROM asset_ledger;

-- 주간 잔고 스냅샷 (D-164): 매주 월요일 활동한 유저의 잔고 + 그 순간의 판·원장 커서
-- 검사: 스냅샷 잔고 + (커서 뒤 판 보상·원장 증감 합) = 지금 잔고 → 다르면 감사 economy.balance_mismatch.v1
-- 판 기록 D1 보관(14일) ≥ 스냅샷 간격(7일)이라 검사에 필요한 행은 항상 D1에 있음
CREATE TABLE balance_checkpoints (
    user_id        TEXT    NOT NULL REFERENCES users(id),
    week           TEXT    NOT NULL,                 -- 그 주 월요일 (KST) 'YYYY-MM-DD'
    balances       TEXT    NOT NULL CHECK (json_valid(balances)),   -- {dark_matter, shards, cores, stones, spent_stars, star_count}
    battle_cursor  INTEGER NOT NULL,                 -- 스냅샷 때 battle_logs 최대 id
    ledger_cursor  INTEGER NOT NULL,                 -- 스냅샷 때 asset_ledger 최대 id
    created_at     INTEGER NOT NULL,
    PRIMARY KEY (user_id, week)
) WITHOUT ROWID;

-- 저장 이전 본 (기록 고르기에서 버린 쪽, 게스트 업로드 원본, 삭제 전). 문의 대응·복구용
CREATE TABLE save_snapshots (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     TEXT    REFERENCES users(id),
    reason      TEXT    NOT NULL CHECK (reason IN ('choose_record','guest_upload','sync_conflict','admin_restore','pre_delete')),
    revision    INTEGER,
    payload     TEXT    NOT NULL CHECK (json_valid(payload)),
    created_at  INTEGER NOT NULL,
    expires_at  INTEGER NOT NULL
);
CREATE INDEX idx_snapshots_user ON save_snapshots(user_id, created_at DESC);

-- 중복 요청 막기 — 판·원장에 기록이 남지 않는 드문 API용 (연동·계정 삭제·환불 요청·제보)
CREATE TABLE idempotency_keys (
    user_id      TEXT    NOT NULL,
    request_key  TEXT    NOT NULL,
    endpoint     TEXT    NOT NULL,
    response     TEXT    NOT NULL CHECK (json_valid(response)),
    created_at   INTEGER NOT NULL,
    PRIMARY KEY (user_id, request_key)
) WITHOUT ROWID;

-- -----------------------------------------------------------------------------
-- C. 상품 · 결제 · 광고 · 환불  (쓰기가 드물어 인덱스 유지)
-- -----------------------------------------------------------------------------

CREATE TABLE products (
    id               TEXT    PRIMARY KEY,                     -- shopCatalog_v2.js와 같은 id
    name             TEXT    NOT NULL,
    type             TEXT    NOT NULL CHECK (type IN ('permanent','pass','consumable')),
    price_krw        INTEGER NOT NULL CHECK (price_krw >= 0),
    play_sku         TEXT,
    grant_json       TEXT    NOT NULL DEFAULT '{}' CHECK (json_valid(grant_json)),
    weekly_limit     INTEGER,
    is_active        INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    sort_order       INTEGER NOT NULL DEFAULT 0,
    catalog_version  INTEGER NOT NULL,
    updated_at       INTEGER NOT NULL
);

-- 결제 원장. 미지급 = status 'verified'(검증은 끝났는데 지급 전)
CREATE TABLE purchases (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,      -- PAY-000001
    user_id            TEXT    REFERENCES users(id),
    platform           TEXT    NOT NULL CHECK (platform IN ('android','ios','web')),
    store              TEXT    NOT NULL CHECK (store IN ('google_play','pg','mock')),
    product_id         TEXT    NOT NULL REFERENCES products(id),
    order_id           TEXT    NOT NULL,
    token_hash         TEXT,
    amount_krw         INTEGER NOT NULL CHECK (amount_krw >= 0),
    status             TEXT    NOT NULL CHECK (status IN ('pending','verified','fulfilled','failed','refunded','canceled')),
    is_test            INTEGER NOT NULL DEFAULT 0 CHECK (is_test IN (0,1)),
    request_key        TEXT,
    verified_at        INTEGER,
    fulfilled_at       INTEGER,
    fulfill_attempts   INTEGER NOT NULL DEFAULT 0,
    last_error         TEXT,
    refunded_at        INTEGER,
    refund_amount_krw  INTEGER NOT NULL DEFAULT 0,
    refund_source      TEXT    CHECK (refund_source IN ('store','admin','pg')),
    reclaim_state      TEXT    CHECK (reclaim_state IN ('none','pending','done','partial')),
    raw                TEXT    CHECK (raw IS NULL OR json_valid(raw)),
    created_at         INTEGER NOT NULL,
    updated_at         INTEGER NOT NULL,
    day                TEXT    NOT NULL,
    UNIQUE (store, order_id)
);
CREATE INDEX idx_purchases_user    ON purchases(user_id, created_at DESC);
CREATE INDEX idx_purchases_status  ON purchases(status, created_at DESC);
CREATE INDEX idx_purchases_day     ON purchases(day, platform);

-- 주간 패스 하루 수령 (한국시간 하루 1회)
CREATE TABLE pass_claims (
    user_id      TEXT    NOT NULL REFERENCES users(id),
    day          TEXT    NOT NULL,
    purchase_id  INTEGER REFERENCES purchases(id),
    claimed_at   INTEGER NOT NULL,
    PRIMARY KEY (user_id, day)
) WITHOUT ROWID;

-- 보상형 광고. AdMob 서버 확인(SSV)이 온 것만 granted
CREATE TABLE ad_rewards (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         TEXT    NOT NULL REFERENCES users(id),
    placement       TEXT    NOT NULL,
    day             TEXT    NOT NULL,
    ssv_tx_id       TEXT    UNIQUE,
    skipped_by_pass INTEGER NOT NULL DEFAULT 0 CHECK (skipped_by_pass IN (0,1)),
    status          TEXT    NOT NULL CHECK (status IN ('pending','granted','rejected')),
    reward          TEXT    CHECK (reward IS NULL OR json_valid(reward)),
    created_at      INTEGER NOT NULL,
    granted_at      INTEGER
);
CREATE INDEX idx_ads_user_day ON ad_rewards(user_id, day, placement);

-- 환불 요청 (D-160)
CREATE TABLE refund_requests (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,           -- REF-0001
    purchase_id   INTEGER NOT NULL REFERENCES purchases(id),
    user_id       TEXT    REFERENCES users(id),
    reason        TEXT    NOT NULL CHECK (reason IN ('not_received','duplicate','cancel','mistake','other')),
    message       TEXT,
    status        TEXT    NOT NULL DEFAULT 'received'
                  CHECK (status IN ('received','reviewing','store_processing','refunded','rejected')),
    usage_state   TEXT    NOT NULL DEFAULT 'checking'
                  CHECK (usage_state IN ('none_granted','checking','unused_pending_reclaim','reclaimed','partially_used')),
    usage_note    TEXT,
    admin_note    TEXT,
    assignee      TEXT,
    created_at    INTEGER NOT NULL,
    updated_at    INTEGER NOT NULL,
    resolved_at   INTEGER
);
CREATE INDEX idx_refund_status   ON refund_requests(status, created_at DESC);
CREATE INDEX idx_refund_purchase ON refund_requests(purchase_id);

-- -----------------------------------------------------------------------------
-- D. 오류 · 제보 · 감사
-- -----------------------------------------------------------------------------

CREATE TABLE error_groups (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,         -- ERR-0001
    fingerprint     TEXT    NOT NULL UNIQUE,
    source          TEXT    NOT NULL CHECK (source IN ('client','server')),
    code            TEXT    NOT NULL,
    title           TEXT    NOT NULL,
    severity        TEXT    NOT NULL DEFAULT 'medium' CHECK (severity IN ('high','medium','low')),
    status          TEXT    NOT NULL DEFAULT 'new' CHECK (status IN ('new','investigating','resolved','ignored')),
    is_fatal        INTEGER NOT NULL DEFAULT 0 CHECK (is_fatal IN (0,1)),
    event_count     INTEGER NOT NULL DEFAULT 0,
    affected_count  INTEGER NOT NULL DEFAULT 0,
    last_platform   TEXT,
    last_version    TEXT,
    assignee        TEXT,
    note            TEXT,
    first_seen_at   INTEGER NOT NULL,
    last_seen_at    INTEGER NOT NULL
);

CREATE TABLE error_group_installs (
    group_id    INTEGER NOT NULL REFERENCES error_groups(id) ON DELETE CASCADE,
    install_id  TEXT    NOT NULL,
    first_at    INTEGER NOT NULL,
    PRIMARY KEY (group_id, install_id)
) WITHOUT ROWID;

-- 오류 표본: 묶음마다 하루 최대 5건만 (나머지는 건수만 올림)
CREATE TABLE error_events (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id     INTEGER NOT NULL REFERENCES error_groups(id) ON DELETE CASCADE,
    install_id   TEXT,
    user_id      TEXT,
    session_id   TEXT,
    platform     TEXT,
    app_version  TEXT,
    device       TEXT,
    request_id   TEXT,
    endpoint     TEXT,
    message      TEXT,
    stack        TEXT,
    context      TEXT    CHECK (context IS NULL OR json_valid(context)),
    created_at   INTEGER NOT NULL,
    day          TEXT    NOT NULL
);
CREATE INDEX idx_errev_group ON error_events(group_id, created_at DESC);

CREATE TABLE bug_reports (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,        -- BUG-0001
    user_id           TEXT    REFERENCES users(id),
    install_id        TEXT,
    title             TEXT    NOT NULL CHECK (length(title) BETWEEN 2 AND 80),
    description       TEXT    NOT NULL,
    steps             TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(steps)),
    expected          TEXT,
    actual            TEXT,
    frequency         TEXT,
    platform          TEXT,
    device            TEXT,
    app_version       TEXT,
    severity          TEXT    NOT NULL DEFAULT 'medium' CHECK (severity IN ('high','medium','low')),
    status            TEXT    NOT NULL DEFAULT 'received'
                      CHECK (status IN ('received','investigating','need_info','resolved','closed')),
    related_error_id  INTEGER REFERENCES error_groups(id) ON DELETE SET NULL,
    admin_note        TEXT,
    assignee          TEXT,
    created_at        INTEGER NOT NULL,
    updated_at        INTEGER NOT NULL
);
CREATE INDEX idx_bug_status ON bug_reports(status, created_at DESC);

-- 이상행위 감사 (규칙 목록은 설계_대시보드_데이터 3-5)
CREATE TABLE audit_flags (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,         -- AUD-0001
    user_id          TEXT    REFERENCES users(id),
    rule             TEXT    NOT NULL,
    reason           TEXT    NOT NULL,
    risk             TEXT    NOT NULL CHECK (risk IN ('high','medium','low')),
    observed         TEXT    NOT NULL,
    expected         TEXT    NOT NULL,
    observed_value   REAL,
    threshold_value  REAL,
    ref_type         TEXT,                                       -- 'battle' · 'ledger' · 'migration' …
    ref_id           TEXT,
    status           TEXT    NOT NULL DEFAULT 'open'
                     CHECK (status IN ('open','reviewing','normal','sanction_review','sanctioned')),
    reviewer         TEXT,
    review_note      TEXT,
    created_at       INTEGER NOT NULL,
    reviewed_at      INTEGER,
    day              TEXT    NOT NULL
);
CREATE INDEX idx_audit_status ON audit_flags(status, created_at DESC);
CREATE INDEX idx_audit_user   ON audit_flags(user_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- E. 통계 — 원본 이벤트는 Analytics Engine, D1에는 기기별 하루 1행 + Cron 집계표 (D-163 ⑥)
-- -----------------------------------------------------------------------------

-- 기기별 하루 활동: 세션 시작·끝에만 갱신 (세션당 최대 2행)
CREATE TABLE daily_activity (
    day            TEXT    NOT NULL,
    install_id     TEXT    NOT NULL,
    user_id        TEXT,
    platform       TEXT    NOT NULL,
    app_version    TEXT,
    sessions       INTEGER NOT NULL DEFAULT 0,
    play_sec       INTEGER NOT NULL DEFAULT 0,
    hours_mask     INTEGER NOT NULL DEFAULT 0,      -- 비트 h = KST h시에 활동
    fatal_sessions INTEGER NOT NULL DEFAULT 0,
    error_count    INTEGER NOT NULL DEFAULT 0,
    first_at       INTEGER NOT NULL,
    last_at        INTEGER NOT NULL,
    PRIMARY KEY (day, install_id)
) WITHOUT ROWID;

CREATE TABLE stats_daily (
    day         TEXT    NOT NULL,
    platform    TEXT    NOT NULL CHECK (platform IN ('all','android','ios','web')),
    metric      TEXT    NOT NULL,
    value       REAL    NOT NULL,
    updated_at  INTEGER NOT NULL,
    PRIMARY KEY (day, platform, metric)
) WITHOUT ROWID;

CREATE TABLE stats_economy_daily (
    day         TEXT    NOT NULL,
    platform    TEXT    NOT NULL,
    currency    TEXT    NOT NULL,
    direction   TEXT    NOT NULL CHECK (direction IN ('earn','spend')),
    reason      TEXT    NOT NULL,
    is_paid     INTEGER NOT NULL CHECK (is_paid IN (0,1)),
    amount      INTEGER NOT NULL,
    tx_count    INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL,
    PRIMARY KEY (day, platform, currency, direction, reason, is_paid)
) WITHOUT ROWID;

CREATE TABLE stats_retention (
    cohort_day   TEXT    NOT NULL,
    platform     TEXT    NOT NULL CHECK (platform IN ('all','android','ios','web')),
    cohort_size  INTEGER NOT NULL,
    d1           REAL,
    d7           REAL,
    d30          REAL,
    updated_at   INTEGER NOT NULL,
    PRIMARY KEY (cohort_day, platform)
) WITHOUT ROWID;

-- -----------------------------------------------------------------------------
-- F. 관리자
-- -----------------------------------------------------------------------------

CREATE TABLE admins (
    email         TEXT    PRIMARY KEY,
    name          TEXT    NOT NULL,
    role          TEXT    NOT NULL CHECK (role IN ('owner','operator','viewer')),
    is_active     INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    created_at    INTEGER NOT NULL,
    last_seen_at  INTEGER
);

CREATE TABLE admin_actions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    actor        TEXT    NOT NULL,                       -- 관리자 이메일 또는 'system'
    action       TEXT    NOT NULL,
    target_type  TEXT,
    target_id    TEXT,
    before_json  TEXT    CHECK (before_json IS NULL OR json_valid(before_json)),
    after_json   TEXT    CHECK (after_json IS NULL OR json_valid(after_json)),
    memo         TEXT,
    created_at   INTEGER NOT NULL
);
CREATE INDEX idx_admin_target ON admin_actions(target_type, target_id);

-- 관리자 설정 · 운영 상태 (알림 스위치, Cron 커서, 쓰기 예산 단계, 직전 집계 스냅샷)
CREATE TABLE admin_settings (
    key         TEXT    PRIMARY KEY,
    value       TEXT    NOT NULL CHECK (json_valid(value)),
    updated_by  TEXT,
    updated_at  INTEGER NOT NULL
);
