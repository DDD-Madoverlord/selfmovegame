/* ==========================================================================
   PROJECT: MAD OVERLORD // 실제 구글 로그인 — 구글 ID 토큰 받기 (D-189, 설계_API.md 2-1)
   authProvider_v2.js의 googleIdToken()이 부른다. 받은 ID 토큰은 서버가 확인한다(POST /v1/auth/google — 서명 · aud · exp).
     - 웹: Google Identity Services. 구글이 그려 주는 로그인 단추를 작은 창에 띄우고, 누르면 구글 팝업 → ID 토큰.
           (ID 토큰은 구글이 그린 단추로만 받을 수 있어 우리 단추에서 바로 팝업을 띄우지 못함)
           구글 스크립트는 '구글 계정 연동'을 눌렀을 때만 받는다 — 그 전에는 바깥으로 요청하지 않음(D-174).
     - 앱: 기기의 구글 계정(Credential Manager) — app/android GoogleSignInPlugin.java. 웹뷰 안에서는 구글이 웹 로그인을 막음.
   두 경우 모두 토큰의 대상(aud)은 '웹 애플리케이션' 클라이언트 ID → 서버의 GOOGLE_CLIENT_IDS에 그 값 하나.
   Android 클라이언트(패키지 이름 + 서명 키 SHA-1)는 구글 클라우드 콘솔에만 있으면 된다(구글이 앱을 알아보는 용도).

   언제 쓰나:
     - 공개 환경(플레이 묶음 · 공개 웹판): 항상 실제 구글 로그인.
     - 개발 환경(localhost · 개발판 앱): 기본은 가짜 토큰 그대로(검사 · 테스터 흐름). 주소에 ?google=real 을 한 번 붙이면
       이 기기에 기억하고 실제 구글 로그인을 쓴다. ?google=fake 로 되돌림.
       주소를 바꿀 수 없는 개발판 앱은 빌드가 window.madOverlordGoogleReal = true 를 넣음 (app/release.py --google-real).
   앱에서 '취소'가 설정 문제일 때 (12-26 스토어 앱에서 겪음): 구글 콘솔에 앱 서명 키의 SHA-1이 빠져 있으면 구글이 계정 창을 닫고
   취소로 돌려줌. 플러그인이 내용으로 가려낸 것(CONFIG)과, 사람이 닫기에는 너무 빨리 돌아온 취소는 'google'(로그인 실패)로 보여 주고
   오류 기록에 구글이 준 내용 · 이 앱의 서명 SHA-1을 남긴다(관리자 대시보드의 오류 묶음에서 보임).
   돌려주는 것: idToken 문자열. 못 받으면 reason이 붙은 오류 — cancel(취소) · net(스크립트를 못 받음) · no_account(기기에 구글 계정 없음)
   · google(그 밖의 구글 로그인 실패) · not_ready(이 앱 묶음에 로그인 기능이 없음).
   ========================================================================== */

import { devToolsAllowed } from './devGate_v2.js';
import { reportError } from './errorLog_v2.js';

/** 구글 클라우드 콘솔의 '웹 애플리케이션' OAuth 클라이언트 ID (공개 값 — 보안 비밀번호가 아님) */
export const GOOGLE_WEB_CLIENT_ID = '175467045170-mdsc50oq9n4hcr5ggk2456j52sinrtpv.apps.googleusercontent.com';

const GSI_SRC = 'https://accounts.google.com/gsi/client';
const MODE_KEY = 'mo_dev_google_mode';
const QUICK_CANCEL_MS = 1500;   // 계정 창이 뜨고 사람이 닫기까지 이보다 빨리 '취소'가 오면 구글이 스스로 닫은 것으로 봄 (어림값)

const fail = (reason, message) => Object.assign(new Error(message), { reason });
function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 저장 불가 */ } }

const isApp = () => !!globalThis.Capacitor?.isNativePlatform?.();
const clientId = () => (typeof globalThis.madOverlordGoogleClientId === 'string' ? globalThis.madOverlordGoogleClientId : GOOGLE_WEB_CLIENT_ID);

/** 실제 구글 로그인을 쓸지 (개발 환경은 ?google=real 로 켰을 때만) */
export function realGoogleEnabled() {
    if (!clientId()) return false;
    if (!devToolsAllowed()) return true;
    if (globalThis.madOverlordGoogleReal === true) return true;   // 실제 로그인 시험용 개발판 앱
    let param = null;
    try { param = new URLSearchParams(globalThis.location?.search || '').get('google'); } catch (e) { /* 무시 */ }
    if (param === 'real') store(MODE_KEY, 'real');
    else if (param === 'fake') store(MODE_KEY, null);
    return stored(MODE_KEY) === 'real';
}

/* ---------------- 웹: Google Identity Services ---------------- */

let gsiLoading = null;
let gsiStarted = false;
let waiting = null;   // 지금 떠 있는 로그인 창 { resolve, reject, close }

function loadGsi() {
    if (globalThis.google?.accounts?.id) return Promise.resolve();
    if (!gsiLoading) {
        gsiLoading = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = GSI_SRC;
            s.async = true;
            s.onload = () => (globalThis.google?.accounts?.id ? resolve() : reject(fail('google', '구글 로그인 스크립트가 올바르지 않음')));
            s.onerror = () => { s.remove(); reject(fail('net', '구글 로그인 스크립트를 받지 못함')); };
            document.head.appendChild(s);
        }).catch(e => { gsiLoading = null; throw e; });
    }
    return gsiLoading;
}

function onCredential(res) {
    const w = waiting;
    if (!w) return;
    waiting = null;
    w.close();
    if (res && typeof res.credential === 'string' && res.credential) w.resolve(res.credential);
    else w.reject(fail('google', '구글이 ID 토큰을 주지 않음'));
}

async function signInWeb() {
    if (waiting) waiting.cancel();   // 앞의 창이 남아 있으면 닫음
    await loadGsi();
    const id = globalThis.google.accounts.id;
    if (!gsiStarted) {
        id.initialize({ client_id: clientId(), callback: onCredential, auto_select: false, ux_mode: 'popup', itp_support: true });
        gsiStarted = true;
    }
    return new Promise((resolve, reject) => {
        const el = document.createElement('div');
        el.className = 'v2-gsi';
        el.innerHTML = `<div class="v2-gsi__panel v2-panel" role="dialog" aria-modal="true" aria-label="구글 로그인">
            <h2>구글 계정으로 로그인</h2>
            <p>아래 단추를 누르면 구글 로그인 창이 열립니다.</p>
            <div class="v2-gsi__button"></div>
            <p class="v2-gsi__fine">창이 열리지 않으면 브라우저의 팝업 차단을 확인해 주세요.</p>
            <div class="v2-gsi__actions"><button type="button" class="v2-btn v2-btn--ghost" data-act="cancel">취소</button></div>
        </div>`;
        const onKey = e => { if (e.key === 'Escape') cancel(); };
        const close = () => { document.removeEventListener('keydown', onKey); el.remove(); };
        const cancel = () => {
            if (waiting !== me) return;
            waiting = null;
            close();
            reject(fail('cancel', '구글 로그인을 취소함'));
        };
        const me = { resolve, reject, close, cancel };
        waiting = me;
        el.querySelector('[data-act="cancel"]').addEventListener('click', cancel);
        el.addEventListener('click', e => { if (e.target === el) cancel(); });
        document.addEventListener('keydown', onKey);
        document.body.appendChild(el);
        try {
            id.renderButton(el.querySelector('.v2-gsi__button'), { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', logo_alignment: 'left', locale: 'ko', width: 280 });
        } catch (e) {
            waiting = null;
            close();
            reject(fail('google', '구글 로그인 단추를 그리지 못함'));
        }
    });
}

/* ---------------- 앱: 기기의 구글 계정 ---------------- */

async function signInApp() {
    const plugin = globalThis.Capacitor?.Plugins?.GoogleSignIn;
    if (!plugin?.signIn) throw fail('not_ready', '이 앱 묶음에 구글 로그인 기능이 없음');
    let r;
    const started = Date.now();
    try {
        r = await plugin.signIn({ clientId: clientId() });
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

/** 구글 ID 토큰을 받는다 (웹 = 로그인 창, 앱 = 기기 계정 고르기) */
export function googleSignIn() {
    return isApp() ? signInApp() : signInWeb();
}

/** 로그아웃한 뒤: 다음 로그인에서 계정을 다시 고를 수 있게 구글 쪽 기억을 지움 (안 돼도 무시) */
export async function googleSignedOut() {
    try {
        if (isApp()) await globalThis.Capacitor?.Plugins?.GoogleSignIn?.clear?.();
        else globalThis.google?.accounts?.id?.disableAutoSelect?.();
    } catch (e) { /* 무시 */ }
}
