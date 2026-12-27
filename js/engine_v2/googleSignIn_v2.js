/* ==========================================================================
   PROJECT: MAD OVERLORD // 앱의 구글 로그인 — 기기의 구글 계정으로 구글 ID 토큰 받기 (feature/google_login D-189 → D-194)
   authProvider_v2.js가 부른다. 받은 ID 토큰은 Supabase가 확인하고 게임 로그인으로 바꿔 줌(supabaseAuth_v2.js withIdToken).
     - 앱: Credential Manager — app/android GoogleSignInPlugin.java. 웹뷰 안에서는 구글이 웹 로그인을 막기 때문.
     - 웹: 이 파일을 쓰지 않음 — 구글 화면으로 갔다가 돌아옴(supabaseAuth_v2.js startGoogle).
   토큰의 대상(aud)은 '웹 애플리케이션' 클라이언트 ID. Supabase 화면의 Google 설정에 있는 것과 같은 값이어야 한다(12-26 같은 것 확인).
   Android 클라이언트(패키지 이름 + 서명 키 SHA-1)는 구글 클라우드 콘솔에만 있으면 된다(구글이 앱을 알아보는 용도).

   '취소'가 설정 문제일 때 (12-26 스토어 앱에서 겪음): 구글 콘솔에 앱 서명 키의 SHA-1이 빠져 있으면 구글이 계정 창을 닫고
   취소로 돌려줌. 플러그인이 내용으로 가려낸 것(CONFIG)과, 사람이 닫기에는 너무 빨리 돌아온 취소는 'google'(로그인 실패)로 보여 주고
   오류 기록에 구글이 준 내용 · 이 앱의 서명 SHA-1을 남긴다(관리자 대시보드의 오류 묶음에서 보임).
   돌려주는 것: idToken 문자열. 못 받으면 reason이 붙은 오류 — cancel(취소) · no_account(기기에 구글 계정 없음)
   · google(그 밖의 구글 로그인 실패) · not_ready(이 앱 묶음에 로그인 기능이 없음).
   ========================================================================== */

import { reportError } from './errorLog_v2.js';

/** 구글 클라우드 콘솔의 '웹 애플리케이션' OAuth 클라이언트 ID (공개 값 — 보안 비밀번호가 아님) */
export const GOOGLE_WEB_CLIENT_ID = '175467045170-mdsc50oq9n4hcr5ggk2456j52sinrtpv.apps.googleusercontent.com';
const QUICK_CANCEL_MS = 1500;   // 계정 창이 뜨고 사람이 닫기까지 이보다 빨리 '취소'가 오면 구글이 스스로 닫은 것으로 봄 (어림값)

const fail = (reason, message) => Object.assign(new Error(message), { reason });
export const isApp = () => !!globalThis.Capacitor?.isNativePlatform?.();

export async function googleSignIn() {
    const plugin = globalThis.Capacitor?.Plugins?.GoogleSignIn;
    if (!plugin?.signIn) throw fail('not_ready', '이 앱 묶음에 구글 로그인 기능이 없음');
    let r;
    const started = Date.now();
    try {
        r = await plugin.signIn({ clientId: GOOGLE_WEB_CLIENT_ID });
    } catch (e) {
        const code = e && e.code;
        const took = Date.now() - started;
        const quick = code === 'CANCELED' && took < (globalThis.madOverlordQuickCancelMs ?? QUICK_CANCEL_MS);
        if (code === 'CANCELED' && !quick) throw fail('cancel', '구글 로그인을 취소함');
        const detail = String(e?.data?.detail || e?.message || code || '').slice(0, 160);
        const note = `구글 로그인 실패(앱): ${code || '?'}${quick ? ' (너무 빠른 취소)' : ''} · ${detail} · ${took}ms · 서명 ${e?.data?.cert || '?'}`;
        reportError(new Error(note), 'google_signin');
        if (code === 'NO_CREDENTIAL') throw fail('no_account', '기기에 구글 계정이 없음');
        throw fail('google', note);
    }
    if (!r || typeof r.idToken !== 'string' || !r.idToken) throw fail('google', '구글이 ID 토큰을 주지 않음');
    return r.idToken;
}

/** 로그아웃한 뒤: 다음 로그인에서 계정을 다시 고를 수 있게 기기 쪽 기억을 지움 (안 돼도 무시) */
export async function googleSignedOut() {
    try { if (isApp()) await globalThis.Capacitor?.Plugins?.GoogleSignIn?.clear?.(); } catch (e) { /* 무시 */ }
}
