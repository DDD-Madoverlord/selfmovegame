-- 로컬에서 Supabase Auth 표 흉내 (서버가 읽는 칸만, 검사용)
ALTER TABLE auth.users ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
CREATE TABLE auth.identities (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider_id text NOT NULL, user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, identity_data jsonb NOT NULL DEFAULT '{}',
    provider text NOT NULL, created_at timestamptz DEFAULT now(), UNIQUE (provider_id, provider));
CREATE TABLE auth.sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, created_at timestamptz DEFAULT now());
-- 백업 · 되살리기 검사용: 진짜 auth 표처럼 토큰 칸 · 자동 계산 칸 · 이메일 겹침 막기
ALTER TABLE auth.users ADD COLUMN aud varchar DEFAULT 'authenticated', ADD COLUMN raw_app_meta_data jsonb DEFAULT '{"provider": "google"}', ADD COLUMN encrypted_password varchar, ADD COLUMN confirmation_token varchar DEFAULT '', ADD COLUMN recovery_token varchar DEFAULT 'secret-recovery',
    ADD COLUMN email_change varchar DEFAULT '', ADD COLUMN email_change_token_new varchar DEFAULT '', ADD COLUMN email_confirmed_at timestamptz DEFAULT now(), ADD COLUMN confirmed_at timestamptz GENERATED ALWAYS AS (email_confirmed_at) STORED;
CREATE UNIQUE INDEX users_email_partial_key ON auth.users (email);
ALTER TABLE auth.identities ADD COLUMN email text GENERATED ALWAYS AS (lower(identity_data ->> 'email')) STORED;
