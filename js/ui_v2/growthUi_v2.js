/* ==========================================================================
   PROJECT: MAD OVERLORD // 강화 외 성장 화면 조각 (v2, Q-006)
   ① 재화 칩 (★ 남은 별 · 파츠 조각 · 스킬 코어) — 메인·연구소 위쪽
   ② 작전 지원 창 (메인 "작전 지원" 버튼): 협력 출격 · 전술 모듈 · 특성 · 파견 · 계정 연구 · 외형 · 펫 — 별·DM·조각·코어를 쓰는 곳
   ③ 스페셜맵 카드(specialHtml — 보스 러시 · 파괴 작전 · 오버로드의 탑)는 메인 화면 SPECIAL MAP 탭에 그림 (menu_v2.js, 회의 ⑳ 2026-11-21 —
      예전엔 이 창의 '스페셜' 탭)
   수치는 engine_v2/growth_v2.js, 저장은 engine_v2/progressGrowth_v2.js.
   ========================================================================== */

import { gameState } from '../engine/state.js';
import { progress } from '../engine_v2/progress_v2.js';
import { cloudRewardsOn, cloudDispatchStart, cloudDispatchCollect } from '../engine_v2/cloudRewards_v2.js';
import { MODULES, MODULE_MAX_LEVEL, RESEARCH, gradeOf, OPTIONS, SKINS, SKIN_STARS, MUTATORS } from '../engine_v2/growth_v2.js';
import { ROSTER } from '../engine_v2/roster_v2.js';
import { isCharacterReleased, isFeatureOn } from '../engine_v2/contentSchedule_v2.js';
import { reviewBuild } from '../engine_v2/devGate_v2.js';
import { allStagesUnlocked } from '../engine_v2/stages_v2.js';
import { SPECIAL, bossReward, smashLayout, bossZones } from '../engine_v2/special_v2.js';
import { towerReward, towerMutators, towerZones, isBossFloor } from '../engine_v2/tower_v2.js';
import { TRAITS, TRAIT_TIER_STARS, SIGNATURE_TEXT } from '../engine_v2/traits_v2.js';
import { sound } from '../engine_v2/audio/sound_v2.js';
import { icon } from './icons.js';
import { mountDispatch, tickDispatch, unmountDispatch, dispatchAct, showReturn } from './dispatchUi_v2.js';
import { petsHtml, petAct } from './petsUi_v2.js';
import { supportHtml } from './supportUi_v2.js';
import { fmtK } from './fmt_v2.js';
import { refreshCurrency } from './currencyBar_v2.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** 재화 칩 안쪽 HTML */
export function resChipHtml() {
    // em = 휴대폰 배치(Q-015)에서 글자 이름 대신 보이는 아이콘
    return `<span title="남은 별 (전술 모듈·계정 연구·특성·외형)" aria-label="별 ${progress.availableStars()}"><em>${icon('star', 15)}</em><i>★</i><b>${fmtK(progress.availableStars())}</b></span>`
        + `<span title="파츠 조각 (등급 올리기)" aria-label="조각 ${progress.shards}"><em>${icon('shard', 15)}</em><i>조각</i><b>${fmtK(progress.shards)}</b></span>`
        + `<span title="스킬 코어 (스킬 강화)" aria-label="코어 ${progress.cores}"><em>${icon('core', 15)}</em><i>코어</i><b>${fmtK(progress.cores)}</b></span>`
        // 승급석 (D-124 · 스페셜맵 보스 러시) — 한 번이라도 얻은 뒤부터 보임
        + ((progress.stones || 0) > 0 || (progress.special && progress.special.bossBest > 0)
            ? `<span title="승급석 (파츠 등급 올리기 — 스페셜맵 보스 러시)" aria-label="승급석 ${progress.stones || 0}"><em>◆</em><i>승급석</i><b>${fmtK(progress.stones || 0)}</b></span>` : '');
}

/** 등급 표시 태그 (커먼이면 빈 문자열) */
export function gradeTag(partId) {
    const g = gradeOf(progress.gradeOf(partId));
    return g.id === 'common' ? '' : `<span class="v2-gradetag" style="--grade:${g.color}">${g.name}</span>`;
}

// 옵션은 파츠마다 정해져 있음 (partOptions_v2.js, D-200) → 얻기 전에도, 등급을 올리기 전에도 무엇이 붙는지 보여 줌
const optionList = (ids, fmt) => ids.map(o => OPTIONS[o]).filter(Boolean).map(fmt).join(' · ');

/** 연구소 강화 줄: "옵션: 공성(…) · 유니크로 올리면 + 보스 사냥꾼(…)" */
export function optionText(partId) {
    const { now, next } = progress.optionPreview(partId), full = o => `${o.name}(${o.desc})`;
    return [now.length ? `옵션: ${optionList(now, full)}` : '옵션 없음',
        next ? `${gradeOf(next.grade).name}로 올리면 + ${optionList(next.options, full)}` : ''].filter(Boolean).join(' · ');
}

/** 파츠 카드의 옵션 줄 (HTML) — 휴대폰은 고른 카드에만 (강화 줄의 옵션은 휴대폰에서 숨김) */
export function optionCardHtml(partId) {
    const { now, next } = progress.optionPreview(partId);
    const line = (o, pre = '') => `${pre}<b>${o.name}</b> ${o.desc}`;
    return [...now.map(id => `<div class="v2-partcard__opt">${line(OPTIONS[id])}</div>`),
        ...(next ? next.options.map(id => `<div class="v2-partcard__opt is-next">${line(OPTIONS[id], `${gradeOf(next.grade).name}부터 `)}</div>`) : [])].join('');
}

// ---- 작전 지원 창 ----
let panel = null;
let tab = 'modules';
let traitChar = null;   // 특성 탭에서 보고 있는 캐릭터 (처음엔 고른 캐릭터)
let timer = null;
let onChange = null;

export function openGrowthPanel(startTab = 'modules', changed = null) {
    tab = startTab === 'special' ? 'modules' : startTab;   // 스페셜맵은 메인 SPECIAL MAP 탭으로 옮김 (회의 ⑳)
    if (tab === 'coop') { progress.supportHelpSeen = true; progress.save(); }
    onChange = changed;
    if (!panel) {
        panel = document.createElement('div');
        panel.className = 'v2-growth';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '작전 지원');
        panel.addEventListener('click', e => {
            if (e.target === panel) return closeGrowthPanel();
            const el = e.target.closest('[data-act]');
            if (el && !el.disabled) act(el.dataset.act, el.dataset);
        });
        document.addEventListener('keydown', e => { if (panel?.isConnected && e.key === 'Escape') closeGrowthPanel(); });
    }
    document.body.appendChild(panel);   // 설정 창처럼 화면 전체 위 (settingsPanel_v2.js)
    render(false);
    clearInterval(timer);
    timer = setInterval(() => { if (tab === 'dispatch' && panel.isConnected && tickDispatch()) render(); }, 1000);   // 파견: 시간만 고치고, 끝난 파견이 생기면 다시 그림
    sound.play('ui_click');
}

export function closeGrowthPanel() {
    clearInterval(timer);
    unmountDispatch();
    if (panel?.isConnected) panel.remove();
    if (onChange) onChange();
}

function toast(msg, ok = true) {
    const el = document.createElement('div');
    el.className = `v2-toast${ok ? '' : ' is-error'}`;
    el.textContent = msg;
    panel.querySelector('.v2-growth__box').appendChild(el);
    setTimeout(() => el.remove(), 2200);
    sound.play(ok ? 'ui_equip' : 'ui_error');
}

function act(name, d) {
    let r = null;
    if (name === 'tab') {
        if (tab === 'dispatch' && d.tab !== 'dispatch') unmountDispatch();
        tab = d.tab;
        if (tab === 'coop') { progress.supportHelpSeen = true; progress.save(); }
        sound.play('ui_tab');
        return render(false);
    }
    if (name.startsWith('dsp')) return dispatchAct(name, d) ? render() : null;   // 파견 탭: 구역·캐릭터 고르기, 귀환 장면 닫기
    if (name === 'close') return closeGrowthPanel();
    if (name === 'equipPet' || name === 'upPet') r = petAct(name, d);
    if (name === 'selectSupport') { progress.selectSupport(d.id || null); return render(); }
    if (name === 'randomSupport') { progress.randomSupport(); return render(); }
    if (name === 'supportAuto') { progress.setSupportAuto(!progress.supportAuto); return render(); }
    if (name === 'buyModule') r = progress.buyModule(d.id);
    if (name === 'buySkin') r = progress.buySkin(d.id);
    if (name === 'traitChar') { traitChar = d.char; sound.play('ui_tab'); return render(false); }
    if (name === 'openTrait') r = progress.openTraitTier(d.char);
    if (name === 'pickTrait') { progress.pickTrait(d.char, Number(d.tier), Number(d.branch)); sound.play('ui_equip'); return render(); }
    if (name === 'equipSkin') { progress.equipSkin(d.char, d.id || null); sound.play('ui_equip'); return render(); }
    if (name === 'equipModule') { progress.equipModule(Number(d.slot), d.id || null); sound.play('ui_tab'); return render(); }
    if (name === 'upModule') r = progress.upgradeModule(d.id);
    if (name === 'buyResearch') r = progress.buyResearch(d.id);
    // 연동 계정: 파견 보내기 · 받기는 서버 (cloudRewards_v2.js, D-182) — 응답을 받은 뒤 같은 화면 처리
    if ((name === 'dispatch' || name === 'collect') && cloudRewardsOn()) { cloudDispatchAct(name, d); return; }
    if (name === 'dispatch') r = progress.startDispatch(d.char, Number(d.zone));
    if (name === 'collect') {
        r = progress.collectDispatch(Number(d.index));
        if (r.success) {
            showReturn(r);   // 귀환 장면 (구역 일러스트 + 승리 동작 + 보상) — 다시 그려도 창 위에 남음
            return render();
        }
    }
    render();
    if (r) toast(r.success ? (name === 'dispatch' ? (r.supportCleared ? '파견 출발! 협력 출격에서 빠졌습니다' : '파견 출발!') : '완료!') : r.reason, r.success);
}

let dispatchBusy = false;
async function cloudDispatchAct(name, d) {
    if (dispatchBusy) return;
    dispatchBusy = true;
    try {
        const r = name === 'dispatch' ? await cloudDispatchStart(d.char, Number(d.zone)) : await cloudDispatchCollect(Number(d.index));
        if (!panel) return;
        if (name === 'collect' && r.success) { showReturn(r); return render(); }
        render();
        toast(r.success ? (r.supportCleared ? '파견 출발! 협력 출격에서 빠졌습니다' : '파견 출발!') : r.reason, r.success);
    } finally {
        dispatchBusy = false;
    }
}

function render(preserveScroll = true) {
    if (!panel) return;
    const scrollTop = preserveScroll ? (panel.querySelector('.v2-growth__body')?.scrollTop || 0) : 0;
    const petUnlocked = progress.stage('1-1', 'normal').cleared || progress.pets.owned.some(id => progress.canUsePet(id))
        || (reviewBuild() && allStagesUnlocked());   // 심사용 묶음의 심사 모드: 1-1을 깨지 않아도 펫 탭을 봄 (D-176)
    const tabs = [['coop', '협력 출격'], ['modules', '전술 모듈'], ['traits', '특성'], ['dispatch', '파견'], ['research', '계정 연구'], ['skins', '외형'], ['pets', '펫']]
        .filter(t => t[0] !== 'traits' || isFeatureOn('traitTree'));   // 특성은 1차 오픈에서 잠금 (Q-038)
    if (tab === 'traits' && !isFeatureOn('traitTree')) tab = 'modules';
    const body = tab === 'coop' ? supportHtml() : tab === 'dispatch' ? '' : tab === 'research' ? researchHtml() : tab === 'skins' ? skinsHtml() : tab === 'traits' ? traitsHtml() : tab === 'pets'
        ? petUnlocked ? petsHtml() : '<p class="v2-growth__hint">노말 1-1을 클리어하면 펫이 열립니다.</p>' : modulesHtml();
    panel.innerHTML = `<div class="v2-growth__box v2-panel">
        <div class="v2-growth__head" data-currency>
            <h2>작전 지원</h2>
            <div class="v2-chip v2-chip--res">${resChipHtml()}</div>
            <div class="v2-chip v2-chip--dm">${icon('gem', 16)}<strong>${gameState.darkMatter.toLocaleString()}</strong><small>DM</small></div>
            <button class="v2-iconbtn" data-act="close" aria-label="닫기">✕</button>
        </div>
        <nav class="v2-growth__tabs">${tabs.map(([id, label]) => `<button data-act="tab" data-tab="${id}" class="${tab === id ? 'is-on' : ''}" ${id === 'pets' && !petUnlocked ? 'disabled title="노말 1-1 클리어 후 해금"' : ''}>${label}${id === 'pets' && !petUnlocked ? ' 🔒' : ''}</button>`).join('')}</nav>
        <div class="v2-growth__body${tab === 'dispatch' ? ' is-dispatch' : ''}">${body}</div>
    </div>`;
    refreshCurrency();   // 머리 줄을 새로 그렸으니 ⚡ 칩을 다시 붙임 (안 부르면 이 창에만 칩이 없었음 — 11-14 버그 점검 L2)
    if (tab === 'dispatch') mountDispatch(panel.querySelector('.v2-growth__body'));   // 파견 중 장면 (dispatchUi_v2.js)
    panel.querySelector('.v2-growth__body').scrollTop = scrollTop;
}

function modulesHtml() {
    const slots = progress.moduleSlots();
    const eq = Array.from({ length: slots }, (_, i) => progress.modules.equipped[i] || null);
    const slotHtml = eq.map((id, i) => {
        const m = id && MODULES[id];
        return `<div class="v2-modslot"><small>칸 ${i + 1} · 키 ${i + 4}</small>${m ? `${icon(m.icon, 18)}<b>${m.name}</b>` : '<em>비어 있음</em>'}</div>`;
    }).join('');
    const cards = Object.entries(MODULES).map(([id, m]) => {
        const own = progress.ownsModule(id);
        const lv = progress.moduleLevel(id);
        const up = progress.moduleUpgradeCost(id);
        const slotBtns = own ? Array.from({ length: slots }, (_, i) => `<button data-act="equipModule" data-slot="${i}" data-id="${eq[i] === id ? '' : id}" class="${eq[i] === id ? 'is-on' : ''}">${eq[i] === id ? `칸 ${i + 1} 빼기` : `칸 ${i + 1}에`}</button>`).join('') : '';
        return `<div class="v2-modcard${own ? ' is-own' : ''}" style="--sk:${m.color}">
            <div class="v2-modcard__head">${icon(m.icon, 22)}<b>${m.name}</b>${own ? `<i>Lv${lv}/${MODULE_MAX_LEVEL}</i>` : ''}</div>
            <p>${esc(m.desc)}</p><small>쿨다운 ${Math.round(m.cd * (1 - 0.1 * (lv - 1)))}초${own && lv < MODULE_MAX_LEVEL ? ' · 강화마다 -10%' : ''}</small>
            <div class="v2-modcard__acts">${own ? slotBtns + (up != null ? `<button data-act="upModule" data-id="${id}" ${up > gameState.darkMatter ? 'disabled' : ''}>강화 ${up.toLocaleString()} DM</button>` : '<span class="is-max">MAX</span>')
                : `<button data-act="buyModule" data-id="${id}" ${progress.availableStars() < m.stars ? 'disabled' : ''}>★${m.stars}로 해금</button>`}</div>
        </div>`;
    }).join('');
    return `<p class="v2-growth__hint">출격 때 끼우는 보조 스킬 (키 4·5, AUTO면 쓸 상황에 자동). 칸: 노말 1칸 → 하드를 열면 2칸. 별로 해금, DM으로 강화.</p>
        <div class="v2-modslots">${slotHtml}</div><div class="v2-modgrid">${cards}</div>`;
}

/** 스페셜맵 (D-123): 보스 러시 · 파괴 작전, 모드마다 하루 3회 (한국 시간 0시에 다시 채움) + 오버로드의 탑.
    메인 화면 SPECIAL MAP 탭이 그림 — 단추(data-act startSpecial · startTower)는 menu_v2.js가 받음 */
export function specialHtml() {
    if (!progress.specialUnlocked()) return `<p class="v2-growth__hint">노말 ${SPECIAL.unlockStage}를 깨면 스페셜맵이 열립니다.</p>`;
    const dots = mode => Array.from({ length: SPECIAL.daily[mode] }, (_, i) => `<i class="${i < progress.specialLeft(mode) ? 'is-on' : ''}"></i>`).join('');
    const step = progress.nextBossStep(), rw = bossReward(step);
    const band = step >= 30 ? '나이트메어' : step >= 20 ? '헬' : step >= 10 ? '하드' : '노말';
    const zones = bossZones();
    const lay = smashLayout();
    const sb = progress.special.smashBest;
    const card = (mode, title, lines, btn) => `<div class="v2-special__card" data-mode="${mode}"><b>${title}</b><div class="v2-pips v2-special__left" title="오늘 남은 횟수">${dots(mode)}</div>
        ${lines.map(l => `<small>${l}</small>`).join('')}
        <button data-act="startSpecial" data-mode="${mode}" ${progress.specialLeft(mode) > 0 ? '' : 'disabled'}>${progress.specialLeft(mode) > 0 ? btn : '오늘 횟수 끝'}</button></div>`;
    // 오버로드의 탑 (D-126): 횟수 없음 — 다음 층 · 쌓인 변이 · 처음 깨면 받는 보상
    const fl = progress.nextTowerFloor(), tr = towerReward(fl), muts = towerMutators(fl), tz = towerZones();
    const trw = [`DM ${tr.dm.toLocaleString()}`, tr.cores ? `코어 ${tr.cores}` : '', tr.shards ? `조각 ${tr.shards}` : '', tr.stones ? `승급석 ${tr.stones}` : ''].filter(Boolean).join(' · ');
    const tower = `<div class="v2-special__card" data-mode="tower"><b>오버로드의 탑</b><div class="v2-tower__muts" title="쌓인 전장 변이 (5층마다 하나)">${muts.map(id => `<span class="v2-tower__mut" title="${esc(MUTATORS[id].desc)}">${icon(MUTATORS[id].icon, 13)}${esc(MUTATORS[id].name)}</span>`).join('') || '<small>변이 없음 (5층부터 쌓임)</small>'}</div>
        <small>다음 <b>${fl}층</b>${isBossFloor(fl) ? ' · <b>보스 층</b>' : ''} · ${tz[(fl - 1) % tz.length]}구역 · 층마다 적 +6%</small>
        <small>처음 깨면 ${trw}</small>
        <small>횟수 제한 없음 · 최고 ${progress.special.tower.best}층 · 이번 주 ${progress.towerWeekBest()}층</small>
        <button data-act="startTower">${fl}층 도전</button></div>`;
    return `<p class="v2-growth__hint">보스 러시 · 파괴 작전은 하루 3회씩(한국 시간 0시에 다시 채움), 오버로드의 탑은 횟수 제한 없이 한 층씩. 승급석은 파츠 승급 재료가 됩니다.</p>
        <div class="v2-special">${card('boss', '보스 러시', [`다음 <b>${step}단계</b> · ${band} · ${zones[(step - 1) % zones.length]}구역 보스`, `이기면 승급석 ${rw.stones} · 코어 ${rw.cores} · DM ${rw.dm.toLocaleString()}${rw.shards ? ` · 처음이면 조각 ${rw.shards}` : ''}`, `10단계 하드 · 20단계 헬 · 30단계 나이트메어 · 최고 ${progress.special.bossBest}단계`], `${step}단계 도전`)}
        ${card('smash', '파괴 작전', [`이번 주: <b>${esc(lay.name)}</b> — ${SPECIAL.smash.sec}초 동안 물체를 최대한 부수기`, '3초 안에 이어 부수면 연속 보너스, 모두 부수면 남은 시간 보너스', `등급 S ${SPECIAL.smash.reward.S.shards}조각 · A ${SPECIAL.smash.reward.A.shards} · B ${SPECIAL.smash.reward.B.shards} · C ${SPECIAL.smash.reward.C.shards} · 이번 주 최고 ${(sb.week ? sb.score : 0).toLocaleString()}`], '도전')}${tower}</div>`;
}

/** 특성 트리 (D-119 3번 · D-125): 위 = 캐릭터 고르기, 아래 = 고유 특성(항상) + 3단 × 2갈래. 단은 별로 열고, 연 단의 갈래는 무료로 바꿈 */
function traitsHtml() {
    const chars = ROSTER.filter(c => isCharacterReleased(c.id) && TRAITS[c.id]);
    if (!traitChar || !chars.some(c => c.id === traitChar)) traitChar = chars.some(c => c.id === progress.character) ? progress.character : chars[0]?.id;
    const c = chars.find(x => x.id === traitChar);
    if (!c) return '';
    const unlocked = progress.isCharacterUnlocked(c.id);
    const picks = progress.traitPicks(c.id);
    const cost = progress.traitOpenCost(c.id);
    const chips = chars.map(x => {
        const n = progress.traitPicks(x.id).length;
        return `<button data-act="traitChar" data-char="${x.id}" class="${x.id === traitChar ? 'is-on' : ''}" style="--sk:${x.color}" ${progress.isCharacterUnlocked(x.id) ? '' : 'title="아직 합류 전"'}>`
            + `<i style="background-image:url('assets/sprites/intro/face_${x.id}.webp')"></i><small>${esc(x.faction)}</small><em>${n}/3</em></button>`;
    }).join('');
    const sig = SIGNATURE_TEXT[c.id];
    const tiers = TRAITS[c.id].map((pair, i) => {
        const open = i < picks.length;
        const opts = pair.map((t, b) => {
            const on = open && picks[i] === b;
            const inner = `<b>${esc(t.name)}</b><small>${esc(t.desc)}</small>`;
            return open ? `<button class="v2-trait${on ? ' is-on' : ''}" data-act="pickTrait" data-char="${c.id}" data-tier="${i}" data-branch="${b}" aria-pressed="${on}">${inner}</button>`
                : `<div class="v2-trait is-locked">${inner}</div>`;
        }).join('<span class="v2-traittier__or">또는</span>');
        const head = open ? `<span>${i + 1}단</span>`
            : i === picks.length && cost != null
                ? `<button data-act="openTrait" data-char="${c.id}" ${!unlocked || progress.availableStars() < cost ? 'disabled' : ''}>★${cost}로 ${i + 1}단 열기</button>`
                : `<span class="is-dim">${i + 1}단 · ★${TRAIT_TIER_STARS[i]}</span>`;
        return `<div class="v2-traittier${open ? ' is-open' : ''}"><div class="v2-traittier__head">${head}</div><div class="v2-traittier__opts">${opts}</div></div>`;
    }).join('');
    return `<p class="v2-growth__hint">캐릭터마다 3단 특성. 단을 별로 열면(★4 · 8 · 12) 두 갈래 중 하나가 켜지고, 연 단은 언제든 무료로 바꿀 수 있어요. 출격한 캐릭터(몸통 파츠)의 특성만 켜집니다. 쓴 별 ★${progress.traitStarsSpent()}.</p>
        <div class="v2-traitchars">${chips}</div>
        <div class="v2-traitbox" style="--sk:${c.color}">
            <div class="v2-traitsig"><b>고유 특성 · ${esc(sig ? sig[0] : '')}</b><small>${esc(sig ? sig[1] : '')} — 항상 켜짐</small></div>
            ${unlocked ? '' : `<p class="v2-traitbox__lock">${esc(progress.unlockCharacter(c.id).reason || '아직 합류 전')}</p>`}
            ${tiers}
        </div>`;
}

/** 캐릭터 외형 (D-119 11번): 캐릭터마다 색 바꿔 입기 2종, 별 25개. 미리보기는 캐릭터 얼굴 그림에 같은 색 필터 */
function skinsHtml() {
    const rows = ROSTER.filter(c => isCharacterReleased(c.id)).map(c => {
        const on = progress.skins.equipped[c.id] || null;
        const opt = (id, name, filter) => {
            const own = !id || progress.ownsSkin(id);
            const btn = on === id ? '<span class="is-max">입는 중</span>'
                : own ? `<button data-act="equipSkin" data-char="${c.id}" data-id="${id || ''}">입기</button>`
                : `<button data-act="buySkin" data-id="${id}" ${progress.availableStars() < SKIN_STARS ? 'disabled' : ''}>★${SKIN_STARS}</button>`;
            return `<div class="v2-skin${on === id ? ' is-on' : ''}"><i style="background-image:url('assets/sprites/intro/face_${c.id}.webp');${filter ? `filter:${filter}` : ''}"></i><small>${esc(name)}</small>${btn}</div>`;
        };
        return `<div class="v2-skinrow" style="--sk:${c.color}"><b>${esc(c.faction)}</b>${opt(null, '기본', '')}${SKINS[c.id].map(k => opt(k.id, k.name, k.filter)).join('')}</div>`;
    }).join('');
    return `<p class="v2-growth__hint">별로 캐릭터 색을 바꿔 입어요. 하나에 ★${SKIN_STARS}, 사면 바로 입고, 언제든 기본으로 돌아갈 수 있어요. 출격·선택창·연구소에 모두 보입니다.</p>
        <div class="v2-skinlist">${rows}</div>`;
}

function researchHtml() {
    const rows = Object.entries(RESEARCH).map(([id, r]) => {
        const lv = progress.researchLevel(id);
        const cost = progress.researchCost(id);
        return `<div class="v2-research">
            <b>${r.name}</b><small>${esc(r.desc)} · 단계 ${lv}/${r.max}</small>
            <div class="v2-pips">${Array.from({ length: r.max }, (_, i) => `<i class="${i < lv ? 'is-on' : ''}"></i>`).join('')}</div>
            ${cost == null ? '<span class="is-max">MAX</span>' : `<button data-act="buyResearch" data-id="${id}" ${progress.availableStars() < cost ? 'disabled' : ''}>★${cost}</button>`}
        </div>`;
    }).join('');
    return `<p class="v2-growth__hint">별로 계정 전체에 붙는 작은 영구 보너스. 별은 난이도마다 따로 모여요 (지금 모은 별 ★${progress.totalStars()}, 쓴 별 ★${progress.spentStars}).</p>
        <div class="v2-researchlist">${rows}</div>`;
}
