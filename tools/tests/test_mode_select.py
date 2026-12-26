"""엔진 선택 화면 (index.html, 12-26) — 기본은 건너뛰고 바로 v2, 주소에 ?mode=select 를 붙이면 예전 선택 화면.
자동 검사(common.Game)는 window.madOverlordModeSelect = true 로 선택 화면에서 시작한다."""
import time

STATE = """() => ({ selector: !!document.querySelector('#screen-mode-selector'),
    shown: !!document.querySelector('#screen-mode-selector') && getComputedStyle(document.querySelector('#screen-mode-selector')).display !== 'none',
    mode: window.madOverlordGameMode || null, auto: window.madOverlordAutoV2 })"""


def run(ctx):
    g = ctx.game(fresh=True)
    st = g.page.evaluate(STATE)
    ctx.check(st == {'selector': True, 'shown': True, 'mode': None, 'auto': False}, '자동 검사: 선택 화면에서 시작 (예전과 같음)', str(st))

    def open_page(query):
        page = g.browser.new_page(viewport={'width': 1300, 'height': 740})
        page.on('pageerror', lambda e: g.errors.append('pageerror: ' + str(e)[:300]))
        page.goto(f'{g.base}/index.html?{query}t={time.time()}')
        return page

    # ---- 기본: 선택 화면 없이 바로 v2 ----
    page = open_page('skipTitle=1&')
    page.wait_for_selector('#screen-menu-v2.active', timeout=30000)
    st = page.evaluate(STATE)
    ctx.check(st == {'selector': False, 'shown': False, 'mode': 'v2', 'auto': True}, '기본: 선택 화면 없이 바로 v2 메뉴', str(st))
    # 앱 · 웹 묶음이 끼워 넣는 줄(build_www.py APP_BOOT)이 단추가 없어도 오류를 내지 않음
    page.evaluate("""() => { document.getElementById("btn-select-v2")?.click(); }""")
    page.reload()
    page.wait_for_selector('#screen-menu-v2.active', timeout=30000)
    ctx.check(page.evaluate(STATE)['mode'] == 'v2', '다시 불러와도(연동 뒤 다시 시작 등) 바로 v2')
    page.close()

    # ---- ?mode=select: 예전 선택 화면 ----
    page = open_page('mode=select&skipTitle=1&')
    page.wait_for_selector('#btn-select-v2', state='visible', timeout=10000)
    st = page.evaluate(STATE)
    ctx.check(st == {'selector': True, 'shown': True, 'mode': None, 'auto': False}, '?mode=select: 선택 화면이 보이고 아직 시작하지 않음', str(st))
    page.click('#btn-select-v2')
    page.wait_for_selector('#screen-menu-v2.active', timeout=30000)
    page.evaluate("""() => { document.getElementById("btn-select-vanilla")?.click(); }""")
    st = page.evaluate(STATE)
    ctx.check(st['mode'] == 'v2' and not st['selector'], 'v2를 고르면 선택 화면이 사라지고 v2로', str(st))
    page.close()
