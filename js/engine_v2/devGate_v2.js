/* ==========================================================================
   PROJECT: MAD OVERLORD // 시험 기능 문 (12-14 — 출시 체크리스트 '플레이용 빌드에서 시험 모드 막기')
   시험 모드(메인 왼쪽 위 아이콘 5번) · 밸런스 조절 패널(?tune=1 · 저장된 조절 값) · 시험용 전체 해제 · 피로도 끄기는
   개발 환경에서만 열린다. 플레이 스토어 묶음과 공개 웹판에서는 닫힘 — 이 기기에 남은 조절 값도 읽지 않는다.
   열리는 곳:
     - 개발 PC (localhost · 127.0.0.1 — 자동 검사 포함)
     - 개발판 앱 (NAS APK — 업데이트 플러그인 AppUpdate가 있는 dev 묶음. 플레이 묶음에는 없음)
     - 빌드가 표시를 넣은 웹판 (app/build_www.py --web --dev-tools → window.madOverlordDevTools = true, 팀만 보는 곳에 올릴 때)
   표시는 모듈을 읽을 때 한 번만 본다 — 게임이 뜬 뒤 콘솔에서 바꿔도 열리지 않음.
   window.madOverlordDevTools = false 를 먼저 넣으면 개발 환경에서도 닫힘 (닫힌 모습을 검사할 때 — test_dev_gate.py)
   ========================================================================== */

const FLAG = globalThis.madOverlordDevTools;

/** 환경만 보고 판단 (검사에서 가짜 환경을 넣어 볼 수 있게 따로 둠) */
export function devEnvironment(env = globalThis) {
    const loc = env.location || {};
    const appDev = !!env.Capacitor?.Plugins?.AppUpdate;
    const app = !!env.madOverlordApp || !!env.Capacitor?.isNativePlatform?.();
    const local = !app && ['http:', 'https:'].includes(loc.protocol)
        && ['localhost', '127.0.0.1', '[::1]'].includes(loc.hostname);
    return appDev ? 'app-dev' : local ? 'local' : app ? 'app-play' : 'public';
}

const ALLOWED = FLAG === false ? false : FLAG === true ? true : ['app-dev', 'local'].includes(devEnvironment());

/** 시험 기능을 써도 되는 빌드인가 */
export function devToolsAllowed() {
    return ALLOWED;
}

/* 등급 심사용 묶음 (12-16, D-175 — app/release.py --review가 window.madOverlordReview = true 를 넣음):
   플레이 묶음과 똑같되, 심사하는 사람이 모든 내용을 볼 수 있게 잠금 해제(메뉴 왼쪽 위 아이콘 5번)만 열린다.
   1단계(5번) = 공개 범위(지금 열린 구역)의 모든 판 · 하드 · 헬, 2단계(다시 5번) = 공개된 캐릭터와 그 파츠를 최고 성장으로.
   12-17 D-177: 심사 범위를 출시 범위(구역 1~4)로 좁힘 — 2단계에서도 공개 예정 구역 · 캐릭터 · 나이트메어 · 특성 트리는 열리지 않음.
   웹판 심사용은 app/build_www.py --web --review (app/web_review/ — 공개 웹판 폴더와 따로).
   밸런스 조절 패널 · 소리 묶음 견주기 · 피로도 끄기 · 서버 연결 확인 같은 나머지 시험 기능은 닫힌 그대로 (devToolsAllowed()). */
const REVIEW = globalThis.madOverlordReview === true;

/** 등급 심사용 묶음인가 */
export function reviewBuild() {
    return REVIEW;
}

/** 잠금 해제(메뉴 아이콘 5번)를 써도 되는 빌드: 개발 환경 + 심사용 묶음 */
export function unlockCheatAllowed() {
    return ALLOWED || REVIEW;
}
