/* ==========================================================================
   PROJECT: MAD OVERLORD // 계정 연동 공급자 — Supabase (D-179 · D-190)
   auth_v2.js의 setAuthProvider에 끼운다. 화면(account_v2.js)은 고치지 않고 auth의 함수만 부름.
     linkGoogle   구글 로그인(supabaseAuth_v2.js) → POST /v1/auth/check → 서버 기록 없음: /v1/auth/link(이 기기 저장 올림 + 연동 보상, 서버가 지급)
                                                     있음: 'conflict' + 서버 기록 요약 → chooseRecord
     chooseRecord POST /v1/auth/choose (side 'device' = 이 기기 저장으로 서버를 덮음 · 'server' = 서버 기록으로 이 기기를 덮음)
     signOut      못 올린 변화를 먼저 올림 → Supabase 로그아웃 → 이 기기의 진행 사본을 지우고 다시 시작 (D-184). 못 올렸으면 'unsynced'를 돌려주고 멈춤 — force면 그대로 진행
     deleteAccount  DELETE /v1/account
   서버 기록이 있는 계정이라도 고르기 화면 없이 바로 잇는 경우: 기기가 비어 있음(로그아웃 뒤 · 새 기기) → 서버 기록 / 로그인만 풀렸던 같은 계정 → 기기 기록 그대로
   연동 · 고르기가 끝나면 서버가 돌려준 기록을 기기 저장에 넣고 게임을 다시 시작 (cloudSave_v2.js) → 시작 뒤 계정 화면에 결과 안내.

   구글 로그인:
     - 웹: 구글 화면으로 이동했다가 돌아옴 → linkGoogle()은 'redirecting'을 돌려주고 화면이 바뀜. 돌아오면 installCloud()가 { resume: true }
       → main_v2.js가 계정 화면을 열고 linkGoogle()을 이어서 부름
     - 앱: 기기의 구글 계정 창(googleSignIn_v2.js · GoogleSignInPlugin.java) → 구글 ID 토큰 → Supabase가 확인 (D-194).
       window.madOverlordGoogleSignIn() 이 있으면 그것을 대신 씀 (검사용) — idToken 문자열을 돌려주고, 취소하면 { reason: 'cancel' } 가 붙은 오류를 던진다.
   ========================================================================== */

import { auth, setAuthProvider } from './auth_v2.js';
import { api, serverTarget, serverEnabled, hasSession, setSession, endSession, uuidv7, onSessionLost, onSessionCleared } from './api_v2.js';
import { startGoogle, takeReturn, exchange, withIdToken } from './supabaseAuth_v2.js';
import { isApp, googleSignIn, googleSignedOut } from './googleSignIn_v2.js';
import { deviceSave, applyServerSave, bootstrap, takeNotice, leaveNotice, forgetCloud, startUploads, uploadNow,
    prepareSignOut, clearDeviceRecord, deviceIsFresh, canResume, restartAfterOtherTab } from './cloudSave_v2.js';
import { saveIsolated } from './saveStore_v2.js';
import { flushPendingBattles, recoverRunningBattle } from './cloudBattle_v2.js';
import { settlePurchases } from './cloudRewards_v2.js';   // 불러오면 방치 · 튜토리얼 · 상점 · 피로도 충전 고리도 채움 (cloudHooks_v2.js)
import { isMockCommerce } from './commerceDev_v2.js';

// 첫 실행 동의 창 · 계정 화면에서 동의한 문서 버전 (이용약관 · 처리방침 초안 12-16 — 올린 주소가 생기면 그 판 번호로)
const CONSENT = [{ kind: 'terms', version: 'draft-20261216' }, { kind: 'privacy', version: 'draft-20261216' }];

let pending = null;   // 기록 고르기 대기 { login, email } — 고르기가 끝날 때까지 로그인은 메모리에만
let returned = null;  // 구글 화면에서 막 돌아옴 (supabaseAuth_v2.js takeReturn)

/** 구글 로그인 → 토큰. 웹에서 구글 화면으로 떠나면 null */
async function googleLogin() {
    const target = serverTarget();
    if (returned) {
        const back = returned;
        returned = null;
        if (back.error) throw Object.assign(new Error('구글 로그인 안 됨'), { reason: back.error });
        return exchange(target, back);
    }
    if (typeof globalThis.madOverlordGoogleSignIn === 'function') return withIdToken(target, await globalThis.madOverlordGoogleSignIn());
    if (isApp()) return withIdToken(target, await googleSignIn());
    await startGoogle(target);
    return null;
}

/** 오류 → 계정 화면 안내 이유 (account_v2.js ERR) */
function reasonOf(e, during) {
    if (e && e.reason) return e.reason;
    const code = e && e.code;
    if (code === 'NETWORK' || e?.kind === 'net') return 'net';
    if (code === 'ACCOUNT_RESTRICTED') return 'restricted';
    if (code === 'UPDATE_REQUIRED') return 'update';
    if (during === 'choose' && (code === 'UNAUTHORIZED' || code === 'TOKEN_EXPIRED')) return 'expired';
    return 'server';
}
const fail = (e, during) => ({ status: 'error', reason: reasonOf(e, during) });

/** 서버 기록 요약 → 기록 고르기 카드 모양 (마지막 플레이는 'n월 n일') */
function summaryView(s) {
    if (!s) return { zone: 0, characters: 0, dm: 0, stars: 0, lastPlayed: '-' };
    const d = new Date(s.lastPlayed);
    return { zone: s.zone, characters: s.characters, dm: s.dm, stars: s.stars,
        lastPlayed: Number.isFinite(d.getTime()) ? `${d.getMonth() + 1}월 ${d.getDate()}일` : '-' };
}

function restart() {
    try { globalThis.location?.reload?.(); } catch (e) { /* 검사 환경 */ }
}

/** 연동 · 고르기 응답 공통: 토큰 저장 → 서버 기록을 기기 저장에 → (auth가 계정 상태를 쓴 뒤) 다시 시작 */
function finish(r, login, email, opts) {
    setSession(login);
    applyServerSave(r, { keep: opts.keepDeviceCommerce ? ['commerce'] : [],
        notice: { kind: 'linked', side: opts.side || null, reward: r.reward || 0, adjusted: (r.adjusted || []).length, userNo: r.user?.no || null } });
    return { status: 'linked', email, reward: r.reward || 0, serverApplied: true, afterLinked: restart };
}

export const cloudAuthProvider = {
    async linkGoogle() {
        // 시험용 전체 해제 · 상점 시험 중의 저장은 올리지 않음 (메모리 사본 — 진짜 진행이 아님)
        if (saveIsolated() || isMockCommerce()) return { status: 'error', reason: 'test_mode' };
        pending = null;
        let login;
        try { login = await googleLogin(); } catch (e) { return fail(e); }
        if (!login) return { status: 'redirecting' };
        try {
            const g = await api('POST', '/v1/auth/check', { body: {}, login, retry: 1 });
            if (g.hasServerRecord) {
                const resume = canResume(g.userNo);
                if (resume || deviceIsFresh()) {
                    const r = await api('POST', '/v1/auth/choose', { body: { side: 'server', requestKey: uuidv7() }, login, retry: 2 });
                    if (!resume) return finish(r, login, g.email, { side: 'server' });
                    setSession(login);   // 기기 기록 · 기준은 그대로 → 다시 시작하면 못 올린 것을 올림
                    leaveNotice({ kind: 'resumed' });
                    return { status: 'linked', email: g.email, reward: 0, serverApplied: true, afterLinked: restart };
                }
                pending = { login, email: g.email };
                return { status: 'conflict', email: g.email, server: summaryView(g.serverSummary) };
            }
            const body = { requestKey: uuidv7(), save: deviceSave(), consent: CONSENT };
            const r = await api('POST', '/v1/auth/link', { body, login, retry: 2 });   // 같은 requestKey 재시도 = 서버가 같은 결과(보상 한 번)
            return finish(r, login, g.email, { keepDeviceCommerce: true });
        } catch (e) {
            return fail(e);
        }
    },
    async chooseRecord(side) {
        if (!pending) return { status: 'error', reason: 'expired' };
        if (side === 'device' && (saveIsolated() || isMockCommerce())) return { status: 'error', reason: 'test_mode' };
        const { login, email } = pending;
        try {
            // 'server'를 골라도 이 기기 저장을 보냄 — 서버가 버린 쪽으로 보관(save_snapshots)
            const r = await api('POST', '/v1/auth/choose', { body: { side, requestKey: uuidv7(), save: deviceSave() }, login, retry: 2 });
            pending = null;
            return finish(r, login, email, { keepDeviceCommerce: side === 'device', side });
        } catch (e) {
            return fail(e, 'choose');
        }
    },
    async signOut({ force = false } = {}) {
        const server = hasSession();
        if (server) {
            const up = await prepareSignOut();
            if (up.reason === 'reverted') return { status: 'busy' };   // 서버 기록으로 다시 시작하는 중
            if (up.reason === 'test_mode') return { status: 'error', reason: 'test_mode' };
            if (!up.ok && (!force || up.reason === 'battle')) return { status: 'unsynced', reason: up.reason };
            try { await endSession(); } catch (e) { /* 서버가 안 돼도 이 기기는 로그아웃 */ }
        }
        setSession(null);
        googleSignedOut();   // 앱: 다음 로그인에서 계정을 다시 고를 수 있게 (기다리지 않음)
        if (!server) { forgetCloud(); return { status: 'guest' }; }   // 서버에 기록이 없을 수 있으므로 기기 기록을 지우지 않음
        clearDeviceRecord({ kind: 'signed_out' });
        return { status: 'guest', cleared: true, afterSignedOut: restart };
    },
    async deleteAccount() {
        if (!hasSession()) return { status: 'error', reason: 'relogin' };
        try {
            await api('DELETE', '/v1/account', { body: { requestKey: uuidv7() }, auth: true, retry: 1 });
        } catch (e) {
            return fail(e);
        }
        setSession(null);
        forgetCloud();
        return { status: 'guest' };
    }
};

/**
 * 게임 시작 때 한 번 (main_v2.js). 서버가 꺼져 있으면 아무것도 안 함(false).
 * 켜져 있으면 공급자를 끼우고, 로그인 상태면 접속 확인(bootstrap — 서버 시간 보정 · revision 기억).
 * @returns {false | { notice: object|null, resume: boolean }} notice = 연동 · 고르기 뒤 다시 시작했을 때의 안내, resume = 구글 화면에서 돌아옴(연동을 이어서)
 */
export function installCloud() {
    if (!serverEnabled()) return false;
    setAuthProvider(cloudAuthProvider);
    onSessionLost(() => auth.sessionLost());
    onSessionCleared(restartAfterOtherTab);
    const notice = takeNotice();
    returned = takeReturn();
    if (hasSession()) {
        startUploads();   // 저장 올리기 (4단계 — 연구소를 나갈 때 · 앱이 내려갈 때 · 2분마다)
        // 지난번에 못 보낸 판 보고(5단계)를 먼저 보내고 접속 확인
        recoverRunningBattle();   // 전투 중에 꺼졌던 판 (D-183)
        flushPendingBattles().catch(() => 0).then(() => bootstrap()).then(d => {
            if (d.changedElsewhere) console.info('[서버] 다른 곳에서 저장된 기록이 있음 (revision', d.revision, ')');
            return uploadNow('start');   // 못 올린 변화 올리기 · 잔고 맞추기 · 다른 기기 진행이면 그 기록으로
        }).then(r => (r === 'reverted' ? 0 : settlePurchases()))   // 결제는 됐는데 지급 전에 꺼진 구매 (D-202). 되돌려서 곧 다시 시작하면 그 뒤에
            .catch(e => console.warn('[서버] 접속 확인 실패:', e.code, e.message));
    } else if (auth.state().status === 'linked') {
        auth.sessionLost();   // 이 기기에 로그인 토큰이 없음 (예전 가짜 연동 등) → 게스트로, 다시 연동하면 됨
    }
    console.info(`[서버] ${serverTarget().url} 연결 켬${hasSession() ? ' · 로그인됨' : ''}`);
    return { notice, resume: !!returned };
}
