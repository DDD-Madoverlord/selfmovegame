[작업 — 읽기 전용 조사] 지금 게임이 기기에 저장하는 것의 전체 목록을 만든다. 서버 DB 설계 문서를 지금 저장 구조에 맞추려는 준비다. 파일은 고치지 않는다.

조사할 곳 (v2만)
- `js/engine_v2/progress_v2.js` 의 `save()` · `load()` 와 그 주변, `js/engine_v2/progressGrowth_v2.js` (`loadGrowth` 등), `js/engine_v2/progressStamina_v2.js`, `js/engine_v2/stamina_v2.js`,
  `js/engine_v2/saveStore_v2.js` (백업 · 검사 · 키 목록), `js/engine_v2/offlineReward_v2.js`, `js/engine_v2/pets_v2.js`, `js/engine_v2/support_v2.js`, `js/engine_v2/dispatch*.js`, `js/engine_v2/special_v2.js`,
  `js/engine_v2/commerce*.js`, `js/engine_v2/auth_v2.js`, `js/engine_v2/analytics_v2.js`, `js/engine_v2/liveTune_v2.js`, `js/engine_v2/errorLog_v2.js`, `js/ui_v2/settingsPanel_v2.js`, `js/ui_v2/title_v2.js`, `js/engine/state.js`(v2가 쓰는 재화)
- 그 밖에 `localStorage` 를 쓰는 곳 전부 (`rg "localStorage|saveStore\." js --glob '!js/lib/**'`).

답에 넣을 것 (한국어 마크다운)
1. localStorage 키 표: 키 이름 · 어느 파일이 쓰나 · 무엇인가 · 서버에 올려야 하나(진행 = 예 / 기기 설정 · 기록 = 아니오, 네 판단과 근거 한 줄).
2. 진행 저장(`mo_v2_save`)의 필드 표: 필드 이름 · 타입과 모양(예: `{ [stageId]: { cleared, stars:[b,b,b], time, losses } }`) · 뜻 · 기본값 · 불러올 때 검사/고침 규칙(있으면 file:line) · 치트로 고치면 위험한가(재화 · 해금 · 시간 기반이면 예).
   난이도별 기록(`diffStages`), 피로도(`stamina`), 등급 · 옵션 · 조각 · 코어 · 스킬 레벨 · 모듈 · 연구 · 특성 · 파견 · 펫 · 지원 · 방치 보상 · 상점/패스 · 튜토리얼/안내(tips) · 캐릭터 해금 · 커먼 기본 세트(owned) 를 빠뜨리지 말 것.
3. 시간에 기대는 필드 목록(기기 시계를 쓰는 것: 피로도 회복 · 방치 보상 · 하루 횟수 초기화 · 기간제 상품 · 주간 변이 등)과 각각 어느 함수가 시각을 읽는지(file:line). 서버 시간으로 바꿔야 할 후보다.
4. 저장 버전 · 옮기기(migration) 규칙이 있으면 정리.
5. 확인하지 못한 것 · 애매한 것.
각 항목에 file:line 근거를 단다. 추측은 추측이라고 적는다.
