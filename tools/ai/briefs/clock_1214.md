[작업] 게임 규칙이 쓰는 "지금 시각"을 한곳(`js/engine_v2/clock_v2.js`)으로 모은다. 지금은 방치 보상 · 피로도 회복 · 하루/주간 한도 · 기간제 상품 · 파견 · 공개 일정이 전부 `Date.now()`(기기 시계)를 직접 읽는다. 서버가 준비되면 서버 시각으로 맞출 수 있게 길만 만든다. **서버와 통신하는 코드는 넣지 않는다. 동작은 지금과 완전히 같아야 한다(맞추기 전에는 기기 시계 그대로).**

1. 새 파일 `js/engine_v2/clock_v2.js`
   - `export function gameNow()` → `Date.now() + offset`. **부를 때마다 `Date.now()`를 새로 읽는다**(값이나 함수 참조를 모듈 로드 때 잡아 두지 말 것 — 자동 검사가 `Date.now`를 바꿔 끼운다).
   - `export const gameClock = { now, offset(), source(), sync(serverMs, opts), syncFromResponse(response, opts), reset() }`
     - `sync(serverMs, { rttMs = 0 } = {})`: `serverMs`가 유한한 양수일 때만 `offset = serverMs + rttMs / 2 - Date.now()`, `source` 를 `'server'` 로, `true` 반환. 아니면 아무것도 안 바꾸고 `false`.
     - `syncFromResponse(response, opts)`: `response.headers.get('Date')` 를 `Date.parse` 해서 `sync` 로 넘김. 헤더가 없거나 못 읽으면 `false`.
     - `reset()`: offset 0, source `'device'`.
     - offset 은 메모리에만 둔다(저장 안 함).
   - 파일 머리 주석에 목적 · 쓰는 법 · "아직 맞추는 곳 없음(서버 시간 API가 생기면 로그인/부트스트랩 응답에서 sync)" 을 적는다.
2. 아래 파일에서 **게임 규칙과 그 남은 시간 표시**에 쓰는 `Date.now()` 를 `gameNow()` 로 바꾼다 (기본 인자 `now = Date.now()` → `now = gameNow()` 포함). import 는 각 파일의 기존 import 스타일대로.
   `js/engine_v2/kstTime_v2.js`, `offlineReward_v2.js`, `progressStamina_v2.js`, `progressCommerce_v2.js`, `progressGrowth_v2.js`(파견), `progressPets_v2.js`, `progressSpecial_v2.js`, `progress_v2.js`, `special_v2.js`, `tower_v2.js`, `contentSchedule_v2.js`, `difficulty_v2.js`(주간 변이), `pets_v2.js`, `growth_v2.js`, `commerceProviders_v2.js`, `js/ui_v2/dispatchUi_v2.js`, `js/ui_v2/menu_v2.js`
   - 각 자리마다 판단한다: 보상 · 회복 · 한도 · 기간 · 공개 일정 · 주간 구성 · 그 표시면 바꾼다. **고유 id 만들기(`ally_${Date.now()}` 같은 것) · 캐시 무효화 쿼리 · 걸린 시간 재기 · 로그 시각이면 그대로 둔다.**
   - 바꾸지 않는 파일: `analytics_v2.js`, `errorLog_v2.js`, `auth_v2.js`, `tutorial_v2.js`, `remoteAssets_v2.js`, `js/engine_v2/battle/*`, `enemies_v2.js`, `js/ui_v2/appUpdate_v2.js`, `js/ui_v2/title_v2.js`, `js/lib/*`, 구버전 `js/engine/`.
   - `new Date()` (인자 없음)로 규칙을 계산하는 곳이 위 파일들에 있으면 `new Date(gameNow())` 로.
   - 순환 import 가 생기지 않게: `clock_v2.js` 는 아무것도 import 하지 않는다.
3. 새 검사 `tools/tests/test_clock.py` (다른 검사 파일 — 예: `tools/tests/test_offline_reward.py` — 과 같은 `run(ctx)` 틀, `ctx.game()` · `g.enter_v2()` · `g.js()` · `ctx.check()`):
   - 기본: `gameClock.source() === 'device'`, `|gameNow() - Date.now()| < 50`
   - `gameClock.sync(Date.now() + 3600000)` 뒤 `gameNow() - Date.now()` 가 약 1시간, `kstDayKey()` 가 `kstDayKey(Date.now() + 3600000)` 과 같음, 피로도 보기(`progress.staminaView()` 가 있으면)가 1시간만큼 더 회복된 값
   - 잘못된 값(`NaN`, `-1`, `'x'`)은 `false` 이고 offset 그대로
   - `syncFromResponse(new Response('', { headers: { Date: new Date(Date.now() + 7200000).toUTCString() } }))` → 약 2시간(헤더는 초 단위라 ±1.5초 허용), 헤더 없는 응답은 `false`
   - `reset()` 뒤 다시 device · 0
   모듈은 `await import('/js/engine_v2/clock_v2.js')` 로 가져온다. 검사 목록 파일(`tools/tests/run_all.py`)에 모듈 이름을 넣는 자리가 있으면 `test_clock` 을 추가한다.
4. 확인: 바꾼 JS 마다 `node --check`. 브라우저 검사는 네가 돌리기 어렵다면 돌리지 말고 그렇게 보고한다.

보고에 꼭 넣을 것: 파일별로 바꾼 자리 수와 **일부러 그대로 둔 자리와 이유**, 애매했던 자리.
