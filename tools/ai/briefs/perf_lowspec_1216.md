[작업] 저사양 옵션이 실제로 프레임을 얼마나 살리는지 재는 도구를 새로 만든다. 새 파일 `tools/tests/perf_lowspec.py` 하나만 만든다 (다른 파일은 고치지 않는다 — `tools/tests/perf_battle.py` 와 `common.py` 는 읽고 가져다 쓰기만).

배경: 게임에 저사양 옵션(설정 — `js/engine_v2/settings_v2.js`, `displayRes.js`, `perfHint_v2.js`, `vfx/vfxPlayer.js`, `js/ui_v2/settingsPanel_v2.js` 에서 "저사양"/`lowSpec` 류를 찾아 어떤 설정 키가 무엇을 줄이는지 먼저 파악)이 있는데, 켰을 때 효과를 잰 수치가 없다. 실제 휴대폰 대신 PC 헤드리스 Chrome에서 CPU를 느리게 해서 견줘 본다.

만들 것
- `perf_battle.py` 의 재는 방식(구역 3 스테이지 · 적 N명 · 스킬 계속 사용 · rAF 프레임 간격 · loop/render/_draw 시간 · CDP CPU throttle)을 그대로 쓴다. 함수가 import 해서 쓸 수 있게 돼 있으면 import, 아니면 필요한 만큼만 옮겨 적는다.
- 조건: (저사양 옵션 끔, 켬) × (CPU 느리게 1, 4, 6) × 휴대폰 크기 화면(892×412, 터치) — 조건마다 같은 장면을 SECONDS초.
  저사양 옵션이 여러 개(예: 해상도 · 이펙트 줄이기)로 나뉘어 있으면 "모두 끔 / 모두 켬" 두 가지에 더해 옵션 하나씩만 켠 조건도 잰다.
- 출력: 한국어 표 (조건 · fps · p95 프레임 간격 · 최대 간격 · loop/render/draw ms) + 끔 대비 켬의 fps 변화(%)를 조건마다 한 줄. 결과를 `tools/tests/_out/perf_lowspec.json` 에 저장(폴더가 없으면 만든다).
- `--quick` (CPU 4만) 옵션. 전체 실행이 5분을 넘지 않게.
- 파일 머리 주석에 목적 · 실행법 · "PC에서 CPU만 느리게 한 값이라 실제 기기의 발열 · 그래픽 칩 한계는 못 본다"를 적는다.
확인: `python -m py_compile tools/tests/perf_lowspec.py`. 가능하면 `PYTHONUTF8=1 PYTHONIOENCODING=utf-8 python tools/tests/perf_lowspec.py --quick` 로 한 번 돌려 표가 나오는지 보고 결과를 보고에 붙인다(못 돌리면 못 돌렸다고 적는다).
보고에 넣을 것: 저사양 옵션의 설정 키와 각각 줄이는 것(file:line), 도구가 그 옵션을 어떻게 켜는지.
