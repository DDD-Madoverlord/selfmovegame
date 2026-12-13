"""Android 뒤로 단추 (backButton_v2.js, 12-15) — 앱이 부르는 window.madOverlordBack() 을 직접 불러 확인.
- 메인: 종료 확인 → 한 번 더 누르면 닫힘 · '종료'를 누르면 앱에 종료를 청함
- 떠 있는 창(설정 · 상점 · 작전 지원)은 닫음
- 연구소 · 캐릭터 선택은 메인으로
- 전투: 일시정지 → 한 번 더 누르면 계속
글꼴 (12-15): 바깥 글꼴 서버를 부르지 않고 assets/fonts 의 글꼴을 씀"""

BACK = "return window.madOverlordBack();"
SCREEN = "return window.madOverlordGameV2.currentScreen;"


def run(ctx):
    g = ctx.game(fresh=True)
    outside = []
    g.page.on('request', lambda r: outside.append(r.url) if 'fonts.googleapis' in r.url or 'fonts.gstatic' in r.url else None)
    g.page.reload()
    g.enter_v2()

    # ---- 글꼴 ----
    st = g.js("""await document.fonts.ready;
        const ok = async f => (await document.fonts.load(f, '매드 오버로드 MAD 123')).length > 0;
        return { kr: await ok("700 16px 'Noto Sans KR'"), en: await ok("700 16px 'Chakra Petch'"), num: await ok("800 16px 'Orbitron'"),
            src: [...document.fonts].every(f => f.status !== 'error'), link: !!document.querySelector('link[href="assets/fonts/fonts.css"]') };""")
    ctx.check(all(st.values()) and not outside, '글꼴: 앱 안의 글꼴 세 가지를 읽음 · 바깥 글꼴 서버를 부르지 않음', f'{st} {outside[:2]}')

    # ---- 메인: 종료 확인 ----
    st = g.js("const r = window.madOverlordBack(); return { r, open: !!document.querySelector('.v2-exit') };")
    ctx.check(st == {'r': True, 'open': True}, '메인에서 뒤로: 종료 확인 창')
    g.shot('back_exit_confirm')
    st = g.js("const r = window.madOverlordBack(); return { r, open: !!document.querySelector('.v2-exit') };")
    ctx.check(st == {'r': True, 'open': False}, '종료 확인에서 뒤로: 창이 닫히고 게임 계속')
    st = g.js("""window.exitAsked = 0; window.addEventListener('mo-exit-request', () => window.exitAsked++);
        window.madOverlordBack(); document.querySelector('.v2-exit [data-act="exit"]').click();
        return { asked: window.exitAsked, open: !!document.querySelector('.v2-exit') };""")
    ctx.check(st == {'asked': 1, 'open': False}, "'종료'를 누르면 앱에 종료를 청함", str(st))

    # ---- 떠 있는 창 ----
    for name, opener, sel in (('설정', "document.querySelector('#btn-menu-settings-v2, [data-act=\"settings\"]')", '.v2-settings:not(.is-out)'),
                              ('상점', "document.querySelector('#btn-rail-shop-v2')", '.v2-shop'),
                              ('작전 지원', "document.querySelector('#btn-menu-support-v2, #btn-rail-support-v2, [data-act=\"support\"]')", '.v2-growth')):
        opened = g.js(f"const btn = {opener}; if (btn) btn.click(); return !!btn;")
        g.wait(400)
        before = g.js(f"return !!document.querySelector('{sel}');")
        r = g.js(BACK)
        g.wait(400)
        after = g.js(f"return {{ gone: !document.querySelector('{sel}'), exit: !!document.querySelector('.v2-exit'), screen: window.madOverlordGameV2.currentScreen }};")
        ctx.check(opened and before and r is True and after == {'gone': True, 'exit': False, 'screen': 'menu'}, f'{name} 창에서 뒤로: 그 창만 닫힘', f'{opened} {before} {r} {after}')

    # ---- 연구소 · 캐릭터 선택 ----
    for name in ('lab', 'select'):
        g.js(f"window.madOverlordGameV2.switchScreen('{name}');")
        g.wait(500)
        r = g.js(BACK)
        g.wait(400)
        ctx.check(r is True and g.js(SCREEN) == 'menu' and not g.js("return !!document.querySelector('.v2-exit');"), f'{name} 화면에서 뒤로: 메인으로')

    # ---- 전투 ----
    g.battle()
    r = g.js(BACK)
    g.wait(200)
    st = g.js("return { paused: !document.getElementById('pause-overlay-v2').hidden, screen: window.madOverlordGameV2.currentScreen };")
    ctx.check(r is True and st == {'paused': True, 'screen': 'battle'}, '전투에서 뒤로: 일시정지', str(st))
    g.js(BACK)
    g.wait(200)
    st = g.js("return { paused: !document.getElementById('pause-overlay-v2').hidden, active: b.isActive };")
    ctx.check(st == {'paused': False, 'active': True}, '일시정지에서 뒤로: 전투 계속', str(st))
    st = g.js("""b.cinematic = true; const r = window.madOverlordBack();
        const paused = !document.getElementById('pause-overlay-v2').hidden; b.cinematic = false; return { r, paused };""")
    ctx.check(st == {'r': True, 'paused': False}, '전투 끝 연출 중 뒤로: 아무 일 없음', str(st))
