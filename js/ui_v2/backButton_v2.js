/* ==========================================================================
   PROJECT: MAD OVERLORD // Android 뒤로 단추 (12-15, 출시 체크리스트 'Android 뒤로 단추 처리')
   앱(app/android AppBackPlugin)이 뒤로 단추를 누를 때마다 window.madOverlordBack() 을 부른다.
     true  = 게임이 처리함
     false = 게임이 처리하지 않음 → 앱이 홈 화면으로 물러남 (게임이 아직 안 떴을 때)
   순서: 맨 위에 떠 있는 창을 닫음 → 전투면 일시정지(멈춰 있으면 계속) → 연구소 · 캐릭터 선택은 메인으로
        → 메인 · 시작 화면에서는 '게임을 종료할까요?' 확인.
   닫을 수 없는 것(불러오는 중 · 꼭 해야 하는 업데이트 · 전투 끝 연출)은 누른 것을 삼킨다.
   검사: tools/tests/test_back_button.py (PC에서는 window.madOverlordBack() 을 직접 부름)
   ========================================================================== */

import { commerceDialog } from './probInfo_v2.js';

let hooks = {};   // main_v2.js가 넣음: battleBusy() = 전투 끝 연출 중인가, save() = 지금 저장
const q = sel => document.querySelector(sel);
const shown = el => !!el && !el.hidden && el.getClientRects().length > 0;
/** 보이는 단추면 누름. 꺼진(disabled) 단추는 누르지 않되 '처리함'으로 침 — 광고 · 결제가 도는 중에는 창을 닫지 않음 */
function press(sel, root = document) {
    const el = root.querySelector(sel);
    if (!shown(el)) return false;
    if (!el.disabled) el.click();
    return true;
}

function nativeExit() {
    try { hooks.save?.(); } catch (e) { /* 저장 실패는 종료를 막지 않음 */ }
    const plugin = window.Capacitor?.Plugins?.AppBack;
    if (plugin?.exit) plugin.exit();
    else window.dispatchEvent(new CustomEvent('mo-exit-request'));   // 앱이 아님 (PC 검사)
}

/** '게임을 종료할까요?' — 뒤로를 한 번 더 누르면 닫힘(계속하기) */
export function openExitConfirm() {
    if (q('.v2-exit')) return;
    const dialog = commerceDialog('v2-exit', '게임 종료');
    dialog.panel.innerHTML = `<header><h2>게임 종료</h2></header>
        <p>게임을 종료할까요? 진행은 저장되어 있습니다.</p>
        <div class="v2-commerce__actions"><button class="v2-btn v2-btn--ghost" data-close>계속하기</button>
        <button class="v2-btn" data-act="exit">종료</button></div>`;
    dialog.panel.querySelector('[data-close]').addEventListener('click', dialog.close);
    dialog.panel.querySelector('[data-act="exit"]').addEventListener('click', () => { dialog.close(); nativeExit(); });
}

/** 화면 위에 떠 있는 창 (z 순서대로, 위에서 아래로) */
function closeTopOverlay() {
    // 닫을 수 없는 것: 삼킴
    if (shown(q('.v2-loading:not(.is-done)')) || shown(q('.v2-story-loading'))) return true;
    const guide = q('dialog.v2-skill-guide[open]');
    if (guide) { guide.close(); return true; }
    if (press('.v2-tune [data-act="close"]')) return true;
    if (press('.v2-stamina [data-act="close"]')) return true;
    const commerce = [...document.querySelectorAll('.v2-commerce')].pop();   // 상점 · 방치 보상 · 확률 정보 · 종료 확인
    if (commerce) {
        return press('[data-confirm]:not([hidden]) [data-act="back"]', commerce) || press('[data-close]', commerce)
            || press('[data-act="close"]', commerce) || true;
    }
    if (shown(q('.v2-logo-intro'))) { q('.v2-logo-intro').click(); return true; }                    // 로고 영상: 건너뜀
    if (press('.v2-gsi [data-act="cancel"]')) return true;                                           // 구글 로그인 창(웹): 취소
    if (q('.v2-account')) return press('.v2-account [data-act="back"]') || press('.v2-account [data-act="close"]') || true;
    if (shown(q('.v2-title:not(.is-leaving)'))) { openExitConfirm(); return true; }                   // 시작 화면: 종료 확인
    if (q('.v2-update')) return press('.v2-update [data-act="later"]') || true;                       // 꼭 해야 하는 업데이트는 '나중에'가 없음 → 삼킴
    if (press('.v2-settings:not(.is-out) [data-act="close"]')) return true;
    if (q('.v2-growth')) return press('.v2-growth .v2-dsp-back [data-act="dspClose"]') || press('.v2-growth [data-act="close"]') || true;
    if (press('.v2-story:not(.is-closing) .v2-story__skip')) return true;                             // 스토리 인트로: 건너뛰기
    return false;
}

function backOnScreen(game) {
    const screen = game.currentScreen;
    if (screen === 'battle') {
        const root = q('#screen-battle-v2.active');
        if (!root) return true;
        if (press('.v2-result [data-act="menu"]', root)) return true;                                 // 결과 화면: 메인으로
        if (hooks.battleBusy?.()) return true;                                                        // 전투 끝 연출: 삼킴
        if (press('.v2-support-hud.is-detail-open .v2-support-close', root)) return true;
        const paused = shown(q('#pause-overlay-v2'));
        return press(paused ? '#btn-resume-v2' : '#btn-pause-v2', root) || true;
    }
    if (screen === 'lab') {
        const root = q('#screen-lab-v2.active') || document;
        return press('.v2-setskill [data-act="close"]', root) || (!!root.querySelector?.('.v2-lab.is-mskills') && press('#btn-lab-skills-v2'))
            || press('#btn-lab-back-v2') || true;
    }
    if (screen === 'select') return press('#btn-select-back-v2') || true;
    // 메인
    if (q('.v2-menu.is-stages-open') && press('#btn-radar-close-v2')) return true;
    openExitConfirm();
    return true;
}

/** 뒤로 단추 한 번 */
export function handleBack() {
    const game = window.madOverlordGameV2;
    if (window.madOverlordGameMode !== 'v2' || !game) return false;   // v2가 아직 안 뜸 → 앱이 물러남
    try {
        return closeTopOverlay() || backOnScreen(game);
    } catch (e) {
        console.error('[back]', e);
        return true;
    }
}

export function initBackButton(h = {}) {
    hooks = h;
    window.madOverlordBack = handleBack;
}
