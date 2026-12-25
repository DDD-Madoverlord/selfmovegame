-- 0003 (D-182): 서버만 아는 진행 값 — 방치 보상 마지막 수령 시각 · 광고 2배 하루 횟수 등
-- user_state의 다른 JSON 칸(offline 등)은 기기 저장과 같은 모양이라 따로 둠 (기기로 내려가지 않음)
ALTER TABLE user_state ADD COLUMN server_meta TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(server_meta) AND json_type(server_meta) = 'object');
