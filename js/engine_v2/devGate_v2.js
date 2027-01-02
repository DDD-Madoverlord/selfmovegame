/* ==========================================================================
   PROJECT: MAD OVERLORD // 시험 기능 문 (12-14 — 출시 체크리스트 '플레이용 빌드에서 시험 모드 막기')
   시험 모드(메인 왼쪽 위 아이콘 5번) · 밸런스 조절 패널(?tune=1 · 저장된 조절 값) · 시험용 전체 해제 · 피로도 끄기는
   개발 환경에서만 열린다 — 개발 PC(localhost, 자동 검사 포함) · 개발판 앱(NAS APK). 어디서 도는지는 platform_v2.js가 판단.
   플레이 스토어 묶음에서는 닫힘 — 이 기기에 남은 조절 값도 읽지 않는다.
   검사용 표시 window.madOverlordDevTools: false면 개발 환경에서도 닫힘(닫힌 모습 검사 — test_dev_gate.py), true면 열림(브라우저가 아닌 Node 검사).
     앱 묶음에는 넣지 않는다 — app/release.py · check_play_bundle.py가 확인. 모듈을 읽을 때 한 번만 보므로 게임이 뜬 뒤 콘솔에서 바꿔도 열리지 않음.
   ========================================================================== */

import { runtime } from './platform_v2.js';

const FLAG = globalThis.madOverlordDevTools;
const ALLOWED = typeof FLAG === 'boolean' ? FLAG : ['app-dev', 'local'].includes(runtime());

/** 시험 기능을 써도 되는 빌드인가 */
export function devToolsAllowed() {
    return ALLOWED;
}

/* 등급 심사용 묶음 (12-16, D-175 — app/release.py --review가 window.madOverlordReview = true 를 넣음):
   플레이 묶음과 똑같되, 심사하는 사람이 모든 내용을 볼 수 있게 잠금 해제(메뉴 왼쪽 위 아이콘 5번)만 열린다.
   1단계(5번) = 공개 범위(지금 열린 구역)의 모든 판 · 하드 · 헬, 2단계(다시 5번) = 공개된 캐릭터와 그 파츠를 최고 성장으로.
   12-17 D-177: 심사 범위를 출시 범위(구역 1~4)로 좁힘 — 2단계에서도 공개 예정 구역 · 캐릭터 · 나이트메어 · 특성 트리는 열리지 않음.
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
