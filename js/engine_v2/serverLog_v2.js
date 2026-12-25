/* ==========================================================================
   PROJECT: MAD OVERLORD // 사용 기록 · 오류를 서버로 (서버 연동 8단계, D-185 — 설계_API.md 2-6)
   보내는 때(무료 한도): 세션 시작 1번 + 화면이 가려질 때(그 사이 60초 넘게 했을 때만) 1번. 오류는 이때 같이, 게임이 멈춘 오류는 바로, 그 밖에는 5분마다(있을 때만).
   보내는 것: 기기 번호(무작위) · 플레이 시간 · 이벤트 이름마다 횟수 · 유입 정보(utm) / 오류 글 · 위치 · 화면. 이름 · 이메일 · 진행 내용은 보내지 않음.
   보내지 않는 때: 서버를 켜지 않음(지금의 플레이 묶음 · 공개 웹판 — D-174) · 약관 동의 전 · 설정의 '사용 기록 보내기'를 끔.
   ========================================================================== */

import { api, serverEnabled, hasSession } from './api_v2.js';
import { addAnalyticsProvider } from './analytics_v2.js';
import { onErrorReport } from './errorLog_v2.js';
import { settings } from './settings_v2.js';
import { auth } from './auth_v2.js';
import * as saveStore from './saveStore_v2.js';

const ERR_KEY = 'mo_api_errors';      // 아직 못 보낸 오류 (다음 실행에서 보냄)
const MAX_ERRORS = 20;
const MIN_PLAY_MS = 60000;            // 이보다 짧게 했으면 다음에 같이
const ERR_EVERY_MS = 300000;
const SKIP = ['NETWORK', 'BAD_RESPONSE', 'RATE_LIMITED', 'OFF', 'UNAUTHORIZED', 'TOKEN_EXPIRED'];   // 연결 문제는 게임 오류가 아님

const read = () => { try { const v = JSON.parse(localStorage.getItem(ERR_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const write = list => { try { if (list.length) localStorage.setItem(ERR_KEY, JSON.stringify(list.slice(-MAX_ERRORS))); else localStorage.removeItem(ERR_KEY); } catch (e) { /* 저장 불가 */ } };

function consented() {
    if (auth.state().status === 'linked') return true;
    try { return !!JSON.parse(saveStore.load('mo_v2_consent') || 'null'); } catch (e) { return false; }
}
/** 보내도 되는가 */
export const logsOn = () => serverEnabled() && settings.get('sendStats') !== false && consented();

const sessionId = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
let started = false, visibleSince = 0, playMs = 0, counts = {}, fatalSent = false, flushing = null;

export const deviceText = () => String(globalThis.navigator?.userAgent || '').replace(/^Mozilla\/5\.0 /, '').slice(0, 160);
const post = (path, body) => api('POST', path, { body, auth: hasSession(), keepalive: true });

function attribution() {
    try { const v = JSON.parse(localStorage.getItem('mo_attribution') || 'null'); return v && typeof v === 'object' ? v : undefined; } catch (e) { return undefined; }
}

/** 쌓인 오류 보내기 (못 보내면 남겨 둠) */
export function flushErrors() {
    if (flushing) return flushing;
    const list = read();
    if (!list.length || !logsOn()) return Promise.resolve(false);
    const batch = list.slice(0, 10), fatal = batch.some(e => e.fatal);
    write(list.slice(batch.length));   // 보내는 사이 새로 난 오류와 섞이지 않게 먼저 뺌
    flushing = post('/v1/errors', { sessionId, device: deviceText(), fatalSession: fatal && !fatalSent, errors: batch })
        .then(() => { if (fatal) fatalSent = true; return true; })
        .catch(e => { if (e.code !== 'INVALID_INPUT') write([...batch, ...read()]); return false; })
        .finally(() => { flushing = null; });
    return flushing;
}

function onError(entry, { fatal = false } = {}) {
    if (SKIP.includes(entry.code)) return;
    const list = read();
    const same = list.find(e => e.message === entry.message && e.at === entry.at);
    if (same) { if (fatal) same.fatal = true; else same.count = Math.min(1000, (same.count || 1) + 1); }
    else list.push({ message: entry.message, stack: entry.stack, at: entry.at, where: entry.where, screen: entry.screen, ...(entry.code ? { code: entry.code } : {}), fatal, count: 1 });
    write(list);
    if (fatal && started) flushErrors();
}

/** 화면이 가려짐 · 닫힘: 그동안 한 시간을 보냄 */
function pause() {
    if (!visibleSince) return;
    playMs += Math.max(0, Date.now() - visibleSince);
    visibleSince = 0;
    if (!logsOn()) { playMs = 0; counts = {}; return; }
    flushErrors();
    if (playMs < MIN_PLAY_MS) return;
    const body = { kind: 'end', sessionId, playSec: Math.round(playMs / 1000), counts };
    const back = { playMs, counts };
    playMs = 0; counts = {};
    post('/v1/events', body).catch(() => {   // 못 보냈으면 다음에 더해서
        playMs += back.playMs;
        for (const [k, n] of Object.entries(back.counts)) counts[k] = (counts[k] || 0) + n;
    });
}

/** 시작 화면을 지난 뒤 한 번 (main_v2.js) — 이때는 약관 동의가 끝나 있음 */
export function startServerLog() {
    if (started || !serverEnabled()) return;
    started = true;
    visibleSince = document.visibilityState === 'hidden' ? 0 : Date.now();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pause(); else visibleSince ||= Date.now(); });
    window.addEventListener('pagehide', pause);
    setInterval(flushErrors, ERR_EVERY_MS);
    if (!logsOn()) return;
    post('/v1/events', { kind: 'start', sessionId, attribution: attribution() }).catch(() => {});
    flushErrors();
}

// 모듈을 읽을 때부터 셈 (보내는 것은 startServerLog 뒤)
addAnalyticsProvider(e => { counts[e.name] = (counts[e.name] || 0) + 1; });
onErrorReport(onError);

