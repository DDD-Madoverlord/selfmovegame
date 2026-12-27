# Cloudflare 서버 전환 — 대상 목록 (D-161)

- **작성**: 2026-12-14
- **방향**: 로그인 · DB · API를 **모두 Cloudflare**(Workers + D1)에서 처리한다. Supabase는 쓰지 않는다.
- **구글 로그인**: Google Cloud 콘솔(OAuth 클라이언트 · 동의 화면) 작업은 **나중에**. 지금은 흐름만 잡고, 개발 서버에서는 가짜 구글 토큰으로 시험한다.
- **이 문서의 쓰임**: 무엇을 만들고 무엇을 고치는지 목록. 테이블 컬럼 · API 요청/응답 규격은 다음 문서(`설계_테이블_D1.md`, `설계_API.md`)에서 정한다.

---

## 0. 지금 Supabase와 연결된 곳 (걷어낼 대상)

**결론: 연결 확인(헬스체크)만 있고, 로그인 · 저장 · 조회는 0건.** 게임 데이터는 전부 기기 저장(`localStorage`)에만 있다.

| # | 위치 | 하는 일 | 처리 |
|---|---|---|---|
| S1 | `index.html` 617~618줄 | Supabase SDK(`js/lib/supabase.js`, 218KB) 불러오기 | 줄 삭제 |
| S2 | `js/lib/supabase.js` | SDK 번들 | 파일 삭제 (앱 용량도 줄어듦) |
| S3 | `js/engine_v2/supabase_v2.js` | 클라이언트 생성, `/auth/v1/health` 확인, `window`에 전역 노출, 주소 · 공개 키 | 파일 삭제 → `api_v2.js`로 대체 |
| S4 | `js/main_v2.js` 31줄, 57~64줄 | 부팅할 때 헬스체크 로그 | 서버 시간 · bootstrap 호출로 교체 |
| S5 | `tools/tests/common.py` 89줄 | 검사에서 Supabase 주소 `ERR_NAME_NOT_RESOLVED` 오류 빼기 | 예외 삭제(또는 API 주소용으로 바꿈) |
| S6 | `js/engine_v2/auth_v2.js` 10줄 | 주석(Supabase 연결은 팀원 몫) | 주석 고침 |
| S7 | 문서 `설계_테이블.md` · `설계_DBDDL.md` · 결정기록 D-088 · D-089 · D-106 | Supabase 기준 설계 | 지우지 않고 "→ D-161로 대체" 표시, D1판 새로 |
| S8 | Supabase 프로젝트 `zbprmbooxbymihwdhijn` | 테이블 6개 만들어져 있음(데이터 없음) | 전환 끝난 뒤 일시정지 · 삭제 (사용자) |

---

## 1. DB 테이블 대상 (D1)

> **2026-12-14 갱신(D-163)**: 쓰기 최적화 · 자산 원장 반영 → **28개 + 뷰 1개**, D-164에서 잔고 스냅샷 1개 추가해 **29개 + 뷰**(D-162의 30개에서 지갑 · 게임 데이터 · 기록을 `user_state`로, 재화 원장을 `asset_ledger`로) — [설계_테이블_D1.md](설계_테이블_D1.md). 아래는 처음 뽑은 목록(기록용).

### 1-1. 기존 설계를 옮기는 것

| # | 테이블 | 바뀌는 점 |
|---|---|---|
| T1 | `users` | `auth.users` 참조 없앰. 서버가 id 생성. 광고 제거 · 패스 기간 컬럼 유지 |
| T2 | `user_wallets` | 재화 컬럼에 **승급석 `stones`** 추가. `stars`는 지금 코드에서 스테이지 기록으로 계산(`totalStars`)하므로 컬럼에서 뺄지 결정 |
| T3 | `wallet_transactions` | 재화 종류에 `stones` 추가 |
| T4 | `user_game_data` | 지금 저장(v3) 필드에 맞춰 JSON 컬럼 재구성 (아래 1-3) |
| T5 | `user_stage_records` | 노말 `stages` + 하드 · 헬 · 나이트메어 `diffStages` → 난이도별 행. 연패 수 `losses` 포함 |
| T6 | `stage_clear_logs` → `battle_logs` | 스페셜맵(보스 러시 · 탑 · 부수기)도 기록하도록 `mode` 추가, 주장한 DM · 처치 수 · 드랍 기록 |

### 1-2. 새로 만드는 것

| # | 테이블 | 용도 |
|---|---|---|
| T7 | `auth_identities` | 구글 `sub` ↔ 유저, 이메일, 연동 시각, **연동 보상 받음 여부**(구글 계정마다 1회, D-106) |
| T8 | `auth_sessions` | 리프레시 토큰(해시), 기기 · 플랫폼, 만료, 폐기 |
| T9 | `idempotency_keys` | `request_key` → 처리 결과. 같은 요청이 두 번 와도 한 번만 지급 |
| T10 | `purchases` | 결제 원장: 플랫폼(play/web), 주문번호(UNIQUE), 상품, 금액, 상태(대기 · 지급 · 환불 · 취소), 원본 응답 |
| T11 | `ad_rewards` | 보상형 광고 지급: 광고 위치, 한국 날짜, AdMob 거래 ID(UNIQUE). 하루 한도는 서버가 계산 |
| T12 | `save_snapshots` | 서버 저장을 덮어쓸 때의 이전 본(기록 고르기 D-106에서 버린 쪽 포함) — 문의 때 복구 |
| T13 | `consent_logs` | 약관 · 개인정보 동의 이력(버전 · 시각) |
| T14 | `bug_reports` | 유저 버그 제보 (관리자 대시보드 D-160) |
| T15 | `refund_requests` | 환불 요청 (D-160) |
| T16 | 통계 집계표 | 일별 접속 · 잔존 · 판별 승률 등. 원본 이벤트는 D1에 한 건씩 쓰지 않음 (나중 단계) |

### 1-3. 지금 저장(`mo_v2_save`, v3) 필드 → 어디로 가나

| 저장 필드 | 서버 위치 |
|---|---|
| `dm`, `shards`, `cores`, `stones`, `spentStars` | `user_wallets` (재화) |
| `equipped`, `owned`, `levels`, `character`, `loadouts` | `user_game_data` 장착 · 보유 |
| `grades`, `options`, `skillLevels`, `modules`, `research`, `traits`, `skins`, `unlockedChars`, `charStarRefund` | `user_game_data` 성장 |
| `pets`, `dispatch` | `user_game_data` (펫 · 파견) |
| `stages`, `diffStages` | `user_stage_records` |
| `commerce` (권한 · 주문 · 광고 횟수 · 주간 구매 · 패스) | **서버가 진짜**: `purchases`, `ad_rewards`, `users` 권한 컬럼. 기기 쪽은 표시용 사본 |
| `stamina`, `offline`, `special`(보스 · 탑 · 부수기), `tutorial` | `user_game_data` — 시간 계산은 **서버 시간** 기준 |
| `difficulty`, `selectedStage`, `tips`, `support*` | `user_game_data` 화면 상태 |
| `saveId`, `savedAt`, `v` | `revision`, `updated_at` |

**기기에만 두는 것**: `mo_v2_settings`, `mo_v2_auto_skill`, `mo_v2_lowspec_hint`. `mo_v2_consent`는 기기에 두고 연동할 때 `consent_logs`에 한 번 올림. `mo_v2_account`는 서버 세션 정보로 바뀜.

---

## 2. API 대상 (Worker)

> **2026-12-14 갱신(D-162)**: 요청 · 응답과 관리자 API는 [설계_API.md](설계_API.md). 추가된 것: `POST /v1/errors`(자동 오류), `POST /v1/dispatch/start`, `GET /v1/purchases`, 관리자 API 약 25개.

### 2-1. 로그인 (구글 콘솔 작업 전에는 흐름만)

| # | API | 하는 일 | 게임 쪽 |
|---|---|---|---|
| A1 | `POST /v1/auth/google` | 구글 ID 토큰 확인 → 서버 기록 있으면 요약 반환(충돌 판단용) | `auth.linkGoogle()` |
| A2 | `POST /v1/auth/link` | 게스트 저장을 올려 계정 생성 + 연동 보상 5,000 DM(1회) | `linkGoogle()` 결과 `linked` |
| A3 | `POST /v1/auth/choose` | 기록이 둘이면 기기 / 서버 중 선택, 버린 쪽은 T12에 보관 | `auth.chooseRecord()` |
| A4 | `POST /v1/auth/refresh` | 액세스 토큰 다시 받기 | `api_v2.js` 내부 |
| A5 | `POST /v1/auth/signout` | 세션 폐기 | `auth.signOut()` |
| A6 | `DELETE /v1/account` | 계정 · 데이터 삭제(결제 원장은 법정 보관분만 남김) | `auth.deleteAccount()` |

- 구글 토큰 확인은 Google 공개키(JWKS)로 서명 · `aud`(웹 · 안드로이드 클라이언트 ID) · 만료를 검사.
- **개발 서버 전용** 가짜 토큰 `dev:<sub>:<email>` 허용(운영에서는 꺼짐) — 콘솔 작업 전에도 흐름 전체를 시험.
- 지금 `?mockAuth=`(화면 흐름 검사)는 그대로 둠.

### 2-2. 저장 · 불러오기

| # | API | 하는 일 |
|---|---|---|
| A7 | `GET /v1/bootstrap` | 접속 시 1회: 유저 · 재화 · 게임 데이터 · 스테이지 · 권한 · **서버 시간** |
| A8 | `PUT /v1/save` | 재화 외 상태 올리기. `revision`이 맞을 때만 저장, 재화가 늘어난 저장은 거부 |
| A9 | `GET /v1/time` | 서버 시간 (피로도 · 방치 · 하루 초기화의 시계 조작 막기) |

### 2-3. 재화를 **얻는** 곳 — 1차에 서버로 (지금 코드 위치)

| # | API | 지금 코드 |
|---|---|---|
| A10 | `POST /v1/battle/settle` | `battle_v2.finishBattle` → `progress.recordStage`(별 보너스), `rollBattleDrop`(드랍), `addCores`, `settleStamina` + 전투 중 DM(`battle/enemyField.js`의 `addDarkMatter` 5곳) |
| A11 | `POST /v1/special/settle` | `finishSpecialBoss` · `finishTower` · `finishSpecialSmash` |
| A12 | `POST /v1/offline/claim` | `offlineReward_v2.offlineReward` |
| A13 | `POST /v1/dispatch/collect` | `progressGrowth.collectDispatch` (`startDispatch`도 서버 시각 기록) |
| A14 | `POST /v1/pass/claim` | `progressCommerce.claimPass` |
| A15 | `POST /v1/tutorial/reward` | `tutorial_v2.claimTutorialReward` (200 DM) |
| A16 | (A2에 포함) | `ui_v2/account_v2.js` `grant()` 연동 보상 → 서버 지급, 화면은 표시만 |

### 2-4. 재화를 **쓰는** 곳 — 2차에 서버로 (1차는 A8 저장 검사로 막음)

| # | API | 지금 코드 |
|---|---|---|
| A17 | `POST /v1/parts/buy` | `progress.confirmCart` |
| A18 | `POST /v1/parts/upgrade` | `progress.upgrade` |
| A19 | `POST /v1/parts/grade-up` | `upgradeGradeWithShards` (DM · 조각 · 승급석) |
| A20 | `POST /v1/parts/craft` | `craftPart` |
| A21 | `POST /v1/skills/upgrade` | `upgradeSkill` |
| A22 | `POST /v1/modules/buy` · `/upgrade` | `buyModule` · `upgradeModule` |
| A23 | `POST /v1/research/buy` | `buyResearch` |
| A24 | `POST /v1/stars/spend` | `spendStars` (캐릭터 · 특성 `openTraitTier` · 외형 `buySkin`) |
| A25 | `POST /v1/pets/upgrade` | `progressPets.upgradePet` |
| A26 | `POST /v1/stamina/buy` | `progressStamina.buyStamina` |

### 2-5. 결제 · 광고 (공급자 계약 뒤 연결, 틀은 1차에)

| # | API | 하는 일 |
|---|---|---|
| A27 | `GET /v1/shop/products` | 상품 · 가격 · 이번 주 구매 가능 여부 (`shopCatalog_v2` 기준) |
| A28 | `POST /v1/iap/play/verify` | 구글 플레이 구매 토큰 확인 → 지급 → acknowledge/consume |
| A29 | `POST /v1/iap/web/prepare` · `/confirm` | 웹 PG 주문 만들기 → 승인(금액 대조) → 지급 |
| A30 | `GET /v1/iap/restore` | 영구 상품 · 펫 복원 |
| A31 | `POST /v1/ads/claim` + `GET /v1/ads/ssv` | 보상형 광고: AdMob 서버 확인 콜백을 받은 것만 지급, 하루 한도 |
| A32 | `POST /v1/webhooks/play-rtdn` · `/webhooks/pg` | 환불 · 취소 알림 → 권한 회수 · 기록 |

### 2-6. 로그 · 운영

| # | API | 하는 일 |
|---|---|---|
| A33 | `POST /v1/events` | `analytics_v2` 이벤트 묶음 전송(30종: `session_start`, `stage_end`, `purchase_result` 등) |
| A34 | `POST /v1/reports/bug` | 유저 버그 제보 |
| A35 | `POST /v1/refund-requests` | 환불 요청 접수 |
| A36 | `/admin/*` | 관리자 대시보드 조회 (Cloudflare Access로 관리자만) |
| A37 | `GET /v1/health` | 상태 확인 |

---

## 3. 게임(클라이언트) 쪽 고칠 대상 — 모두 v2

| # | 파일 | 할 일 |
|---|---|---|
| C1 | `js/engine_v2/api_v2.js` (새) | 서버 주소, 토큰 붙이기 · 재발급, `request_key`, 재시도, 오프라인 처리 |
| C2 | `js/engine_v2/authProvider_v2.js` (새) | `setAuthProvider`에 끼울 공급자: 웹 구글 로그인 / 앱 기기 구글 로그인 → A1~A6 |
| C3 | `js/engine_v2/cloudSave_v2.js` (새) | `setSaveStore`에 끼울 저장소: 기기 저장 유지 + 올리기(A8) · 내리기(A7) · 충돌 |
| C4 | `auth_v2.js` | 공급자 연결, 연동 보상을 서버 응답 값으로 |
| C5 | `ui_v2/account_v2.js` | `grant()`가 직접 DM을 더하지 않고 서버 잔고로 맞춤 |
| C6 | `battle_v2.js` · `battle/growth.js` | 판 끝 정산을 A10 · A11 응답으로 (드랍 · 별 보너스 · 코어) |
| C7 | `progress_v2.js` · `progressGrowth_v2.js` · `progressSpecial_v2.js` · `progressPets_v2.js` · `progressStamina_v2.js` · `offlineReward_v2.js` · `tutorial_v2.js` | 위 2-3 · 2-4의 함수들이 서버 호출 → 응답 잔고 반영 |
| C8 | `commerceProviders_v2.js` · `progressCommerce_v2.js` | `payment` · `ads`를 서버 확인 방식으로 |
| C9 | `analytics_v2.js` | `addAnalyticsProvider`로 A33 전송(동의한 경우만) |
| C10 | `main_v2.js` · `index.html` | Supabase 제거(S1~S4), 부팅 때 서버 시간 · bootstrap |
| C11 | `app/` (Capacitor) | 기기 구글 로그인 플러그인, 나중에 구글 플레이 결제 플러그인 |
| C12 | `tools/tests/` | 로컬 Worker(`wrangler dev`)를 띄워 검사하는 시험 추가 |

구버전(`js/engine/state.js`의 `addDarkMatter` 등)은 고치지 않는다(AGENTS 규칙). 전투 중 DM은 v2 `battle/enemyField.js`에서 부른다.

---

## 4. Cloudflare 리소스 대상

| # | 리소스 | 비고 |
|---|---|---|
| R1 | Worker `mad-overlord-api` (dev · prod 환경) | 저장소에 `server/` 폴더 |
| R2 | D1 `mad-overlord-dev`, `mad-overlord-prod` | `server/migrations/0001_init.sql`부터 |
| R3 | 비밀 값 | 토큰 서명 키, 구글 클라이언트 ID(나중), 플레이 서비스 계정 · PG 키(나중) |
| R4 | Cron Trigger | 환불 정기 조회, 오래된 세션 · 로그 정리 |
| R5 | Rate Limiting | 로그인 · 정산 API 요청 횟수 제한 |
| R6 | Pages + Access | 관리자 대시보드 |
| R7 | 주소 | 개발은 `*.workers.dev`, 운영은 자체 도메인(`api.…`) |

---

## 5. 서버가 정답을 알아야 하는 것 (주의할 점)

1. **전투 중 DM**: 적을 잡을 때마다 기기에서 바로 더한다(`enemyField.js`). 서버는 그 판 최대치(스테이지 `reward`의 kill · mid · final, 난이도 배율, 펫 보너스)로 **상한 검사**를 한다.
2. **드랍**: 지금 `rollBattleDrop`이 기기의 `Math.random`으로 굴린다 → 서버가 굴려서 응답(1차부터).
3. **게임 수치 공유**: 서버도 스테이지 보상 · 파츠 값 · 상점표가 필요하다 → `stages_v2` · `shopCatalog_v2` · `growth_v2` 같은 **데이터 모듈을 서버에서 그대로 가져다 씀**(화면 코드가 섞이지 않았는지 확인 필요).
4. **D1 트랜잭션**: 한 번에 보내는 `batch()`만 원자적. 잔고 부족은 `CHECK (>= 0)`로 실패시켜 전체를 되돌리고, 중복 요청은 T9의 UNIQUE로 막는다.
