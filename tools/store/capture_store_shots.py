# MAD OVERLORD 구글 플레이 등록용 화면을 로컬 게임에서 촬영한다.
# 실행 예: python tools/store/capture_store_shots.py --out tools/store/_out --size 1920x1080 --phone
# 화면 그림 등록 조건은 구글 플레이 스토어 공식 문서를 확인한다.

import argparse
import math
import os
from pathlib import Path
import re
import sys
import threading

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tests'))
from balance_sim import BUILDS  # noqa: E402
from common import Game, start_server  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

PHONE_SIZE = (915, 412)
HIDDEN = '''
    #tutorial-progress-v2, .v2-coach, .v2-perfhint, .v2-tunetab,
    .v2-title__face.is-secret, .v2-charcard.is-secret,
    .v2-smap__dots i:nth-child(n+5) { display: none !important; }
'''


def size_arg(value):
    match = re.fullmatch(r'([1-9][0-9]*)[xX]([1-9][0-9]*)', value)
    if not match:
        raise argparse.ArgumentTypeError('크기는 1920x1080 형식으로 입력하세요.')
    return tuple(map(int, match.groups()))


def open_game(g, title):
    # Game의 검사용 공개 옵션을 뺀 주소로 다시 연다.
    query = '' if title else '?skipTitle=1'
    g.page.goto(f'{g.base}/index.html{query}', wait_until='domcontentloaded')
    g.page.add_style_tag(content=HIDDEN)
    if title:
        g.page.click('#btn-select-v2')
        g.page.wait_for_selector('.v2-title', timeout=30000)
        g.page.wait_for_selector('.v2-logo-intro, .v2-loading', state='hidden', timeout=30000)
    else:
        g.enter_v2()
    g.page.evaluate('() => document.fonts.ready.then(() => true)')


def clear_zones(g, through=2):
    g.js(f"""const {{ STAGES }} = await import('/js/engine_v2/stages_v2.js');
        for (const {{ id }} of STAGES) {{
            if (Number(id.split('-')[0]) <= {through}) {{
                progress.recordStage(id, {{ stars: [true, true, true], cleared: true, time: 60 }}, 'normal');
            }}
        }}""")


def menu(g):
    clear_zones(g)
    g.js("progress.selectStage('2-5'); window.madOverlordGameV2.switchScreen('menu');")
    if g.page.locator('body.v2-mobile').count():
        g.page.click('#menu-stage-card-v2 .v2-mstage__pick')
    g.page.wait_for_selector('.v2-smap__stop.is-sel.is-cleared')
    g.wait(700)


def select(g):
    clear_zones(g, through=3)
    g.js("window.madOverlordGameV2.switchScreen('select');")
    g.page.wait_for_selector('.v2-charcard[data-char="mech"]')
    g.wait(700)


def lab(g):
    g.js("progress.selectCharacter('mech'); window.madOverlordGameV2.switchScreen('lab');")
    g.page.wait_for_selector('#parts-grid-v2 .v2-partcard')
    g.wait(700)


def battle(g):
    g.js("progress.selectCharacter('mech'); progress.selectStage('1-1');")
    g.battle(BUILDS['mech_missile'], wait_ms=5500)
    g.place_enemies()
    g.wait(1500)


def ultimate(g):
    battle(g)
    if not g.js("b.ultGauge = 1; return b.useSkill('head');"):
        raise RuntimeError('머리 필살기를 발동하지 못했습니다.')
    g.wait(600)
    g.page.wait_for_selector('.v2-ultcut', timeout=1000)


def hero(g):
    clear_zones(g)
    g.js("progress.selectCharacter('hero'); progress.selectStage('3-1');")
    g.battle(BUILDS['hero'], wait_ms=5500)
    g.place_enemies()
    g.wait(1500)


def result(g):
    g.js(f"""progress.selectCharacter('mech'); progress.selectStage('1-1');
        for (const id of {list(BUILDS['mech_laser'])}) {{ progress.owned.add(id); progress.levels[id] = 5; }}""")
    g.battle(BUILDS['mech_laser'])
    g.js('b.setAutoSkills(true); gameTime.speed = 4;')
    g.page.wait_for_selector('.v2-result', timeout=150000)
    if not g.page.locator('.v2-result.is-win').count():
        raise RuntimeError('전투가 패배로 끝났습니다.')
    g.wait(2200)


SCENES = (
    ('01_title', None),
    ('02_menu', menu),
    ('03_select', select),
    ('04_lab', lab),
    ('05_battle', battle),
    ('06_ultimate', ultimate),
    ('07_hero', hero),
    ('08_victory', result),
)


def capture_set(pw, base, out, size, touch, results):
    try:
        out.mkdir(parents=True, exist_ok=True)
        g = Game(pw, base, fresh=True, viewport=size, touch=touch)
    except Exception as e:
        for path in results:
            results[path] = f'촬영 준비 실패 ({type(e).__name__}) {str(e).splitlines()[0]}'
        return

    try:
        if touch:
            # 공용 Game은 화면 배율을 받지 않으므로 휴대폰용 페이지만 다시 만든다.
            g.page.close()
            g.page = g.browser.new_page(viewport={'width': size[0], 'height': size[1]},
                                        has_touch=True, is_mobile=True,
                                        device_scale_factor=math.ceil(1920 / size[0]))
        # 각 장면을 새 저장으로 시작하고 앱 출시판과 같이 시험 기능을 끈다.
        g.page.add_init_script('window.madOverlordModeSelect = true; window.madOverlordDevTools = false; localStorage.clear();')
        g.page.set_default_timeout(15000)
        for name, prepare in SCENES:
            path = out / f'{name}.png'
            try:
                open_game(g, title=prepare is None)
                if prepare:
                    prepare(g)
                g.page.screenshot(path=path, scale='device')
                results[path] = None
                print(f'저장 {path}', flush=True)
            except Exception as e:
                results[path] = f'{type(e).__name__} {str(e).splitlines()[0]}'
    finally:
        g.close()


def print_summary(sets):
    entries = [item for _, _, _, results in sets for item in results.items()]
    success = [str(path) for path, error in entries if error is None]
    failed = [f'{path} — {error}' for path, error in entries if error is not None]
    for label, items in (('성공', success), ('실패', failed)):
        print(f'{label} {len(items)}장', flush=True)
        for item in items:
            print(f'  {item}', flush=True)
    return bool(failed)


def main():
    parser = argparse.ArgumentParser(description='구글 플레이 등록용 게임 화면을 촬영합니다.')
    parser.add_argument('--out', type=Path, default=HERE / '_out', help='결과 폴더')
    parser.add_argument('--size', type=size_arg, default='1920x1080', help='PC 화면 크기')
    parser.add_argument('--phone', action='store_true', help='phone 하위 폴더에 휴대폰 화면도 저장')
    args = parser.parse_args()

    layouts = [(args.out, args.size, False)]
    if args.phone:
        layouts.append((args.out / 'phone', PHONE_SIZE, True))
    sets = [(out, size, touch, {out / f'{name}.png': '촬영하지 못했습니다.' for name, _ in SCENES})
            for out, size, touch in layouts]

    def timed_out():
        print('전체 시간 제한 10분을 넘겨 촬영을 중단합니다.', flush=True)
        print_summary(sets)
        os._exit(1)

    timeout = threading.Timer(600, timed_out)
    timeout.daemon = True
    timeout.start()
    try:
        httpd, base = start_server()
        try:
            with sync_playwright() as pw:
                for out, size, touch, results in sets:
                    capture_set(pw, base, out, size, touch, results)
        finally:
            httpd.shutdown()
            httpd.server_close()
    except Exception as e:
        print(f'촬영 도구 실행 실패 ({type(e).__name__}) {str(e).splitlines()[0]}', flush=True)
        print_summary(sets)
        return 1
    finally:
        timeout.cancel()
    return int(print_summary(sets))


if __name__ == '__main__':
    sys.exit(main())
