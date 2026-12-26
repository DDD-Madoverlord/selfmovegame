-- 프로젝트마다 한 번: 대시보드 비밀번호 보호 키 + 자동 집계 예약 (D-191) (개발 프로젝트에는 2026-12-26 적용함, 기록 이름 cron_schedule)
-- pg_cron · vault가 있는 실제 Supabase에서만 되므로 migrations가 아니라 여기 둠. <프로젝트>를 바꿔서 실행
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'mo_cron_secret') THEN
        PERFORM vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'mo_cron_secret', '예약 → 서버 함수 확인 값');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'mo_admin_secret') THEN   -- 바꾸면 관리자 비밀번호를 모두 다시 정해야 함
        PERFORM vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'mo_admin_secret', '관리자 비밀번호 보호 키');
    END IF;
END $$;
SELECT cron.schedule('mo-cron', '*/10 * * * *', $job$
    SELECT net.http_post(
        url := 'https://<프로젝트>.supabase.co/functions/v1/api/internal/cron?forceFunctionRegion=ap-northeast-2',
        headers := jsonb_build_object('content-type', 'application/json', 'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'mo_cron_secret')),
        body := '{}'::jsonb, timeout_milliseconds := 30000)
$job$);
-- 기록 보관함 저장소 (D-192): 비공개 · 파일 하나 50MB까지. 서버 함수만 읽고 씀
INSERT INTO storage.buckets (id, name, public, file_size_limit) VALUES ('archives', 'archives', false, 52428800) ON CONFLICT (id) DO NOTHING;
-- 예약 실행 기록은 3일치만
SELECT cron.schedule('mo-cron-history', '17 18 * * *', $job$ DELETE FROM cron.job_run_details WHERE end_time < now() - interval '3 days' $job$);
