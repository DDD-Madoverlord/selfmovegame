/* ==========================================================================
   PROJECT: MAD OVERLORD // 게임 설정 (v2)
   음량(전체/효과음/배경음), 음소거, 화면 흔들림, 선명한 그림(캔버스 고해상도 — displayRes.js). 브라우저(localStorage)에 저장해 다음 실행에도 유지.
   settings.get(key) / settings.set(key, value) / settings.subscribe(fn)
   ========================================================================== */

import * as saveStore from './saveStore_v2.js';

const KEY = 'mo_v2_settings';
// layout: 화면 배치 'auto'(휴대폰·태블릿이면 휴대폰 배치, PC는 예전 배치) | 'mobile' | 'pc' — main_v2.js fitScreens (Q-015)
// sfxPack: 소리 묶음 'old'(지금 소리) | 'new'(11-16 선정 새 소리 17개) — 적용 전 / 후 견주기 (audio/sound_v2.js, 2026-11-21)
// lowSpec: 저사양 모드 (회의 ⑬ 2026-11-21) — 캔버스 해상도 1배 · 이펙트 입자 수 줄임 · 흐림 효과 끔 (perfHint_v2.js 머리 설명)
export const DEFAULT_SETTINGS = { master: 0.8, sfx: 0.9, bgm: 0.5, mute: false, shake: true, sharp: true, layout: 'auto', sfxPack: 'old', lowSpec: false, sendStats: true };   // sendStats: 사용 기록 · 오류를 서버로 보냄 (서버를 켠 환경에서만 — serverLog_v2.js, D-185)

function load() {
    try {
        const raw = JSON.parse(saveStore.load(KEY) || '{}');
        return { ...DEFAULT_SETTINGS, ...raw };
    } catch (e) {
        return { ...DEFAULT_SETTINGS };
    }
}

export const settings = {
    values: load(),
    listeners: new Set(),

    get(key) {
        return this.values[key];
    },

    set(key, value) {
        if (this.values[key] === value) return;
        this.values[key] = value;
        saveStore.save(KEY, JSON.stringify(this.values));
        this.listeners.forEach(fn => fn(key, value));
    },

    reset() {
        // 사용 기록 보내기를 끈 것은 이용자의 선택이라 '기본값'으로 되돌리지 않음 (D-185)
        Object.entries(DEFAULT_SETTINGS).forEach(([k, v]) => { if (k !== 'sendStats') this.set(k, v); });
    },

    /** fn(key, value). 해제 함수 반환 */
    subscribe(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }
};
