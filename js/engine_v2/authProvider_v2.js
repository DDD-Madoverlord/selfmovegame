/* ==========================================================================
   PROJECT: MAD OVERLORD // 계정 연동 공급자 — Cloudflare 서버 (서버 연동 3단계, D-179 · 설계_API.md 2-1)
   auth_v2.js의 setAuthProvider에 끼운다. 화면(account_v2.js)은 고치지 않고 auth의 함수만 부름.
     linkGoogle   구글 ID 토큰 → POST /v1/auth/google → 서버 기록 없음: /v1/auth/link(이 기기 저장 올림 + 연동 보상, 서버가 지급)
                                                     있음: 'conflict' + 서버 기록 요약 → chooseRecord
     chooseRecord POST /v1/auth/choose (side 'device' = 이 기기 저장으로 서버를 덮음 · 'server' = 서버 기록으로 이 기기를 덮음)
     signOut      못 올린 변화를 먼저 올림 → POST /v1/auth/signout → 이 기기의 진행 사본을 지우고 다시 시작 (D-184). 못 올렸으면 'unsynced'를 돌려주고 멈춤 — force면 그대로 진행
     deleteAccount  DELETE /v1/account
   서버 기록이 있는 계정이라도 고르기 화면 없이 바로 잇는 경우: 기기가 비어 있음(로그아웃 뒤 · 새 기기) → 서버 기록 / 로그인만 풀렸던 같은 계정 → 기기 기록 그대로
   연동 · 고르기가 끝나면 서버가 돌려준 기록을 기기 저장에 넣고 게임을 다시 시작 (cloudSave_v2.js) → 시작 뒤 계정 화면에 결과 안내.

   구글 ID 토큰:
     - window.madOverlordGoogleSignIn() 이 있으면 그것 (검사 · 다른 로그인 방법을 끼울 때).
       idToken 문자열을 돌려주고, 사용자가 취소하면 { reason: 'cancel' } 가 붙은 오류를 던진다.
     - 실제 구글 로그인 (googleSignIn_v2.js, D-189 — 웹 = Google Identity Services, 앱 = 기기 구글 계정):
       공개 환경은 항상, 개발 환경은 주소에 ?google=real 을 붙여 켰을 때만.
     - 그 밖에는 개발 환경에서만 가짜 토큰 'dev:<이름>:<이름>@example.com' (서버가 DEV_FAKE_GOOGLE=1인 개발 서버일 때만 받음).
       이름은 이 기기에 기억(처음엔 무작위 tester-xxxxxx), ?devGoogle=<이름> 으로 바꿈 — 두 기기에 같은 이름이면 '기록이 둘' 흐름 시험.
   ========================================================================== */

import { auth, setAuthProvider } from './auth_v2.js';
import { api, apiBase, serverEnabled, hasSession, setSession, uuidv7, onSessionLost, onSessionCleared } from './api_v2.js';
import { deviceSave, applyServerSave, bootstrap, takeNotice, leaveNotice, forgetCloud, startUploads, uploadNow,
    prepareSignOut, clearDeviceRecord, deviceIsFresh, canResume, restartAfterOtherTab } from './cloudSave_v2.js';
import { saveIsolated } from './saveStore_v2.js';
import { flushPendingBattles, recoverRunningBattle } from './cloudBattle_v2.js';
import './cloudRewards_v2.js';   // 방치 · 튜토리얼 · 상점 · 피로도 충전 고리를 채움 (cloudHooks_v2.js)
import { isMockCommerce } from './commerceDev_v2.js';
import { devToolsAllowed } from './devGate_v2.js';
import { realGoogleEnabled, googleSignIn, googleSignedOut } from './googleSignIn_v2.js';

const DEV_NAME_KEY = 'mo_dev_google';
// 첫 실행 동의 창 · 계정 화면에서 동의한 문서 버전 (이용약관 · 처리방침 초안 12-16 — 올린 주소가 생기면 그 판 번호로)
const CONSENT = [{ kind: 'terms', version: 'draft-20261216' }, { kind: 'privacy', version: 'draft-20261216' }];

let pending = null;   // 기록 고르기 대기 { linkToken, email } — 연동용 토큰은 5분짜리, 메모리에만

function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장 불가 */ } }

function devFakeToken() {
    let name = null;
    try { name = new URLSearchParams(globalThis.location?.search || '').get('devGoogle'); } catch (e) { /* 무시 */ }
    if (!(name && /^[\w.-]{1,40}$/.test(name))) name = stored(DEV_NAME_KEY);
    if (!(name && /^[\w.-]{1,40}$/.test(name))) name = `tester-${Math.random().toString(36).slice(2, 8)}`;
    store(DEV_NAME_KEY, name);
    return `dev:${name}:${name}@example.com`;
}

async function googleIdToken() {
    if (typeof globalThis.madOverlordGoogleSignIn === 'function') return globalThis.madOverlordGoogleSignIn();
    if (realGoogleEnabled()) return googleSignIn();
    if (devToolsAllowed()) return devFakeToken();
    throw Object.assign(new Error('구글 로그인 준비 안 됨'), { reason: 'not_ready' });
}

/** 오류 → 계정 화면 안내 이유 (account_v2.js ERR) */
function reasonOf(e, during) {
    if (e && e.reason) return e.reason;
    const code = e && e.code;
    if (code === 'NETWORK') return 'net';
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
function finish(r, email, opts) {
    setSession(r.session);
    applyServerSave(r, { keep: opts.keepDeviceCommerce ? ['commerce'] : [],
        notice: { kind: 'linked', side: opts.side || null, reward: r.reward || 0, adjusted: (r.adjusted || []).length, userNo: r.user?.no || null } });
    return { status: 'linked', email, reward: r.reward || 0, serverApplied: true, afterLinked: restart };
}

export const cloudAuthProvider = {
    async linkGoogle() {
        // 시험용 전체 해제 · 상점 시험 중의 저장은 올리지 않음 (메모리 사본 — 진짜 진행이 아님)
        if (saveIsolated() || isMockCommerce()) return { status: 'error', reason: 'test_mode' };
        pending = null;
        let idToken;
        try { idToken = await googleIdToken(); } catch (e) { return fail(e); }
        try {
            const g = await api('POST', '/v1/auth/google', { body: { idToken }, retry: 1 });
            if (g.hasServerRecord) {
                const resume = canResume(g.userNo);
                if (resume || deviceIsFresh()) {
                    const r = await api('POST', '/v1/auth/choose', { body: { linkToken: g.linkToken, side: 'server', requestKey: uuidv7() }, retry: 2 });
                    if (!resume) return finish(r, g.email, { side: 'server' });
                    setSession(r.session);   // 기기 기록 · 기준은 그대로 → 다시 시작하면 못 올린 것을 올림
                    leaveNotice({ kind: 'resumed' });
                    return { status: 'linked', email: g.email, reward: 0, serverApplied: true, afterLinked: restart };
                }
                pending = { linkToken: g.linkToken, email: g.email };
                return { status: 'conflict', email: g.email, server: summaryView(g.serverSummary) };
            }
            const body = { linkToken: g.linkToken, requestKey: uuidv7(), save: deviceSave(), consent: CONSENT };
            const r = await api('POST', '/v1/auth/link', { body, retry: 2 });   // 같은 requestKey 재시도 = 서버가 같은 결과(보상 한 번)
            return finish(r, g.email, { keepDeviceCommerce: true });
        } catch (e) {
            return fail(e);
        }
    },
    async chooseRecord(side) {
        if (!pending) return { status: 'error', reason: 'expired' };
        if (side === 'device' && (saveIsolated() || isMockCommerce())) return { status: 'error', reason: 'test_mode' };
        const { linkToken, email } = pending;
        try {
            // 'server'를 골라도 이 기기 저장을 보냄 — 서버가 버린 쪽으로 보관(save_snapshots)
            const r = await api('POST', '/v1/auth/choose', { body: { linkToken, side, requestKey: uuidv7(), save: deviceSave() }, retry: 2 });
            pending = null;
            return finish(r, email, { keepDeviceCommerce: side === 'device', side });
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
            try { await api('POST', '/v1/auth/signout', { body: {}, auth: true }); } catch (e) { /* 서버가 안 돼도 이 기기는 로그아웃 */ }
        }
        setSession(null);
        googleSignedOut();   // 다음 로그인에서 계정을 다시 고를 수 있게 (기다리지 않음)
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
 * @returns {false | { notice: object|null }} notice = 연동 · 고르기 뒤 다시 시작했을 때의 안내
 */
export function installCloud() {
    if (!serverEnabled()) return false;
    setAuthProvider(cloudAuthProvider);
    onSessionLost(() => auth.sessionLost());
    onSessionCleared(restartAfterOtherTab);
    const notice = takeNotice();
    if (hasSession()) {
        startUploads();   // 저장 올리기 (4단계 — 연구소를 나갈 때 · 앱이 내려갈 때 · 2분마다)
        // 지난번에 못 보낸 판 보고(5단계)를 먼저 보내고 접속 확인
        recoverRunningBattle();   // 전투 중에 꺼졌던 판 (D-183)
        flushPendingBattles().catch(() => 0).then(() => bootstrap()).then(d => {
            if (d.changedElsewhere) console.info('[서버] 다른 곳에서 저장된 기록이 있음 (revision', d.revision, ')');
            return uploadNow('start');   // 못 올린 변화 올리기 · 잔고 맞추기 · 다른 기기 진행이면 그 기록으로
        }).catch(e => console.warn('[서버] 접속 확인 실패:', e.code, e.message));
    } else if (auth.state().status === 'linked') {
        auth.sessionLost();   // 이 기기에 로그인 토큰이 없음 (예전 가짜 연동 등) → 게스트로, 다시 연동하면 됨
    }
    console.info(`[서버] ${apiBase()} 연결 켬${hasSession() ? ' · 로그인됨' : ''}`);
    return { notice };
}
