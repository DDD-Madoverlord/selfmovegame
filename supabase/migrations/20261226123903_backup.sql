-- 매일 백업 (D-197): 계정 · 유저 상태 · 결제를 하루 한 번 압축 파일로. 최근 7일 + 월요일 것 4주
CREATE TABLE backups (
    day         DATE    PRIMARY KEY,                         -- 백업한 날 (KST)
    status      TEXT    NOT NULL DEFAULT 'open' CHECK (status IN ('open','done','failed')),   -- done = 파일을 다시 읽어 건수까지 확인함
    last_no     BIGINT  NOT NULL DEFAULT 0,                  -- 여기까지 담은 유저 번호
    rows        JSONB   NOT NULL DEFAULT '{}',               -- 표마다 담은 줄 수
    bytes       BIGINT  NOT NULL DEFAULT 0,
    tries       INTEGER NOT NULL DEFAULT 0,
    started_at  BIGINT  NOT NULL,
    done_at     BIGINT
);
CREATE TABLE backup_files (
    day      DATE    NOT NULL REFERENCES backups(day),
    part     INTEGER NOT NULL,                               -- 0 = 유저와 상관없는 것(상품 · 집계 …), 1부터 유저 묶음
    path     TEXT    NOT NULL,
    from_no  BIGINT,
    to_no    BIGINT,
    rows     JSONB   NOT NULL,
    bytes    INTEGER NOT NULL,
    sha256   TEXT    NOT NULL,
    PRIMARY KEY (day, part)
);
ALTER TABLE backups ENABLE ROW LEVEL SECURITY;
ALTER TABLE backup_files ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON backups, backup_files FROM anon, authenticated;
