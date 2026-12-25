-- 0004 (D-187): 관리자 대시보드 자체 로그인 — 비밀번호 · 처음 정하는 링크 · 로그인 세션 · 시도 횟수
-- 비밀번호 원문은 어디에도 없음: 브라우저가 PBKDF2(60만 번)로 바꾼 값을 서버가 비밀 키(ADMIN_SECRET)로 다시 바꿔 저장
ALTER TABLE admins ADD COLUMN password_hash TEXT;
ALTER TABLE admins ADD COLUMN password_at INTEGER;
ALTER TABLE admins ADD COLUMN setup_hash TEXT;               -- 비밀번호 정하기 링크 (한 번만, 24시간)
ALTER TABLE admins ADD COLUMN setup_expires_at INTEGER;

CREATE TABLE admin_sessions (
    token_hash  TEXT    PRIMARY KEY,                         -- 쿠키 값의 해시 (원문은 저장 안 함)
    email       TEXT    NOT NULL,
    created_at  INTEGER NOT NULL,
    expires_at  INTEGER NOT NULL
) WITHOUT ROWID;

CREATE TABLE admin_login_tries (
    key    TEXT    PRIMARY KEY,                              -- 'ip:…' · 'mail:…'
    tries  INTEGER NOT NULL,
    since  INTEGER NOT NULL
) WITHOUT ROWID;
