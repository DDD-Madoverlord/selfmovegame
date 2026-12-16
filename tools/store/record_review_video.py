# 등급 심사용 진행 영상을 로컬 게임에서 녹화한다 (D-175).
#   python tools/store/record_review_video.py --out tools/store/_out/review --zones 1-4
#   python tools/store/record_review_video.py --out tools/store/_out/review --zones 5-10   (공개 예정 구역 — 심사 모드 2단계)
# 심사용 묶음과 같은 상태(시험 기능 닫힘 + 잠금 해제만 열림)로 띄우고, 구역마다 스토리 인트로 → 보스 판을 찍는다.
# 영상(webm → mp4)과 함께 '시간 정보'(장면이 나오는 시각) 표를 <out>/review_z<범위>_timeline.md 로 쓴다. 소리는 녹음되지 않는다.
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tests'))
from balance_sim import BUILDS  # noqa: E402
from common import IMPORTS, start_server  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

VIEW = (1280, 576)     # 휴대폰 가로 화면(20:9). 화면 녹화는 CSS 크기로만 찍히므로 배율 없이 이 크기 그대로
SCALE = 1
TAP5 = "const e = document.querySelector('.v2-brand__emblem'); for (let i = 0; i < 5; i++) e.click();"
# 구역의 주인공으로 보스까지 보여 주려고 세트 조합을 씀 (자유 조합은 그 성장으로 보스를 못 깨는 구역이 있음 — MD/밸런스_기록.md)
EXTRA = {3: ['3-3'], 4: ['4-8'], 6: ['6-6']}   # 보스 판 말고도 꼭 담을 판 (MD/등급분류_내용조사_20261216.md '영상에 꼭 담을 장면')
ZONE_BUILD = {1: 'mech_free', 2: 'kaiju_a', 3: 'hero_a', 4: 'chimera_a', 5: 'diver', 6: 'saint', 7: 'doll', 8: 'frost', 9: 'architect', 10: 'broadcaster'}
INTRO = "const S = await import('/js/ui_v2/storyIntro_v2.js'); const c = S.currentIntro();"


class Rec:
    def __init__(self, page, t0):
        self.page, self.t0, self.marks = page, t0, []

    def mark(self, title, note=''):
        t = time.time() - self.t0
        self.marks.append((t, title, note))
        print(f'{int(t // 60):02d}:{int(t % 60):02d} {title} {note}', flush=True)

    def js(self, code):
        return self.page.evaluate(f'async () => {{ {IMPORTS} {code} }}')

    def wait(self, sec):
        self.page.wait_for_timeout(int(sec * 1000))

    def tap(self, x=None, y=None):
        self.page.touchscreen.tap(x if x is not None else VIEW[0] // 2, y if y is not None else VIEW[1] // 2)

    def intro(self, read=1.6, limit=150):
        """스토리 인트로를 한 장면씩: 글자가 다 나오면 잠깐 읽을 시간을 두고 다음으로"""
        end = time.time() + limit
        started = False
        for _ in range(100):   # 첫 쪽 그림을 받을 때까지
            if self.js(INTRO + 'return !!c && c.i >= 0;'):
                started = True
                break
            self.wait(0.1)
        while time.time() < end and self.js(INTRO + 'return !!c;'):
            for _ in range(80):   # 이번 장면 글자가 다 나올 때까지 (최대 8초)
                if not self.js(INTRO + 'return !c || c.busy();'):
                    break
                self.wait(0.1)
            self.wait(read)
            if self.js(INTRO + 'return !!c;'):
                self.tap()
            self.wait(0.5)
        return started

    def battle(self, cap):
        """전투를 cap초까지 찍음. 결과 화면이 나오면 True"""
        end = time.time() + cap
        auto_at = time.time() + 8   # 처음 8초는 손대지 않고(자동 전진 · 평타), 그 뒤 AUTO를 켜서 스킬까지 보여 줌
        while time.time() < end:
            if auto_at and time.time() > auto_at:
                auto_at = None
                auto = self.page.locator('#screen-battle-v2 .v2-auto:not(.is-on)')
                if auto.count() and auto.first.is_visible():
                    auto.first.click()
            if self.page.locator('.v2-result').count():
                self.wait(4)
                return True
            self.wait(0.5)
        return False

    def to_menu(self):
        self.js("window.madOverlordGameV2.switchScreen('menu');")
        self.wait(1.5)


def run(out, zones, cap, smoke, tail=False):
    httpd, base = start_server()
    vid_dir = out / '_raw'
    vid_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])
        ctx = browser.new_context(viewport={'width': VIEW[0], 'height': VIEW[1]}, device_scale_factor=SCALE, has_touch=True, is_mobile=True,
                                  record_video_dir=str(vid_dir), record_video_size={'width': VIEW[0] * SCALE, 'height': VIEW[1] * SCALE})
        page = ctx.new_page()
        # 심사용 묶음과 같은 상태: 시험 기능은 닫고(개발 PC라 열리는 것을 막음) 잠금 해제만 엶
        page.add_init_script('window.madOverlordDevTools = false; window.madOverlordReview = true; window.madOverlordNoPerfHint = true;')
        # 웹판에만 뜨는 안내(전체 화면 단추 · 화면 회전 안내)는 앱에 없으므로 숨김
        page.add_init_script("document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.v2-mobile-web { display: none !important; }'; document.head.appendChild(st); });")
        t0 = time.time()
        r = Rec(page, t0)
        page.goto(f'{base}/index.html')
        page.click('#btn-select-v2')
        r.mark('게임 시작', '제작 로고 → 시작 화면')
        page.wait_for_selector('.v2-title', timeout=30000)
        page.wait_for_selector('.v2-logo-intro', state='hidden', timeout=30000)
        r.wait(2.5)
        r.tap()
        r.wait(1.2)
        r.mark('첫 실행 동의 창', '이용약관 · 개인정보 처리방침 동의')
        page.check('.v2-title__consent [data-agree="0"]')
        page.check('.v2-title__consent [data-agree="1"]')
        r.wait(1.5)
        page.click('.v2-title__consent [data-act=agree]')
        page.wait_for_selector('#screen-menu-v2.active', timeout=30000)
        page.wait_for_selector('.v2-loading', state='detached', timeout=30000)
        r.mark('메인 화면')
        r.wait(3)
        first = zones[0] == 1 and not tail
        if first:   # 1-1: 처음 하는 사람이 보는 그대로 (인트로 → 첫 전투)
            page.click('#btn-to-battle-v2')
            r.mark('구역 1 스토리 인트로', '모션 코믹')
            r.intro()
            r.mark('1-1 전투', '기본 장비 · 자동 진행')
            r.battle(20 if smoke else 120)
            r.to_menu()
        # 심사 모드: 메뉴 왼쪽 위 아이콘 5번 (구역 5 이상은 한 번 더)
        r.js(TAP5)
        r.mark('심사 모드 1단계', '메뉴 왼쪽 위 아이콘 5번 — 공개 범위 전체 해제')
        r.wait(3)
        if max(zones) > 4:
            r.js(TAP5)
            r.mark('심사 모드 2단계', '다시 5번 — 공개 예정 구역 · 캐릭터 · 파츠까지 해제')
            r.wait(3)
        for z in ([] if tail else zones):
            if not (first and z == 1):
                # 휴대폰 화면 그대로: 스테이지 선택 창(지도)을 열고 그 구역 첫 판을 고른 뒤 ▶ STORY
                r.js(f"progress.selectStage('{z}-1'); const mc = window.madOverlordGameV2.menuController; mc.updateDisplay(); mc.openStages(true);")
                r.mark(f'구역 {z} 스테이지 선택', '지도')
                r.wait(2.5)
                btn = page.locator('#btn-story-intro-v2')
                if not (btn.count() and btn.is_visible()):
                    raise RuntimeError(f'구역 {z}: ▶ STORY 단추가 안 보임')
                btn.click()
                r.mark(f'구역 {z} 스토리 인트로', '모션 코믹')
                if not r.intro():
                    raise RuntimeError(f'구역 {z}: 스토리 인트로가 시작되지 않음')
                r.wait(1)
                r.js("window.madOverlordGameV2.menuController.openStages(false);")
                r.wait(0.5)
            # 그 구역의 캐릭터로 바꿔 끼고(구역 N = 캐릭터 N), 보스까지 보여 주려고 성장 값을 올림 (영상용 — 게임 안에서 키울 수 있는 값)
            # 구역 2~4: 레어 Lv7. 공개 예정 구역 5~10: 윗단계 세트 + 레전더리 Lv14 · 스킬 Lv5 · 옵션 8개 · 전술 모듈 1개
            #   (구역 5~10은 Lv7~10으로는 보스를 만나기 전에 져서 9-B만 보스가 찍혔음)
            strong = z >= 5
            build = ZONE_BUILD[z] + '_up' if strong and ZONE_BUILD[z] + '_up' in BUILDS else ZONE_BUILD[z]
            head, body, arm, leg = BUILDS[build]
            lv, grade = (5, '') if z == 1 else (7, 'rare') if z <= 4 else (14, 'legendary')
            opts = ['siege', 'swift'] * 4 if strong else []
            r.js(f"""const ids = ['{arm}', '{head}', '{body}', '{leg}'], opts = {opts};
                ids.forEach(id => {{ progress.owned.add(id); progress.levels[id] = {lv}; if ('{grade}') progress.grades[id] = '{grade}'; }});
                if (opts.length) {{
                    ids.forEach(id => {{ progress.options[id] = []; }});
                    opts.forEach((o, i) => progress.options[ids[i % 4]].push(o));
                    const {{ PART_SKILL }} = await import('/js/engine_v2/skills_v2.js');
                    ids.forEach(id => {{ if (PART_SKILL[id]) progress.skillLevels[PART_SKILL[id]] = 5; }});
                    progress.modules.owned = ['orbital']; progress.modules.equipped = ['orbital'];
                }}
                gameState.equippedParts = {{ head: '{head}', body: '{body}', arm: '{arm}', leg: '{leg}' }}; progress.save(); gameState.notify();""")
            for sid in ([] if smoke else EXTRA.get(z, [])) + [f'{z}-B']:
                boss = sid.endswith('-B')
                name = r.js(f"const {{ stageById }} = await import('/js/engine_v2/stages_v2.js'); const s = stageById('{sid}'); return s.name || '';")
                r.js(f"progress.selectStage('{sid}'); window.madOverlordGameV2.switchScreen('battle');")
                r.mark(f"{sid} {'보스 판 ' if boss else ''}전투", name)
                limit = 20 if smoke else cap if boss else min(cap, 150)
                done = r.battle(limit)
                r.mark(f'{sid} 전투 끝', '결과 화면' if done else f'{limit}초까지만 찍음')
                r.to_menu()
            if smoke:
                break
        if not smoke:
            r.js("window.madOverlordGameV2.switchScreen('lab');")
            r.mark('연구소', '파츠 장착 · 강화')
            r.wait(6)
            r.to_menu()
            r.js("const { openShop } = await import('/js/ui_v2/shop_v2.js'); openShop('menu');")
            page.wait_for_selector('.v2-shop', timeout=10000)
            r.mark('상점', "모든 상품 '결제 준비 중' — 실제 결제 없음")
            r.wait(4)
            page.mouse.move(VIEW[0] // 2, VIEW[1] // 2)
            page.mouse.wheel(0, 600)
            r.wait(4)
            page.keyboard.press('Escape')
            r.wait(1)
            r.js("const { openSettings } = await import('/js/ui_v2/settingsPanel_v2.js'); openSettings();")
            r.wait(1)
            page.locator('.v2-settings [data-act="prob"]').scroll_into_view_if_needed()
            r.wait(1)
            page.click('.v2-settings [data-act="prob"]')
            r.mark('확률 정보', '파츠 옵션 · 등급 · 드랍 확률 표시')
            r.wait(4)
            page.mouse.wheel(0, 700)
            r.wait(4)
        r.mark('끝')
        video = page.video
        ctx.close()
        browser.close()
        raw = Path(video.path())
    httpd.shutdown()
    tag = f'z{zones[0]}-{zones[-1]}' + ('_smoke' if smoke else '_tail' if tail else '')
    mp4 = out / f'review_{tag}.mp4'
    ff = shutil.which('ffmpeg')
    if ff:
        subprocess.run([ff, '-y', '-loglevel', 'error', '-i', str(raw), '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(mp4)], check=True)
        final = mp4
    else:
        final = out / f'review_{tag}.webm'
        shutil.copy2(raw, final)
    lines = [f'# 심사용 진행 영상 시간 정보 — 구역 {zones[0]}~{zones[-1]}', '', f'- 파일: `{final.name}` ({final.stat().st_size / 1048576:.1f} MB) · 화면 {VIEW[0] * SCALE}×{VIEW[1] * SCALE} · 소리 없음',
             '- 심사용 묶음과 같은 상태(시험 기능 닫힘 · 잠금 해제만 열림)로 개발 PC에서 녹화', '', '| 시각 | 장면 | 설명 |', '| --- | --- | --- |']
    lines += [f'| {int(t // 60):02d}:{int(t % 60):02d} | {title} | {note} |' for t, title, note in r.marks]
    (out / f'review_{tag}_timeline.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    (out / f'review_{tag}_timeline.json').write_text(json.dumps([{'t': round(t, 1), 'title': a, 'note': b} for t, a, b in r.marks], ensure_ascii=False, indent=1), encoding='utf-8')
    print('영상:', final)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=str(HERE / '_out' / 'review'))
    ap.add_argument('--zones', default='1-4')
    ap.add_argument('--cap', type=int, default=320, help='보스 판 하나를 찍는 최대 초')
    ap.add_argument('--smoke', action='store_true', help='짧게 한 구역만 (동작 확인용)')
    ap.add_argument('--tail', action='store_true', help='전투 없이 끝 장면(연구소 · 상점 · 확률 정보)만 (동작 확인용)')
    a = ap.parse_args()
    lo, hi = (int(x) for x in a.zones.split('-'))
    run(Path(a.out), list(range(lo, hi + 1)), a.cap, a.smoke, a.tail)
