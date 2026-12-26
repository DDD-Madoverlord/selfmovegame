/* 운영 대시보드 화면 (D-159 샘플 → D-186 실제 데이터). 서버 호출 · 문구 표는 api.js, 서버는 supabase/src/admin.js.
   화면에 넣는 글은 모두 esc()를 거친다 — 닉네임 · 제보 · 환불 사유는 유저가 쓴 글이다. */
'use strict';
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
 wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V5a2 2 0 0 1 2-2h12v2m4 5h-6v6h6"/><path d="M17 13h.01"/>',
 pulse:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
 shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
 chart:'<path d="M4 3v17h17M8 15v-4m5 4V7m5 8v-5"/>',
 diamond:'<path d="m3 8 4-5h10l4 5-9 13L3 8Zm0 0h18M7 3l5 18 5-18"/>',
 settings:'<path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 2 3h3l1-3 3-1 2-3-2-2 1-3-2-3-3 1-2-3H9Z"/><circle cx="11.5" cy="11.5" r="3"/>',
 game:'<path d="M7 7h10a4 4 0 0 1 4 4l1 6a3 3 0 0 1-5 2l-2-2H9l-2 2a3 3 0 0 1-5-2l1-6a4 4 0 0 1 4-4Z"/><path d="M6 12h4m-2-2v4m7-2h.01m3 2h.01"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-11 12a2 2 0 0 0 4 0"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-13 4h2m4 0h2"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 7a7 7 0 0 1 11.55-1L20 9M4 15l2.35 3A7 7 0 0 0 18 17"/>',
 alert:'<path d="m10 4-8 14a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3L14 4a2 2 0 0 0-4 0Z"/><path d="M12 9v4m0 4h.01"/>',
 chevron:'<path d="m8 10 4 4 4-4"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 flask:'<path d="M9 3h6m-5 0v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 15h10"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01m4-11h6m-6 11h6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
 crown:'<path d="m3 6 4 4 5-6 5 6 4-4-2 12H5L3 6Zm2 15h14"/>',
 up:'<path d="m4 16 6-6 4 4 6-9m-5 0h5v5"/>',
 box:'<path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/>',
 log:'<path d="M6 3h9l4 4v14H6V3Zm8 0v5h5M9 12h7m-7 4h7"/>'
};
const icon=(name)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.grid}</svg>`;
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const esc=(value)=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(value)=>Math.round(value).toLocaleString('ko-KR');
const money=(value)=>'₩'+fmt(value);
const DASH='–';
const state={page:'overview',period:'7',platform:'all',chart:'users',search:'',status:'all',paymentView:'transactions',errorSource:'all',currency:'dark_matter',me:null,counts:{},data:null,list:null,seq:0};
const pages=[['overview','grid','대시보드'],['users','users','유저 관리'],['payments','wallet','상품 · 결제','refunds'],['errors','pulse','오류 모니터링','errors'],['audit','shield','이상행위 감사','audits'],['economy','diamond','게임 경제'],['retention','chart','유지율 분석'],['archive','box','기록 보관함'],['settings','settings','관리자 설정']];
const RANK={viewer:1,operator:2,owner:3};
const can=role=>(RANK[state.me?.role]||0)>=RANK[role];
// ---- 표시 ----
const kst=(ms,opts)=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour12:false,...opts}).format(new Date(ms));
const time=ms=>ms?kst(ms,{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):DASH;
const fullTime=ms=>ms?kst(ms,{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})+' KST':DASH;
const ago=ms=>{if(!ms)return DASH;const m=Math.max(0,Math.round((Date.now()-ms)/60000));return m<1?'방금':m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`;};
const dayText=d=>d.replace(/-/g,'.');
const num=v=>v==null?DASH:fmt(v);
const pct=(v,d=1)=>v==null?DASH:Number(v).toFixed(d);
const nameOf=u=>u?(u.nickname||u.no||'이름 없음'):'알 수 없음';
const pill=(kind,key)=>`<span class="badge ${LABELS[kind]?.[key]?.[1]||'gray'}">${esc(label(kind,key))}</span>`;
const tag=(text,color='gray')=>`<span class="badge ${color}">${esc(text)}</span>`;
const params=extra=>({period:state.period,platform:state.platform,...extra});
const listParams=extra=>params({q:state.search,status:state.status,...extra});
function hydrate(root=document){$$('[data-icon]',root).forEach(el=>el.innerHTML=icon(el.dataset.icon));}
function nav(){
 $('#navigation').innerHTML=pages.map(([id,ic,text,count],i)=>`${i===5?'<div class="nav-divider"></div><p class="nav-caption">INSIGHTS & SETTINGS</p>':''}<button class="nav-item ${state.page===id?'active':''}" data-page="${id}" ${state.page===id?'aria-current="page"':''}>${icon(ic)}<span>${text}</span>${state.counts[count]?`<span class="nav-count">${fmt(state.counts[count])}</span>`:''}</button>`).join('');
 $('#mobile-navigation').innerHTML=pages.filter(p=>['overview','users','payments','errors'].includes(p[0])).map(([id,ic])=>`<button data-page="${id}" class="${state.page===id?'active':''}" ${state.page===id?'aria-current="page"':''}>${icon(ic)}<span>${{overview:'홈',users:'유저',payments:'결제',errors:'오류'}[id]}</span></button>`).join('')+`<button id="more-menu" class="${['audit','economy','retention','archive','settings'].includes(state.page)?'active':''}">${icon('grid')}<span>더보기</span></button>`;
}
function sparkline(values){
 if(!values||values.length<2||!values.some(Boolean))return '<svg class="sparkline" viewBox="0 0 90 30" aria-hidden="true"></svg>';
 const max=Math.max(...values),min=Math.min(...values),span=max-min||1;
 return `<svg class="sparkline" viewBox="0 0 90 30" aria-hidden="true"><polyline points="${values.map((v,i)=>`${(i*88/(values.length-1)).toFixed(1)},${(26-(v-min)/span*24).toFixed(1)}`).join(' ')}" fill="none" stroke="#9fbb83" stroke-width="1.5"/></svg>`;
}
/* 지표 카드: { label, text, unit, kpi:{ deltaPct | deltaPoint, spark }, icon, foot } */
function kpis(items){return `<section class="kpi-grid" aria-label="핵심 지표">${items.map(({label:l,text,unit='',kpi={},icon:ic,foot},i)=>{
 const d=kpi.deltaPct??kpi.deltaPoint,point=kpi.deltaPoint!=null;
 const delta=d==null?'':`<span class="delta ${d<0?'down':''}">${d<0?'↘':'↗'} ${Math.abs(d)}${point?'%p':'%'}</span>`;
 return `<article class="kpi ${i===0?'featured':''}"><div class="kpi-top"><span>${l}</span><span class="kpi-icon">${icon(ic)}</span></div><div class="kpi-number">${text}<small>${unit}</small></div><div class="kpi-bottom">${delta}<span>${d==null?(foot||'이전 기간 기록 없음'):(foot||'이전 동기간 대비')}</span></div>${sparkline(kpi.spark)}</article>`;}).join('')}</section>`;}
const mainKpis=k=>kpis([
 {label:'일간 활성 유저',text:num(k.dau.value),unit:'명',kpi:k.dau,icon:'users',foot:k.dau.deltaPct==null?'오늘 · 어제 기록 없음':'오늘 · 어제 대비'},
 {label:'신규 유저',text:num(k.newUsers.value),unit:'명',kpi:k.newUsers,icon:'up'},
 {label:'결제 금액',text:money(k.revenue.value),kpi:k.revenue,icon:'wallet'},
 {label:'결제 유저',text:num(k.payingUsers.value),unit:'명',kpi:k.payingUsers,icon:'crown'}]);
const empty=(cols,text='조건에 맞는 기록이 없습니다.')=>`<tr><td colspan="${cols}"><div class="empty">${text}</div></td></tr>`;
const userCell=(u,extra='')=>`<div class="user-cell"><span class="avatar" style="background:#e8eee2;color:#7d9165">${esc(nameOf(u).slice(0,1))}</span><div>${u?.no?`<button class="user-name" data-user="${esc(u.no)}">${esc(nameOf(u))}</button>`:`<span class="user-name">${esc(nameOf(u))}</span>`}<small class="user-id">${esc(u?.no||'')}${extra}</small></div></div>`;
function listToolbar(placeholder,kind,keys){return `<div class="list-toolbar"><label class="search-input">${icon('search')}<input id="list-search" type="search" placeholder="${placeholder}" aria-label="${placeholder}" value="${esc(state.search)}"></label><select id="status-filter" aria-label="상태 필터"><option value="all">전체 상태</option>${keys.map(k=>`<option value="${k}" ${state.status===k?'selected':''}>${label(kind,k)}</option>`).join('')}</select></div>`;}
const moreButton='<div id="list-more" class="list-more" hidden><button class="button" data-more="1">더 보기</button></div>';

// ---- 화면 ----
const views={
 overview(d){
  const t=d.trend[state.chart],delta=state.chart==='users'?d.kpis.dau.deltaPct:d.kpis.revenue.deltaPct,r=d.retention;
  const alertBox=d.alert.unfulfilled?`<div class="attention">${icon('alert')}<span><strong>확인이 필요한 결제가 ${fmt(d.alert.unfulfilled)}건 있습니다.</strong><span class="attention-detail"> 결제는 완료되었지만 상품이 지급되지 않았어요.</span></span><button class="text-link" data-alert="payment">확인하기</button></div>`:'';
  const chart=`<section class="panel trend-panel"><div class="panel-header"><div><h2>게임 성장 추이</h2><p class="panel-subtitle">${state.period==='today'?'시간별 · 어제와 비교':'일별 · 앞 기간과 비교'}</p></div><div class="chart-tabs" role="group" aria-label="추이 지표">${[['users','활성 유저'],['revenue','결제 금액']].map(([id,n])=>`<button data-chart="${id}" class="${state.chart===id?'selected':''}" aria-pressed="${state.chart===id}">${n}</button>`).join('')}</div></div><div class="chart-legend"><span class="legend-item"><i class="legend-line"></i>선택 기간</span><span class="legend-item"><i class="legend-line previous"></i>이전 동기간</span></div><div class="chart-wrap" id="chart"></div>${delta==null||!t.current.some(Boolean)?'':`<div class="chart-bottom">${icon('up')}<span>${state.chart==='users'?'오늘 활성 유저가 어제':'결제 금액이 이전 동기간'}보다 <strong>${Math.abs(delta)}%</strong> ${delta<0?'줄었습니다':'늘었습니다'}.</span></div>`}</section>`;
  const ret=`<section class="panel retention-panel"><div class="panel-header"><div><h2>다시 찾아오는 유저</h2><p class="panel-subtitle">첫 실행 후 경과일별 재방문율</p></div><button class="text-link" data-page="retention">상세 보기</button></div><div class="retention-content"><div class="retention-summary"><strong>${pct(r.d1)}<small>${r.d1==null?'':'%'}</small></strong>${r.d1Delta==null?'':`<span class="delta ${r.d1Delta<0?'down':''}">${r.d1Delta<0?'↘':'↗'} ${Math.abs(r.d1Delta)}%p</span>`}</div><p class="retention-note">D1 유지율 · 최근 가입일 30개 평균</p>${[['D1',r.d1],['D7',r.d7],['D30',r.d30]].map(([n,v])=>`<div class="retention-row"><span>${n}</span><div class="progress-track"><span style="width:${v||0}%"></span></div><strong>${v==null?'집계 중':v+'%'}</strong></div>`).join('')}<div class="retention-footer"><span>관찰 기간이 끝난 가입일만</span><span>게스트 포함</span></div></div></section>`;
  const top=`<section class="panel ranking-panel"><div class="panel-header table-header"><div><h2>과금 상위 유저 <span class="count">TOP 5</span></h2><p class="panel-subtitle">선택 기간 · 환불 차감 결제액 · 시험 결제 제외</p></div><button class="text-link" data-page="users">전체 보기</button></div><div class="table-scroll"><table class="data-table"><thead><tr><th class="rank">순위</th><th>유저</th><th class="number">결제 금액</th><th class="number hide-mobile">결제 횟수</th><th class="hide-mobile">상태</th><th class="hide-mobile">최근 접속</th></tr></thead><tbody>${d.topPayers.map(u=>`<tr><td class="rank">${u.rank===1?'<span class="rank-mark">1</span>':u.rank}</td><td>${userCell(u)}</td><td class="number money">${money(u.net)}</td><td class="number hide-mobile">${fmt(u.count)}회</td><td class="hide-mobile">${pill('user',u.status)}</td><td class="hide-mobile">${ago(u.lastSeenAt)}</td></tr>`).join('')||empty(6,'선택한 기간에 결제한 유저가 없습니다.')}</tbody></table></div></section>`;
  const look={payment:['orange','wallet'],error:['red','pulse'],audit:['purple','shield'],refund:['orange','refresh']};
  const issues=`<section class="panel issues-panel"><div class="panel-header table-header"><div><h2>확인이 필요한 항목 ${d.issues.length?`<span class="count">${d.issues.length}</span>`:''}</h2><p class="panel-subtitle">운영에 영향을 주는 이슈를 모았어요.</p></div>${icon('bell')}</div><div class="issue-list">${d.issues.map(i=>`<div class="issue"><button class="issue-button" data-alert="${i.kind}"><span class="issue-icon ${look[i.kind][0]}">${icon(look[i.kind][1])}</span><div><h3 class="issue-title">${esc(i.title)}</h3><p>${esc(i.desc)}</p></div><span class="issue-end">${tag(i.badge,look[i.kind][0])}<small>${i.at?ago(i.at):''}</small></span></button></div>`).join('')||'<div class="empty">지금 확인할 것이 없습니다.</div>'}</div></section>`;
  return `${alertBox}${mainKpis(d.kpis)}<div class="middle-grid">${chart}${ret}</div><div class="bottom-grid">${top}${issues}</div>`;
 },
 users(d){return `${mainKpis(d.kpis)}${listToolbar('닉네임 또는 MO 번호 검색','user',['active','review','restricted','banned'])}<section class="panel"><div class="panel-header table-header"><h2>연동 유저 <span class="count">${fmt(d.total)}명</span></h2><span class="panel-subtitle">기간 결제액 높은 순 · 게스트는 활성 · 신규 숫자에만 들어갑니다</span></div><div class="table-scroll"><table class="data-table"><thead><tr><th>순위</th><th>유저</th><th class="hide-mobile">플랫폼</th><th class="hide-mobile">진행도</th><th class="number">환불 차감액</th><th class="number hide-mobile">결제 횟수</th><th class="hide-mobile">최근 접속</th><th>상태</th></tr></thead><tbody id="list-body"></tbody></table></div>${moreButton}</section>`;},
 payments(d){
  const s=d.summary,metrics=kpis([{label:'결제 금액',text:money(s.revenue.value),kpi:s.revenue,icon:'wallet'},{label:'결제 건수',text:num(s.count.value),unit:'건',kpi:s.count,icon:'log'},{label:'환불 금액',text:money(s.refund.value),kpi:s.refund,icon:'refresh'},{label:'미지급 결제',text:num(s.unfulfilled.value),unit:'건',icon:'alert',foot:'지금 상태'}]);
  const tabs=`<div class="queue-tabs" role="group" aria-label="결제 업무 구분">${[['transactions','결제 내역',null],['refunds','환불 요청',s.refunds.total]].map(([id,n,c])=>`<button data-payment-view="${id}" class="${state.paymentView===id?'selected':''}" aria-pressed="${state.paymentView===id}">${n}${c==null?'':` <span>${fmt(c)}</span>`}</button>`).join('')}</div>`;
  if(state.paymentView==='refunds')return `${metrics}${tabs}<section class="support-summary" aria-label="환불 요청 현황">${[['접수된 요청',fmt(s.refunds.total)+'건','선택 기간 + 처리 중인 요청'],['처리 대기',fmt(s.refunds.pending)+'건','접수 · 검토 · 스토어 처리 중'],['처리 대기 금액',money(s.refunds.pendingAmount),'환불 확정 전 요청 금액']].map(([l,v,n])=>`<article><span>${l}</span><strong>${v}</strong><small>${n}</small></article>`).join('')}</section><div class="insight-banner">${icon('info')}<div>돈을 돌려주는 일은 스토어에서 합니다.<p>구글 플레이 콘솔이나 결제사에서 환불을 끝낸 뒤 여기서 ‘환불 완료’로 바꾸면 결제 기록 · 합계 · 광고 제거와 패스 권한이 함께 정리됩니다.</p></div></div>${listToolbar('요청번호, 거래번호, 유저 또는 상품 검색','refund',Object.keys(LABELS.refund))}<section class="panel"><div class="panel-header table-header"><h2>환불 요청 목록</h2><span class="panel-subtitle">요청 시각 최신순 · 처리 중인 요청은 기간과 상관없이 표시</span></div><div class="table-scroll"><table class="data-table support-table"><thead><tr><th>요청 · 유저</th><th class="hide-mobile">상품 · 요청 사유</th><th class="number">요청 금액</th><th>처리 상태</th><th class="hide-mobile">사용 · 회수 상태</th><th class="hide-mobile">접수 시각</th></tr></thead><tbody id="list-body"></tbody></table></div>${moreButton}</section>`;
  return `${metrics}${tabs}${listToolbar('거래번호, 주문번호, 상품 또는 유저 검색','payment',Object.keys(LABELS.payment))}<section class="panel"><div class="panel-header table-header"><div><h2>결제 내역</h2><p class="panel-subtitle">미지급 결제는 기간과 상관없이 표시 · ‘시험’은 매출에 넣지 않습니다</p></div><button class="text-link" id="show-products">상품 목록 보기</button></div><div class="table-scroll"><table class="data-table"><thead><tr><th>거래 · 유저</th><th>상품</th><th class="number">결제 금액</th><th>상태</th><th class="hide-mobile">플랫폼</th><th class="hide-mobile">시각</th></tr></thead><tbody id="list-body"></tbody></table></div>${moreButton}</section>`;
 },
 errors(d){
  const k=d.kpis,keys=state.errorSource==='automatic'?Object.keys(LABELS.error):state.errorSource==='user'?Object.keys(LABELS.bug):['received','new','investigating','need_info','resolved','ignored','closed'];
  const st=x=>LABELS.error[x]?.[0]||LABELS.bug[x][0];
  return `${kpis([{label:'영향받은 유저',text:num(k.affectedUsers.value),unit:'명',kpi:k.affectedUsers,icon:'users'},{label:'오류 이벤트',text:num(k.events.value),unit:'건',kpi:k.events,icon:'pulse'},{label:'미해결 오류 유형',text:num(k.openGroups.value),unit:'종',icon:'alert',foot:'기간 안에 발생'},{label:'충돌 없는 세션',text:pct(k.crashFreePct.value,2),unit:k.crashFreePct.value==null?'':'%',kpi:k.crashFreePct,icon:'shield'}])}<div class="monitoring-note"><span>${icon('info')} 위 지표는 자동 수집 오류 기준입니다.</span><span>유저 제보 <strong>${fmt(d.reports.total)}건</strong> · 미해결 <strong>${fmt(d.reports.open)}건</strong></span></div><div class="list-toolbar support-filters"><label class="search-input">${icon('search')}<input id="list-search" type="search" placeholder="제목, 코드, 번호 또는 제보자 검색" aria-label="오류 및 버그 리포트 검색" value="${esc(state.search)}"></label><label class="filter-select"><span>수집 경로</span><select id="source-filter" aria-label="수집 경로">${[['all','전체 수집 경로'],['automatic','자동 수집 오류'],['user','유저 버그 리포트']].map(([id,l])=>`<option value="${id}" ${state.errorSource===id?'selected':''}>${l}</option>`).join('')}</select></label><select id="status-filter" aria-label="상태 필터"><option value="all">전체 상태</option>${keys.map(x=>`<option value="${x}" ${state.status===x?'selected':''}>${st(x)}</option>`).join('')}</select></div><section class="panel"><div class="panel-header table-header"><div><h2>오류 · 버그 리포트</h2><p class="panel-subtitle">자동 오류는 같은 것끼리 묶어서, 유저 제보는 한 건씩 표시합니다.</p></div></div><div class="table-scroll"><table class="data-table support-table"><thead><tr><th>오류 · 제보 내용</th><th>수집 경로</th><th class="hide-mobile">심각도</th><th class="hide-mobile number">발생 · 제보</th><th>처리 상태</th><th class="hide-mobile">버전 · 최근 시각</th></tr></thead><tbody id="list-body"></tbody></table></div>${moreButton}</section>`;
 },
 audit(d){const k=d.kpis;return `${kpis([{label:'감사 대기',text:num(k.open),unit:'건',icon:'shield',foot:'지금 상태'},{label:'고위험 의심',text:num(k.high),unit:'건',icon:'alert',foot:'지금 상태'},{label:'오늘 검토 완료',text:num(k.reviewedToday),unit:'건',icon:'check',foot:'오늘'},{label:'정상 판정',text:num(k.normalToday),unit:'건',icon:'users',foot:'오늘'}])}<div class="insight-banner">${icon('shield')}<div>탐지 결과는 검토를 위한 신호입니다.<p>자동으로 제재하지 않습니다. 관측값과 기준, 유저의 최근 기록을 함께 본 뒤 판정해 주세요.</p></div></div>${listToolbar('유저, MO 번호 또는 탐지 사유 검색','audit',Object.keys(LABELS.audit))}<section class="panel"><div class="panel-header table-header"><h2>의심행위 검토</h2><span class="panel-subtitle">끝나지 않은 건은 기간과 상관없이 표시</span></div><div class="table-scroll"><table class="data-table"><thead><tr><th>유저</th><th>탐지 사유</th><th>위험도</th><th>검토 상태</th><th class="hide-mobile">탐지 시각</th></tr></thead><tbody id="list-body"></tbody></table></div>${moreButton}</section>`;},
 economy(d){const k=d.kpis,c=label('currency',d.currency);return `${kpis([{label:`${c} 획득량`,text:num(k.earned.value),kpi:k.earned,icon:'diamond'},{label:`${c} 소모량`,text:num(k.spent.value),kpi:k.spent,icon:'refresh'},{label:'획득 대비 소모율',text:pct(k.spendRatio.value),unit:k.spendRatio.value==null?'':'%',kpi:k.spendRatio,icon:'chart'},{label:'이상 증가 의심',text:num(k.suspicious.value),unit:'건',icon:'alert',foot:'선택 기간'}])}<section class="panel"><div class="panel-header table-header"><div><h2>재화 획득 · 소모</h2><p class="panel-subtitle">연동 유저만 · 1시간마다 집계 · 연동 때 옮긴 잔고는 획득으로 세지 않습니다</p></div><select id="currency" aria-label="재화">${['dark_matter','shards','cores','stones','spent_stars'].map(x=>`<option value="${x}" ${d.currency===x?'selected':''}>${label('currency',x)}</option>`).join('')}</select></div><div class="table-scroll"><table class="data-table"><thead><tr><th>구분</th><th>경로</th><th class="number">수량</th><th class="number">비중</th><th class="number hide-mobile">횟수</th><th>분류</th></tr></thead><tbody>${d.rows.map(x=>`<tr><td>${x.direction==='earn'?tag('획득','green'):tag('소모','purple')}</td><td>${esc(x.path)}</td><td class="number money">${fmt(x.amount)}</td><td class="number">${x.sharePct}%</td><td class="number hide-mobile">${fmt(x.count)}</td><td>${x.paid?tag('유료 재화','orange'):tag('무료 재화')}</td></tr>`).join('')||empty(6,'아직 집계된 기록이 없습니다.')}</tbody></table></div></section>`;},
 retention(d){const s=d.summary;return `<div class="insight-banner">${icon('users')}<div>처음 온 유저가 계속 돌아오는지 확인하세요.<p>첫 실행한 날짜별로 1일 · 7일 · 30일 뒤에 다시 온 비율입니다. 아직 날짜가 안 지난 칸은 ‘집계 중’으로 표시합니다. 매일 0시 30분 뒤에 집계합니다.</p></div></div><div class="cohort-summary">${[['D1 유지율',s.d1],['D7 유지율',s.d7],['D30 유지율',s.d30]].map(([l,v])=>`<div>${l}<strong>${v==null?'집계 중':v+'%'}</strong></div>`).join('')}</div><section class="panel"><div class="panel-header table-header"><h2>가입일별 유지율</h2><span class="panel-subtitle">최근 가입일 30개 · 게스트 포함</span></div><div class="table-scroll"><table class="data-table cohort-table"><thead><tr><th>가입일</th><th class="number">가입 유저</th><th>D1</th><th>D7</th><th>D30</th></tr></thead><tbody>${d.cohorts.map(c=>`<tr><td>${dayText(c.day)}</td><td class="number">${fmt(c.size)}</td>${[c.d1,c.d7,c.d30].map(v=>`<td>${v==null?tag('집계 중'):`<span class="cohort-cell" style="background:rgba(150,188,102,${Math.min(1,v/75)})">${v}%</span>`}</td>`).join('')}</tr>`).join('')||empty(5,'아직 집계된 가입일이 없습니다.')}</tbody></table></div></section>`;},
 archive(d){
  const u=d.usage,l=d.limits,weeks=[...new Set(d.items.map(x=>x.week))],size=b=>b>=1048576?`${(b/1048576).toFixed(1)}MB`:`${Math.max(1,Math.round(b/1024))}KB`,part=(a,b)=>`${pct(a/b*100,0)}% 사용`;
  const box=(w,kind)=>{const x=d.items.find(i=>i.week===w&&i.kind===kind);if(!x)return DASH;
   if(x.status!=='done')return x.status==='failed'?tag('저장 실패','red')+'<small class="user-id">이 주의 기록은 DB에서 지우지 않습니다</small>':tag('저장 중','orange');
   if(!x.rows)return '<span class="user-id">기록 없음</span>';
   const s=x.summary,t=kind==='battle'?`유저 ${fmt(s.users)}명 · 클리어 ${Math.round(s.wins/x.rows*100)}% · DM ${fmt(s.dm)}${s.suspicious?` · 의심 ${fmt(s.suspicious)}건`:''}`:`유저 ${fmt(s.users)}명 · 강화·구매 ${fmt(s.upgrades)}건${s.paid?` · 유료 ${fmt(s.paid)}건`:''}`;
   return `<strong>${fmt(x.rows)}건</strong><small class="user-id">${t}</small>${can('operator')?`<button class="button" data-archive="${kind}" data-week="${x.week}" data-parts="${x.parts}">${icon('download')} 엑셀용 파일 (압축 ${size(x.bytes)})</button>`:''}`;};
  return `${kpis([{label:'DB 사용량',text:u.dbMb.toFixed(0),unit:'MB',icon:'server',foot:`무료 한도 500MB의 ${part(u.dbMb,500)}`},{label:'보관 파일',text:u.fileMb.toFixed(1),unit:'MB',icon:'box',foot:`무료 한도 1,000MB의 ${part(u.fileMb,1000)}`},{label:'저장한 주',text:fmt(new Set(d.items.filter(x=>x.status==='done').map(x=>x.week)).size),unit:'주',icon:'calendar',foot:'월요일 ~ 일요일'},{label:'DB 보관 기간',text:fmt(l.battleDays),unit:'일',icon:'clock',foot:`판 기록 · 습득 내역은 ${fmt(l.ledgerDays)}일`}])}<div class="insight-banner">${icon('info')}<div>월요일 새벽마다 지난 한 주의 기록을 파일로 저장합니다.<p>파일로 저장되고 건수가 맞는 것을 확인한 기록만, 보관 기간이 지나면 DB에서 지웁니다. DB가 ${fmt(l.maxMb)}MB를 넘으면 저장된 오래된 기록부터 먼저 지웁니다(최근 ${fmt(l.minDays)}일은 남김). 결제 내역과 계정 · 진행 상태는 지우지 않습니다.</p></div></div><div class="list-toolbar"><label class="search-input">${icon('search')}<input id="archive-user" placeholder="한 명만 받으려면 유저 번호 (예: MO-000001)" aria-label="유저 번호로 골라 받기" maxlength="12"></label></div><section class="panel"><div class="panel-header table-header"><div><h2>주별 보관 파일</h2><p class="panel-subtitle">엑셀에서 바로 열 수 있습니다 · 이메일과 닉네임은 들어 있지 않습니다</p></div></div><div class="table-scroll"><table class="data-table support-table archive-table"><thead><tr><th>주</th><th>판 기록</th><th>습득 · 소모 내역</th></tr></thead><tbody>${weeks.map(w=>`<tr><td><strong>${dayText(w)}</strong><small class="user-id">~ ${dayText(d.items.find(x=>x.week===w).end)}</small></td><td>${box(w,'battle')}</td><td>${box(w,'ledger')}</td></tr>`).join('')||empty(3,'아직 저장한 파일이 없습니다. 첫 파일은 이번 주가 끝난 뒤 월요일 새벽에 만들어집니다.')}</tbody></table></div></section>`;
 },
 settings(d){
  const alerts=[['errorSpike','오류 급증 알림',`1시간 안에 새로 ${d.alerts.errorSpike.minAffected||20}명 넘게 같은 오류를 겪으면`],['unfulfilled','미지급 결제 알림',`결제 뒤 ${d.alerts.unfulfilled.afterMinutes||5}분이 지나도 상품이 지급되지 않으면`],['auditHigh','고위험 감사 알림','고위험 의심 건이 검토를 기다리면']];
  const what=a=>{const v=a.after||{},t=v.status?(LABELS.audit[v.status]||LABELS.refund[v.status]||LABELS.user[v.status]||LABELS.error[v.status]||LABELS.bug[v.status]||[v.status])[0]:v.role?label('role',v.role):v.isActive===false?'끔':v.isActive===true?'켬':v.on===false?'끔':v.on===true?'켬':'';return [a.target,t].filter(Boolean).map(esc).join(' → ');};
  return `<div class="settings-grid"><section class="panel settings-card admins-card"><h2>내 계정</h2><div class="settings-row"><span>${esc(state.me.name)}<small>${esc(state.me.email)} · ${label('role',state.me.role)} · 로그인은 12시간 동안 유지됩니다</small></span><span class="row-end"><button class="button" id="change-password">비밀번호 바꾸기</button><button class="button" id="logout">로그아웃</button></span></div></section><section class="panel settings-card"><h2>알림 설정</h2>${alerts.map(([id,l,t])=>`<label class="settings-row"><span>${l}<small>${t} 상단 종과 첫 화면에 표시</small></span><input class="switch" type="checkbox" data-setting="${id}" ${d.alerts[id].on?'checked':''} ${can('owner')?'':'disabled'} aria-label="${l}"></label>`).join('')}</section><section class="panel settings-card"><h2>관리자 작업 이력</h2>${d.actions.map(a=>`<div class="settings-row"><span>${esc(a.actorName)}<small>${what(a)}${a.memo?` · ${esc(a.memo)}`:''}<br>${fullTime(a.at)}</small></span>${pill('admin',a.action)}</div>`).join('')||'<div class="empty">아직 기록이 없습니다.</div>'}</section>${d.admins?`<section class="panel settings-card admins-card"><h2>관리자</h2>${d.admins.map(a=>`<div class="settings-row"><span>${esc(a.name)}<small>${esc(a.email)} · 최근 접속 ${ago(a.lastSeenAt)}</small></span><span class="row-end">${a.hasPassword?'':tag('비밀번호 정하기 전','orange')}${tag(a.isActive?label('role',a.role):'꺼짐',a.isActive?'green':'gray')}<button class="button" data-admin="${esc(a.email)}">바꾸기</button></span></div>`).join('')}<button class="button" data-admin="">관리자 추가</button><p class="demo-caption">추가하면 비밀번호를 정하는 링크가 나옵니다. 그 사람에게 직접 전해 주세요. 한 번만 쓸 수 있고 24시간 뒤에는 닫힙니다.</p></section>`:''}</div>`;
 }
};
// ---- 목록 한 줄 ----
const rows={
 users:u=>`<tr><td class="rank">${u.rank}</td><td>${userCell(u)}</td><td class="hide-mobile">${esc(label('platform',u.platform))}</td><td class="hide-mobile">${esc(u.progress||DASH)}</td><td class="number money">${money(u.net)}</td><td class="number hide-mobile">${fmt(u.count)}회</td><td class="hide-mobile">${ago(u.lastSeenAt)}</td><td>${pill('user',u.status)}</td></tr>`,
 transactions:p=>`<tr><td><button class="user-name" data-payment="${p.id}">${p.id}</button><small class="user-id">${esc(nameOf(p.user))}</small></td><td>${esc(p.product)}${p.isTest?' '+tag('시험'):''}</td><td class="number money">${money(p.amount)}</td><td>${pill('payment',p.status)}</td><td class="hide-mobile">${esc(label('platform',p.platform))}</td><td class="hide-mobile">${time(p.at)}</td></tr>`,
 refunds:r=>`<tr><td class="request-user"><button class="user-name" data-refund="${r.id}">${r.id}</button><small class="user-id">${esc(nameOf(r.user))} · ${esc(r.user?.no||'')}</small><small class="mobile-request-product">${esc(r.product)} · ${esc(label('reason',r.reason))}</small></td><td class="hide-mobile"><span>${esc(r.product)}${r.isTest?' '+tag('시험'):''}</span><small class="user-id">${esc(label('reason',r.reason))}</small></td><td class="number money">${money(r.amount)}</td><td>${pill('refund',r.status)}</td><td class="hide-mobile">${esc(label('usage',r.usageState))}</td><td class="hide-mobile">${time(r.at)}</td></tr>`,
 errors:r=>{const user=r.source==='user';return `<tr><td class="report-title"><button class="user-name" ${user?'data-bug':'data-error'}="${r.id}">${esc(r.title)}</button><small class="user-id">${user?`${r.id} · ${esc(nameOf(r.reporter))}`:`${r.id} · ${esc(r.code)}`}</small></td><td>${tag(user?'유저 제보':r.origin==='server'?'서버 오류':'자동 수집',user?'purple':'gray')}</td><td class="hide-mobile">${pill('level',r.severity)}</td><td class="number hide-mobile">${fmt(r.count)}건<small class="user-id">${user?'제보 1명':fmt(r.users)+'명 영향'}</small></td><td>${pill(user?'bug':'error',r.status)}</td><td class="hide-mobile">${esc(r.version||DASH)}<small class="user-id">${time(r.at)}</small></td></tr>`;},
 audit:a=>`<tr><td>${a.user?`<button class="user-name" data-audit="${a.id}">${esc(nameOf(a.user))}</button><small class="user-id">${a.user.no}</small>`:DASH}</td><td><button class="user-name" data-audit="${a.id}">${esc(a.reason)}</button></td><td>${pill('level',a.risk)}</td><td>${pill('audit',a.status)}</td><td class="hide-mobile">${time(a.at)}</td></tr>`
};
const listKind=()=>state.page==='payments'?state.paymentView:state.page;
const LISTS={users:'/users',transactions:'/payments',refunds:'/refund-requests',errors:'/monitoring',audit:'/audits'};
const fetchList=(extra={})=>AdminApi.get(LISTS[listKind()],listParams({...(state.page==='errors'?{source:state.errorSource}:{}),...extra}));
function fillList(){const body=$('#list-body');if(!body||!state.list)return;body.innerHTML=state.list.items.map(rows[listKind()]).join('')||empty(8);const more=$('#list-more');if(more)more.hidden=!state.list.hasMore;}
async function reloadList(){const seq=++state.seq;try{const l=await fetchList();if(seq!==state.seq)return;state.list=l;fillList();}catch(e){if(seq===state.seq)problem(e);}}

// ---- 불러오기 ----
const loaders={
 overview:()=>AdminApi.get('/overview',params()),
 users:async()=>{state.list=await fetchList();return state.list;},
 payments:async()=>{const [summary,list]=await Promise.all([AdminApi.get('/payments/summary',params()),fetchList()]);state.list=list;return {summary};},
 errors:async()=>{state.list=await fetchList();return state.list;},
 audit:async()=>{state.list=await fetchList();return state.list;},
 economy:()=>AdminApi.get('/economy',params({currency:state.currency})),
 retention:()=>AdminApi.get('/retention',{platform:state.platform}),
 archive:()=>AdminApi.get('/archives'),
 settings:async()=>{const [s,a,m]=await Promise.all([AdminApi.get('/settings'),AdminApi.get('/admin-actions'),can('owner')?AdminApi.get('/admins'):null]);return {alerts:s.alerts,actions:a.items,admins:m?.items};}
};
const descriptions={overview:['운영 현황','오늘의 게임을 한눈에. 중요한 변화부터 확인하세요.'],users:['유저 관리','한 명의 플레이어부터 전체 유저의 흐름까지.'],payments:['상품 · 결제','모든 거래를 결제부터 상품 지급까지 연결합니다.'],errors:['오류 모니터링','문제의 크기와 영향받은 유저를 함께 확인하세요.'],audit:['이상행위 감사','의심 신호를 살펴보고, 근거를 바탕으로 검토하세요.'],economy:['게임 경제','재화의 흐름에서 성장과 밸런스를 확인하세요.'],retention:['유지율 분석','유저가 다시 찾아오는 게임을 만들어갑니다.'],archive:['기록 보관함','1주일마다 파일로 저장한 기록을 내려받으세요.'],settings:['관리자 설정','운영 알림과 관리자 작업을 확인하세요.']};
function rangeText(){const n={today:1,7:7,30:30}[state.period],d=i=>dayText(new Date(Date.now()+9*3600000-i*86400000).toISOString().slice(0,10));return n===1?d(0):`${d(n-1)} – ${d(0).slice(5)}`;}
function frame(){
 nav();const [title,desc]=descriptions[state.page];$('#page-title').innerHTML=title+(state.page==='overview'?'<span class="title-dot"></span>':'');$('#page-description').textContent=desc;$('#breadcrumb').textContent=state.page==='overview'?'대시보드':title;
 $('#date-range').textContent=rangeText();
 $$('[data-period]').forEach(b=>{b.classList.toggle('selected',b.dataset.period===state.period);b.setAttribute('aria-pressed',String(b.dataset.period===state.period));});
 $('.toolbar').hidden=['settings','archive'].includes(state.page);$('.period-control').hidden=$('.date-label').hidden=state.page==='retention';
 $('#export').hidden=['settings','archive'].includes(state.page);
}
function problem(e){
 const login=e.code==='LOGIN';
 if(!state.me)$('.toolbar').hidden=$('#export').hidden=true;
 $('#page-content').innerHTML=`<section class="panel problem" role="alert"><h2>${login?'다시 로그인해 주세요':'불러오지 못했습니다'}</h2><p>${esc(e.message)}</p><button class="button primary" data-retry="${login?'reload':'1'}">${login?'로그인하러 가기':'다시 시도'}</button></section>`;
}
async function render({quiet=false}={}){
 frame();
 if(!state.me)return;
 const seq=++state.seq,box=$('#page-content');
 if(!quiet)box.setAttribute('aria-busy','true');
 if(!state.data||state.dataPage!==state.page+state.paymentView)box.innerHTML='<div class="empty loading">불러오는 중…</div>';
 try{
  const data=await loaders[state.page]();
  if(seq!==state.seq)return;   // 그 사이 다른 화면 · 조건으로 바꿈
  state.data=data;state.dataPage=state.page+state.paymentView;
  draw();
  $('#updated').textContent=data.generatedAt?`집계 기준 ${fullTime(data.generatedAt)}`:`불러온 시각 ${fullTime(Date.now())}`;
 }catch(e){if(seq===state.seq){state.data=null;problem(e);}}
 finally{if(seq===state.seq)box.removeAttribute('aria-busy');}
}
function draw(){$('#page-content').innerHTML=views[state.page](state.data);fillList();drawChart();}
async function loadNotifications(){
 try{
  const n=await AdminApi.get('/notifications');state.counts=n.navCounts;nav();
  const color={payment:'orange',refund:'orange',error:'red',audit:'purple'},b=$('#notifications');
  $('b',b).hidden=!n.items.length;b.setAttribute('aria-label',`운영 알림 ${n.items.length}건`);
  $('#notification-panel').innerHTML=`<strong>운영 알림 <span class="count">${n.items.length}</span></strong>${n.items.map(i=>`<button data-alert="${i.kind}"><span class="alert-dot ${color[i.kind]}"></span><span>${esc(i.title)} ${esc(i.badge)}<small>${esc(i.desc)}${i.at?' · '+ago(i.at):''}</small></span></button>`).join('')||'<p class="popover-empty">새 알림이 없습니다.</p>'}`;
 }catch(e){/* 종만 비어 있음 — 화면 오류는 render가 보여 줌 */}
}
function drawChart(){const host=$('#chart');if(!host||!state.data?.trend)return;
 const {labels,current,previous}=state.data.trend[state.chart],n=labels.length,unit=v=>state.chart==='users'?fmt(v)+'명':money(v);
 const top0=Math.max(...current,...previous,state.chart==='users'?4:10000),mag=10**Math.floor(Math.log10(top0)),max=Math.ceil(top0/mag*2)/2*mag;
 const w=host.clientWidth<500?400:640,h=215,left=52,right=20,top=20,bottom=38;
 const x=i=>left+i*(w-left-right)/Math.max(1,n-1),y=v=>h-bottom-v/max*(h-top-bottom);
 const points=arr=>arr.map((v,i)=>`${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
 const short=v=>v>=10000?`${+(v/10000).toFixed(1)}만`:fmt(v),text=l=>/^\d{4}-/.test(l)?dayText(l).slice(5):l,step=n<9?1:n<25?4:5;
 host.innerHTML=`<svg class="trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${state.chart==='users'?'활성 유저':'결제 금액'} 선택 기간 추이"><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b4d386" stop-opacity=".28"/><stop offset="100%" stop-color="#b4d386" stop-opacity=".015"/></linearGradient></defs>${[0,1,2,3,4].map(i=>{const val=max*i/4;return `<line class="chart-grid" x1="${left}" x2="${w-right}" y1="${y(val)}" y2="${y(val)}"/><text x="${left-10}" y="${y(val)+3}" text-anchor="end">${short(val)}</text>`;}).join('')}${current.length>1?`<polygon class="chart-area" points="${left},${h-bottom} ${points(current)} ${x(current.length-1).toFixed(2)},${h-bottom}"/>`:''}<polyline class="chart-previous" points="${points(previous)}"/><polyline class="chart-current" points="${points(current)}"/>${labels.map((d,i)=>i%step===0||i===n-1&&n%step!==1?`<text x="${x(i)}" y="${h-12}" text-anchor="middle">${text(d)}</text>`:'').join('')}${labels.map((d,i)=>`${i<current.length?`<circle class="chart-point" cx="${x(i)}" cy="${y(current[i])}" r="${i===current.length-1?4:0}"/>`:''}<rect class="chart-hit" x="${x(i)-(w-left-right)/Math.max(1,n-1)/2}" y="0" width="${(w-left-right)/Math.max(1,n-1)}" height="${h-bottom}" data-chart-index="${i}" tabindex="0" aria-label="${text(d)} ${i<current.length?unit(current[i]):'아직 없음'}, 이전 ${unit(previous[i]||0)}"/>`).join('')}</svg><div class="chart-tooltip" hidden></div>`;
 const tip=$('.chart-tooltip',host),show=i=>{tip.innerHTML=`<small>${text(labels[i])}</small><strong>${i<current.length?unit(current[i]):'아직 없음'}</strong><small>이전 ${unit(previous[i]||0)}</small>`;tip.hidden=false;tip.style.left=`${Math.min(75,Math.max(6,x(i)/w*100-8))}%`;tip.style.top='20px';};
 $$('[data-chart-index]',host).forEach(el=>{const i=Number(el.dataset.chartIndex);el.addEventListener('mouseenter',()=>show(i));el.addEventListener('focus',()=>show(i));el.addEventListener('mouseleave',()=>tip.hidden=true);el.addEventListener('blur',()=>tip.hidden=true);});
}
function navigate(route){const [name,query='']=route.split('?'),q=new URLSearchParams(query);state.page=descriptions[name]?name:'overview';state.search='';state.status=q.get('status')||'all';state.paymentView=q.get('view')==='refunds'?'refunds':'transactions';state.errorSource=['automatic','user'].includes(q.get('source'))?q.get('source'):'all';render();window.scrollTo({top:0,behavior:'instant'});}
let toastTimer;function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4000);}

// ---- 상세 창 ----
let openSeq=0;
function detail(title,subtitle,body){$('#dialog-content').innerHTML=`<h2>${esc(title)}</h2><p class="detail-sub">${esc(subtitle)}</p>${body}`;$('#notification-panel').hidden=true;$('#notifications').setAttribute('aria-expanded','false');if(!$('#detail-dialog').open)$('#detail-dialog').showModal();$('#detail-dialog').scrollTop=0;$('#close-dialog').focus();}
async function openDetail(path,build){const seq=++openSeq;detail('불러오는 중…','','');try{const d=await AdminApi.get(path,params());if(seq===openSeq)build(d);}catch(e){if(seq===openSeq)detail('불러오지 못했습니다','',`<p>${esc(e.message)}</p>`);}}
/* 값은 글이면 esc, { html }이면 그대로 */
function detailGrid(items){return `<dl class="detail-grid">${items.map(([l,v])=>`<div><dt>${esc(l)}</dt><dd>${v&&v.html!=null?v.html:esc(v??DASH)}</dd></div>`).join('')}</dl>`;}
const html=h=>({html:h});
const field=(name,text,control)=>`<label class="dialog-field"><span>${text}</span>${control}</label>`;
const choose=(name,kind,keys,cur)=>`<select data-f="${name}">${keys.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${label(kind,k)}</option>`).join('')}</select>`;
const memoBox=(name,ph)=>`<textarea class="audit-comment" data-f="${name}" placeholder="${ph}" maxlength="1000"></textarea>`;
const result='<p class="dialog-result" role="alert" data-result></p>';
const f=name=>$(`#dialog-content [data-f="${name}"]`)?.value.trim();
const flow=o=>Object.entries(o||{}).filter(([,v])=>v).map(([k,v])=>`${label('currency',k)} ${v>0?'+':'−'}${fmt(Math.abs(v))}`).join(' · ');
const spendText=o=>Object.entries(o||{}).map(([k,v])=>{const [a,c]=k.split(':');return `${label('action',a)} ${label('currency',c==='stars'?'spent_stars':c)} −${fmt(v)}`;}).join(' · ');
function recentLine(x){
 const what=x.type==='login'?`계정 로그인${x.version?` · 버전 ${x.version}`:''}`:x.type==='battle'?`${label('action',x.action)} ${x.stage||(x.step!=null?`${x.step}`:'')}${x.difficulty?` · ${label('difficulty',x.difficulty)}`:''} ${label('result',x.result)} (${x.seconds}초)`:label('action',x.action);
 const money0=x.spends?spendText(x.spends):flow(x.currencyDelta),items=(x.items||[]).filter(i=>i.op==='add').map(i=>i.id).join(', ');
 return `<div class="timeline-item">${esc(what)}${x.suspicious?' '+tag('의심','red'):''}${money0?`<small>${esc(money0)}</small>`:''}${items?`<small>얻음: ${esc(items)}</small>`:''}<small>${fullTime(x.at)}</small></div>`;
}
const openUser=no=>openDetail('/users/'+no,u=>{state.open=u;detail(u.nickname||u.no,`${u.no} · ${label('platform',u.platform)}${u.linkedEmailMasked?' · '+u.linkedEmailMasked:''}`,`${detailGrid([['계정 상태',html(pill('user',u.status)+(u.statusReason?` <small>${esc(u.statusReason)}</small>`:''))],['진행도',u.progress||DASH],['선택 기간 환불 차감액',money(u.net)],['누적 결제액',money(u.lifetimeNet)],['보유 DM',fmt(u.wallet.dm)],['조각 · 코어 · 승급석 · 별',[u.wallet.shards,u.wallet.cores,u.wallet.stones,u.wallet.stars].map(fmt).join(' · ')],['최근 접속',`${ago(u.lastSeenAt)} · 버전 ${u.version||DASH}`],['연동한 날',fullTime(u.createdAt)]])}${u.audits.length?`<section class="detail-section"><h3>감사 기록</h3><div class="related-links">${u.audits.map(a=>`<button class="button" data-audit="${a.id}">${a.id} · ${esc(a.reason)} · ${label('audit',a.status)}</button>`).join('')}</div></section>`:''}<section class="detail-section"><h3>최근 활동</h3><div id="user-history">${u.recent.map(recentLine).join('')||'<div class="empty">기록이 없습니다.</div>'}</div><button class="button" data-history="${u.no}">더 많은 습득 · 소모 내역</button></section>${can('owner')?`<section class="detail-section"><h3>계정 상태 바꾸기</h3>${field('status','상태',choose('status','user',['active','review','restricted','banned'],u.status))}${memoBox('reason','이유를 적으세요. 이용 제한 · 정지는 유저가 서버에 저장하거나 보상을 받지 못하게 됩니다.')}${result}<div class="audit-actions"><button class="button primary" data-save="user" data-confirm="정말 바꿀까요? 한 번 더 누르세요">상태 저장</button></div></section>`:''}`);});
const openPayment=id=>openDetail('/payments/'+id,p=>detail('결제 상세',p.id,`${detailGrid([['유저',html(p.user?`<button class="text-link" data-user="${p.user.no}">${esc(nameOf(p.user))} · ${p.user.no}</button>`:'알 수 없음')],['상품',p.product+(p.isTest?' (시험 결제 — 매출 제외)':'')],['결제 금액',money(p.amount)],['상태',html(pill('payment',p.status))],['주문번호',p.orderId],['결제 시각',fullTime(p.at)]])}${p.refundRequests.length?`<section class="detail-section"><h3>연결된 환불 요청</h3><div class="related-links">${p.refundRequests.map(r=>`<button class="button" data-refund="${r.id}">${r.id} · ${label('refund',r.status)}</button>`).join('')}</div></section>`:''}<section class="detail-section"><h3>처리 단계</h3>${p.steps.map(s=>`<div class="timeline-item">${esc(s.name)} ${s.ok?tag('완료','green'):tag('대기','orange')}<small>${s.at?fullTime(s.at):''}${s.note?` ${esc(s.note)}`:''}</small></div>`).join('')}</section>`));
const openRefund=id=>openDetail('/refund-requests/'+id,r=>{state.open=r;detail('환불 요청 상세',`${r.id} · ${nameOf(r.user)}`,`${detailGrid([['처리 상태',html(pill('refund',r.status))],['상품',r.product+(r.isTest?' (시험)':'')],['요청 금액',money(r.amount)],['요청 사유',label('reason',r.reason)],['원거래 상태',html(pill('payment',r.paymentStatus))],['접수 시각',fullTime(r.at)]])}<section class="report-section"><h3>유저 요청 내용</h3><p>${esc(r.message||'적은 내용이 없습니다.')}</p></section>${r.adminNote?`<section class="report-section"><h3>마지막 메모</h3><p>${esc(r.adminNote)}</p></section>`:''}<div class="related-links"><button class="button" data-payment="${r.paymentId}">${icon('wallet')} 원거래 ${r.paymentId}</button>${r.user?`<button class="button" data-user="${r.user.no}">${icon('users')} 유저 상세</button>`:''}</div>${historyList(r.history,'refund')}${can('operator')?`<section class="detail-section"><h3>처리하기</h3>${r.status==='refunded'?'':field('status','처리 상태',choose('status','refund',Object.keys(LABELS.refund),r.status))}${field('usageState','상품 사용 · 회수',choose('usageState','usage',Object.keys(LABELS.usage),r.usageState))}${memoBox('adminNote','확인한 내용과 처리 근거를 적으세요. 유저에게는 보이지 않습니다.')}${result}<div class="audit-actions"><button class="button primary" data-save="refund" data-confirm-if="refunded" data-confirm="스토어에서 환불을 끝냈나요? 한 번 더 누르면 완료 처리합니다">저장</button></div></section>`:''}<p class="dialog-notice">‘환불 완료’는 되돌릴 수 없습니다. 이미 받은 DM · 조각 · 펫은 자동으로 거둬들이지 않습니다.</p>`);});
const historyList=(h,kind)=>h?.length?`<section class="detail-section"><h3>처리 이력</h3>${h.map(x=>`<div class="timeline-item">${esc(x.actor)} → ${esc(label(kind,x.status))}${x.memo?`<small>${esc(x.memo)}</small>`:''}<small>${fullTime(x.at)}</small></div>`).join('')}</section>`:'';
const handle=(kind,save,cur)=>can('operator')?`<section class="detail-section"><h3>처리하기</h3>${field('status','처리 상태',choose('status',kind,Object.keys(LABELS[kind]),cur.status))}${field('severity','심각도',choose('severity','level',['high','medium','low'],cur.severity))}${memoBox('note',cur.note?`지금 메모: ${esc(cur.note)}`:'담당자끼리 볼 메모')}${result}<div class="audit-actions"><button class="button primary" data-save="${save}">저장</button></div></section>`:'';
const openError=id=>openDetail('/errors/'+id,e=>{state.open=e;detail(e.title,`${e.id} · ${e.code}`,`${detailGrid([['발생 건수',fmt(e.count)+'건'],['영향 유저',fmt(e.users)+'명'],['심각도',html(pill('level',e.severity)+(e.fatal?' '+tag('게임 멈춤','red'):''))],['현재 상태',html(pill('error',e.status))],['처음 발생',fullTime(e.firstAt)],['마지막 발생',fullTime(e.at)]])}<section class="detail-section"><h3>오류 기록 <span class="count">최근 ${e.samples.length}건</span></h3>${e.samples.map(s=>`<div class="timeline-item">${esc(s.message||'')}<small>${[s.endpoint,s.where?.screen&&`화면 ${s.where.screen}`,s.where?.at,s.version&&`버전 ${s.version}`].filter(Boolean).map(esc).join(' · ')}</small><small>${esc(s.device||'')}</small><small>${fullTime(s.at)}</small>${s.stack?`<details><summary>자세한 위치</summary><pre>${esc(s.stack)}</pre></details>`:''}</div>`).join('')||'<div class="empty">보관된 표본이 없습니다.</div>'}</section>${e.reports.length?`<section class="detail-section"><h3>연결된 유저 제보</h3><div class="related-links">${e.reports.map(b=>`<button class="button" data-bug="${b.id}">${b.id} · ${esc(b.title)}</button>`).join('')}</div></section>`:''}${handle('error','error',e)}`);});
const openBug=id=>openDetail('/bug-reports/'+id,r=>{state.open=r;detail(r.title,r.id+' · 유저 버그 리포트',`${detailGrid([['제보자',r.reporter?.no?html(`<button class="text-link" data-user="${r.reporter.no}">${esc(nameOf(r.reporter))}</button>`):nameOf(r.reporter)],['처리 상태',html(pill('bug',r.status))],['기기',r.device||DASH],['앱 버전',r.version||DASH],['접수 시각',fullTime(r.at)],['재현 빈도',r.frequency?label('frequency',r.frequency):'모름']])}<section class="report-section"><h3>유저가 작성한 내용</h3><p>${esc(r.description)}</p></section>${r.steps.length?`<section class="report-section"><h3>재현 절차</h3><ol>${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></section>`:''}${r.note?`<section class="report-section"><h3>마지막 메모</h3><p>${esc(r.note)}</p></section>`:''}${r.relatedErrorId?`<section class="detail-section"><h3>제보 직전에 난 자동 수집 오류</h3><button class="button" data-error="${r.relatedErrorId}">${icon('pulse')} ${r.relatedErrorId} 상세 보기</button></section>`:''}${handle('bug','bug',r)}`);});
const openAudit=id=>openDetail('/audits/'+id,a=>{state.open=a;detail('의심행위 검토',`${a.id} · ${nameOf(a.user)}`,`${detailGrid([['탐지 사유',a.reason],['위험도',html(pill('level',a.risk))],['관측값',a.observed],['정상 검토 기준',a.expected],['탐지 규칙',a.rule],['검토 상태',html(pill('audit',a.status))],['유저 상태',html(pill('user',a.userStatus))],['이 유저의 다른 감사',fmt(a.otherFlags)+'건']])}${a.user?`<div class="related-links"><button class="button" data-user="${a.user.no}">${icon('users')} 유저의 최근 기록 보기</button></div>`:''}${a.note?`<section class="report-section"><h3>마지막 메모</h3><p>${esc(a.note)}</p></section>`:''}${historyList(a.history,'audit')}${can('operator')&&a.status!=='sanctioned'?`<section class="detail-section"><h3>검토하기</h3>${memoBox('note','서버 기록, 네트워크 지연 등 판단한 근거를 적으세요.')}${result}<div class="audit-actions"><button class="button" data-save="audit" data-value="reviewing">검토 중으로 변경</button><button class="button" data-save="audit" data-value="normal">정상 판정</button><button class="button primary" data-save="audit" data-value="sanction_review">제재 검토로 전달</button></div></section>`:''}<p class="dialog-notice">‘제재 검토’로 넘기면 유저 상태가 ‘검토 중’이 됩니다. 게임 이용은 그대로이고, 실제 이용 제한은 전체 권한 관리자가 유저 상세에서 합니다.</p>`);});
const showProducts=()=>openDetail('/products',d=>detail('판매 상품 목록','선택 기간 판매 · 시험 결제 제외',`<div class="table-scroll"><table class="data-table"><thead><tr><th>상품</th><th class="number">가격</th><th class="number hide-mobile">판매</th><th class="number hide-mobile">매출</th><th>판매 상태</th></tr></thead><tbody>${d.items.map(p=>`<tr><td>${esc(p.name)}</td><td class="number">${money(p.price)}</td><td class="number hide-mobile">${fmt(p.sold)}</td><td class="number hide-mobile">${money(p.revenue)}</td><td>${can('owner')?`<button class="button" data-product="${esc(p.id)}" data-on="${p.isActive?1:0}" data-confirm="${p.isActive?'정말 판매를 멈출까요?':'다시 팔까요?'}">${p.isActive?'판매 중':'판매 중지'}</button>`:tag(p.isActive?'판매 중':'판매 중지',p.isActive?'green':'gray')}</td></tr>`).join('')}</tbody></table></div>${result}<p class="dialog-notice">상품 추가와 가격 변경은 게임 파일과 스토어를 함께 바꿔야 해서 여기서는 할 수 없습니다.</p>`));
function openAdmin(email){const a=state.data?.admins?.find(x=>x.email===email)||{email:'',name:'',role:'viewer',isActive:true};state.open=a;detail(email?'관리자 바꾸기':'관리자 추가',email||'',`${email?'':field('email','이메일','<input data-f="email" type="email" autocomplete="off">')}${field('name','이름',`<input data-f="name" maxlength="40" value="${esc(a.name)}">`)}${field('role','권한',choose('role','role',['viewer','operator','owner'],a.role))}${email?field('active','들어오기',`<select data-f="active"><option value="1" ${a.isActive?'selected':''}>허용</option><option value="0" ${a.isActive?'':'selected'}>막음</option></select>`):''}${result}<div class="audit-actions">${email?'<button class="button" data-save="admin" data-value="link">새 비밀번호 링크 만들기</button>':''}<button class="button primary" data-save="admin">저장</button></div><p class="dialog-notice">보기만: 조회와 보고서 내려받기 · 처리 가능: 환불 요청, 오류, 제보, 감사 처리까지 · 전체 권한: 유저 상태, 상품 판매, 알림, 관리자까지</p>`);}

function showSetup(r){detail('비밀번호 정하기 링크',r.email,`<p>이 링크를 <b>${esc(r.name)}</b> 님에게 직접 전해 주세요. 열면 자기 비밀번호를 정하고 바로 들어옵니다.</p><textarea class="setup-link" id="setup-link" readonly>${esc(`${location.origin}/#setup=${encodeURIComponent(r.email)}:${r.setupCode}`)}</textarea><div class="audit-actions"><button class="button primary" id="copy-setup">링크 복사</button></div><p class="dialog-notice">한 번만 쓸 수 있고 24시간 뒤에는 닫힙니다. 이 창을 닫으면 다시 볼 수 없습니다. 여러 사람이 보는 채팅방에는 올리지 마세요.</p>`);}
function openPassword(){const pw=(n,t,a)=>field(n,t,`<input data-f="${n}" type="password" autocomplete="${a}" maxlength="200">`);detail('비밀번호 바꾸기',state.me.email,`${pw('now','지금 비밀번호','current-password')}${pw('next','새 비밀번호','new-password')}${pw('again','한 번 더','new-password')}${result}<div class="audit-actions"><button class="button primary" id="save-password">바꾸기</button></div><p class="dialog-notice">12자 이상. 바꾸면 다른 기기의 로그인은 모두 풀립니다.</p>`);}
async function savePassword(el){
 const raw=n=>$(`#dialog-content [data-f="${n}"]`).value,out=$('#dialog-content [data-result]'),email=state.me.email;
 out.textContent=passwordProblem(email,raw('next'),raw('again'));if(out.textContent)return;
 el.disabled=true;
 try{const [key,next]=[await adminKey(email,raw('now')),await adminKey(email,raw('next'))];await AdminApi.send('POST','/auth/password',{key,next});$('#detail-dialog').close();toast('비밀번호를 바꿨습니다.');render({quiet:true});}
 catch(e){out.textContent=e.message;el.disabled=false;}
}

const SAVE={
 user:()=>['PATCH',`/users/${state.open.no}/status`,{status:f('status'),reason:f('reason')},()=>openUser(state.open.no)],
 refund:()=>['PATCH',`/refund-requests/${state.open.id}`,{status:f('status')||state.open.status,usageState:f('usageState'),adminNote:f('adminNote')},()=>openRefund(state.open.id)],
 error:()=>['PATCH',`/errors/${state.open.id}`,{status:f('status'),severity:f('severity'),note:f('note')},()=>openError(state.open.id)],
 bug:()=>['PATCH',`/bug-reports/${state.open.id}`,{status:f('status'),severity:f('severity'),note:f('note')},()=>openBug(state.open.id)],
 audit:el=>['PATCH',`/audits/${state.open.id}`,{status:el.dataset.value,note:f('note')},()=>openAudit(state.open.id)],
 admin:el=>['PUT','/admins',{newLink:el.dataset.value==='link',email:state.open.email||f('email'),name:f('name'),role:f('role'),isActive:f('active')!=='0'},r=>r.setupCode?showSetup(r):$('#detail-dialog').close()]
};
/* 되돌리기 어려운 단추는 두 번 눌러야 실행 */
function armed(el){const need=el.dataset.confirm&&(!el.dataset.confirmIf||(f('status')===el.dataset.confirmIf&&state.open.status!==el.dataset.confirmIf));if(!need||el.dataset.armed)return true;el.dataset.armed='1';el.dataset.text=el.textContent;el.textContent=el.dataset.confirm;setTimeout(()=>{if(el.isConnected&&el.dataset.armed){delete el.dataset.armed;el.textContent=el.dataset.text;}},6000);return false;}
async function submit(el,method,path,body,after){
 const out=$('#dialog-content [data-result]');if(out)out.textContent='';
 el.disabled=true;
 try{const r=await AdminApi.send(method,path,body);toast('저장했습니다.');after(r);render({quiet:true});loadNotifications();}
 catch(e){if(out)out.textContent=e.message;else toast(e.message);el.disabled=false;if(el.dataset.armed){delete el.dataset.armed;el.textContent=el.dataset.text;}}
}

// ---- 보고서 (지금 조건 그대로, 목록은 최대 1,000건) ----
async function exportCsv(){
 const b=$('#export');b.disabled=true;
 try{
  let table;const p=x=>label('platform',x),u=x=>[x?.no||'',x?.nickname||''],d=state.data;
  if(LISTS[listKind()]){
   const l=await fetchList({limit:1000});
   table={users:()=>[['번호','닉네임','플랫폼','진행도','기간 환불 차감액','결제 횟수','상태','최근 접속'],...l.items.map(x=>[...u(x),p(x.platform),x.progress,x.net,x.count,label('user',x.status),fullTime(x.lastSeenAt)])],
    transactions:()=>[['거래번호','유저 번호','닉네임','상품','결제 금액','상태','시험 결제','플랫폼','시각'],...l.items.map(x=>[x.id,...u(x.user),x.product,x.amount,label('payment',x.status),x.isTest?'예':'',p(x.platform),fullTime(x.at)])],
    refunds:()=>[['요청번호','거래번호','유저 번호','닉네임','상품','요청 금액','사유','처리 상태','사용 · 회수','시험 결제','접수 시각'],...l.items.map(x=>[x.id,x.paymentId,...u(x.user),x.product,x.amount,label('reason',x.reason),label('refund',x.status),label('usage',x.usageState),x.isTest?'예':'',fullTime(x.at)])],
    errors:()=>[['수집 경로','번호','제목','코드','제보자','건수','영향 유저','심각도','상태','플랫폼','버전','최근 시각'],...l.items.map(x=>[x.source==='user'?'유저 제보':'자동 수집',x.id,x.title,x.code||'',x.reporter?nameOf(x.reporter):'',x.count,x.users,label('level',x.severity),label(x.source==='user'?'bug':'error',x.status),p(x.platform),x.version||'',fullTime(x.at)])],
    audit:()=>[['감사 번호','유저 번호','닉네임','사유','관측값','기준','규칙','위험도','상태','탐지 시각'],...l.items.map(x=>[x.id,...u(x.user),x.reason,x.observed,x.expected,x.rule,label('level',x.risk),label('audit',x.status),fullTime(x.at)])]}[listKind()]();
  }else if(state.page==='economy')table=[['구분','경로','수량','비중(%)','횟수','분류'],...d.rows.map(x=>[x.direction==='earn'?'획득':'소모',x.path,x.amount,x.sharePct,x.count,x.paid?'유료':'무료'])];
  else if(state.page==='retention')table=[['가입일','가입 유저','D1(%)','D7(%)','D30(%)'],...d.cohorts.map(c=>[c.day,c.size,c.d1??'집계 중',c.d7??'집계 중',c.d30??'집계 중'])];
  else table=[['날짜 · 시각','활성 유저','결제 금액'],...d.trend.users.labels.map((l,i)=>[l,d.trend.users.current[i]??'',d.trend.revenue.current[i]??''])];
  const meta=[['화면',descriptions[state.page][0]],['기간',rangeText()],['플랫폼',state.platform==='all'?'전체':p(state.platform)],...(state.search?[['검색',state.search]]:[]),...(state.page==='economy'?[['재화',label('currency',d.currency)]]:[]),['내려받은 시각',fullTime(Date.now())],[]];
  // 엑셀이 유저가 쓴 글을 계산식으로 실행하지 않게: = + - @ 로 시작하는 글 앞에 '
  const cell=v=>{const s=String(v??'');return '"'+(typeof v!=='number'&&/^[=+\-@\t\r]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';};
  const url=URL.createObjectURL(new Blob(['\ufeff'+[...meta,...table].map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'})),a=document.createElement('a');
  a.href=url;a.download=`mad-overlord-${state.page}-${new Date(Date.now()+9*3600000).toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('지금 조건의 보고서를 내려받았습니다.');
 }catch(e){toast(e.message);}finally{b.disabled=false;}
}

// ---- 기록 보관함: 압축 파일을 받아 풀고 (나눠 저장했으면 이어서) CSV로 저장. 유저 번호를 적으면 그 유저의 줄만 ----
async function downloadArchive(el){
 const {archive:kind,week,parts}=el.dataset,raw=$('#archive-user').value.trim().toUpperCase(),m=/^(?:MO-?)?0*(\d{1,9})$/.exec(raw),old=el.innerHTML;
 if(raw&&!m){toast('유저 번호는 MO-000001 모양으로 적어 주세요.');return;}
 const user=m?`MO-${m[1].padStart(6,'0')}`:'';
 el.disabled=true;
 try{
  const out=[];let found=0;
  for(let p=1;p<=Number(parts);p++){
   el.textContent=Number(parts)>1?`받는 중… ${p}/${parts}`:'받는 중…';
   let r;try{r=await fetch(`/admin/v1/archives/file?kind=${kind}&week=${week}&part=${p}`,{headers:{'x-admin':'1'}});}catch(e){throw new Error('서버에 연결하지 못했습니다.');}
   if(r.status===401)throw new Error('로그인 시간이 끝났습니다. 새로 고침한 뒤 다시 로그인해 주세요.');
   if(!r.ok)throw new Error((await r.json().catch(()=>null))?.error?.message||'파일을 받지 못했습니다.');
   const text=new Response(r.body.pipeThrough(new DecompressionStream('gzip')));
   if(!user){out.push(await text.blob());continue;}
   const lines=(await text.text()).split('\r\n');
   if(p===1)out.push('\ufeff'+lines.shift().replace(/^\ufeff/,'')+'\r\n');
   for(const l of lines)if(l.split(',',2)[1]===`"${user}"`){out.push(l+'\r\n');found++;}
  }
  if(user&&!found){toast(`${user}의 기록이 이 주에는 없습니다.`);return;}
  const url=URL.createObjectURL(new Blob(out,{type:'text/csv;charset=utf-8;'})),a=document.createElement('a'),end=new Date(Date.parse(week)+6*86400000).toISOString().slice(0,10);
  a.href=url;a.download=`${kind==='battle'?'판기록':'습득내역'}_${week}_${end}${user?'_'+user:''}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);toast(user?`${user} 기록 ${fmt(found)}건을 내려받았습니다.`:'내려받았습니다.');
 }catch(e){toast(e.message);}finally{el.disabled=false;el.innerHTML=old;}
}

// ---- 동작 ----
document.addEventListener('click',async event=>{
 const el=event.target.closest('button');if(!el)return;const d=el.dataset;
 if(d.retry){if(d.retry==='reload')location.reload();else boot();return;}
 if(d.page){if($('#detail-dialog').open)$('#detail-dialog').close();if(location.hash.slice(1)===d.page)navigate(d.page);else location.hash=d.page;return;}
 if(d.period){state.period=d.period;render();}
 if(d.chart){state.chart=d.chart;draw();}
 if(d.archive)downloadArchive(el);
 if(d.user)openUser(d.user);
 if(d.payment)openPayment(d.payment);
 if(d.error)openError(d.error);
 if(d.bug)openBug(d.bug);
 if(d.refund)openRefund(d.refund);
 if(d.audit)openAudit(d.audit);
 if(d.admin!==undefined)openAdmin(d.admin);
 if(d.paymentView)location.hash=d.paymentView==='refunds'?'payments?view=refunds':'payments';
 if(d.alert){$('#notification-panel').hidden=true;$('#notifications').setAttribute('aria-expanded','false');location.hash={payment:'payments?status=verified',refund:'payments?view=refunds',error:'errors?source=automatic',audit:'audit?status=open'}[d.alert];}
 if(d.more){el.disabled=true;const seq=state.seq;try{const l=await fetchList({offset:state.list.nextOffset});if(seq===state.seq){state.list={...l,items:[...state.list.items,...l.items]};fillList();}}catch(e){toast(e.message);}el.disabled=false;}
 if(d.history){el.disabled=true;try{const h=await AdminApi.get(`/users/${d.history}/history`,{limit:100});if(el.isConnected){$('#user-history').innerHTML=h.items.map(recentLine).join('')||'<div class="empty">기록이 없습니다.</div>';el.hidden=true;}}catch(e){toast(e.message);el.disabled=false;}}
 if(d.save&&armed(el))submit(el,...SAVE[d.save](el));
 if(d.product&&armed(el))submit(el,'PATCH','/products/'+d.product,{isActive:d.on!=='1'},showProducts);
 if(el.id==='show-products')showProducts();
 if(el.id==='change-password')openPassword();
 if(el.id==='save-password')savePassword(el);
 if(el.id==='logout'){el.disabled=true;try{await AdminApi.send('POST','/auth/logout',{});}catch(e){if(e.code!=='LOGIN'){toast(e.message);el.disabled=false;return;}}location.href='/';}
 if(el.id==='copy-setup'){try{await navigator.clipboard.writeText($('#setup-link').value);toast('복사했습니다.');}catch(e){$('#setup-link').select();toast('글자를 선택했습니다. Ctrl+C로 복사해 주세요.');}}
 if(el.id==='more-menu')detail('전체 메뉴','추가 운영 메뉴',`<div class="more-menu-list">${pages.filter(([id])=>['audit','economy','retention','archive','settings'].includes(id)).map(([id,ic,l])=>`<button class="settings-row" data-page="${id}"><span>${icon(ic)} ${l}</span>${icon('chevron')}</button>`).join('')}</div>`);
 if(el.id==='export')exportCsv();
 if(el.id==='operator')location.hash='settings';
 if(el.id==='refresh'){await render();loadNotifications();if(state.data)toast('새로 불러왔습니다.');}
 if(el.id==='close-dialog')$('#detail-dialog').close();
 if(el.id==='notifications'){const panel=$('#notification-panel');panel.hidden=!panel.hidden;el.setAttribute('aria-expanded',String(!panel.hidden));}
});
document.addEventListener('click',event=>{if(!event.target.closest('#notification-panel,#notifications')){$('#notification-panel').hidden=true;$('#notifications').setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){$('#notification-panel').hidden=true;$('#notifications').setAttribute('aria-expanded','false');}});
let searchTimer;
document.addEventListener('input',event=>{if(event.target.id==='list-search'){state.search=event.target.value.trim();clearTimeout(searchTimer);searchTimer=setTimeout(reloadList,300);}});
document.addEventListener('change',async event=>{const t=event.target;
 if(t.id==='platform'){state.platform=t.value;render();}
 if(t.id==='source-filter')location.hash='errors'+(t.value==='all'?'':'?source='+t.value);
 if(t.id==='status-filter'){state.status=t.value;reloadList();}
 if(t.id==='currency'){state.currency=t.value;render();}
 if(t.dataset.setting){t.disabled=true;try{await AdminApi.send('PUT','/settings',{alerts:{[t.dataset.setting]:{on:t.checked}}});toast(t.checked?'알림을 켰습니다.':'알림을 껐습니다.');render({quiet:true});}catch(e){t.checked=!t.checked;toast(e.message);}t.disabled=false;}
});
$('#detail-dialog').addEventListener('click',event=>{if(event.target===$('#detail-dialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}});
$('#detail-dialog').addEventListener('close',()=>{openSeq++;});
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(drawChart,150);});
async function boot(){
 // 로그인된 채로 비밀번호 정하기 링크를 열었으면 로그아웃하고 그 화면으로
 if(location.hash.startsWith('#setup=')){try{await AdminApi.send('POST','/auth/logout',{});}catch(e){/* 이미 풀림 */}location.reload();return;}
 hydrate();frame();$('#page-content').innerHTML='<div class="empty loading">불러오는 중…</div>';
 try{
  state.me=await AdminApi.get('/me');
  const prod=state.me.environment==='prod';
  $$('[data-me]').forEach(el=>{el.textContent={initial:state.me.name.slice(0,1),name:state.me.name,role:label('role',state.me.role)}[el.dataset.me];});
  $('#env-tag').textContent=prod?'운영':'개발';$('#env-label').textContent=prod?'운영 서버':'개발 서버';$('#env-foot').textContent=prod?'운영':'개발';
  $('#env-title').firstChild.textContent=prod?'운영 서버':'개발 서버';$('#env-note').textContent=prod?'실제 유저의 기록입니다.':'시험용 기록입니다.';
  document.body.classList.toggle('is-prod',prod);
 }catch(e){problem(e);return;}
 navigate(location.hash.slice(1)||'overview');loadNotifications();
}
boot();
