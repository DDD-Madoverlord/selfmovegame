/* ==========================================================================
   PROJECT: MAD OVERLORD // 버그 제보 · 구매 내역 · 환불 요청 창 (서버 연동 8단계, D-185)
   서버를 켠 환경에서만 단추가 보인다 (설정 › 정보 '버그 제보' · 상점 '구매 내역').
   버그 제보는 게스트도 됨 — 기기 · 앱 버전 · 마지막 오류는 자동으로 붙음. 구매 내역은 연동 계정만.
   ========================================================================== */

import { api, hasSession, uuidv7 } from '../engine_v2/api_v2.js';
import { deviceText } from '../engine_v2/serverLog_v2.js';
import { readErrorLog } from '../engine_v2/errorLog_v2.js';
import { sound } from '../engine_v2/audio/sound_v2.js';
import { commerceDialog } from './probInfo_v2.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const failText = e => (['NETWORK', 'BAD_RESPONSE'].includes(e.code) ? '서버에 연결하지 못했어요. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.' : e.message || '보내지 못했어요. 잠시 뒤 다시 눌러 주세요.');
const FREQ = [['always', '항상'], ['often', '자주'], ['sometimes', '가끔'], ['once', '한 번']];

export function openBugReport() {
    if (document.querySelector('.v2-bugreport')) return;
    const dialog = commerceDialog('v2-bugreport', '버그 제보');
    let busy = false;
    dialog.panel.innerHTML = `<header><h2>버그 제보</h2><button class="v2-btn v2-btn--ghost" data-act="close">닫기</button></header>
        <p class="v2-help__fine">기기 종류와 앱 버전, 이 기기의 마지막 오류가 함께 전송됩니다. 이름 · 연락처는 적지 말아 주세요.</p>
        <label class="v2-help__field"><span>제목</span><input type="text" data-f="title" maxlength="80" placeholder="예: 2-B 보스전에서 화면이 멈춰요"></label>
        <label class="v2-help__field"><span>어떤 문제인가요?</span><textarea data-f="description" rows="4" maxlength="2000"></textarea></label>
        <label class="v2-help__field"><span>어떻게 하면 다시 생기나요? <small>한 줄에 하나씩 (선택)</small></span><textarea data-f="steps" rows="3" maxlength="1500"></textarea></label>
        <label class="v2-help__field v2-help__field--row"><span>얼마나 자주</span><select data-f="frequency"><option value="">모르겠어요</option>${FREQ.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
        <p data-result role="status" aria-live="polite"></p>
        <div class="v2-commerce__actions"><button class="v2-btn" data-act="send">보내기</button></div>`;
    const f = k => dialog.panel.querySelector(`[data-f="${k}"]`);
    const out = dialog.panel.querySelector('[data-result]'), send = dialog.panel.querySelector('[data-act="send"]');
    dialog.panel.addEventListener('click', async e => {
        const act = e.target.closest('button')?.dataset.act;
        if (act === 'close') return dialog.close();
        if (act !== 'send' || busy) return;
        const title = f('title').value.trim(), description = f('description').value.trim();
        if (title.length < 2) { out.textContent = '제목을 두 글자 이상 적어 주세요.'; return f('title').focus(); }
        if (description.length < 5) { out.textContent = '어떤 문제인지 조금 더 적어 주세요.'; return f('description').focus(); }
        busy = true; send.disabled = true; send.textContent = '보내는 중…'; out.textContent = '';
        sound.play('ui_click');
        const last = readErrorLog().pop();
        try {
            const r = await api('POST', '/v1/reports/bug', { auth: hasSession(), retry: 1, body: { title, description, steps: f('steps').value.split('\n').map(s => s.trim()).filter(Boolean),
                frequency: f('frequency').value, device: deviceText(), ...(last ? { lastError: { message: last.message, stack: last.stack, at: last.at } } : {}) } });
            if (!dialog.overlay.isConnected) return;
            dialog.panel.innerHTML = `<header><h2>버그 제보</h2></header><p data-done><b>보냈어요. 고맙습니다!</b><br>접수 번호는 <b>${esc(r.id)}</b>입니다. 문의할 때 알려 주시면 빨리 찾을 수 있어요.</p>
                <div class="v2-commerce__actions"><button class="v2-btn" data-act="close">닫기</button></div>`;
            dialog.panel.querySelector('[data-act="close"]').focus();
        } catch (err) {
            out.textContent = failText(err);
            busy = false; send.disabled = false; send.textContent = '보내기';
        }
    });
    dialog.panel.addEventListener('input', () => { if (!busy) out.textContent = ''; });   // 고치기 시작하면 앞 안내는 지움
    f('title').focus();
}

const STATUS = { pending: '결제 확인 중', verified: '지급 대기', fulfilled: '지급 완료', failed: '결제 실패', canceled: '취소', refunded: '환불 완료' };
const REFUND = { received: '환불 요청 접수', reviewing: '환불 검토 중', store_processing: '스토어에서 처리 중', refunded: '환불 완료', rejected: '환불 반려' };
const REASONS = [['not_received', '상품을 받지 못했어요'], ['duplicate', '두 번 결제됐어요'], ['mistake', '실수로 샀어요'], ['cancel', '마음이 바뀌었어요'], ['other', '그 밖의 이유']];
const when = ms => new Date(ms).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export function openPurchases() {
    if (document.querySelector('.v2-purchases')) return;
    const dialog = commerceDialog('v2-purchases', '구매 내역');
    let items = null, asking = null, busy = false, message = '';
    const head = `<header><h2>구매 내역</h2><button class="v2-btn v2-btn--ghost" data-act="close">닫기</button></header>`;
    const render = () => {
        if (!dialog.overlay.isConnected) return;
        const list = !items ? `<p>${message || '불러오는 중…'}</p>` : !items.length ? '<p>구매한 상품이 없어요.</p>'
            : items.map(p => `<article class="v2-shop__product"><div><h3>${esc(p.name)} · ${p.amountKRW.toLocaleString('ko-KR')}원</h3>
                <p>${when(p.at)} · ${p.id}${p.isTest ? ' · 시험 구매' : ''}</p><p><b>${p.refund ? REFUND[p.refund.status] || '' : STATUS[p.status] || ''}</b>${p.refund ? ` · ${p.refund.id}` : ''}</p></div>
                ${p.canRequestRefund ? `<button class="v2-btn v2-btn--ghost" data-ask="${p.id}">환불 요청</button>` : ''}</article>`).join('');
        dialog.panel.innerHTML = asking ? `${head}<section data-confirm><h3>환불 요청</h3><p>${esc(asking.name)} · ${asking.amountKRW.toLocaleString('ko-KR')}원 · ${asking.id}</p>
                <label class="v2-help__field v2-help__field--row"><span>사유</span><select data-f="reason">${REASONS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
                <label class="v2-help__field"><span>자세한 내용 <small>(선택)</small></span><textarea data-f="message" rows="3" maxlength="1000"></textarea></label>
                <p class="v2-help__fine">요청을 받으면 구매와 사용 기록을 확인한 뒤 처리합니다. 받은 재화 · 상품을 이미 썼으면 환불이 어려울 수 있어요.</p>
                <p data-result role="status" aria-live="polite">${esc(message)}</p>
                <div class="v2-commerce__actions"><button class="v2-btn" data-act="request" ${busy ? 'disabled' : ''}>${busy ? '보내는 중…' : '요청 보내기'}</button><button class="v2-btn v2-btn--ghost" data-act="back">돌아가기</button></div></section>`
            : `${head}<div data-list>${list}</div><p data-result role="status" aria-live="polite">${items ? esc(message) : ''}</p>`;
    };
    const load = async () => {
        try { items = (await api('GET', '/v1/purchases', { auth: true, retry: 1 })).items; } catch (e) { items = null; message = failText(e).replace('적은 내용은 그대로 있으니 ', ''); }
        render();
    };
    dialog.panel.addEventListener('click', async e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.act === 'close') return dialog.close();
        if (b.dataset.ask) { asking = items.find(p => p.id === b.dataset.ask); message = ''; render(); return dialog.panel.querySelector('[data-f="reason"]').focus(); }
        if (b.dataset.act === 'back' && !busy) { asking = null; message = ''; return render(); }
        if (b.dataset.act !== 'request' || busy) return;
        const reason = dialog.panel.querySelector('[data-f="reason"]').value, text = dialog.panel.querySelector('[data-f="message"]').value.trim();
        if (reason === 'other' && text.length < 5) { dialog.panel.querySelector('[data-result]').textContent = '이유를 조금 더 적어 주세요.'; return dialog.panel.querySelector('[data-f="message"]').focus(); }
        busy = true; b.disabled = true; b.textContent = '보내는 중…';
        try {
            const r = await api('POST', '/v1/refund-requests', { auth: true, retry: 1, body: { requestKey: uuidv7(), purchaseId: asking.id, reason, message: text } });
            asking = null; busy = false; message = `환불 요청을 보냈어요 (${r.id}). 결과는 이 화면에서 볼 수 있습니다.`;
            await load();
        } catch (err) {
            busy = false; b.disabled = false; b.textContent = '요청 보내기';
            const out = dialog.panel.querySelector('[data-result]');
            if (out) out.textContent = failText(err);
        }
    });
    render();
    dialog.panel.querySelector('[data-act="close"]').focus();
    load();
}
