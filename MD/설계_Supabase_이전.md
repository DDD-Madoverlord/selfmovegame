# Supabase 이전 계획 (D-188 · D-189)

역할: **Supabase** = 구글 로그인 · 게임 서버 함수 · DB / **Cloudflare** = 관리자 대시보드 웹서버 (데이터는 Supabase)

```
게임      →  Supabase 서버 함수 api  →  DB
대시보드  →  Cloudflare 웹서버  →  Supabase 서버 함수 admin  →  DB
```

| 단계 | 내용 | 상태 |
|---|---|---|
| 1 | 표를 Postgres로 (`supabase/migrations`) · 게임의 직접 접근 잠금 | **끝** (12-26 실제 적용) |
| 2 | 서버 코드를 서버 함수로 (`supabase/src` → `functions/api/index.js`) | **끝** (12-26 배포) |
| 3 | 구글 로그인을 Supabase 로그인으로 (`users.id` = `auth.users.id`, 자체 로그인 표 삭제, D-190) | **끝** (12-26 실제 구글 로그인 확인) |
| 4 | 게임의 서버 주소 · 로그인 연결 바꾸기 (`js/engine_v2/api_v2.js` 등, `?server=dev`) | **끝** (웹). 앱은 코드 끝(D-194) · b36 묶음에서 확인 필요 |
| 5 | 대시보드 = Cloudflare 웹서버 + 서버 함수 `admin` (D-191). 화면 · 웹서버는 별도 git `game-admin-dashboard` (D-193) | **끝** (12-26 실제 로그인 · 유저 확인) |
| 6 | 자동 집계 예약(pg_cron) · 1주일마다 기록을 파일로 저장한 뒤 정리 (D-192) | **끝** (12-26 배포. 첫 주별 파일은 12-28 새벽) |
| 7 | 전체 검사 · 문서 → 커밋 → 옛 Cloudflare 게임 서버 · D1 · `server/` 정리 | 검사 · 문서 · 커밋 **끝** · 옛 서버 삭제는 내부 테스트 앱이 b36으로 바뀐 뒤 확인받고 (b35가 아직 씀) |

## 표를 옮길 때 바뀐 것 (뜻은 `설계_테이블_D1.md` 그대로)
- 시각 = BIGINT(ms), 날짜 = DATE, 유저 번호 · 판 요청 키 = UUID, 참/거짓 = SMALLINT 0/1
- JSON: 보관만 하는 칸은 `json`, SQL이 안을 보는 칸은 `jsonb`
- 새 표 `rate_limits`(1분 제한), 환불 요청은 처리 중인 것이 결제마다 하나만 되게 DB가 막음
- 잠금: `anon` · `authenticated` 권한 회수 + 모든 표 행 보안(정책 없음). 나중에 만드는 표도 기본은 닫힘

## 설정 · 비밀 값
- 손으로 넣는 비밀 값 없음. 대시보드의 `ADMIN_PROXY_SECRET`은 대시보드 git의 배포 도구가 만들어 Cloudflare에 넣고 DB에는 해시만 둠(`admin_settings`의 `admin.proxy`). 비밀번호 보호 키는 DB 금고의 `mo_admin_secret`. 새 프로젝트는 `supabase/sql/project_setup.sql`을 한 번 실행. 로그인 확인은 Supabase 공개키, DB 주소는 Supabase가 함수에 넣어 줌(`SUPABASE_DB_URL`), 예약 호출 확인 값은 DB 금고(vault)의 `mo_cron_secret`
- 개발 · 운영 구분: `supabase/src/projects.js`. 목록에 없는 프로젝트는 운영 → 시험 결제가 실수로 켜지지 않음
- Supabase 화면에서 필요한 것: Authentication → URL Configuration → Redirect URLs에 게임 주소
- 운영 전에: DB 동시 연결을 아끼는 연결 묶음(pooler) 주소로 바꾸기, 브라우저가 미리 묻는 요청(OPTIONS)도 함수 호출로 세는 것 확인

## 기록 보관 (D-192)
- 월요일 새벽부터 10분 예약이 한 묶음씩: DB → 압축 CSV → 저장소 `archives/<battle|ledger>/<월요일 날짜>/` → 다시 읽어 확인 → 건수 확인 → '저장됨'. 상태는 표 `archive_weeks` · `archive_files`
- 하루 한 번 정리: 저장된 주만, 기간(판 60일 · 의심 판 180일 · 내역 90일)이 지난 것. DB 350MB를 넘으면 더 지움(최근 14일은 남김)
- 대시보드 → 기록 보관함. 저장에 실패한 주는 오류 모니터링에도 남음

## 무료 한도
DB 500MB · 파일 1GB · 전송 월 5GB · 서버 함수 월 50만 번 · 1주일 안 쓰면 멈춤 · 자동 백업 없음

## 검사 (`supabase` 폴더)
`npm install` → 이 컴퓨터의 시험용 Postgres 주소를 `PG_URL`에 → `npm test`. 검사는 DB를 만들고 지우므로 실제 Supabase 주소는 받지 않음.
