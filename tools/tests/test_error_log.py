"""오류 기록 (errorLog_v2.js, 12-16): 잡지 못한 오류를 이 기기에 남기고, 전투가 멈추면 '다시 시작' 안내.
- 오류 · 약속 거절(unhandledrejection)이 기록됨 — 글 · 화면 · 버전 · 횟수, 주소의 ? 뒤는 빠짐
- 같은 오류가 이어지면 한 건으로 묶임 · 30건까지만
- 메인에서는 안내가 뜨지 않음 · 전투 루프가 죽으면 안내가 뜸
- 설정 › 정보에 오류 기록 줄"""

LOG = "return JSON.parse(localStorage.getItem('mo_error_log') || '[]');"


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()
    ctx.check(g.js("return window.madOverlordErrorLogReady === true;") and g.js(LOG) == [], '처음에는 오류 기록 없음')

    g.js("setTimeout(() => { throw new Error('검사용 오류 A ?token=abc'); }, 0); return true;")
    g.wait(300)
    log = g.js(LOG)
    e = log[0] if log else {}
    ctx.check(len(log) == 1 and e.get('message') == '검사용 오류 A' and e.get('screen') == 'menu' and e.get('where') == 'error'
              and e.get('count') == 1 and e.get('build') and 'token' not in str(e), '오류 한 건 기록: 글 · 화면 · 버전, 주소의 ? 뒤는 뺌', str(e)[:300])
    g.js("for (let i = 0; i < 3; i++) setTimeout(() => { throw new Error('검사용 오류 A ?token=abc'); }, 0); return true;")
    g.wait(300)
    log = g.js(LOG)
    ctx.check(len(log) == 1 and log[0]['count'] == 4, '같은 오류가 이어지면 한 건으로 묶고 횟수만 올림', str([x.get('count') for x in log]))
    g.js("Promise.reject(new Error('검사용 약속 거절')); return true;")
    g.wait(300)
    log = g.js(LOG)
    ctx.check(len(log) == 2 and log[1]['where'] == 'promise' and '약속 거절' in log[1]['message'], '약속 거절도 기록', str(log[-1])[:200])
    st = g.js("""const E = await import('/js/engine_v2/errorLog_v2.js');
        for (let i = 0; i < 40; i++) E.reportError(new Error('많은 오류 ' + i), 'test');
        const analytics = (await import('/js/engine_v2/analytics_v2.js')).readAnalyticsLog().filter(x => x.name === 'error').length;
        return { n: E.readErrorLog().length, text: E.errorLogText().includes('많은 오류 39'), analytics };""")
    ctx.check(st['n'] == 30 and st['text'] and st['analytics'] >= 3, '30건까지만 남김 · 복사용 글 · 통계 층에도 넘김', str(st))
    g.wait(1700)
    ctx.check(not g.js("return !!document.querySelector('.v2-crash');"), '메인에서는 멈춤 안내가 뜨지 않음')

    # ---- 설정 › 정보 ----
    g.page.click('#btn-menu-settings-v2')
    g.wait(400)
    st = g.js("""const row = document.querySelector('.v2-settings [data-row="errors"]');
        return { text: row?.textContent || '', copy: !!row?.querySelector('[data-act="errors-copy"]'), clear: !!row?.querySelector('[data-act="errors-clear"]') };""")
    ctx.check('30건' in st['text'] and st['copy'] and st['clear'], '설정 › 정보: 오류 기록 30건 · 복사 · 지우기', str(st))
    g.js("document.querySelector('.v2-settings [data-act=\"errors-clear\"]').click();")
    g.wait(200)
    ctx.check(g.js(LOG) == [] and '없음' in g.js("return document.querySelector('.v2-settings [data-row=\"errors\"]').textContent;"), '지우기: 기록이 비고 줄도 바뀜')
    g.js("document.querySelector('.v2-settings [data-act=\"close\"]').click();")
    g.wait(400)

    # ---- 전투 루프가 죽으면 안내 ----
    g.battle()
    g.js("b.checkOverload = () => { throw new Error('검사용 루프 오류'); }; return true;")
    g.wait(2600)
    st = g.js("""const el = document.querySelector('.v2-crash');
        return { shown: !!el, restart: !!el?.querySelector('[data-act="restart"]'), log: JSON.parse(localStorage.getItem('mo_error_log') || '[]').some(x => x.message.includes('루프 오류') && x.screen === 'battle') };""")
    ctx.check(all(st.values()), "전투 루프가 죽으면 '문제가 생겨 게임이 멈췄습니다 · 다시 시작' 안내 + 기록", str(st))
    g.shot('error_restart_notice')
    g.js("document.querySelector('.v2-crash [data-act=\"close\"]').click(); b.stopBattle();")
    ctx.check(not g.js("return !!document.querySelector('.v2-crash');"), '닫기를 누르면 안내가 사라짐')
    g.errors.clear()   # 일부러 낸 오류
