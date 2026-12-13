"""시험 기능 문 (devGate_v2.js, 12-14): 플레이 묶음 · 공개 웹판에서는 시험 모드 · 밸런스 조절 · 전체 해제가 안 열림.
- 환경 판별: 개발 PC · 개발판 앱(AppUpdate 있음)만 열림, 플레이 앱 · 공개 웹은 닫힘
- 열린 환경(자동 검사 = localhost): 아이콘 5번 → 시험 모드
- 닫힌 환경(window.madOverlordDevTools = false 를 먼저 넣어 흉내): 아이콘 5번 · ?tune=1 · 이 기기에 남은 조절 값 · 전체 해제 · 피로도 끄기 모두 무시"""

TAP5 = "const e = document.querySelector('.v2-brand__emblem'); for (let i = 0; i < 5; i++) e.click();"


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()
    st = g.js("""const D = await import('/js/engine_v2/devGate_v2.js');
        const web = h => ({ location: { protocol: 'https:', hostname: h } });
        return { local: D.devEnvironment(web('localhost')), pub: D.devEnvironment(web('madoverlord.example.com')),
            play: D.devEnvironment({ madOverlordApp: true, Capacitor: { isNativePlatform: () => true, Plugins: {} }, location: { protocol: 'https:', hostname: 'localhost' } }),
            dev: D.devEnvironment({ madOverlordApp: true, Capacitor: { isNativePlatform: () => true, Plugins: { AppUpdate: {} } }, location: { protocol: 'https:', hostname: 'localhost' } }),
            now: D.devToolsAllowed() };""")
    ctx.check(st == {'local': 'local', 'pub': 'public', 'play': 'app-play', 'dev': 'app-dev', 'now': True},
              '환경 판별: 개발 PC · 개발판 앱은 열림, 플레이 앱 · 공개 웹은 닫힘', str(st))
    g.js(TAP5)
    g.wait(200)
    st = g.js("""const S = await import('/js/engine_v2/stages_v2.js'); const LT = (await import('/js/engine_v2/liveTune_v2.js')).liveTune;
        return { open: S.allStagesUnlocked(), tab: document.querySelector('.v2-tunetab').hidden === false, set: LT.set('playerAtk', 1.5) };""")
    ctx.check(all(st.values()), '개발 환경: 아이콘 5번 → 시험 모드 · 밸런스 탭 · 값 조절', str(st))

    # ---- 닫힌 환경: 조절 값이 이 기기에 남아 있는 채로 플레이 묶음을 켠 것처럼 ----
    g.page.add_init_script('window.madOverlordDevTools = false;')
    g.page.goto(g.page.url.replace('index.html?', 'index.html?tune=1&'))
    g.enter_v2()
    st = g.js("""const D = await import('/js/engine_v2/devGate_v2.js'); const LT = (await import('/js/engine_v2/liveTune_v2.js')).liveTune;
        return { allowed: D.devToolsAllowed(), kept: !!localStorage.getItem('mo_dev_tune'), atk: LT.valueOf('playerAtk'), mod: LT.isModified(),
            on: LT.isEnabled(), tab: document.querySelector('.v2-tunetab')?.hidden !== false, set: LT.set('playerAtk', 2), after: LT.valueOf('playerAtk') };""")
    ctx.check(not st['allowed'] and st['kept'] and st['atk'] == 1 and not st['mod'] and not st['on'] and st['tab'] and st['set'] is False and st['after'] == 1,
              '닫힌 환경: 남아 있는 조절 값 · ?tune=1 무시, 밸런스 탭 숨김, 값 조절 거부', str(st))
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
