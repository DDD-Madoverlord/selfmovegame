"""12-13 팀 회의 답 반영 (D-165): 커먼 기본 세트 지급 (Q-029 · Q-045) · 보스 이동 속도 2배 (Q-027) · AI 소리 표기 (Q-024).
- 구역 N의 인트로를 봤거나 N-1을 노말로 깨면 그 구역 캐릭터의 부위마다 첫 커먼 파츠를 가짐
- 아직 구역에 못 간 캐릭터는 받지 않음 · 이미 가진 파츠는 그대로
- 보스 표시가 있는 적은 표의 속도 × 2
- 시작 화면에 'Powered by Stability AI'"""


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()
    st = g.js("""const R = await import('/js/engine_v2/roster_v2.js');
        const own = c => progress.starterSetOf(c).map(p => progress.isOwned(p.id));
        const set = progress.starterSetOf('kaiju').map(p => p.id), before = own('kaiju'), hero0 = own('hero');
        const none = progress.syncStarterSets();
        progress.markTip('intro_z2');
        const afterTip = own('kaiju'), heroTip = own('hero'), again = progress.syncStarterSets();
        const stages = (await import('/js/engine_v2/stages_v2.js')).STAGES.filter(s => s.zone <= 2).map(s => s.id);
        for (const id of stages) progress.recordStage(id, { stars: [true, true, true], cleared: true, time: 60 }, 'normal');
        const rec = progress.recordStage('3-1', { stars: [true, true, true], cleared: true, time: 60 }, 'normal');
        return { n: set.length, slots: R.SLOTS.length, before, none, afterTip, heroTip, hero0, again, sets: rec.sets, hero: own('hero'), mech: own('mech') };""")
    ctx.check(st['n'] >= 3 and not any(st['before']) and st['none'] == [], '처음에는 거대괴수 커먼 기본 세트 없음', str(st))
    ctx.check(all(st['afterTip']) and not any(st['heroTip']) and st['again'] == [],
              '구역 2 인트로를 보면 거대괴수 커먼 기본 세트 지급 · 다른 캐릭터는 그대로 · 두 번 주지 않음', str(st))
    ctx.check(st['sets'] == ['hero'] and all(st['hero']) and all(st['mech']), '3-1을 깨면 타락 히어로 세트 지급(판 기록 결과에 실림)', str(st))
    st = g.js("""const E = await import('/js/engine_v2/enemies_v2.js'); const G = await import('/js/engine_v2/growth_v2.js');
        return { mult: E.BOSS_MOVE_MULT, sure: G.DROP.bossFirstClear };""")
    ctx.check(st['mult'] == 2 and st['sure'] is False, '보스 이동 속도 배수 2 · 보스 첫 클리어 확정 파츠 꺼짐', str(st))
    st = g.js("return (await (await fetch('/js/ui_v2/title_v2.js')).text()).match(/v2-title__credit\">([^<]*)</)?.[1] || '';")
    ctx.check('Stability AI' in st, "시작 화면에 'Powered by Stability AI'", st)
