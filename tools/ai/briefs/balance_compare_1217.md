[작업] 밸런스 측정 결과 두 묶음을 비교하는 도구 `tools/tests/balance_compare.py` 를 새로 만든다. 이 파일 하나만 만든다 (다른 파일 수정 금지).

배경
- `tools/tests/balance_sim.py` 가 조합 × 판을 자동 전투로 돌려 `balance_<조합>_Lv<레벨>[_<난이도>]_z<구역>.json` 을 남긴다.
- 한 번 잰 결과는 폴더로 옮겨 둔다. 예: `tools/tests/_out/balance_1122_d158_normal/`, `tools/tests/_out/balance_1122_d158_hard/` (실제 파일이 있으니 읽어서 구조를 확인할 것).
- 파일 구조: `{ build, level, difficulty, gear, results: [ { stage: "3-1", win, time, hp, over, limit, stars, dist, kills, timeout, ... } ], errors }`.
  진 판은 `win: false`. 그중 `timeout: true` 면 시간 초과, 아니면 쓰러짐(목숨 소진). `errors` 는 측정 자체가 실패한 판 목록일 수 있다(형식은 파일을 읽어 확인).

만들 것
- 실행: `python tools/tests/balance_compare.py <앞 폴더> <뒤 폴더> [--out 결과.md]`
  폴더는 저장소 맨 위 기준 경로 또는 절대 경로. 뒤 폴더만 주면(인자 1개) 그 폴더 하나의 요약만.
- 출력은 한국어 마크다운(표준 출력, `--out` 이 있으면 그 파일에도 UTF-8로):
  1. 조합별 표 — 줄 하나가 (구역, 조합, 레벨, 난이도). 칸: 클리어 `앞 → 뒤`(예 `8/11 → 6/11`), 평균 클리어 시간(초, 이긴 판만, 소수 없음) `앞 → 뒤`, 별 합 `앞 → 뒤`, 진 판 원인 뒤쪽 기준(`시간 n · 쓰러짐 n`), 달라진 판(이김→짐, 짐→이김인 판 이름을 `−3-B +3-2` 처럼).
     구역 → 조합 이름 → 레벨 순으로 정렬. 한쪽 폴더에만 있는 조합은 없는 쪽을 `-` 로.
  2. 구역별 합계 표 — 구역마다 전체 클리어 `앞 → 뒤`, 평균 시간 `앞 → 뒤`.
  3. 눈에 띄는 것 목록 — (a) 뒤쪽에서 11판 중 4판 이하만 깬 조합(너무 약함), (b) 뒤쪽 평균 클리어 시간이 제한 시간(`limit`) 평균의 35% 이하인 조합(너무 빠름), (c) 클리어 수가 앞보다 3판 이상 줄거나 늘어난 조합.
- 표준 라이브러리만 쓴다. 파일 이름에서 구역(`_z<숫자>`)을 읽되 없으면 결과의 stage 앞자리로 구한다.
- Windows 콘솔에서 한글이 깨지지 않게 `sys.stdout.reconfigure(encoding='utf-8')` 를 쓴다.
- 파일 맨 위에 다른 도구들처럼 한국어 설명 주석(용도 · 실행 예)을 단다.

확인
- `python tools/tests/balance_compare.py tools/tests/_out/balance_pre_balance_1122_d158_normal tools/tests/_out/balance_1122_d158_normal` 를 직접 돌려 표가 나오는지 보고, 보고에 출력 앞부분을 붙인다.
- `python tools/tests/balance_compare.py tools/tests/_out/balance_1122_d158_hard` (폴더 하나) 도 돌려 본다.
