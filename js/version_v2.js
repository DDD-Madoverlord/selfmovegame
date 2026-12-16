/* ==========================================================================
   PROJECT: MAD OVERLORD // 게임·앱 버전 (D-074)
   버전은 여기 한 곳에서만 올린다. app/build_www.py가 Android versionName·versionCode도 이 값으로 맞춘다.
   - VERSION: 사람이 보는 번호 (주.부.수). 새 릴리스를 올릴 때마다 올림.
   - BUILD:   Android versionCode. 올릴 때마다 1 이상 커져야 기존 앱 위에 설치된다.
   업데이트 확인(appUpdate_v2.js)은 NAS의 latest.json(app/release.py가 씀, D-081) — 없으면 GitHub 최신 릴리스 — 의 버전·빌드와 비교한다.
   RELEASE_REPO는 업데이트 주소를 넣지 않고 빌드한 앱이 읽는 곳 (GitHub).
   ========================================================================== */

export const VERSION = '0.2.4';
export const BUILD = 33;
export const RELEASE_REPO = 'DDD-Madoverlord/selfmovegame';   // 2026-11-03 조직 저장소로 옮김 (예전 catseye4/selfmovegame은 GitHub가 넘겨 줌)

// 이용약관 · 개인정보 처리방침을 올린 주소 (로그인 없이 열리는 https 주소). 채우면 첫 실행 동의 창과 설정 창 '정보'에 '보기'가 생긴다.
// 아직 올릴 곳이 정해지지 않아 비워 둠 — 초안은 MD/이용약관_초안_20261216.md · MD/개인정보처리방침_초안_20261216.md (D-174)
export const LEGAL_URLS = { terms: '', privacy: '' };
/** 올린 주소가 있으면 그 주소, 없거나 https가 아니면 '' */
export function legalUrl(kind) {
    const url = String(LEGAL_URLS[kind] || '');
    return /^https:\/\//.test(url) ? url : '';
}
/** 약관 · 처리방침을 바깥 브라우저로 연다 (앱에서는 기기 브라우저) */
export function openLegal(kind) {
    const url = legalUrl(kind);
    if (url) window.open(url, '_blank', 'noopener');
    return !!url;
}
