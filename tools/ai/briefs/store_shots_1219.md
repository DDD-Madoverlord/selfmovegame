[작업] 스토어(구글 플레이) 등록용 화면 그림을 찍는 도구 `tools/store/capture_store_shots.py` 를 새로 만든다. 이 파일 하나만 만든다 (폴더 `tools/store/` 는 새로 만들어도 된다. 다른 파일 수정 금지).

배경
- 자동 검사 도구 `tools/tests/common.py` 에 게임을 띄우는 `start_server`, `Game`(Playwright · Chrome), `Game.enter_v2()`, `Game.battle(build)`, `Game.js(code)`, `Game.wait(ms)`, `Game.page` 가 있다. `tools/tests/balance_sim.py` 와 `tools/tests/test_back_button.py`, `test_mobile_layout.py` 가 쓰는 방법을 읽고 그대로 따른다 (`sys.path` 에 tools/tests 를 넣고 import).
- 게임 화면 전환: `window.madOverlordGameV2.switchScreen('menu'|'select'|'lab'|'battle')`. 진행 기록은 `progress.recordStage(id, { stars:[true,true,true], cleared:true, time:60 }, 'normal')`.
- 출시 범위는 구역 1~4 · 캐릭터 4명(거대로봇 mech · 거대괴수 kaiju · 타락 히어로 hero · 합성괴인 chimera)이다. 숨김 구역 · 캐릭터 · 나이트메어 난이도 · 시험 모드 · 밸런스 탭(.v2-tunetab)은 그림에 나오면 안 된다
  → 주소에 `openGroups=1` 과 `features=nightmare` 를 넣지 말 것 (Game 클래스가 기본으로 넣으므로, 페이지를 만든 뒤 그 둘을 뺀 주소로 다시 `goto` 한다. `skipTitle=1` 은 남겨도 된다).

만들 것
- 실행: `python tools/store/capture_store_shots.py [--out tools/store/_out] [--size 1920x1080] [--phone]`
  기본은 가로 1920×1080 PC 배치. `--phone` 이면 휴대폰 배치(터치, viewport 915×412, device_scale_factor 로 결과가 가로 1920 이상이 되게)로 한 벌 더.
- 찍을 장면(파일 이름은 `01_title.png` 처럼 번호 + 영문):
  1. 시작 화면(타이틀) — `skipTitle` 없이 연 첫 화면
  2. 메인 화면 — 구역 1~2를 깬 상태(별 3개)로 지도가 채워진 모습
  3. 캐릭터 선택 화면
  4. 연구소 — 거대로봇 파츠 목록
  5. 전투 — 구역 1, 적 여러 마리와 싸우는 중(시작 6~8초 뒤)
  6. 전투 — 필살기 쓰는 순간(`b.ultGauge = 1; b.useSkill('head')` 뒤 0.6초)
  7. 전투 — 구역 3 타락 히어로(조합은 balance_sim.py BUILDS 의 'hero')
  8. 결과 화면 — 승리(MISSION COMPLETE)
- 찍기 전에 성장 안내 막대(#tutorial-progress-v2) · 말풍선(.v2-coach) · 느린 기기 안내(.v2-perfhint) · 밸런스 탭(.v2-tunetab)은 `display:none` 으로 가린다.
- 장면 하나가 실패해도 나머지를 계속 찍고, 끝에 성공/실패 목록을 한국어로 출력한다. 전체 시간 제한 10분.
- 파일 맨 위에 한국어 설명 주석(용도 · 실행 예 · 플레이 스토어 화면 그림 조건은 스토어 문서로 확인하라는 한 줄)을 단다.
- `tools/store/_out/` 은 결과 폴더다 (git에 올리지 않을 것 — .gitignore 는 Claude가 고친다. 보고에 적어 둘 것).

확인
- 직접 돌려 그림이 나오는지 본다. 네 환경에서 Chrome 실행이 안 되면 `python -m py_compile` 만 하고 그 사실을 보고에 적는다.
