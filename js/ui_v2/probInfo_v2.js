/* 무작위로 정해지는 것(판 클리어 보상)의 확률을 성장 수치 표 그대로 공개한다. 파츠 옵션(D-200)과 파견 보상(D-201)은 확정이라 없음. */
import { DROP, GRADES, RESEARCH, stageDropOf } from '../engine_v2/growth_v2.js';
import { DIFFICULTIES } from '../engine_v2/difficulty_v2.js';
import { isFeatureOn } from '../engine_v2/contentSchedule_v2.js';

export const percent = n => `${Number((n * 100).toFixed(4))}%`;
const GROUP_NAMES = { base: '기본·강화', rare: '레어 세트', unique: '유니크 세트', legendary: '레전더리 세트' };

/** 상점·확률 창 공통: 직접 열기, Escape, 초점 순환·복귀. */
export function commerceDialog(className, label) {
    const previous = document.activeElement;
    const overlay = document.createElement('div');
    overlay.className = `v2-commerce ${className}`;
    const panel = document.createElement('div');
    panel.className = 'v2-commerce__panel v2-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', label);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    let onClose = () => {};
    const close = () => {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        onClose();
        if (previous?.isConnected) previous.focus();
    };
    const onKey = e => {
        if (document.querySelector('.v2-commerce:last-of-type') !== overlay) return;
        if (e.key === 'Escape') {
            e.preventDefault(); e.stopImmediatePropagation(); close();
        } else if (e.key === 'Tab') {
            const items = [...panel.querySelectorAll('button:not(:disabled), select, input, textarea, [tabindex="0"]')].filter(el => el.offsetParent !== null);
            const index = items.indexOf(document.activeElement);
            if (index < 0 || (e.shiftKey ? index === 0 : index === items.length - 1)) {
                e.preventDefault(); items[e.shiftKey ? items.length - 1 : 0]?.focus();
            }
        }
    };
    document.addEventListener('keydown', onKey, true);
    overlay.addEventListener('pointerdown', e => { if (e.target === overlay) close(); });
    return { panel, overlay, close, onClose: fn => { onClose = fn; } };
}

// 판 클리어 드랍으로 받는 것 글자: 조각 · DM(헬) · 승급석(나이트메어) — growth_v2.js stageDropOf
const dropText = w => (w.kind === 'dm' ? `DM ${w.amount.toLocaleString()}` : w.kind === 'stones' ? `승급석 ${w.amount}개` : `조각 ${w.amount}개`);

export function probabilityHtml() {
    const optionsAt = id => GRADES.find(g => g.id === id).options, gradeName = id => GRADES.find(v => v.id === id).name;
    // 판 클리어 드랍 = 공용 파츠 조각 (11-05 피드백 23번)
    const shardList = Object.entries(DROP.shardDrop).map(([g, n]) => `${gradeName(g)} ${n}개`).join(' · ');
    // 지금 빌드에 없는 것은 적지 않음 (D-175): 잠긴 나이트메어 줄, 꺼 둔 '보스 첫 클리어 확정 파츠' 설명 · 칸
    const nightmare = isFeatureOn('nightmare'), bossFirst = DROP.bossFirstClear;
    const dropRows = DIFFICULTIES.filter(d => d.id !== 'nightmare' || nightmare).map(d => `<tr data-difficulty="${d.id}"><td>${d.name}</td>
            <td>${Object.entries(DROP.grades[d.id]).map(([g, n]) => `${gradeName(g)} ${percent(n)} (${dropText(stageDropOf(d.id, g))})`).join(' · ')}</td>
            ${bossFirst ? `<td>${DROP.firstClearGroups[d.id].map(key => GROUP_NAMES[key]).join(' → ')}</td>` : ''}</tr>`).join('');
    return `<p data-prob="options">파츠 옵션은 <b>무작위가 아닙니다</b>. 파츠마다 정해져 있고(레어 ${optionsAt('rare')}개 · 유니크 ${optionsAt('unique')}개 · 레전더리 ${optionsAt('legendary')}개), 연구소의 파츠 카드에서 얻기 전에 볼 수 있습니다.
        DM 구매 · 조각 제작 · 승급 · 강화의 결과와 파견 보상도 모두 정해져 있습니다. 확률로 정해지는 것은 아래 판 클리어 보상입니다.</p>
        <p data-prob="drop">판 클리어 드랍 ${percent(DROP.chance)} + 구역 상성 ${percent(DROP.affinityBonus)}p + 드랍 감지기 단계당 ${percent(RESEARCH.dropRate.per)}p(최대 ${RESEARCH.dropRate.max}단계)
        → 노말 · 하드는 <b>공용 파츠 조각</b>: 아래 표의 등급을 추첨하고 등급마다 조각 ${shardList} (조각 회수 연구 적용).
        헬은 조각 대신 <b>DM</b>${nightmare ? ', 나이트메어는 <b>승급석</b>' : ''}을 줍니다 (양은 아래 표). 판 클리어로는 파츠를 주지 않습니다.
        보스 첫 클리어는 ${bossFirst ? '100% 확정으로 파츠 하나(난이도별)' : '다른 판과 같은 확률'}입니다.</p>
        <table><thead><tr><th>난이도</th><th>판 드랍 추첨 등급 (받는 것)</th>${bossFirst ? '<th>첫 보스 확정 묶음 우선순위</th>' : ''}</tr></thead><tbody>${dropRows}</tbody></table>
        ${bossFirst ? `<p>보스 첫 클리어 파츠는 우선순위 묶음 중 처음으로 비어 있지 않은 묶음 안에서 균등하게 하나를 뽑습니다. 세트 파츠는 추첨 등급보다 등급 바닥이 높으면 바닥을 적용하고, 같은 등급 이상을 보유하면 DM·조각으로 환급합니다.</p>
        <p>${Object.entries(DROP.refund).map(([g, r]) => `${gradeName(g)}: ${r.dm} DM·조각 ${r.shards}`).join(' / ')}. 조각 회수 연구는 기존 환급 규칙대로 적용합니다.</p>` : ''}`;
}

export function openProbInfo() {
    if (document.querySelector('.v2-prob-info')) return;
    const dialog = commerceDialog('v2-prob-info', '확률 정보');
    dialog.panel.innerHTML = `<header><h2>확률 정보</h2><button class="v2-btn v2-btn--ghost" data-close>닫기</button></header>
        <div data-prob-body>${probabilityHtml()}</div>`;
    dialog.panel.querySelector('[data-close]').addEventListener('click', dialog.close);
    dialog.panel.querySelector('[data-close]').focus();
}
