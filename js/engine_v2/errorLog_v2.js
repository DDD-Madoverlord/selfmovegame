/* ==========================================================================
   PROJECT: MAD OVERLORD // 오류 기록 (12-16, 출시 체크리스트 '오류를 잡아 기록하는 처리')
   잡지 못한 오류(error · unhandledrejection)와 코드가 직접 알린 오류(reportError)를 이 기기에 남긴다.
     - 저장: localStorage 'mo_error_log', 마지막 30건. 같은 오류가 이어지면 한 건으로 묶고 횟수만 올림
     - 한 건: 때 · 글 · 어디(파일:줄) · 스택 앞부분 · 화면 · 버전/빌드 · 횟수. 개인정보 없음 (주소의 ? 뒤는 뺌)
     - 통계 층에도 'error' 이벤트로 넘김 (analytics_v2.js). 서버를 켠 환경에서는 serverLog_v2.js가 서버로도 보냄 (D-185)
   게임이 멈췄을 때: 오류 뒤에 전투가 멈춰 있으면(멈춤 판단은 main_v2.js가 넘긴 stuck()) '다시 시작' 안내를 띄운다.
     불러오는 중에 난 오류(모듈을 못 읽음)는 index.html의 작은 스크립트가 먼저 잡아 같은 안내를 띄움 (window.madOverlordEarlyErrors)
   보기: 설정 › 정보 › 오류 기록 [복사] · 콘솔 madOverlordErrors()
   ========================================================================== */

import { VERSION, BUILD } from '../version_v2.js';

const KEY = 'mo_error_log';
const MAX = 30;
let hooks = {};          // { screen(): 지금 화면 이름, stuck(): 전투가 멈춰 있나, track(name, params) }
const sinks = [];        // onErrorReport — 서버로 보내는 층 (serverLog_v2.js)
/** fn(entry, { fatal }) — 오류가 날 때마다. fatal = 게임이 멈춰 '다시 시작' 안내를 띄움 */
export function onErrorReport(fn) { sinks.push(fn); }
function tell(entry, o) { sinks.forEach(fn => { try { fn(entry, o); } catch (e) { /* 오류 기록이 게임을 멈추면 안 됨 */ } }); }
let started = false;
let noticeShown = false;

function read() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX))); } catch (e) { /* 저장이 막혀도 게임은 계속 */ }
}
/** 주소에서 ? 뒤(시험용 값 · 유입 정보)와 기기 경로 앞부분을 뺌 */
function clean(text, max) {
    return String(text ?? '').replace(/\?[^\s:)]*/g, '').replace(/(?:https?|file|capacitor):\/\/[^/\s]+\//g, '/').trim().slice(0, max);
}

/** 오류 한 건을 남김. where = 어디서 잡았나 ('error' · 'promise' · 직접 알린 곳 이름) */
export function reportError(err, where = 'manual', at = '') {
    try {
        const message = clean(err?.message ?? err, 300) || '(내용 없음)';
        const stack = clean(err?.stack || '', 700);
        const list = read();
        const last = list[list.length - 1];
        if (last && last.message === message && last.at === at) {
            last.count = (last.count || 1) + 1;
            last.lastTs = Date.now();
        } else {
            let screen = '';
            try { screen = hooks.screen?.() || ''; } catch (e) { /* 화면 이름은 없어도 됨 */ }
            list.push({ ts: Date.now(), message, at: clean(at, 160), stack, where, screen, version: VERSION, build: BUILD, count: 1 });
            try { hooks.track?.('error', { message: message.slice(0, 120), at: clean(at, 160), where, screen }); } catch (e) { /* 통계는 없어도 됨 */ }
        }
        write(list);
        tell({ message, at: clean(at, 160), stack, where, screen: list[list.length - 1].screen, code: typeof err?.code === 'string' ? err.code : undefined });
        setTimeout(checkStuck, 1500);
    } catch (e) { /* 오류 기록이 게임을 멈추면 안 됨 */ }
}

export function readErrorLog() {
    return read();
}
export function clearErrorLog() {
    write([]);
}
/** 붙여 넣기 좋은 글 (설정 › 정보 › 복사 · 디스코드 버그 채널용) */
export function errorLogText() {
    const list = read();
    if (!list.length) return '오류 기록 없음';
    const time = ts => new Date(ts).toLocaleString('ko-KR', { hour12: false });
    return list.map(e => `[${time(e.ts)}] v${e.version} b${e.build} · ${e.screen || '-'} · ${e.where}${e.count > 1 ? ` ×${e.count}` : ''}\n${e.message}${e.at ? `\n  ${e.at}` : ''}${e.stack ? `\n${e.stack}` : ''}`).join('\n\n');
}

/** 오류 뒤에 전투가 멈춰 있으면 안내 */
function checkStuck() {
    let stuck = false;
    try { stuck = hooks.stuck?.() === true; } catch (e) { stuck = false; }
    if (stuck) showRestartNotice();
}

/** '문제가 생겨 게임이 멈췄습니다' — 다시 시작(새로 고침) · 닫기 */
export function showRestartNotice() {
    if (noticeShown || document.querySelector('.v2-crash')) return;
    noticeShown = true;
    const lastOne = read().pop();
    if (lastOne) tell(lastOne, { fatal: true });
    const el = document.createElement('div');
    el.className = 'v2-crash';
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-label', '게임이 멈췄습니다');
    el.innerHTML = `<div class="v2-crash__box"><h2>문제가 생겨 게임이 멈췄습니다</h2>
        <p>다시 시작하면 이어서 할 수 있습니다. 저장된 진행은 그대로입니다.</p>
        <div class="v2-crash__actions"><button type="button" data-act="close">닫기</button><button type="button" data-act="restart">다시 시작</button></div></div>`;
    el.querySelector('[data-act="restart"]').addEventListener('click', () => location.reload());
    el.querySelector('[data-act="close"]').addEventListener('click', () => { el.remove(); noticeShown = false; });
    document.body.appendChild(el);
}

/** 시작할 때 한 번 (main_v2.js 맨 앞) */
export function initErrorLog(h = {}) {
    hooks = h;
    if (started) return;
    started = true;
    window.addEventListener('error', e => {
        if (e.target && e.target !== window && !e.message) return;   // 그림 · 소리 파일을 못 읽은 것은 각 모듈이 처리 (오류 기록 대상 아님)
        reportError(e.error || e.message, 'error', e.filename ? `${e.filename}:${e.lineno || 0}:${e.colno || 0}` : '');
    });
    window.addEventListener('unhandledrejection', e => reportError(e.reason, 'promise'));
    // index.html의 작은 스크립트가 모듈이 뜨기 전에 잡아 둔 것
    const early = Array.isArray(window.madOverlordEarlyErrors) ? window.madOverlordEarlyErrors.splice(0) : [];
    early.forEach(x => reportError({ message: x.message, stack: x.stack }, 'early', x.at || ''));
    window.madOverlordErrorLogReady = true;
    window.madOverlordErrors = errorLogText;
}
