# Cloudflare Worker API 설계 (D-161 · D-162)

- **D-164 갱신(2026-12-15)**: 저장 검사 A안(`PUT /v1/save`), 오류 코드 `SAVE_REJECTED` · `UPDATE_REQUIRED`
- **작성**: 2026-12-14 · **D-163 갱신**: 판 정산에 저장 싣기, 전투력 · 판 요약, 게스트 업로드 검사, 이벤트는 Analytics Engine, 요청량 줄이기 → [설계_무료한도_점검.md](설계_무료한도_점검.md)
- **함께 보는 문서**: 테이블 [설계_테이블_D1.md](설계_테이블_D1.md) · 대시보드 [설계_대시보드_데이터.md](설계_대시보드_데이터.md) · 대상 [설계_Cloudflare_대상목록.md](설계_Cloudflare_대상목록.md)
- **두 종류**: 게임 API `/v1/*`(게임 · 앱이 부름) · 관리자 API `/admin/v1/*`(대시보드가 부름, Cloudflare Access 뒤)
- **1차 / 2차**: 1차 = 재화를 **얻는** 곳은 서버가 계산, **쓰는** 곳은 저장 동기화 때 사유와 함께 신고 → 서버가 합계 검사. 2차 = 쓰는 곳도 서버 API로.

---

## 1. 공통 규칙

### 1-1. 요청 · 응답

| 항목 | 규칙 |
|---|---|
| 주소 | 개발 Worker `mad-overlord-api-dev` → `https://mad-overlord-api-dev.<계정>.workers.dev` · 운영 Worker `mad-overlord-api` → `https://api.<도메인>` (도메인 미정) — `wrangler.jsonc`의 기본 = 개발, `--env prod` = 운영 (D-167) |
| 인증 | `Authorization: Bearer <액세스 토큰>` (15분). 만료면 `POST /v1/auth/refresh` |
| 공통 헤더 | `X-Install-Id` · `X-App-Version` · `X-Platform`(`android` · `web`) — 통계 · 오류 · 감사용 |
| 중복 방지 | 재화가 움직이는 POST는 `requestKey` 필수 — **UUIDv7**(앞부분이 시각). 같은 키가 다시 오면 **처음 결과를 그대로** 돌려줌: 판은 `battle_logs`, 그 밖은 `asset_ledger`의 `UNIQUE(user_id, request_key)`로, 드문 API는 `idempotency_keys`. 키의 시각이 서버 시간 ±24시간 밖이면 거부 |
| 성공 | `{ "ok": true, "data": { ... }, "serverTime": 1797000000000 }` |
| 실패 | `{ "ok": false, "error": { "code": "INSUFFICIENT_FUNDS", "message": "…" }, "serverTime": … }` + HTTP 4xx/5xx |
| 재화 응답 | 재화가 바뀐 응답은 항상 바뀐 뒤 잔고 `wallet` + `revision`을 같이 → 게임은 계산하지 않고 그대로 반영 |
| 서버 시간 | 모든 응답의 `serverTime` → 게임은 기기 시계와의 차이를 기억해 피로도 · 방치 · 하루 초기화에 씀 |
| CORS | 웹 게임 주소 + Capacitor(`https://localhost`) 만 허용 |
| 요청 제한 | 로그인 10회/분, 정산 · 지급 60회/분, 이벤트 · 오류 6회/분 (기기 · 유저 기준). 토큰 없는 API는 Worker 앞단(Cloudflare 요청 제한 규칙)에서 먼저 막음 |
| 실패 대기열 | 서버가 안 되거나 한도로 막히면(HTTP 429 · 503 · 1027) 게임은 **기기에서 계속** 진행하고, 판 정산 · 수령은 `requestKey`와 함께 기기 대기열에 쌓았다가 다시 보냄(같은 키라 두 번 지급 안 됨). 대기 중인 보상은 화면에 '서버 반영 대기'로 표시 |

### 1-2. 오류 코드

| 코드 | HTTP | 뜻 · 게임 처리 |
|---|---|---|
| `UNAUTHORIZED` · `TOKEN_EXPIRED` | 401 | 리프레시 후 다시 → 실패면 게스트로 |
| `ACCOUNT_RESTRICTED` | 403 | 제한 · 정지 안내 |
| `INVALID_INPUT` | 400 | 버그 — 오류 보고 |
| `ALREADY_LINKED` | 409 | 이미 서버 기록이 있는 구글 계정에 `/link` → `/choose`로 (D-166) |
| `NOT_FOUND` · `METHOD_NOT_ALLOWED` | 404 · 405 | 없는 API · 잘못된 방법 |
| `INSUFFICIENT_FUNDS` | 409 | 잔고 부족 (기기와 서버 잔고가 어긋남 → bootstrap 다시) |
| `REVISION_CONFLICT` | 409 | 다른 기기에서 저장됨 → 서버 데이터 받아서 덮기 |
| `SAVE_REJECTED` | 409 | 저장 차이가 비용과 안 맞음 → 서버 상태로 돌아감 (D-164) |
| `UPDATE_REQUIRED` | 426 | 게임 규칙 버전이 너무 옛것 → 앱 업데이트 안내 |
| `LIMIT_REACHED` | 409 | 하루 · 주 한도 |
| `NOT_AVAILABLE` | 409 | 아직 받을 수 없음(파견 진행 중 등) |
| `PURCHASE_INVALID` | 422 | 영수증 확인 실패 |
| `RATE_LIMITED` | 429 | 잠시 뒤 |
| `SERVER_ERROR` | 500 | 재시도(같은 `requestKey`) |

### 1-3. 게스트일 때

- 서버 계정이 없으므로 `/v1/events` · `/v1/errors` · `/v1/reports/bug` · `/v1/time` · `/v1/health`만 부른다(토큰 없이, `X-Install-Id`로).
- 판 정산 등은 지금처럼 **기기 안에서** 처리. 연동하는 순간 저장을 올리고 그 뒤부터 서버 처리.

---

## 2. 게임 API

### 2-1. 로그인 (구글 콘솔 작업 전에는 흐름만)

| API | 요청 | 응답 `data` | 쓰기 |
|---|---|---|---|
| `POST /v1/auth/google` | `{ idToken }` | `{ linkToken, email(가림), hasServerRecord, serverSummary?: { zone, characters, dm, stars, lastPlayed } }` | 없음 (5분짜리 `linkToken` 발급) — **구현 D-166** |
| `POST /v1/auth/link` | `{ linkToken, requestKey, save: <저장 v3 전체>, consent: [{kind, version}] }` | `{ session, user, wallet, gameData, stages, reward: 5000 \| 0 }` | 서버 기록이 없을 때만. 설계_테이블 4장 batch |
| `POST /v1/auth/choose` | `{ linkToken, side: 'device' \| 'server', requestKey, save? }` | `{ session, ...bootstrap }` | 버린 쪽 → `save_snapshots`, `device`면 서버 데이터를 기기 저장으로 교체 |
| `POST /v1/auth/refresh` | `{ refreshToken }` | `{ accessToken, refreshToken }` | 토큰 회전(옛 토큰 폐기). 응답을 못 받고 1분 안에 같은 토큰으로 다시 오면 같은 새 토큰(D-184) |
| `POST /v1/auth/signout` | — | `{}` | 세션 폐기 |
| `DELETE /v1/account` | `{ requestKey }` | `{}` | `pre_delete` 스냅샷 → 게임 데이터 삭제 · 개인정보 지우기 |

- **구글 토큰 확인**: Google 공개키(JWKS, 캐시)로 서명 확인 + `iss` · `aud`(웹 · 안드로이드 클라이언트 ID) · `exp`.
- **개발 전용 가짜 토큰**: 환경 변수 `DEV_FAKE_GOOGLE=1`일 때만 `idToken = "dev:<sub>:<email>"` 허용. 운영 배포에서는 이 값이 있으면 Worker가 시작하지 않게 막음.
- **세션 토큰**: 액세스 = Worker가 서명한 JWT(HS256, 15분, `sub = users.id`) · 리프레시 = 무작위 문자열(30일, DB에는 해시만).
- `auth_v2.js` 화면 규격(`linked · conflict · error`)에 맞춤: `hasServerRecord=true`면 `conflict` + `serverSummary`.
- **게스트 저장 업로드 검사**(`link` · `choose`의 `device`): 진행도 대비 상한(설계_테이블_D1 4-1) — 넘으면 상한까지만 인정 + `audit_flags`(`migration.suspicious.v1`) + 원본은 `save_snapshots`. 응답에 `adjusted: [{ field, sent, accepted }]`를 넣어 게임이 "일부 값이 조정됐어요" 안내.

### 2-2. 저장 · 불러오기

**`GET /v1/bootstrap`** — 접속 · 연동 직후 1회

```json
{ "user": { "no": "MO-000123", "nickname": null, "status": "active", "hasNoAds": false, "passUntil": null },
  "wallet": { "dm": 12500, "shards": 30, "cores": 4, "stones": 0, "stars": 87, "spentStars": 40 },
  "gameData": { "revision": 42, "character": "mech", "difficulty": "normal", "equipment": {}, "growth": {}, "pets": {},
                "dispatch": [], "stamina": {}, "offline": {}, "special": {}, "tutorial": {}, "ui": {} },
  "stages": { "normal": { "1-1": { "stars": [true,true,false], "cleared": true, "bestTime": 41.2 } }, "hard": {} },
  "commerce": { "orders": [], "weeklyPurchases": {}, "dailyAds": {}, "passClaimedToday": false } }
```

→ 게임은 이 값으로 `progress`를 채운다(`cloudSave_v2.js`가 저장 v3 모양으로 바꿔 `saveStore`에 넣음).

**`PUT /v1/save`** — 장착 · 성장 · 펫 · 튜토리얼 · 화면 상태 올리기 (D-164 A안 검사, **구현 D-180** — 응답에 서버 기록 전체 `save`도 실음, 소모가 없는 저장은 원장을 쓰지 않음). **바뀐 게 있을 때만**, 그리고 ① 판 정산 요청에 실어서(대부분) ② 연구소 · 상점 같은 화면을 나갈 때 ③ 앱이 내려갈 때 ④ 그 밖에는 2분 간격 — 기기 저장(2초)은 지금처럼

```json
{ "revision": 42, "requestKey": "…(UUIDv7)", "rulesVersion": 1,
  "gameData": { "equipment": {}, "growth": {}, "pets": {}, "tutorial": {}, "ui": {}, "character": "mech", "difficulty": "normal" },
  "spends": [ { "reason": "PART_UPGRADE", "currency": "dark_matter", "amount": 600, "ref": "arm_mech_laser" },
              { "reason": "GRADE_UP", "currency": "shards", "amount": 12, "ref": "arm_mech_laser" } ],
  "grants": [ { "reason": "PET_GRANT", "items": [ { "type": "pet", "id": "abyss_lantern", "op": "add" } ], "detail": { "source": "progress" } } ] }
```

- **재화 · 스테이지 기록 · 결제 권한 · 파견 · 방치 · 스페셜 · 피로도는 보내지 않음**(들어 있으면 `INVALID_INPUT`). 재화는 서버가 검사로 계산한 비용만큼 줄임.
- 서버 검사(설계_테이블_D1 4-2): 이전 vs 새 상태 차이 → 변화마다 허용 조건 · 기대 비용(게임 비용 함수) → **사유 · 재화별 기대 비용 합 = `spends` 합**일 때만 저장.
- 새 파츠 · 등급 상승으로 옵션 칸이 늘면 **서버가 옵션을 뽑아** 응답에 넣음 — 기기가 보낸 옵션은 무시, 기존 옵션이 바뀌어 있으면 거부.
- 통과 → `{ revision: 43, wallet, assigned: { options: { "arm_mech_laser": ["bossHunter", "recharge"] } } }` — 게임은 `assigned`를 그대로 반영.
- 거부 → `409 SAVE_REJECTED { violations: [{ field: "equipment.levels.arm_mech_laser", reason: "cost_mismatch", expected: 600, sent: 0 }] }` + 감사 `save.unexplained_change.v1` → 게임은 `bootstrap`으로 서버 상태로 돌아가고 "서버 기록으로 맞췄어요" 안내.
- `revision`이 다르면 `REVISION_CONFLICT` + 서버 데이터, `rulesVersion`이 받아줄 범위 밖이면 `UPDATE_REQUIRED`(앱 업데이트 안내).

**`GET /v1/time`** — `{ serverTime, kstDay, kstWeek }` (게스트 가능)

### 2-3. 재화를 얻는 곳 (1차 서버 계산)

| API | 요청 | 서버가 하는 일 | 응답 `data` |
|---|---|---|---|
| `POST /v1/battle/settle` (**구현 D-181** — 저장은 같이 싣지 않음, 피로도 확정은 아직 기기) | `{ requestKey, stageId, difficulty, character, result, clearTimeMs, kills, stars:[b,b,b], claimedDm, support?, staminaReserveId?, detail: { damageTaken, maxDps, skills:{id:n}, supportCalls, hpEndPct, clientPower }, save?: { revision, gameData, spends, grants } }` | 서버의 장착 상태로 **전투력 · 장착 요약을 다시 계산**해 기록 → 판 최대 DM으로 `claimedDm` 상한 → 새 별 보너스(300/개) → **드랍 · 코어 굴림** → 피로도 확정 → `save`가 있으면 같은 batch에서 저장 → 감사 규칙(`battle.dm_cap` · `stage.clear_time` · `battle.power_vs_time`) | `{ granted: { dm, starBonus, cores, shards, stones, parts:[{id, grade}] }, stageUpdate, wallet, revision, flags? }` |
| `POST /v1/special/settle` (**구현 D-182**) | `{ requestKey, mode:'boss'\|'tower'\|'smash', step?, score?, result, clearTimeMs, claimedDm }` | 하루 횟수 · 주간 최고 기록 확인, 보상 계산 | `{ granted, special, wallet, revision }` |
| `POST /v1/offline/claim` (**구현 D-182** — 요청은 `{ requestKey, pool: { stageId, difficulty, elapsedMs, dmBonus }, double }`, 광고 확인은 공급자 연결 뒤) | `{ requestKey, withAd?: adRewardId }` | 서버 시간으로 쌓인 시간 계산(상한 8시간, 패스 12시간), 광고면 2배 | `{ granted, offline, wallet }` |
| `POST /v1/dispatch/start` (**구현 D-182**) | `{ requestKey, character, zone }` | 서버 시각 기록 | `{ dispatch, revision }` |
| `POST /v1/dispatch/collect` (**구현 D-182**) | `{ requestKey, index }` | 끝났는지 서버 시간으로 확인 후 보상 | `{ granted, dispatch, wallet }` |
| `POST /v1/pass/claim` (**구현 D-183**) | `{ requestKey }` | `pass_until` 안 · 오늘 미수령 확인 | `{ granted, wallet, claimsLeft }` |
| `POST /v1/tutorial/reward` (**구현 D-182**) | `{ requestKey }` | 1회 확인 | `{ granted, wallet }` |

- 전투 중 DM은 지금처럼 게임이 실시간으로 화면에 더해 보여주고, **판이 끝나면 서버 값으로 맞춤**(차이가 있으면 결과 화면 숫자를 서버 값으로).
- 게스트일 때는 같은 계산을 기기에서(지금 코드 그대로).

> **D-183**: 판 정산의 `result: 'quit'`(작전 포기) = 전투 중 DM만, 기록 · 연패 · 별 · 코어 · 드랍 없음 / 스페셜맵은 오늘 횟수만 씀. `GET /v1/bootstrap` · 연동 응답에 `commerce: { mode, permanents[], pets[], pass: { startsAt, expiresAt, claimCount, lastClaimDay }, weekly: { week, products[] } }`. `POST /v1/stamina/buy { requestKey, price }` → `{ price, buy: { day, n } }` — 값이 다르면 `NOT_AVAILABLE` + 서버의 값 · 횟수.

> **D-184**: 판 정산(`battle/settle` · `special/settle`)과 `PUT /v1/save` 요청에 `device?: { stamina, offline }`(모양만 보고 보관). 판 보고의 `requestKey`는 **7일 전까지**(그 밖은 ±24시간). 판 시간 합이 흐른 시간 + 10분을 넘으면 `429 RATE_LIMITED { retryAfter }`. `POST /v1/auth/google` 응답에 `userNo`(서버 기록이 있을 때 — 같은 계정이면 고르기 없이 이어 감).

### 2-4. 재화를 쓰는 곳 (2차 서버 API — 1차는 `PUT /v1/save`의 `spends`)

`POST /v1/parts/buy` · `/v1/parts/upgrade` · `/v1/parts/grade-up` · `/v1/parts/craft` · `/v1/skills/upgrade` · `/v1/modules/buy` · `/v1/modules/upgrade` · `/v1/research/buy` · `/v1/stars/spend`(`{ kind: 'character' | 'trait' | 'skin', id }`) · `/v1/pets/upgrade` · `/v1/stamina/buy`

- 공통 요청 `{ requestKey, id, ... }` → 서버가 비용 계산 → 잔고 차감(`CHECK`로 부족 시 실패) → 원장 → 게임 데이터 → `{ cost, wallet, revision, result }`.
- 비용 계산은 게임 수치 모듈(`progress_v2` · `growth_v2` · `progressGrowth_v2`의 비용 함수)을 서버에서 그대로 가져다 씀 — 2차 시작 때 화면 코드와 분리 필요.

### 2-5. 상품 · 결제 · 광고

| API | 요청 | 응답 · 처리 |
|---|---|---|
| `POST /v1/iap/mock/verify` (**구현 D-183**, 개발 서버만) | `{ requestKey, productId, orderId: 'mock-…' }` | 시험 결제 — `purchases`(`store='mock'`, `is_test=1`, fulfilled) + 지급. `{ purchase, granted, commerce, wallet, save }` |
| `GET /v1/shop/products` (**구현 D-183**) | — | `products` 판매 중 + 이번 주 남은 횟수 · 보유 여부 |
| `POST /v1/iap/play/verify` (자리만 — 지금은 `NOT_AVAILABLE`) | `{ requestKey, productId, purchaseToken, orderId }` | 구글 플레이 API로 확인 → `purchases`(verified) → 지급(fulfilled) → acknowledge/consume. `{ purchase, granted, wallet }` |
| `POST /v1/iap/web/prepare` | `{ requestKey, productId }` | `purchases`(pending) 만들고 PG 결제창 값 `{ orderId, amount, orderName }` |
| `POST /v1/iap/web/confirm` | `{ orderId, paymentKey, amount }` | 서버 금액과 대조 → PG 승인 API → 지급 |
| `GET /v1/iap/restore` (**구현 D-183** — `{ commerce }`) | — | 영구 상품 · 펫 · 패스 상태 |
| `POST /v1/ads/claim` | `{ requestKey, placement }` | 하루 한도 확인 → `ad_rewards`(pending, `adRewardId`) — 광고 제거 · 패스면 바로 granted |
| `GET /v1/ads/ssv` | AdMob 콜백(서명 포함) | 서명 확인 → `ad_rewards` granted (`custom_data = adRewardId`) |
| `POST /v1/webhooks/play-rtdn` | Pub/Sub 푸시 | 환불 · 취소 → `purchases` refunded |
| `POST /v1/webhooks/pg` | PG 웹훅 | 상태 동기화 |
| `POST /v1/refund-requests` (**구현 D-185**) | `{ requestKey, purchaseId: 'PAY-000001', reason: 'not_received' \| 'duplicate' \| 'cancel' \| 'mistake' \| 'other', message }` | `refund_requests`(received) — 구매마다 처리 중 1건 · 최대 3번. `{ id: 'REF-0001', status }` |
| `GET /v1/purchases` (**구현 D-185**) | — | 내 결제 내역 50건(환불 요청 화면용) — `items[]: { id, productId, name, amountKRW, status, isTest, at, refund: { id, status } \| null, canRequestRefund }` |

- 상점 시험 모드(`commerceDev_v2`, 가짜 결제)는 개발 서버에서 `store='mock'`, `is_test=1`로 기록 → 대시보드 숫자에서 빠짐.

### 2-6. 로그 · 운영

| API | 요청 | 처리 |
|---|---|---|
| `POST /v1/events` (**구현 D-185** — 요청은 `{ kind: 'start' \| 'end', sessionId, playSec, counts: { 이벤트: 횟수 }, attribution? }`) | `{ events: [...] }` — **세션 시작 · 끝에 한 번씩만**(그 사이 이벤트는 기기에 모았다가 같이), 동의한 경우만 | 원본은 **Analytics Engine**(하루 무료 10만 건 — 세션 요약 1건 + 핵심 이벤트만 보냄, `screen_view` 등은 세션 요약 안 숫자로), D1은 `installs` · `daily_activity` UPSERT 1번 |
| `POST /v1/errors` (**구현 D-185** — 서로 다른 오류 10개까지, `fatalSession` · `count` 추가) | `{ errors: [{ code, message, stack, fatal, sessionId, context }] }` (최대 20개, 기기에서 같은 오류는 묶어서 횟수로) | 지문 묶음 → `error_groups` 건수 · `error_group_installs` · 표본은 **묶음마다 하루 5건만** `error_events` · `daily_activity.error_count`. 치명 오류가 아니면 다음 `events` 때 같이 보냄 |
| `POST /v1/reports/bug` (**구현 D-185**) | `{ title, description, steps[], expected, actual, frequency, device, lastError? }` | `bug_reports`(received). 게스트도 가능, 하루 5건, 마지막 오류 묶음과 연결. `{ id: 'BUG-0001' }` |
| `GET /v1/health` | — | `{ ok, version, db: 'ok' }` |

---

## 3. 관리자 API (`/admin/v1/*`)

### 3-1. 공통

> **구현 D-186** — 게임 서버와 다른 Worker(`server/src/admin.js`, `wrangler.admin.jsonc`). 아래 표와 다른 점: 목록은 `cursor` 대신 `offset` · 응답 `hasMore` · `nextOffset`, CSV는 화면이 만듦(목록 `limit` 최대 1,000), 환불 요약은 `payments/summary.refunds`, 알림은 `{ items, navCounts: { errors, audits, refunds } }`, 유저 상세는 `wallet` · `audits` 추가, 제보 메모 이름은 `note`, `assignee`는 처리한 사람으로 자동. 추가: `GET /admin/v1/me`, `GET · PUT /admin/v1/admins`(owner). 없음: `payments/:id/retry`(2차). 바꾸는 요청은 `X-Admin: 1` 헤더 필요(다른 사이트에서 보낸 요청 막기).

- **인증**: Cloudflare Access가 앞단에서 로그인 처리 → Worker는 Access가 넘겨준 `ctx.access`의 이메일로 `admins` 조회 (없으면 막음). **→ D-187로 대체**: 로그인 쿠키 → `admin_sessions` → `admins`. `POST /admin/v1/auth/login` `{ email, key }` · `/auth/setup` `{ email, code, key }`(로그인 없이) · `/auth/logout` · `/auth/password` `{ key, next }`. `key` = 브라우저가 비밀번호로 만든 64자리 값(`key.js`). 오류: 401 `WRONG_LOGIN` · 400 `SETUP_EXPIRED` · 429 `TOO_MANY_TRIES`. 역할: `viewer` 조회 · `operator` 상태 · 메모 · `owner` 유저 상태 · 상품 · 설정.
- **공통 조건**: `period=today|7|30` · `platform=all|android|ios|web` · 목록은 `q`(검색) · `status` · `cursor` · `limit`(기본 50).
- **공통 응답**: `{ range: { from, to, prevFrom, prevTo }, generatedAt, ... }` — 화면 상단 기간 · '집계 기준 시각'.
- **CSV**: 목록 API에 `format=csv` → UTF-8 BOM · 첫 줄들에 조건(기간 · 플랫폼 · 목록 구분) — 지금 샘플의 `exportCsv`와 같은 모양.
- **바꾸는 요청**(PATCH)은 모두 `admin_actions`에 전 · 후 값 기록.

### 3-2. 화면별

| API | 응답 `data` (화면 항목) |
|---|---|
| `GET /admin/v1/overview` | `kpis: { dau, newUsers, revenue, payingUsers }` 각각 `{ value, deltaPct, spark[] }` · `trend: { users: { labels, current, previous }, revenue: {…} }` · `retention: { d1, d1Delta, d7, d30 }` · `topPayers[5]: { rank, no, nickname, net, count, status, lastSeenAt }` · `issues[]: { kind: 'payment'\|'error'\|'audit', title, desc, badge, at }` · `alert: { unfulfilled }` |
| `GET /admin/v1/notifications` | `[{ kind, title, at, link }]` · `unread`(헤더 종) · `navCounts: { errors, audits }`(왼쪽 메뉴 숫자 — 미해결 오류 묶음 + 처리 전 제보, 감사 대기) |
| `GET /admin/v1/users` | `kpis`(대시보드와 같음) · `items[]: { rank, no, nickname, platform, progress, net, count, status }` |
| `GET /admin/v1/users/:no` | `{ no, nickname, status, statusReason, platform, net, lifetimeNet, progress, dm, lastSeenAt, createdAt, linkedEmailMasked, recent[]: { type: 'battle'\|'spend'\|'login', text, at } }` |
| `GET /admin/v1/users/:no/history` | 습득 내역 `asset_history` — `{ items[]: { at, action, currencyDelta, items, detail, ref } }`, `type`(battle · dispatch · purchase · …) 필터, 14일 넘은 판은 R2 보관본 |
| `PATCH /admin/v1/users/:no/status` | `{ status, reason }` (owner) |
| `GET /admin/v1/payments/summary` | `{ revenue, count, refund, unfulfilled }` 각각 값 · 증감 |
| `GET /admin/v1/payments` | `items[]: { id: 'PAY-…', user: { no, nickname }, product, amount, status, platform, at }` |
| `GET /admin/v1/payments/:id` | 위 + `steps[]: { name, at, ok, note }` · `refundRequests[]` · `attempts` · `lastError` |
| `POST /admin/v1/payments/:id/retry` | (2차, owner) 미지급 재지급 — 중복 지급 검사 후 |
| `GET /admin/v1/refund-requests` | `summary: { total, pending, pendingAmount }` · `items[]: { id: 'REF-…', paymentId, user, product, reason, amount, status, usageState, usageNote, at }` |
| `GET /admin/v1/refund-requests/:id` | 위 + `message` · `adminNote` · `payment` |
| `PATCH /admin/v1/refund-requests/:id` | `{ status?, usageState?, usageNote?, adminNote? }` |
| `GET /admin/v1/products` | `[{ id, name, price, isActive, sold, revenue }]` (기간) |
| `PATCH /admin/v1/products/:id` | `{ isActive }` (owner) |
| `GET /admin/v1/monitoring` | `kpis: { affectedUsers, events, openGroups, crashFreePct }` · `items[]`(source=all\|automatic\|user — 자동 오류와 제보를 합친 목록: `{ source, id, title, code\|reporter, count, users, status, platform, version, at }`) |
| `GET /admin/v1/errors/:id` | 묶음 정보 + `samples[5]: { requestId, endpoint, message, device, version, at }` |
| `PATCH /admin/v1/errors/:id` | `{ status?, severity?, assignee?, note? }` |
| `GET /admin/v1/bug-reports/:id` | `{ id, title, reporter, status, device, version, at, frequency, description, steps[], expected, actual, relatedErrorId }` |
| `PATCH /admin/v1/bug-reports/:id` | `{ status?, severity?, relatedErrorId?, adminNote? }` |
| `GET /admin/v1/audits` | `kpis: { open, high, reviewedToday, normalToday }` · `items[]: { id: 'AUD-…', user, reason, risk, status, at }` |
| `GET /admin/v1/audits/:id` | `{ reason, risk, observed, expected, rule, status, note, history[] }` |
| `PATCH /admin/v1/audits/:id` | `{ status: 'reviewing'\|'normal'\|'sanction_review', note }` |
| `GET /admin/v1/economy` | `kpis: { earned, spent, spendRatio, suspicious }` · `rows[]: { direction, path, amount, sharePct, paid }` · `currency` 선택(기본 DM) |
| `GET /admin/v1/retention` | `summary: { d1, d7, d30 }` · `cohorts[30]: { day, size, d1, d7, d30 }` (null = 집계 중) |
| `GET /admin/v1/settings` · `PUT` | `{ alerts: { errorSpike, unfulfilled, auditHigh } }` |
| `GET /admin/v1/admin-actions` | `[{ actor, actorName, action, target, at, label }]` |

---

## 4. 게임 쪽 연결 (파일)

| 새 파일 / 고칠 곳 | 연결하는 API |
|---|---|
| `js/engine_v2/api_v2.js` (**3단계 구현, D-179**) | 공통: 주소 · 토큰 · 재발급 · `requestKey` · 재시도 · `serverTime` 보정 |
| `js/engine_v2/authProvider_v2.js` → `setAuthProvider` (**3단계 구현**) | 2-1 — 연동 · 고르기 뒤 서버 기록을 기기 저장에 넣고 다시 시작 |
| `js/engine_v2/cloudSave_v2.js` (**3 · 4단계 구현**) | `GET /v1/bootstrap`(접속 확인 — 기기를 덮지 않음) · `PUT /v1/save`(**D-180** — `spends`는 소모 함수 대신 같은 검사 코드 `rules/saveCheck_v2.js`가 만듦) |
| `battle_v2.js` · `battle/growth.js` · `progress*_v2.js` · `offlineReward_v2.js` · `tutorial_v2.js` | 2-3 (연동 상태일 때만 서버, 게스트는 지금 그대로) |
| `cloudRewards_v2.js` · `cloudHooks_v2.js` → `progressCommerce_v2.js` · `progressStamina_v2.js` (**D-183**) | 2-5 구매 · 패스 · 복원, `POST /v1/stamina/buy`. 스토어 결제 창 · 광고는 `commerceProviders_v2.js`(공급자 계약 뒤) |
| `serverLog_v2.js` (**D-185**) — `analytics_v2.js` 공급자 + `errorLog_v2.js` `onErrorReport` | `POST /v1/events` · `POST /v1/errors` (동의 · 설정 켬일 때만, 세션 시작 · 화면이 가려질 때) |
| `js/ui_v2/helpDesk_v2.js` (**D-185**, 설정 › 정보 · 상점에서 엶) | `POST /v1/reports/bug` · `POST /v1/refund-requests` · `GET /v1/purchases` |
| `admin-dashboard-v2/dist/api.js`(새) | 3장 전부 |
