-- 2026-11월 시험 구성(D-088 · D-089, MD/설계_DBDDL.md) 정리 — 표 6개 · 함수 5개 · 로그인 트리거
-- 옛 표(user_wallets)가 있을 때만 움직임: 새로 만든 프로젝트에서는 아무 일도 하지 않음
-- 트리거를 꼭 지워야 함: 남아 있으면 구글 로그인 때 없는 표에 쓰려다 로그인 자체가 실패함
-- auth.users(로그인 계정)는 건드리지 않음
DO $$
DECLARE f regprocedure;
BEGIN
    IF to_regclass('public.user_wallets') IS NULL THEN RETURN; END IF;
    DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
    DROP TABLE IF EXISTS public.stage_clear_logs, public.user_stage_records, public.user_game_data,
        public.wallet_transactions, public.user_wallets, public.users CASCADE;
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace
        AND p.proname IN ('handle_updated_at', 'handle_new_user_init', 'get_user_bootstrap', 'settle_battle', 'upgrade_part')
    LOOP EXECUTE format('DROP FUNCTION %s CASCADE', f); END LOOP;
END $$;
