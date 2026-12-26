/* ==========================================================================
   PROJECT: MAD OVERLORD // 서버 API 공통 (서버 연동 3단계, D-179 — 설계_API.md 1장 · 4장)
   주소 · 로그인 토큰 · 토큰 재발급 · 요청 키(UUIDv7) · 재시도 · 서버 시간 보정(clock_v2.js).

   서버는 '켤 때만' 쓴다 (D-174: 플레이 묶음 · 공개 웹판은 동의 전에 바깥으로 요청을 보내지 않음):
     - 운영: 빌드가 window.madOverlordSupabase = { url, key } 를 넣을 때 (아직 없음 — 운영 프로젝트를 만들면)
     - 개발 환경(devToolsAllowed — localhost · 개발판 앱): 주소 끝에 ?server=… 를 한 번 붙이면 이 기기에 기억
         ?server=dev                    → 개발용 Supabase 프로젝트 (supabase_v2.js — 공개해도 되는 주소와 키)
         ?server=http://127.0.0.1:포트   → 이 컴퓨터에서 띄운 시험 서버
         ?server=off                    → 끔 (기억 지움)
   서버 = Supabase 하나 (D-188): 로그인 토큰은 supabaseAuth_v2.js, 게임 기록은 서버 함수 {url}/functions/v1/api/v1/*
   켜지 않으면 지금까지와 같다 (계정 화면 '준비 중', 요청 없음).
   토큰은 'mo_api_session'(localStorage) — 이름이 mo_v2_로 시작하지 않아 백업 코드(saveStore.exportSave)에 들어가지 않는다.
   ========================================================================== */

import { devToolsAllowed } from './devGate_v2.js';
import { gameClock, gameNow } from './clock_v2.js';
import { VERSION } from '../version_v2.js';
import { SUPABASE_CONFIG } from './supabase_v2.js';
import { refreshTokens, logout } from './supabaseAuth_v2.js';

const TARGET_KEY = 'mo_api_target';
const SESSION_KEY = 'mo_api_session';
const INSTALL_KEY = 'mo_install_id';   // analytics_v2.js와 같은 기기 번호 (JSON 문자열)
const API_PATH = '/functions/v1/api';
const REGION = `?forceFunctionRegion=${SUPABASE_CONFIG.region}`;   // 서버 함수를 DB 옆에서 실행 (정하지 않으면 유저 가까운 나라에서 돌아 DB까지 느림)
const TIMEOUT_MS = 15000;

const wait = ms => new Promise(r => setTimeout(r, ms));
function stored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function store(key, v) { try { if (v == null) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch (e) { /* 저장 불가 환경 */ } }

/** 서버 오류 · 연결 실패. code = 설계_API 1-2 오류 코드, 또는 NETWORK(연결 안 됨) · BAD_RESPONSE(JSON 아님) · OFF(서버 꺼짐) */
export class ServerError extends Error {
    constructor(code, message, status = 0, detail = null) {
        super(message);
        this.code = code;
        this.status = status;
        this.detail = detail;
    }
}

// ---- 주소 ----
function toTarget(v) {
    if (v === 'dev') return { url: SUPABASE_CONFIG.url, key: SUPABASE_CONFIG.publishableKey };
    try {
        const u = new URL(v);
        if (u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname)) return { url: u.origin, key: 'local' };
    } catch (e) { /* 주소 아님 */ }
    return null;   // 예전 Cloudflare 주소를 기억하고 있던 기기도 여기서 꺼짐
}

let base;   // undefined = 아직 안 정함, null = 꺼짐
/** 지금 쓰는 Supabase 프로젝트 { url, key } 또는 null */
export function serverTarget() {
    if (base !== undefined) return base;
    base = null;
    const built = globalThis.madOverlordSupabase;
    if (built) return (base = typeof built.url === 'string' && typeof built.key === 'string' ? { url: built.url.replace(/\/+$/, ''), key: built.key } : null);
    if (!devToolsAllowed()) return base;
    let param = null;
    try { param = new URLSearchParams(globalThis.location?.search || '').get('server'); } catch (e) { /* 무시 */ }
    if (param === 'off') store(TARGET_KEY, null);
    else if (param && toTarget(param)) store(TARGET_KEY, param);
    return (base = toTarget(stored(TARGET_KEY) || ''));
}
export const serverEnabled = () => !!serverTarget();
/** 검사용: 주소를 다시 정함 */
export function _resetApiBase() { base = undefined; }

// ---- 기기 · 플랫폼 ----
export function installId() {
    let id = null;
    try { id = JSON.parse(stored(INSTALL_KEY)); } catch (e) { id = null; }
    if (typeof id !== 'string' || !/^[\w-]{8,64}$/.test(id)) {
        id = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
        store(INSTALL_KEY, JSON.stringify(id));
    }
    return id;
}
const platform = () => (globalThis.Capacitor?.isNativePlatform?.() ? 'android' : 'web');

/** 요청 키: UUIDv7 (앞 48비트 = 시각 — 서버가 ±24시간 밖이면 거부하므로 보정된 시각 gameNow) */
export function uuidv7(now = gameNow()) {
    const b = new Uint8Array(16);
    globalThis.crypto.getRandomValues(b);
    let t = Math.floor(now);
    for (let i = 5; i >= 0; i--) { b[i] = t % 256; t = Math.floor(t / 256); }
    b[6] = (b[6] & 0x0f) | 0x70;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// ---- 로그인 토큰 ----
function readSession() {
    try {
        const s = JSON.parse(stored(SESSION_KEY) || 'null');
        return s && typeof s.refreshToken === 'string' ? s : null;
    } catch (e) { return null; }
}
let session = readSession();
const lostListeners = new Set();

/** 로그인 토큰({ accessToken, refreshToken, expiresIn }) 저장, null이면 지움. 연동 · 기록 고르기까지 끝난 뒤에만 넣음 */
export function setSession(tokens) {
    session = tokens && tokens.refreshToken ? {
        accessToken: tokens.accessToken, refreshToken: tokens.refreshToken,
        accessUntil: Date.now() + Math.max(30, (tokens.expiresIn || 900) - 60) * 1000   // 만료 1분 전에 미리 재발급
    } : null;
    store(SESSION_KEY, session ? JSON.stringify(session) : null);
}
export const hasSession = () => !!session;
/** 다른 탭에서 로그아웃(토큰을 지움)했을 때 부름 */
export function onSessionCleared(fn) {
    try { globalThis.addEventListener?.('storage', e => { if (e.key === SESSION_KEY && e.newValue === null && session) { session = null; fn(); } }); } catch (e) { /* 검사 환경 */ }
}

/** 서버가 로그인을 더 받지 않을 때(재발급 실패 · 로그아웃된 세션 · 삭제된 계정) — auth_v2가 게스트로 바꿈 */
export function onSessionLost(fn) {
    lostListeners.add(fn);
    return () => lostListeners.delete(fn);
}
function lose() {
    if (!session) return;
    setSession(null);
    lostListeners.forEach(fn => { try { fn(); } catch (e) { /* 무시 */ } });
}

// 이용 제한(관리자 대시보드에서 정함, D-186): 로그인은 남아 있지만 서버가 저장 · 보상을 받지 않음 → 이 실행에서 처음 알았을 때 한 번 알림
let restricted = false;
const restrictedListeners = new Set();
export const accountRestricted = () => restricted;
export function onAccountRestricted(fn) { restrictedListeners.add(fn); }
function setRestricted(on) {
    if (on === restricted) return;
    restricted = on;
    if (on) restrictedListeners.forEach(fn => { try { fn(); } catch (e) { /* 무시 */ } });
}

/** 다른 탭이 저장한 토큰이 지금 것과 다르면 그것으로 (탭 둘이 같은 저장소를 씀) */
function adoptStored() {
    const s = readSession();
    if (!s || (session && s.refreshToken === session.refreshToken)) return false;
    session = s;
    return true;
}
let refreshing = null;
function refresh() {
    if (!session) return Promise.reject(new ServerError('UNAUTHORIZED', '다시 로그인이 필요합니다', 401));
    if (!refreshing && adoptStored() && Date.now() < session.accessUntil) return Promise.resolve();   // 다른 탭이 이미 새로 받음
    refreshing ||= (async () => {
        const used = session.refreshToken;
        try {
            setSession(await refreshTokens(serverTarget(), used));
        } catch (e) {
            if (e.kind !== 'denied') throw new ServerError('NETWORK', '로그인 서버에 연결하지 못했습니다');
            if (!(adoptStored() && session.refreshToken !== used)) lose();
            throw new ServerError('UNAUTHORIZED', '다시 로그인이 필요합니다', 401);
        } finally {
            refreshing = null;
        }
    })();
    return refreshing;
}

/** 이 기기의 로그인을 Supabase에서도 끝냄 (토큰이 바로 막힘). 실패해도 이 기기는 로그아웃됨 */
export async function endSession() {
    if (!session) return;
    if (Date.now() >= session.accessUntil) await refresh();
    await logout(serverTarget(), session.accessToken);
}

// ---- 요청 ----
async function once(method, path, body, auth, refreshed = false, keepalive = false, login = null) {
    const target = serverTarget();
    if (!target) throw new ServerError('OFF', '서버 연결이 꺼져 있습니다');
    if (auth) {
        if (!session) throw new ServerError('UNAUTHORIZED', '로그인이 필요합니다', 401);
        if (Date.now() >= session.accessUntil) await refresh();
    }
    const headers = { 'content-type': 'application/json', 'x-install-id': installId(), 'x-app-version': VERSION, 'x-platform': platform() };
    if (login) headers.authorization = `Bearer ${login.accessToken}`;
    else if (auth) headers.authorization = `Bearer ${session.accessToken}`;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), TIMEOUT_MS) : null;
    const t0 = Date.now();
    let res, text;
    try {
        res = await fetch(target.url + API_PATH + path + REGION, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl?.signal, ...(keepalive ? { keepalive: true } : {}) });
        text = await res.text();
    } catch (e) {
        throw new ServerError('NETWORK', '서버에 연결하지 못했습니다');
    } finally {
        if (timer) clearTimeout(timer);
    }
    let j;
    try { j = JSON.parse(text); } catch (e) {
        // 서버 함수가 아닌 곳의 답 (배포 직후 · 프로젝트 멈춤 등)
        throw new ServerError(res.status === 429 ? 'RATE_LIMITED' : 'BAD_RESPONSE', `서버 응답이 JSON이 아닙니다 (HTTP ${res.status})`, res.status);
    }
    if (Number.isFinite(j?.serverTime)) gameClock.sync(j.serverTime, { rttMs: Date.now() - t0 });
    if (j?.ok) {
        if (auth) setRestricted(false);
        return j.data;
    }
    const err = j?.error || {};
    if (err.code === 'ACCOUNT_RESTRICTED' && session) setRestricted(true);
    if (auth && res.status === 401) {
        if (!refreshed) {
            await refresh();
            return once(method, path, body, auth, true, keepalive);
        }
        lose();   // 새 토큰으로도 막힘 = 세션이 폐기됨 (다른 곳에서 로그아웃 · 계정 삭제)
    }
    throw new ServerError(err.code || 'SERVER_ERROR', err.message || `HTTP ${res.status}`, res.status, err);
}

/**
 * 서버 API 호출 → 응답의 data. 실패면 ServerError.
 * @param {object} [o] keepalive(화면이 닫혀도 끝까지 보냄 — 작은 요청만) · body · auth(로그인 토큰 붙임) · login(아직 저장하지 않은 로그인 — 연동 · 기록 고르기 중) · retry(연결 실패 · 5xx · 429일 때 다시 보낼 횟수 — 재화가 움직이는 요청은 같은 requestKey라 두 번 처리 안 됨)
 */
export async function api(method, path, { body, auth = false, retry = 0, keepalive = false, login = null } = {}) {
    for (let attempt = 0; ; attempt++) {
        try {
            return await once(method, path, body, auth, false, keepalive, login);
        } catch (e) {
            const again = attempt < retry && (['NETWORK', 'BAD_RESPONSE', 'RATE_LIMITED'].includes(e.code) || e.status >= 500);
            if (!again) throw e;
            await wait(600 * 2 ** attempt);
        }
    }
}
