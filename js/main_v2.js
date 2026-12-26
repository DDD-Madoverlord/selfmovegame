/* ==========================================================================
   PROJECT: MAD OVERLORD // MAIN ENGINE ROUTER & INITIALIZER (v2)
   ========================================================================== */

import { gameState } from './engine/state.js';
import { battleEngineV2 } from './engine_v2/battle_v2.js';
import { MenuController } from './ui_v2/menu_v2.js';
import { LabController } from './ui_v2/lab_v2.js';
import { SelectController } from './ui_v2/select_v2.js';
import { sound, ZONE_BGM } from './engine_v2/audio/sound_v2.js';
import { progress } from './engine_v2/progress_v2.js';
import { setSkinResolver } from './engine_v2/rig/rigAvatar.js';
import { coach } from './ui_v2/coach_v2.js';
import { registerV2Parts } from './engine_v2/partsExtra_v2.js';
import { registerAllSets2 } from './engine_v2/sets2/index.js';
import { runLoading } from './ui_v2/loading_v2.js';
import { showTitle, skipTitle } from './ui_v2/title_v2.js';
import { playLogoIntro } from './ui_v2/logoIntro_v2.js';
import { maybePromptAccount, openAccount } from './ui_v2/account_v2.js';
import { mountTuneTab } from './ui_v2/tunePanel_v2.js';
import { initBackButton } from './ui_v2/backButton_v2.js';
import { initErrorLog } from './engine_v2/errorLog_v2.js';
import { startServerLog } from './engine_v2/serverLog_v2.js';
import { onAccountRestricted } from './engine_v2/api_v2.js';

// 오류 기록 (12-16): 가장 먼저 켬 — 전투가 살아 있는데 1.2초 넘게 프레임이 안 돌면 '멈춤'으로 봄 (화면이 가려진 때 · 일시정지는 뺌)
initErrorLog({
    screen: () => window.madOverlordGameV2?.currentScreen || 'boot',
    stuck: () => battleEngineV2.isActive && !document.hidden && performance.now() - battleEngineV2.lastTime > 1200,
    track
});
import { shouldPlayIntro, playStoryIntro, introZoneOf } from './ui_v2/storyIntro_v2.js';
import { isApp, checkForUpdate } from './ui_v2/appUpdate_v2.js';
import { applyVfxChoices, readVfxChoices, readVfxStyle } from './engine_v2/vfx/vfxVariants.js';
import { preloadVfxSheets } from './engine_v2/vfx/vfxPlayer.js';
import { setFitScale } from './engine_v2/displayRes.js';
import { settings } from './engine_v2/settings_v2.js';
import { initAnalytics, track } from './engine_v2/analytics_v2.js';
import { initCommerceDev } from './engine_v2/commerceDev_v2.js';
import { TutorialUi } from './ui_v2/tutorialUi_v2.js';
import { staminaGate, staminaReady } from './ui_v2/staminaUi_v2.js';
import { installCloud } from './engine_v2/authProvider_v2.js';
import { uploadNow } from './engine_v2/cloudSave_v2.js';
import { prefetchRemote } from './engine_v2/remoteAssets_v2.js';

class GameRouterV2 {
    constructor() {
        this.currentScreen = 'menu';
        // v2 전용 추가 파츠(괴수 팔 등)를 등록한 뒤, 저장된 진행(DM, 장착, 보유 파츠, 강화, 스테이지)을 적용
        registerAllSets2();   // 2차 세트 (파츠 확장 2차, D-071) — 파츠 표에 먼저 더함
        registerV2Parts();
        initCommerceDev();
        progress.init();
        setSkinResolver(character => progress.skinFilterOf(character));   // 캐릭터 외형 색 (D-119)
        
        // 라우터 바인딩된 화면 전환 함수 (v2)
        const switchFn = (name) => this.switchScreen(name);
        
        this.menuController = new MenuController(switchFn);
        this.labController = new LabController(switchFn);
        this.selectController = new SelectController(switchFn);
        this.tutorialUi = new TutorialUi(this);

        this.init();
    }

    init() {
        // 사운드: 첫 입력에서 켜짐 (모드 선택 클릭으로 들어왔으면 바로)
        sound.listenForUnlock();
        // 서버 연결 (Supabase — D-188 · D-190). 켤 때만: 개발 환경 ?server=dev · 운영은 빌드가 넣는 주소 (api_v2.js, D-179).
        // 플레이 묶음 · 공개 웹판은 그대로 꺼짐 — 동의 창보다 먼저 바깥으로 요청이 나가지 않음 (D-174)
        const cloud = installCloud();
        if (cloud) onAccountRestricted(() => { if (this.currentScreen !== 'battle') openAccount('settings'); });   // 이용 제한: 저장되지 않는다는 안내 (전투 중이면 계정 화면을 열 때 보임, D-186)
        if (cloud && cloud.resume) setTimeout(() => openAccount('settings', { resume: true }), 0);   // 구글 로그인 화면에서 돌아옴 → 연동을 이어서
        else if (cloud && cloud.notice) setTimeout(() => openAccount('settings', { notice: cloud.notice }), 0);   // 연동 · 고르기 뒤 다시 시작 → 결과 안내
        // 메뉴/연구소/선택창 버튼 클릭음 (연구소 장착 확정·캐릭터 카드는 소리를 따로 냄)
        document.addEventListener('click', e => {
            const t = e.target.closest('#screen-menu-v2 button, #screen-lab-v2 button, #screen-lab-v2 .part-card, #screen-select-v2 button');
            if (!t || t.id === 'btn-equip-confirm-v2') return;
            sound.play(t.matches('.tab-btn-v2, .part-card') ? 'ui_tab' : 'ui_click');
        });

        // 전장 퇴각 버튼 이벤트 (v2)
        const btnLeave = document.getElementById('btn-battle-leave-v2');
        if (btnLeave) {
            btnLeave.addEventListener('click', () => {
                battleEngineV2.stopBattle();
                this.switchScreen('menu');
            });
        }

        // 결과 화면 버튼 (다음 / 다시 출격 / 연구소 / 메인 메뉴) → 화면 전환
        // '다음 N-1'로 새 구역 첫 판에 가도 지도에서 고른 때처럼 스토리 인트로를 먼저 (처음 한 번, D-100 · 11-07 QA)
        // 피로도 (Q-049): '다음'·'재도전'·'다시 출격'도 먼저 확인 — 모자라면 결과 화면 위에 부족 창 (스페셜·탑은 안 씀)
        battleEngineV2.onNavigate = name => {
            if (name === 'battle' && !battleEngineV2.pendingSpecial) {
                staminaGate(() => {
                    if (shouldPlayIntro(progress.selectedStage)) {
                        playStoryIntro(introZoneOf(progress.selectedStage)).then(() => this.switchScreen('battle'));
                        return;
                    }
                    this.switchScreen('battle');
                });
                return;
            }
            this.switchScreen(name);
        };

        // 특수 스킬 강제 발동 버튼 이벤트 (v2)
        const btnSpecial = document.getElementById('btn-trigger-special-v2');
        if (btnSpecial) {
            btnSpecial.addEventListener('click', () => {
                if (battleEngineV2.isActive && battleEngineV2.enemies.length > 0) {
                    battleEngineV2.showAnnouncement('SPECIAL SKILL OVERLOAD // 광역 스킬 방출!', 1500);
                    // 모든 적에게 대량 피해
                    battleEngineV2.enemies.forEach(e => {
                        battleEngineV2.dealDamageToEnemy(e, 500, true);
                    });
                    // 이펙트 화면 흔들림
                    const viewport = document.getElementById('battle-viewport-v2');
                    if (viewport) {
                        viewport.style.transform = 'translate(10px, -10px)';
                        setTimeout(() => viewport.style.transform = 'none', 100);
                    }
                }
            });
        }

        // 게임 상태 변경 시 모든 UI 자동 동기화 구독
        gameState.subscribe(() => {
            if (window.madOverlordGameMode !== 'v2') return;
            this.menuController.updateDisplay();
            this.labController.updateMvvmFeedback();
            if (battleEngineV2.isActive) {
                battleEngineV2.updateHud();
            }
        });

        // 초기 화면 설정
        if (!progress._offlineLifecycleBound) {
            progress._offlineLifecycleBound = true;
            const refresh = () => window.madOverlordGameV2?.menuController.updateOfflineReward();
            // 앱·탭이 뒤로 가면: 방치 보상 시각 기록 · 전투 일시정지 · 소리 끔 (11-05 피드백 22번) — 돌아와도 전투는 일시정지 창 그대로(직접 이어 하기)
            const away = () => {
                if (window.madOverlordGameMode !== 'v2') return;
                progress.offlineAway();
                sound.suspend();
                if (battleEngineV2.isActive) battleEngineV2.hud.setPaused(true);
            };
            const back = () => {
                if (window.madOverlordGameMode !== 'v2') return;
                sound.resume();
                progress.offlineReturn();
                refresh();
            };
            document.addEventListener('visibilitychange', () => document.hidden ? away() : back());
            window.addEventListener('mo-app-state', e => e.detail?.active ? back() : away());   // Android 앱 MainActivity onPause/onResume (WebView가 화면 가림을 못 알리는 기기 대비)
            window.addEventListener('pagehide', away);
            window.addEventListener('pageshow', () => { if (!document.hidden) back(); });
            setInterval(() => {
                if (window.madOverlordGameMode === 'v2' && !document.hidden) {
                    progress.offlineActivity();
                    refresh();
                }
            }, 60000);
            if (document.hidden) away();
        }
        this.switchScreen('menu');
        console.log('🔥 PROJECT: MAD OVERLORD ENGINE V2 ONLINE 🔥');
    }

    /** 스페셜맵 판으로 출격 (D-123 — 메인 화면 SPECIAL MAP 탭, 회의 ⑳) */
    startSpecial(stage) {
        battleEngineV2.pendingSpecial = stage;
        this.switchScreen('battle');
    }

    switchScreen(screenName) {
        // 피로도 안전망 (Q-049): 출격 단추·결과 화면이 이미 확인했으면 그대로 통과. 다른 길로 모자란 채 들어오면 부족 창
        if (screenName === 'battle' && !battleEngineV2.pendingSpecial && !staminaReady(() => this.switchScreen('battle'))) return;
        if (this.currentScreen === 'battle' && screenName !== 'battle') {
            battleEngineV2.stopBattle();
        }
        // 떠나는 화면의 애니메이션 루프 정지 (메인 레이더, 연구소 미리보기)
        if (this.currentScreen === 'menu' && screenName !== 'menu') this.menuController.onLeave();
        if (this.currentScreen === 'lab' && screenName !== 'lab') { this.labController.onLeave(); uploadNow('lab'); }   // 연구소에서 산 · 강화한 것을 서버에 (로그인 상태만, D-180)
        if (this.currentScreen === 'select' && screenName !== 'select') this.selectController.onLeave();

        const screens = document.querySelectorAll('.screen-v2');
        screens.forEach(s => {
            s.classList.remove('active');
            s.style.opacity = '0';
        });

        const target = document.getElementById(`screen-${screenName}-v2`);
        if (target) {
            target.classList.add('active');
            setTimeout(() => {
                target.style.opacity = '1';
            }, 50);
        }

        this.currentScreen = screenName;
        gameState.currentScreen = screenName;
        track('screen_view', { screen: screenName });

        // 화면 전환 시 각 화면별 데이터 리프레시
        if (screenName === 'menu' || screenName === 'lab' || screenName === 'select') sound.playBgm('menu');
        if (screenName === 'menu') {
            this.menuController.updateDisplay();
            // 처음 한 번: 전투를 한 판 해 본 뒤 연구소 안내 (coach_v2.js)
            if (Object.keys(progress.stages).length) setTimeout(() => coach('menu_lab', '#btn-to-lab-v2, #btn-rail-lab-v2'), 700);
            // 노말 1-5를 처음 깨고 돌아오면 계정 연동 안내 한 번 (D-106 · D-119 2번) — 자동 검사(?skipTitle=1)는 끔
            if (!skipTitle()) setTimeout(() => { if (this.currentScreen === 'menu') maybePromptAccount(); }, 400);
        } else if (screenName === 'select') {
            this.selectController.render();
        } else if (screenName === 'lab') {
            progress.tutorialDone('lab');
            this.labController.renderPartsGrid();
            this.labController.updateMvvmFeedback();
            // 처음 한 번: 장착한 파츠를 강화할 수 있으면 강화 단추 안내 (튜토리얼 파츠 고르기·구매 단계 중에는 미룸)
            if (!['compare', 'equip'].includes(progress.tutorialStep()) && progress.canUpgradeEquipped()) setTimeout(() => coach('lab_upgrade', '#btn-upgrade-v2'), 600);
        } else if (screenName === 'battle') {
            battleEngineV2.startBattle();
        }
        this.tutorialUi.update();
    }
}

// 화면 크기 맞춤: 1280x720 화면(테두리 포함 1288x728)을 창 크기에 맞게 비율 유지 확대·축소, 가운데 정렬 (ui_v2.css 'v2-fit')
const FRAME = { w: 1288, h: 728, min: 0.35, max: 2 };   // min 0.35: 휴대폰 가로 화면(높이 약 360px)에도 다 들어가게 (Android 앱, D-073)
// 휴대폰 배치 (Q-015 모바일 가독성 — 메인 시안 B · 전투 시안 A, ui_v2_mobile.css): 휴대폰·태블릿(앱이거나 손가락이 주 입력)이면 body.v2-mobile.
// 마우스가 주 입력인 PC는 창 크기와 상관없이 예전 배치 (D-099 보완 — 수정안은 휴대폰용, 예전 화면은 PC용).
// 설정 '화면 배치'(자동·휴대폰·PC)나 주소 ?ui=mobile|pc로 고정할 수 있음
const TOUCH_FIRST = matchMedia('(pointer: coarse)');
const URL_LAYOUT = new URLSearchParams(location.search).get('ui');
function fitScreens() {
    const app = document.getElementById('app');
    if (!app) return;
    const aw = app.clientWidth, ah = app.clientHeight;
    const k = Math.max(FRAME.min, Math.min(FRAME.max, aw / FRAME.w, ah / FRAME.h));
    setFitScale(k);   // 캔버스 해상도 배율 (displayRes.js — 큰 화면에서 선명하게)
    const st = document.documentElement.style;
    st.setProperty('--v2-scale', k.toFixed(4));
    st.setProperty('--v2-x', `${Math.round((aw - FRAME.w * k) / 2)}px`);
    st.setProperty('--v2-y', `${Math.round((ah - FRAME.h * k) / 2)}px`);
    st.setProperty('--v2-vw', `${(aw / k).toFixed(1)}px`);   // 창 전체 크기(설계 px) — 휴대폰 배치 메인은 20:9 폭을 다 씀
    st.setProperty('--v2-vh', `${(ah / k).toFixed(1)}px`);
    st.setProperty('--v2-aw', `${aw}px`);   // 창 크기(실제 px) — 휴대폰 배치 연구소·선택창은 게임 판 배율 없이 실제 크기로 펼침
    st.setProperty('--v2-ah', `${ah}px`);
    const pref = ['mobile', 'pc'].includes(URL_LAYOUT) ? URL_LAYOUT : settings.get('layout');
    const mobile = pref === 'mobile' || (pref !== 'pc' && (isApp() || TOUCH_FIRST.matches));
    if (document.body.classList.contains('v2-mobile') !== mobile) {
        document.body.classList.toggle('v2-mobile', mobile);
        window.dispatchEvent(new CustomEvent('v2-layout', { detail: { mobile } }));
    }
}

export function initGameRouterV2() {
    initAnalytics();
    applyVfxChoices(readVfxChoices());
    battleEngineV2.fx.vfx.style = readVfxStyle();
    preloadVfxSheets();   // 그림 프레임 이펙트(D-060) 미리 받기
    document.body.classList.add('v2-fit');
    fitScreens();
    window.addEventListener('resize', fitScreens);
    TOUCH_FIRST.addEventListener?.('change', fitScreens);   // 태블릿 겸용 노트북에서 키보드를 떼고 붙일 때
    settings.subscribe(key => { if (key === 'layout') fitScreens(); });
    // 캐릭터·사운드 미리 받기 (메인 화면은 뒤에서 바로 준비) → 시작 화면(D-119 1번, 자동 검사는 ?skipTitle=1로 건너뜀) → 앱이면 새 버전 확인 (D-074)
    // 제작팀 로고 영상은 로딩과 같이 재생 — 둘 다 끝나면 시작 화면을 깔고 로고 덮개를 걷음
    const logo = skipTitle() ? null : playLogoIntro();
    runLoading().then(() => logo).then(dismissLogo => {
        if (skipTitle()) return null;
        const title = showTitle();
        if (dismissLogo) dismissLogo();
        return title;
    }).then(() => {
        startServerLog();   // 사용 기록 · 오류를 서버로 (서버를 켠 환경 · 동의 뒤에만, D-185)
        if (isApp()) checkForUpdate({ silent: true });
        // 앱 밖에 둔 파일(구역 곡 · 인트로 컷, D-162)을 뒤에서 하나씩 받아 둠 — 고른 판의 구역 곡부터
        const zone = Number(String(progress.selectedStage || '').split('-')[0]) || 1;
        setTimeout(() => prefetchRemote((ZONE_BGM[zone] || []).map(n => `assets/audio/bgm/zone/${n}.ogg`)), 4000);
    });
    window.madOverlordGameV2 = new GameRouterV2();
    initBackButton({ battleBusy: () => battleEngineV2.cinematic === true, save: () => progress.save() });   // Android 뒤로 단추 (12-15)
    mountTuneTab();   // 밸런스 조절 탭 (시험용, D-127 — 시험 모드·?tune=1·값이 바뀌어 있을 때만 보임)
}
