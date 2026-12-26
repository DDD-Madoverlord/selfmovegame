-- 로컬에서 Supabase Auth 표 흉내 (서버가 읽는 칸만, 검사용)
ALTER TABLE auth.users ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
CREATE TABLE auth.identities (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider_id text NOT NULL, user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, identity_data jsonb NOT NULL DEFAULT '{}',
    provider text NOT NULL, created_at timestamptz DEFAULT now(), UNIQUE (provider_id, provider));
CREATE TABLE auth.sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, created_at timestamptz DEFAULT now());
