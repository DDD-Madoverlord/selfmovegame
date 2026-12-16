# MAD OVERLORD 구글 플레이 대표 그림 시안 3장을 게임 화면으로 만든다.
# 실행: python tools/store/make_feature_graphic.py
# 시안용: 최종 대표 그림은 팀이 구도를 고른 뒤 따로

import os
import struct
import sys
import threading

from capture_store_shots import BUILDS, HERE, Game, clear_zones, open_game, select, start_server, sync_playwright

SIZE = (1024, 500)
OUT = HERE / '_out' / 'feature'
CAST = ('mech', 'kaiju', 'hero', 'chimera')
FRAME = '''
    body.v2-fit .screen-v2.landscape.active {
        left: 0; top: 0; transform: scale(0.8);
        border: 0; border-radius: 0; box-shadow: none;
    }
    .v2-title__logo.feature-logo {
        position: fixed; z-index: 9100; pointer-events: none;
        transform-origin: top center;
    }
'''
TITLE = '''
    .v2-title > :not(.v2-title__bg, .v2-title__shade, .v2-title__logo) { display: none !important; }
    .v2-title__bg { filter: brightness(0.78) saturate(0.95); }
    .v2-title__logo { top: 166px; }
'''
BATTLE = '''
    body.v2-fit #screen-battle-v2.landscape.active { top: -76px; }
    #screen-battle-v2 .bg-layer { animation: none !important; }
    #screen-battle-v2.v2-zone-3 #bg-city-v2 { bottom: 47px; }
    #screen-battle-v2 #bg-ground-v2 { bottom: 46px; transform: scaleY(1.6); transform-origin: top; }
    #entity-layer-v2 { translate: 0 -46px; }
    #battle-hud-v2, #battle-announcement-v2, #damage-container-v2,
    #screen-battle-v2 .v2-fx-layer, #screen-battle-v2 .v2-vignette,
    #screen-battle-v2 .monster-hp-container, #screen-battle-v2 .enemy-hp-track,
    #screen-battle-v2 .v2-status, #screen-battle-v2 .v2-buff-marks,
    #screen-battle-v2 .enemy-entity::after { display: none !important; }
'''
CAST_LAYOUT = '''
    body.v2-fit #screen-select-v2.landscape.active { height: 625px; }
    #screen-select-v2 .v2-select > :not(.v2-select__grid),
    #select-grid-v2 .v2-charcard:not(.feature-cast),
    #select-grid-v2 .v2-charcard > :not(.v2-charcard__stage) { display: none !important; }
    #select-grid-v2 { inset: 219px 128px 72px; height: auto; overflow: hidden; }
    #select-grid-v2 .feature-cast {
        justify-content: flex-end; padding: 6px 0 12px; cursor: default;
        background: linear-gradient(0deg, color-mix(in srgb, var(--cc) 14%, #0a0c12), transparent 75%);
        border: 0; box-shadow: none;
    }
    #select-grid-v2 .feature-cast .v2-charcard__stage { height: 100%; }
    #select-grid-v2 .feature-cast canvas { width: 100%; height: 100%; filter: none; }
    #select-grid-v2 .feature-cast .v2-showroom__floor { width: 80%; }
'''


def add_logo(page, markup, scale):
    # 타이틀 요소를 복제해 게임 CSS의 글꼴·그라데이션·그림자를 그대로 사용.
    page.evaluate('''([markup, scale]) => {
        const template = document.createElement('template');
        template.innerHTML = markup;
        const logo = template.content.firstElementChild;
        logo.classList.add('feature-logo');
        Object.assign(logo.style, { top: '52px', transform: 'scale(' + scale + ')' });
        document.body.append(logo);
    }''', [markup, scale])


def save(page, name):
    path = OUT / f'{name}.png'
    png = page.screenshot(type='png', scale='css', omit_background=False)
    width, height, _, color_type = struct.unpack_from('>IIBB', png, 16)
    if (width, height) != SIZE or color_type != 2:
        raise RuntimeError(f'{name}: {width}×{height}, PNG 색상 유형 {color_type} (RGB 필요)')
    path.write_bytes(png)
    print(f'{path.name}  {width}×{height}  RGB  {len(png):,}바이트', flush=True)


def capture_title(g):
    open_game(g, title=True)
    g.page.add_style_tag(content=TITLE)
    g.page.locator('.v2-title__bg').evaluate('''el => {
        const image = new Image();
        image.src = el.style.backgroundImage.slice(5, -2);
        return image.decode();
    }''')
    logo = g.page.locator('.v2-title__logo').evaluate('el => el.outerHTML')
    save(g.page, 'feature_A_logo')
    return logo


def capture_battle(g, logo):
    open_game(g, title=False)
    g.page.add_style_tag(content=FRAME + BATTLE)
    add_logo(g.page, logo, 0.55)
    clear_zones(g)
    g.js("progress.selectCharacter('hero'); progress.selectStage('3-1');")
    g.battle(BUILDS['hero'], wait_ms=0)
    g.page.wait_for_selector('#screen-battle-v2.active', timeout=30000)
    g.page.wait_for_selector('.v2-battle.v2-intro', state='hidden', timeout=30000)
    g.js("""b.monsterX = 410;
        m.setMonsterPosition(b.monsterX);
        b.setAutoSkills(false);
        b.fireAttack = () => {};""")
    g.place_enemies(n=3, first=176, gap=80, hp=12000, speed=0, dps=0)
    g.js("""b.skillCd.arm = 0;
        const before = new Set(b.fx.vfx.projectiles);
        if (!b.useSkill('arm')) throw new Error('어둠 파동 3연을 발동하지 못했습니다.');
        const impactX = b.monsterX + 225;
        // 파동이 앞줄에 도달한 프레임의 전투와 이펙트를 멈춘다.
        await new Promise((resolve, reject) => {
            const deadline = performance.now() + 20000;
            function frame(now) {
                const wave = b.fx.vfx.projectiles.find(p => p.kind === 'wave' && !before.has(p) && p.x >= impactX);
                if (wave) {
                    gameTime.paused = true;
                    resolve();
                } else if (now >= deadline) {
                    reject(new Error('전투에서 어둠 파동 프레임을 찾지 못했습니다.'));
                } else {
                    requestAnimationFrame(frame);
                }
            }
            requestAnimationFrame(frame);
        });""")
    g.page.evaluate('() => document.fonts.ready.then(() => true)')
    save(g.page, 'feature_B_battle')


def capture_cast(g, logo):
    open_game(g, title=False)
    g.page.evaluate('''ids => {
        for (const id of ids) {
            document.querySelector(`.v2-charcard[data-char="${id}"]`).classList.add('feature-cast');
        }
    }''', CAST)
    g.page.add_style_tag(content=FRAME + CAST_LAYOUT)
    add_logo(g.page, logo, 0.66)
    select(g)
    g.js(f"""const {{ cards }} = window.madOverlordGameV2.selectController;
        await Promise.all({list(CAST)}.map(id => cards[id].rig.ready));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));""")
    g.page.evaluate('() => document.fonts.ready.then(() => true)')
    save(g.page, 'feature_C_cast')


def main():
    def timed_out():
        print('전체 시간 제한 5분을 넘겨 촬영을 중단합니다.', flush=True)
        os._exit(1)

    timeout = threading.Timer(295, timed_out)
    timeout.daemon = True
    timeout.start()
    try:
        OUT.mkdir(parents=True, exist_ok=True)
        httpd, base = start_server()
        try:
            with sync_playwright() as pw:
                g = Game(pw, base, viewport=SIZE)
                try:
                    g.page.add_init_script('window.madOverlordDevTools = false; localStorage.clear();')
                    g.page.set_default_timeout(30000)
                    logo = capture_title(g)
                    capture_battle(g, logo)
                    capture_cast(g, logo)
                finally:
                    g.close()
        finally:
            httpd.shutdown()
            httpd.server_close()
    finally:
        timeout.cancel()


if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        sys.exit(f'대표 그림 촬영 실패 ({type(e).__name__}) {e}')
