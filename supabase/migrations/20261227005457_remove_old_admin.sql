-- 안 쓰는 옛 관리자 로그인 정리 (D-198): 관리자 계정 · 로그인은 D-195부터 대시보드(Cloudflare D1)에만 있음
DROP TABLE admin_login_tries;
DROP TABLE admin_sessions;
DROP TABLE admins;
-- 옛 '관리자 비밀번호 보호 키'. 시험용 DB에는 금고(vault)가 없어서 있을 때만
DO $$ BEGIN
    IF to_regclass('vault.secrets') IS NOT NULL THEN EXECUTE $q$DELETE FROM vault.secrets WHERE name = 'mo_admin_secret'$q$; END IF;
END $$;
