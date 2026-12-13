[작업] 플레이 스토어용 묶음(AAB)을 점검하는 도구 `app/check_play_bundle.py` 를 새로 만든다. 이 파일 하나만 만든다 (다른 파일 수정 금지).

배경
- `python app/release.py --play` 가 `app/dist/MadOverlord-<VERSION>-b<BUILD>-play.aab` 를 만든다. AAB는 zip이다.
  예전 파일 `app/dist/MadOverlord-0.2.4-b7-play.aab` 가 있으니 구조를 직접 열어 확인할 것 (게임 파일은 `base/assets/public/…`, 코드는 `base/dex/classes*.dex`, 매니페스트는 `base/manifest/AndroidManifest.xml`).
- 플레이판에는 들어가면 안 되는 것이 있다:
  1. `base/assets/public/index.html` 안의 글자 `madOverlordUpdateFeed` (개발판 업데이트 주소) 와 `madOverlordDevTools` (시험 모드 표시)
  2. dex 안의 `AppUpdatePlugin` (개발판 전용 업데이트 플러그인 — dev 묶음에만 있어야 함)
- 플레이판에 꼭 있어야 하는 것:
  1. dex 안의 `AppBackPlugin` (뒤로 단추), `RemoteFilesPlugin`
  2. `base/assets/public/assets/fonts/fonts.css` 와 `.woff2` 파일 1개 이상 (글꼴을 앱 안에)
  3. `base/assets/public/js/engine_v2/devGate_v2.js`, `js/engine_v2/errorLog_v2.js`, `js/ui_v2/backButton_v2.js`
  4. index.html 이 바깥 글꼴 서버(`fonts.googleapis.com`)를 부르지 않음

만들 것
- 실행: `python app/check_play_bundle.py [AAB 경로] [--limit-mb 200] [--top 25] [--out 결과.md]`
  경로를 안 주면 `app/dist/` 에서 이름이 `-play.aab` 로 끝나는 파일 중 가장 최근에 고쳐진 것.
- 출력은 한국어 마크다운(표준 출력, `--out` 이 있으면 그 파일에도 UTF-8로):
  1. 요약: 파일 이름 · AAB 크기(MB) · 압축 푼 크기 합 · 파일 수 · `--limit-mb` 와 비교(넘으면 ⚠, 80% 넘으면 주의). 한도 숫자는 인자로 받는 값일 뿐이라는 것을 출력에 적는다(실제 플레이 한도는 스토어 문서로 확인하라는 한 줄).
  2. 위의 '들어가면 안 되는 것' · '꼭 있어야 하는 것' 점검표 — 항목마다 ✅ / ❌ 와 근거(찾은 파일 · 개수).
  3. 폴더별 크기 표: `base/assets/public/assets/` 아래 두 단계(예: `sprites/rig`, `audio/bgm`)까지 묶어 압축 크기 · 원래 크기 · 파일 수, 큰 순.
  4. 가장 큰 파일 `--top` 개 (압축 크기 기준).
  5. 확장자별 합계.
- 끝 코드: 점검표에 ❌ 가 하나라도 있거나 한도를 넘으면 1, 아니면 0.
- 표준 라이브러리만 쓴다(zipfile). dex 는 바이트에서 글자를 찾는다(`b'AppUpdatePlugin'`).
- Windows 콘솔에서 한글이 깨지지 않게 `sys.stdout.reconfigure(encoding='utf-8')` 를 쓴다.
- 파일 맨 위에 한국어 설명 주석(용도 · 실행 예)을 단다.

확인
- `python app/check_play_bundle.py app/dist/MadOverlord-0.2.4-b7-play.aab` 를 직접 돌려 본다. 이 예전 묶음(10-26)은 글꼴 · devGate · errorLog · backButton · AppBackPlugin 이 없으므로 ❌ 가 여러 개 나오고 끝 코드 1이 정상이다. 보고에 출력 앞부분을 붙인다.
