"""12-16 나이트메어 난이도 1차 오픈 잠금 (D-168, Q-051 팀 답 · 사용자 확인).
- 기능 스위치가 꺼져 있으면(출시 기본값): 헬 마지막 판을 깨도 나이트메어가 열리지 않음 · 난이도 탭에 없음 · 고를 수 없음
- 예전에 나이트메어 기록이 있던 저장도 잠김 (기록은 지우지 않음)
- 스위치를 켜면 예전처럼 열림 (자동 검사는 common.py가 ?features=nightmare 로 켬)"""


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()
    st = g.js("""const C = await import('/js/engine_v2/contentSchedule_v2.js'); const D = await import('/js/engine_v2/difficulty_v2.js');
        const S = (await import('/js/engine_v2/stages_v2.js')).STAGES.filter(s => s.zone <= 4);
        for (const d of ['normal', 'hard', 'hell']) for (const s of S) progress.recordStage(s.id, { stars: [true, true, true], cleared: true, time: 60 }, d);
        const on = { open: D.difficultyUnlocked('nightmare', progress), tabs: D.shownDifficulties().map(d => d.id) };
        C.setFeatures({ nightmare: false });
        window.madOverlordGameV2.menu?.renderDifficulties?.();
        const off = { open: D.difficultyUnlocked('nightmare', progress), hell: D.difficultyUnlocked('hell', progress), tabs: D.shownDifficulties().map(d => d.id),
            select: progress.selectDifficulty('nightmare'), highest: D.DIFFICULTIES.filter(d => D.difficultyUnlocked(d.id, progress)).pop().id, def: C.FEATURES.nightmare };
        progress.recordStage('1-1', { stars: [true, false, false], cleared: true, time: 60 }, 'nightmare');   // 예전 저장에 남은 나이트메어 기록
        off.played = D.difficultyUnlocked('nightmare', progress); off.kept = progress.stage('1-1', 'nightmare').cleared;
        return { on, off };""")
    ctx.check(st['on']['open'] and st['on']['tabs'][-1] == 'nightmare', '스위치 켬: 헬 마지막 판을 깨면 나이트메어 열림 (예전과 같음)', str(st['on']))
    off = st['off']
    ctx.check(off['def'] is False and not off['open'] and off['hell'] and off['tabs'] == ['normal', 'hard', 'hell'] and not off['select'] and off['highest'] == 'hell',
              '출시 기본값(스위치 끔): 나이트메어 잠김 · 난이도는 노말 · 하드 · 헬만 · 고를 수 없음', str(off))
    ctx.check(not off['played'] and off['kept'], '나이트메어 기록이 남은 저장도 잠김 · 기록은 지우지 않음', str(off))
    # 화면: 주소에서 features를 빼고 다시 열면 난이도 탭에 나이트메어가 없음
    g.page.goto(g.page.url.replace('features=nightmare&', ''))
    g.enter_v2()
    tabs = g.js("return [...document.querySelectorAll('#menu-diffs-v2 .v2-difftab')].map(b => b.dataset.diff);")
    ctx.check(tabs == ['normal', 'hard', 'hell'], '메인 화면 난이도 탭: 노말 · 하드 · 헬', str(tabs))
