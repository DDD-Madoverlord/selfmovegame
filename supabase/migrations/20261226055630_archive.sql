-- 기록 보관 (D-192): 1주일(월 ~ 일)마다 판 기록 · 습득 내역을 압축 파일로 저장한 뒤에만 DB에서 지움
CREATE TABLE archive_weeks (
    kind      TEXT    NOT NULL CHECK (kind IN ('battle','ledger')),
    week      DATE    NOT NULL,                              -- 그 주 월요일 (KST)
    status    TEXT    NOT NULL DEFAULT 'open' CHECK (status IN ('open','done','failed')),   -- done = 파일 건수와 DB 건수가 같음을 확인함 → 이때부터 지울 수 있음
    rows      INTEGER NOT NULL DEFAULT 0,
    summary   JSONB   NOT NULL DEFAULT '{}',
    tries     INTEGER NOT NULL DEFAULT 0,
    done_at   BIGINT,
    PRIMARY KEY (kind, week)
);
-- 한 주가 크면 나눠 저장 (내려받을 때 하나로 이어 줌)
CREATE TABLE archive_files (
    kind       TEXT    NOT NULL,
    week       DATE    NOT NULL,
    part       INTEGER NOT NULL,
    path       TEXT    NOT NULL,
    rows       INTEGER NOT NULL,
    bytes      INTEGER NOT NULL,
    sha256     TEXT    NOT NULL,
    to_id      BIGINT  NOT NULL,                             -- 이 파일에 담은 마지막 번호
    created_at BIGINT  NOT NULL,
    PRIMARY KEY (kind, week, part),
    FOREIGN KEY (kind, week) REFERENCES archive_weeks (kind, week)
);
ALTER TABLE archive_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE archive_files ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON archive_weeks, archive_files FROM anon, authenticated;
INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES
 ('cleanup.limits', '{"battleDays":60,"suspiciousDays":180,"ledgerDays":90,"minDays":14,"maxMb":350}', 'system', 0) ON CONFLICT (key) DO NOTHING;
