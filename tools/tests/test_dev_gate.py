"""시험 기능 문 (devGate_v2.js, 12-14): 플레이 묶음에서는 시험 모드 · 밸런스 조절 · 전체 해제가 안 열림.
- 어디서 도는지(platform_v2.js): 개발 PC · 개발판 앱(AppUpdate 있음)만 열림, 플레이 앱 · 그 밖의 주소는 닫힘
- 열린 환경(자동 검사 = localhost): 아이콘 5번 → 시험 모드
- 닫힌 환경(window.madOverlordDevTools = false 를 먼저 넣어 흉내): 아이콘 5번 · ?tune=1 · 이 기기에 남은 조절 값 · 전체 해제 · 피로도 끄기 모두 무시"""

TAP5 = "const e = document.querySelector('.v2-brand__emblem'); for (let i = 0; i < 5; i++) e.click();"


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()
    st = g.js("""const { runtime, isApp, devParam } = await import('/js/engine_v2/platform_v2.js'); const D = await import('/js/engine_v2/devGate_v2.js');
        const at = (hostname, protocol = 'https:') => ({ location: { protocol, hostname } });
        const app = Plugins => ({ madOverlordApp: true, Capacitor: { isNativePlatform: () => true, Plugins }, ...at('localhost') });   // 앱 안의 주소도 https://localhost
        return { local: runtime(at('localhost')), other: [runtime(at('madoverlord.example.com')), runtime(at('', 'file:'))], play: runtime(app({})), dev: runtime(app({ AppUpdate: {} })),
            app: [isApp(), isApp({ madOverlordApp: true }), isApp({ Capacitor: { isNativePlatform: () => true } })], param: [devParam('skipTitle'), devParam('none')], now: D.devToolsAllowed() };""")
    ctx.check(st == {'local': 'local', 'other': ['unknown', 'unknown'], 'play': 'app-play', 'dev': 'app-dev', 'app': [False, True, True], 'param': ['1', None], 'now': True},
              '어디서 도는지: 개발 PC · 개발판 앱은 열림, 플레이 앱 · 그 밖의 주소는 닫힘', str(st))
    g.js(TAP5)
    g.wait(200)
    st = g.js("""const S = await import('/js/engine_v2/stages_v2.js'); const LT = (await import('/js/engine_v2/liveTune_v2.js')).liveTune;
        return { open: S.allStagesUnlocked(), tab: document.querySelector('.v2-tunetab').hidden === false, set: LT.set('playerAtk', 1.5) };""")
    ctx.check(all(st.values()), '개발 환경: 아이콘 5번 → 시험 모드 · 밸런스 탭 · 값 조절', str(st))

    # ---- 닫힌 환경: 조절 값이 이 기기에 남아 있는 채로 플레이 묶음을 켠 것처럼 ----
    g.page.add_init_script('window.madOverlordDevTools = false;')
    outside = []   # 닫힌 환경에서 게임이 바깥(검사 서버가 아닌 곳)으로 보내는 요청 (D-174: 동의 창보다 먼저 나가던 Supabase 연결 확인)
    g.page.on('request', lambda r: outside.append(r.url) if r.url.startswith('http') and not r.url.startswith(g.base) else None)
    g.page.goto(g.page.url.replace('index.html?', 'index.html?tune=1&'))
    g.enter_v2()
    st = g.js("""const D = await import('/js/engine_v2/devGate_v2.js'); const LT = (await import('/js/engine_v2/liveTune_v2.js')).liveTune;
        return { allowed: D.devToolsAllowed(), kept: !!localStorage.getItem('mo_dev_tune'), atk: LT.valueOf('playerAtk'), mod: LT.isModified(),
            on: LT.isEnabled(), tab: document.querySelector('.v2-tunetab')?.hidden !== false, set: LT.set('playerAtk', 2), after: LT.valueOf('playerAtk') };""")
    ctx.check(not st['allowed'] and st['kept'] and st['atk'] == 1 and not st['mod'] and not st['on'] and st['tab'] and st['set'] is False and st['after'] == 1,
              '닫힌 환경: 남아 있는 조절 값 · ?tune=1 무시, 밸런스 탭 숨김, 값 조절 거부', str(st))
    g.wait(1500)
    ctx.check(not outside, '닫힌 환경: 시작할 때 바깥으로 나가는 요청 없음', str(outside)[:200])
    g.js(TAP5)
    g.wait(200)
    g.js(TAP5)
    g.wait(200)
    st = g.js("""const S = await import('/js/engine_v2/stages_v2.js'); const C = await import('/js/engine_v2/contentSchedule_v2.js');
        const { saveIsolated } = await import('/js/engine_v2/saveStore_v2.js');
        S.unlockAllStagesTemp(); C.revealAllTemp(); const all = progress.unlockEverythingTemp();
        (await import('/js/ui_v2/tunePanel_v2.js')).openTunePanel();
        window.madOverlordNoStamina = true; progress.stamina.on = true;
        return { open: S.allStagesUnlocked(), all, isolated: saveIsolated(), feature: C.isFeatureOn('traitTree'), panel: !!document.querySelector('.v2-tune'),
            mark: document.querySelector('.v2-brand__emblem').className.includes('is-dev'), exempt: progress.staminaExempt() };""")
    ctx.check(not any(st.values()), '닫힌 환경: 아이콘 5번 · 전체 해제 · 숨김 공개 · 조절 패널 · 피로도 끄기 모두 안 됨', str(st))

    # ---- 닫힌 환경의 소리 묶음 (D-174): 견주기 줄이 안 보이고, 저장된 값이 '새 소리'여도 지금 소리 ----
    st = g.js("""const { openSettings } = await import('/js/ui_v2/settingsPanel_v2.js');
        settings.set('sfxPack', 'new'); await sound.setPack('new');
        openSettings();
        const r = { row: !!document.querySelector('.v2-settings [data-sfx-pack]'), pack: sound.pack, picked: sound.pickLoaded.size,
            note: document.querySelector('.v2-settings').textContent.includes('홍도도') };
        settings.set('sfxPack', 'old'); document.querySelector('.v2-settings [data-act="close"]').click();
        return r;""")
    ctx.check(not st['row'] and st['pack'] == 'old' and st['picked'] == 0 and not st['note'],
              "닫힌 환경: 설정 창에 소리 묶음 줄 없음 · 저장 값이 '새 소리'여도 지금 소리", str(st))

    # ---- 등급 심사용 묶음 (D-175): 시험 기능은 닫힌 채로, 잠금 해제(아이콘 5번)만 열림 ----
    g.page.add_init_script('window.madOverlordReview = true;')
    g.page.goto(f'{g.base}/index.html?skipTitle=1')   # 검사용 공개 옵션(openGroups · features)을 뺀 주소 — 출시 범위 그대로
    g.enter_v2()
    LOOK = """const D = await import('/js/engine_v2/devGate_v2.js'); const S = await import('/js/engine_v2/stages_v2.js');
        const F = await import('/js/engine_v2/difficulty_v2.js'); const C = await import('/js/engine_v2/contentSchedule_v2.js');
        const LT = (await import('/js/engine_v2/liveTune_v2.js')).liveTune; const { saveIsolated } = await import('/js/engine_v2/saveStore_v2.js');
        return { dev: D.devToolsAllowed(), review: D.reviewBuild(), s4: S.isUnlocked('4-B', progress), s5: S.isUnlocked('5-1', progress), s10: S.isUnlocked('10-B', progress),
            hard: F.difficultyUnlocked('hard', progress), hell: F.difficultyUnlocked('hell', progress), nm: F.difficultyUnlocked('nightmare', progress),
            chars: progress.unlockedChars.length, isolated: saveIsolated(), exempt: progress.staminaExempt(), tune: LT.isEnabled(), tab: document.querySelector('.v2-tunetab')?.hidden === false,
            say: document.querySelector('.v2-brand__emblem').className, ver: '',
            special: progress.specialUnlocked(), left: progress.specialLeft('boss'), lv: Math.min(...[...progress.owned].map(id => progress.levels[id] || 1)), dm: gameState.darkMatter, mods: progress.modules.owned.length };"""
    st = g.js(LOOK)
    ctx.check(not st['special'], '심사용 묶음: 누르기 전에는 스페셜맵도 잠김 (1-B를 깨야 열림)', str(st))
    ctx.check(st['review'] and not st['dev'] and not st['s4'] and not st['hard'] and not st['isolated'], '심사용 묶음: 누르기 전에는 플레이 묶음과 같음 (잠김 · 시험 기능 닫힘)', str(st))
    g.js(TAP5)
    g.wait(200)
    st = g.js(LOOK)
    ctx.check(st['s4'] and not st['s5'] and not st['s10'] and st['hard'] and st['hell'] and not st['nm'] and not st['isolated'] and st['exempt'] and not st['tune'] and not st['tab'],
              '심사용 1단계(아이콘 5번): 공개 구역 1~4의 모든 판 · 하드 · 헬만 열림 · 피로도 안 씀 — 공개 예정 구역 · 나이트메어 · 밸런스 탭은 그대로', str(st))
    used = g.js("const r = progress.startSpecial('boss'); return [r.success, progress.specialLeft('boss'), progress.startSpecial('smash').success, progress.startTower().success];")
    ctx.check(st['special'] and used == [True, st['left'], True, True] and st['lv'] < 14,
              '심사용 1단계: 스페셜맵 세 작전(보스 러시 · 파괴 작전 · 탑)이 열리고 하루 횟수를 쓰지 않음 · 성장 값은 그대로 (D-176)', f'{st} {used}')
    g.js(TAP5)
    g.wait(200)
    st = g.js(LOOK)
    ctx.check(st['lv'] >= 14 and st['dm'] >= 9999999 and st['mods'] >= 6,
              '심사용 2단계: 가진 파츠 모두 최고 레벨 · 재화 · 전술 모듈 전부 (D-176)', str(st))
    ctx.check(not st['s5'] and not st['s10'] and not st['nm'] and st['chars'] == 4 and st['isolated'] and st['exempt'] and not st['tune'] and not st['tab'] and not st['dev'],
              '심사용 2단계(다시 5번): 출시 범위만 — 캐릭터 4명 · 저장은 메모리에만 · 공개 예정 구역 · 나이트메어는 그대로 잠김 · 밸런스 탭 없음 (D-177)', str(st))
    hid = g.js("""const C = await import('/js/engine_v2/contentSchedule_v2.js'); const { ROSTER, SLOTS, partsOfCharacter } = await import('/js/engine_v2/roster_v2.js');
        const off = ROSTER.filter(c => !C.isCharacterReleased(c.id));
        return { feat: C.isFeatureOn('traitTree') || C.isFeatureOn('nightmare'), z5: C.isZoneReleased(5), off: off.length,
            parts: off.flatMap(c => SLOTS.flatMap(s => partsOfCharacter(c.id, s))).filter(p => p.id !== 'none' && progress.owned.has(p.id)).length };""")
    ctx.check(not hid['feat'] and not hid['z5'] and hid['off'] == 6 and hid['parts'] == 0,
              '심사용 2단계: 특성 트리 · 나이트메어 기능과 구역 5가 열리지 않고, 공개 예정 캐릭터 6명의 파츠도 주지 않음 (D-177)', str(hid))
