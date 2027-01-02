/* ==========================================================================
   PROJECT: MAD OVERLORD // 지금 어디서 돌고 있나 (D-204)
   게임은 Android 앱으로만 낸다. PC 브라우저는 개발 · 자동 검사용이다 (python serve.py → http://localhost:8099).
   '앱인가' · '개발 환경인가' · '주소에 붙인 시험 값이 있는가'를 묻는 코드는 모두 여기를 쓴다.
   서버 묶음(supabase/functions)에도 들어가므로 window · document는 쓰지 않는다.
   ========================================================================== */

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** Android 앱 안인가 — 빌드가 넣는 표시(app/build_www.py) 또는 네이티브 다리(Capacitor) */
export const isApp = (env = globalThis) => !!env.madOverlordApp || !!env.Capacitor?.isNativePlatform?.();

/**
 * 돌고 있는 곳: 'app-dev' 개발판 앱(NAS APK — 업데이트 플러그인 AppUpdate가 있음) · 'app-play' 플레이판 앱 · 'local' 개발 PC
 * · 'unknown' 그 밖의 주소(게임을 내는 곳이 아님 — 시험 기능을 열지 않음). env는 검사에서 가짜 환경을 넣어 볼 때
 */
export function runtime(env = globalThis) {
    if (env.Capacitor?.Plugins?.AppUpdate) return 'app-dev';
    if (isApp(env)) return 'app-play';
    const loc = env.location || {};
    return ['http:', 'https:'].includes(loc.protocol) && LOCAL_HOSTS.includes(loc.hostname) ? 'local' : 'unknown';
}

/** 주소에 붙인 개발 · 자동 검사용 값 (?이름=값) — 이 컴퓨터에서 연 주소에서만 읽음. 없으면 null */
export function devParam(name) {
    const loc = globalThis.location;
    return LOCAL_HOSTS.includes(loc?.hostname) ? new URLSearchParams(loc.search || '').get(name) : null;
}
