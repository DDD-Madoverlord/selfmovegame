# 등급 심사용 진행 영상을 로컬 게임에서 녹화한다 (D-175 · D-176 · 12-17 D-177부터 심사 범위는 출시 범위인 구역 1~4).
#   python tools/store/record_review_video.py --zones 1-4      구역 1~4 (스토리 인트로 · 꼭 담을 판 · 보스 판)
#   python tools/store/record_review_video.py --extras         난이도 · 스페셜맵 · 성장 창 · 상점 · 확률 정보
#   python tools/store/record_review_video.py --merge          위 두 부분을 review_launch.mp4 하나와 시간표 하나로 합침
# 심사용 묶음과 같은 상태(시험 기능 닫힘 + 잠금 해제만 열림)로 띄워 찍는다. 결과는 <out>/review_<부분>.mp4 와 _timeline.md / .json.
# 소리: 게임의 소리 출구(AudioContext)를 페이지 안에서 함께 녹음해 영상에 붙인다 (D-176). --no-audio 로 끔.
import argparse
import base64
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
# 보스 판 말고도 꼭 담을 판 (MD/등급분류_내용조사_20261216.md '영상에 꼭 담을 장면' + 마취 가스 판 6-4)
EXTRA = {1: ['1-6'], 3: ['3-3'], 4: ['4-8'], 5: ['5-7'], 6: ['6-4', '6-6'], 10: ['10-1']}
EXTRA_CAP = {'1-6': 90, '5-7': 110, '6-4': 110, '6-6': 110, '10-1': 90}   # 그 밖의 판은 150초까지
EXTRA_WANT = {'5-7': '자폭', '6-4': '마취', '6-6': '피의 폭발'}           # 이 글자가 화면에 뜬 것을 확인하면(40초 뒤부터) 그 판을 마침
PARTS = ['z1-4', 'extras']   # 구역 5~10은 심사 범위 밖 (D-177 — 심사용 묶음에서 열리지 않음)
# 게임 소리 함께 녹음: 소리 출구에 이어지는 선을 녹음용 출구에도 잇고, 1초마다 조각을 파이썬으로 넘김
AUDIO_TAP = """(() => {
    if (!window.MediaRecorder || !window.AudioNode) return;
    const orig = AudioNode.prototype.connect;
    let tapCtx = null, tap = null, seq = Promise.resolve();
    AudioNode.prototype.connect = function (dest, ...rest) {
        try {
            if (dest instanceof AudioDestinationNode && (!tapCtx || tapCtx === dest.context)) {
                if (!tap) {
                    tapCtx = dest.context;
                    tap = tapCtx.createMediaStreamDestination();
                    const rec = new MediaRecorder(tap.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 160000 });
                    rec.ondataavailable = e => {
                        if (!e.data.size) return;
                        const p = e.data.arrayBuffer();
                        seq = seq.then(async () => {
                            const u = new Uint8Array(await p);
                            let str = '';
                            for (let i = 0; i < u.length; i += 0x8000) str += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
                            await window.__recAudioChunk(btoa(str));
                        });
                    };
                    rec.onstart = () => window.__recAudioStart();
                    rec.start(1000);
                    window.__recAudioStop = () => new Promise(res => { rec.onstop = () => seq.then(res); rec.stop(); });
                }
                orig.call(this, tap);
            }
        } catch (e) { console.warn('소리 녹음 연결 실패', e); }
        return orig.call(this, dest, ...rest);
    };
})();"""
# 전투 화면에 뜨는 글자(상태 · 적의 기술 이름)를 모아 둠 — 시간표에 '화면에 뜬 글자'로 적음
LABEL_HOOK = """const { BattleEngine } = await import('/js/engine_v2/battle_v2.js');
    if (!window.__labels) {
        window.__labels = [];
        const o = BattleEngine.prototype.createDamagePopup;
        BattleEngine.prototype.createDamagePopup = function (x, y, d, ...r) {
            if (typeof d === 'string' && /[가-힣]/.test(d)) window.__labels.push(d);
            return o.call(this, x, y, d, ...r);
        };
    }"""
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

    def battle(self, cap, want=None, min_sec=40):
        """전투를 cap초까지 찍음. 돌려주는 값: (끝남, 이김, 화면에 뜬 글자 목록). want 글자가 뜬 것을 보면 min_sec 뒤부터는 그만 찍음"""
        self.js(LABEL_HOOK + ' window.__labels.length = 0;')
        start = time.time()
        end = start + cap
        auto_at = start + 8   # 처음 8초는 손대지 않고(자동 전진 · 평타), 그 뒤 AUTO를 켜서 스킬까지 보여 줌
        done = win = False
        self.stopped_on_want = False
        while time.time() < end:
            if auto_at and time.time() > auto_at:
                auto_at = None
                auto = self.page.locator('#screen-battle-v2 .v2-auto:not(.is-on)')
                if auto.count() and auto.first.is_visible():
                    auto.first.click()
            res = self.page.locator('.v2-result')
            if res.count():
                self.wait(4)
                text = res.first.inner_text().upper()
                done, win = True, not ('FAILED' in text or '실패' in text)   # 스페셜맵 결과 화면에는 COMPLETE 글자가 없어 '실패'가 없는지로 봄
                break
            if want and time.time() - start >= min_sec and self.js(f"return window.__labels.some(l => l.includes('{want}'));"):
                self.wait(5)
                self.stopped_on_want = True
                break
            self.wait(0.5)
        seen = self.js('return [...new Set(window.__labels.map(l => l.replace(/^[^가-힣A-Za-z]+/, "").trim()))].slice(0, 8);')
        return done, win, seen

    def fight(self, sid, cap, title=None, want=None):
        """판 하나: 시작 표시 → 전투 → 끝 표시. 이겼는지 돌려줌"""
        name = self.js(f"const {{ stageById }} = await import('/js/engine_v2/stages_v2.js'); const s = stageById('{sid}'); return (s && s.name) || '';")
        self.js(f"progress.selectStage('{sid}'); window.madOverlordGameV2.switchScreen('battle');")
        self.mark(title or f"{sid} {'보스 판 ' if sid.endswith('-B') else ''}전투", name)
        return self.end_fight(sid, cap, want)

    def end_fight(self, label, cap, want=None):
        done, win, seen = self.battle(cap, want)
        note = ('결과 화면 — 클리어' if win else '결과 화면 — 패배') if done else '꼭 담을 장면을 확인한 뒤 여기까지 찍음' if self.stopped_on_want else f'{cap}초까지 찍음'
        if seen:
            note += ' · 화면에 뜬 글자: ' + ', '.join(seen)
        self.mark(f'{label} 전투 끝', note)
        self.to_menu()
        return done and win

    def equip(self, build, lv, grade, top=False):
        """파츠 네 부위를 끼고 성장 값을 맞춤. 옵션은 등급대로 붙는 고정 옵션(D-200). top이면 스킬 Lv5 · 전술 모듈 2개(Lv3)까지 — 모두 게임 안에서 키울 수 있는 값"""
        head, body, arm, leg = BUILDS[build]
        self.js(f"""const ids = ['{arm}', '{head}', '{body}', '{leg}'];
            ids.forEach(id => {{ progress.owned.add(id); progress.levels[id] = {lv}; if ('{grade}') progress.grades[id] = '{grade}'; progress.ensureGradeOptions(id); }});
            const {{ PART_SKILL }} = await import('/js/engine_v2/skills_v2.js');
            ids.forEach(id => {{ if (PART_SKILL[id]) progress.skillLevels[PART_SKILL[id]] = {5 if top else 1}; }});
            const mods = {['orbital', 'repair'] if top else []};
            progress.modules.owned = mods.slice(); progress.modules.equipped = mods.slice(); mods.forEach(m => {{ progress.modules.levels[m] = 3; }});
            gameState.equippedParts = {{ head: '{head}', body: '{body}', arm: '{arm}', leg: '{leg}' }}; progress.save(); gameState.notify();""")

    def to_menu(self):
        self.js("window.madOverlordGameV2.switchScreen('menu');")
        self.wait(1.5)


def zone_scenes(r, page, zones, cap, smoke):
    first = zones[0] == 1
    if first:   # 1-1: 처음 하는 사람이 보는 그대로 (인트로 → 첫 전투)
        page.click('#btn-to-battle-v2')
        r.mark('구역 1 스토리 인트로', '모션 코믹')
        r.intro()
        r.mark('1-1 전투', '기본 장비 · 자동 진행')
        r.end_fight('1-1', 20 if smoke else 120)
    if max(zones) > 4:
        raise SystemExit('구역 5~10은 심사 범위 밖이라 심사용 묶음에서 열리지 않습니다 (D-177)')
    review_mode(r, False)
    for z in zones:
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
        #   구역 1: 기본 Lv5 · 구역 2~4: 레어 Lv7
        #   구역 5~10: 일반 판은 레전더리 Lv10(적의 기술이 화면에 나오게), 보스 판은 윗단계 세트 + 레전더리 Lv14 · 스킬 Lv5 · 옵션 8개 · 전술 모듈 2개
        strong = z >= 5
        base = ZONE_BUILD[z]
        up = base + '_up' if base + '_up' in BUILDS else base
        if strong:
            r.equip(base, 10, 'legendary')
        else:
            r.equip(base, *((5, '') if z == 1 else (7, 'rare')))
        for sid in [] if smoke else EXTRA.get(z, []):
            r.fight(sid, EXTRA_CAP.get(sid, min(cap, 150)), want=EXTRA_WANT.get(sid))
        if strong:
            r.equip(up, 14, 'legendary', top=True)
        boss = f'{z}-B'
        won = r.fight(boss, 20 if smoke else cap)
        if strong and not won and not smoke:   # 졌으면 한 번 더 (연패 보정이 붙음 — 게임의 원래 기능)
            r.fight(boss, cap, title=f'{boss} 보스 판 다시 도전')
        if smoke:
            break


def review_mode(r, second):
    r.js(TAP5)
    r.mark('심사 모드 1단계', '메뉴 왼쪽 위 아이콘 5번 — 구역 1~4 전체 · 하드 · 헬 해제')
    r.wait(3)
    if second:
        r.js(TAP5)
        r.mark('심사 모드 2단계', '다시 5번 — 캐릭터 4명 · 그 파츠 모두 최고 성장 (저장 안 됨)')
        r.wait(3)


def extra_scenes(r, page, smoke):
    """본편 밖의 것: 캐릭터 선택 · 난이도 · 스페셜맵 세 가지 · 성장 창 · 방치 보상 · 계정 · 연구소 · 상점 · 확률 정보"""
    review_mode(r, True)
    r.js("window.madOverlordGameV2.switchScreen('select');")
    r.mark('캐릭터 선택', '캐릭터 4명')
    r.wait(4)
    page.mouse.move(VIEW[0] // 2, VIEW[1] // 2)
    page.mouse.wheel(0, 500)
    r.wait(4)
    r.to_menu()
    # 난이도: 같은 판에 적 수치와 엘리트 효과가 붙음
    r.equip('chimera_a', 14, 'legendary', top=True)
    for diff, sid, name in [('hard', '1-5', '하드'), ('hell', '2-5', '헬')]:
        r.js(f"window.madOverlordGameV2.menuController.selectDifficulty('{diff}');")
        if r.js('return progress.difficulty;') != diff:
            raise RuntimeError(f'난이도 {diff}를 고르지 못함')
        r.js("window.madOverlordGameV2.menuController.openStages(true);")
        r.mark(f'난이도 {name} 선택', '스테이지 선택 창')
        r.wait(2.5)
        r.js("window.madOverlordGameV2.menuController.openStages(false);")
        r.fight(sid, 15 if smoke else 50, title=f'{name} 난이도 {sid} 전투')
        if smoke:
            break
    r.js("window.madOverlordGameV2.menuController.selectDifficulty('normal');")
    # SPECIAL MAP: 보스 러시 · 파괴 작전 · 오버로드의 탑
    for sel, name, note, limit in [('button[data-mode="boss"]', '보스 러시', '본편 보스와 다시 싸움', 120),
                                   ('button[data-mode="smash"]', '파괴 작전', '제한 시간 동안 물체 부수기', 100),
                                   ('button[data-act="startTower"]', '오버로드의 탑', '층마다 강해지는 적', 100)]:
        r.js("const mc = window.madOverlordGameV2.menuController; mc.setMap('special'); mc.openStages(true);")
        r.mark(f'SPECIAL MAP — {name}', note)
        r.wait(3)
        btn = page.locator(f'#menu-special-v2 {sel}')
        if not (btn.count() and btn.first.is_enabled()):
            raise RuntimeError(f'{name} 단추를 누를 수 없음')
        btn.first.click()
        page.wait_for_selector('#screen-battle-v2.active', timeout=10000)
        r.end_fight(name, 15 if smoke else limit)
        if smoke:
            break
    r.js("const mc = window.madOverlordGameV2.menuController; mc.setMap('story'); mc.openStages(false);")
    # 성장 창의 탭들
    r.js("const { openGrowthPanel } = await import('/js/ui_v2/growthUi_v2.js'); openGrowthPanel('coop');")
    page.wait_for_selector('.v2-growth__tabs', timeout=10000)
    for tab, name, note in [('coop', '협력 출격', '자신의 다른 캐릭터를 부르는 1인 기능'), ('modules', '전술 모듈', ''),
                            ('dispatch', '파견', '3시간 뒤 보상'), ('research', '계정 연구', ''), ('skins', '외형', ''), ('pets', '펫', '')]:
        b = page.locator(f'.v2-growth__tabs [data-tab="{tab}"]')
        if not (b.count() and b.first.is_enabled()):
            r.mark(f'{name} 탭', '이 상태에서는 잠겨 있어 열지 못함')
            continue
        b.first.click()
        r.mark(f'{name} 탭', note)
        r.wait(2.5)
        page.mouse.move(VIEW[0] // 2, VIEW[1] // 2 + 60)
        page.mouse.wheel(0, 400)
        r.wait(2.5)
    r.js("const { closeGrowthPanel } = await import('/js/ui_v2/growthUi_v2.js'); closeGrowthPanel();")
    r.wait(1)
    r.js("const { openOfflineReward } = await import('/js/ui_v2/offlineRewardUi_v2.js'); openOfflineReward();")
    if page.locator('.v2-offline').count():   # 1-1을 깬 기록이 있어야 열림 — 새 저장에서는 안 열려 건너뜀
        r.mark('방치 보상', '접속하지 않은 동안 쌓인 보상')
        r.wait(4)
        page.locator('.v2-offline [data-close]').first.click()
        r.wait(1)
    r.js("const { openAccount } = await import('/js/ui_v2/account_v2.js'); openAccount();")
    r.mark('계정 화면', '게스트 · 구글 계정 연동은 준비 중')
    r.wait(4)
    r.js("const { closeAccount } = await import('/js/ui_v2/account_v2.js'); closeAccount();")
    r.wait(1)
    r.js("gameState.resetCartToEquipped(); window.madOverlordGameV2.switchScreen('lab');")   # 메뉴의 연구소 단추와 같게 — 지금 장착한 파츠에서 시작
    r.mark('연구소', '파츠 장착 · 강화')
    r.wait(3.5)
    # 파츠 하나를 고르면 그 파츠에 정해진 옵션이 보임 (D-200 — 얻기 전에도 보임)
    page.locator('#parts-grid-v2 .v2-partcard').first.click()
    r.mark('연구소 — 파츠 고르기', '파츠마다 정해진 옵션 표시 (무작위 아님)')
    r.wait(4)
    r.to_menu()
    r.js("const { openShop } = await import('/js/ui_v2/shop_v2.js'); openShop('menu');")
    page.wait_for_selector('.v2-shop', timeout=10000)
    r.mark('상점', "상품 5종과 가격 — 이 파일에서는 모든 구매 단추가 '결제 준비 중'")
    r.wait(4)
    page.mouse.move(VIEW[0] // 2, VIEW[1] // 2)
    page.mouse.wheel(0, 600)
    r.wait(4)
    page.keyboard.press('Escape')
    r.wait(1)
    r.js("const { openSettings } = await import('/js/ui_v2/settingsPanel_v2.js'); openSettings();")
    r.mark('설정', '소리 · 화면 · 정보')
    r.wait(3)
    page.locator('.v2-settings [data-act="prob"]').scroll_into_view_if_needed()
    r.wait(1)
    page.click('.v2-settings [data-act="prob"]')
    r.mark('확률 정보', '파츠 옵션 · 파견 보상은 확정 · 판 클리어 보상의 확률 표시')
    r.wait(4)
    page.mouse.wheel(0, 700)
    r.wait(4)


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def write_timeline(out, tag, final, marks, title, sound):
    lines = [f'# 심사용 진행 영상 시간 정보 — {title}', '',
             f'- 파일: `{final.name}` ({final.stat().st_size / 1048576:.1f} MB · {fmt(duration(final))}) · 화면 {VIEW[0] * SCALE}×{VIEW[1] * SCALE} · 소리 {"있음(게임 소리)" if sound else "없음"}',
             '- 심사용 묶음과 같은 상태(시험 기능 닫힘 · 잠금 해제만 열림)로 개발 PC에서 녹화', '', '| 시각 | 장면 | 설명 |', '| --- | --- | --- |']
    lines += [f'| {fmt(t)} | {a} | {b} |' for t, a, b in marks]
    (out / f'review_{tag}_timeline.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    (out / f'review_{tag}_timeline.json').write_text(json.dumps([{'t': round(t, 1), 'title': a, 'note': b} for t, a, b in marks], ensure_ascii=False, indent=1), encoding='utf-8')


def fmt(t):
    return f'{int(t // 60):02d}:{int(t % 60):02d}'


def run(out, part, zones, cap, smoke, audio=True):
    httpd, base = start_server()
    tag = part + ('_smoke' if smoke else '')
    vid_dir = out / f'_raw_{tag}'
    vid_dir.mkdir(parents=True, exist_ok=True)
    snd = vid_dir / 'audio.webm'
    snd_info = {}
    with sync_playwright() as pw, open(snd, 'wb') as snd_file:
        browser = pw.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required', '--mute-audio'])
        ctx = browser.new_context(viewport={'width': VIEW[0], 'height': VIEW[1]}, device_scale_factor=SCALE, has_touch=True, is_mobile=True,
                                  record_video_dir=str(vid_dir), record_video_size={'width': VIEW[0] * SCALE, 'height': VIEW[1] * SCALE})
        page = ctx.new_page()
        t0 = time.time()
        # 심사용 묶음과 같은 상태: 시험 기능은 닫고(개발 PC라 열리는 것을 막음) 잠금 해제만 엶
        page.add_init_script('window.madOverlordDevTools = false; window.madOverlordReview = true; window.madOverlordNoPerfHint = true;')
        # 웹판에만 뜨는 안내(전체 화면 단추 · 화면 회전 안내)는 앱에 없으므로 숨김
        page.add_init_script("document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.v2-mobile-web { display: none !important; }'; document.head.appendChild(st); });")
        if audio:
            page.expose_function('__recAudioChunk', lambda b64: snd_file.write(base64.b64decode(b64)) and None)
            page.expose_function('__recAudioStart', lambda: snd_info.setdefault('start', time.time() - t0) and None)
            page.add_init_script(AUDIO_TAP)
        r = Rec(page, t0)
        page.goto(f'{base}/index.html?mode=select')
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
        if part == 'extras':
            extra_scenes(r, page, smoke)
        else:
            zone_scenes(r, page, zones, cap, smoke)
        r.mark('끝')
        if audio:
            page.evaluate('() => window.__recAudioStop ? window.__recAudioStop() : null')
            snd_info['stop'] = time.time() - t0
        video = page.video
        ctx.close()
        browser.close()
        raw = Path(video.path())
    httpd.shutdown()
    ff = shutil.which('ffmpeg')
    if not ff:
        raise SystemExit('ffmpeg가 필요합니다')
    mp4 = out / f'review_{tag}.mp4'
    sound = audio and 'start' in snd_info and snd.stat().st_size > 1000
    vcodec = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', '25']
    acodec = ['-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2']
    if sound:
        # 소리는 게임의 소리 장치가 켜진 때(snd_info['start'])부터라, 그만큼 늦춰 붙이고 앞은 무음으로 채움
        print(f"소리: 영상 {snd_info['start']:.2f}초부터 {snd_info['stop']:.2f}초까지 녹음 ({snd.stat().st_size / 1048576:.1f} MB)", flush=True)
        cmd = [ff, '-y', '-loglevel', 'error', '-i', str(raw), '-itsoffset', f"{snd_info['start']:.3f}", '-i', str(snd), '-map', '0:v', '-map', '1:a',
               *vcodec, *acodec, '-af', 'aresample=async=1:first_pts=0', '-movflags', '+faststart', str(mp4)]
    else:   # 소리를 못 받았어도 합칠 수 있게 무음 줄을 넣음
        cmd = [ff, '-y', '-loglevel', 'error', '-i', str(raw), '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-map', '0:v', '-map', '1:a',
               *vcodec, *acodec, '-shortest', '-movflags', '+faststart', str(mp4)]
    subprocess.run(cmd, check=True)
    title = '추가 모드 · 메뉴' if part == 'extras' else f'구역 {zones[0]}~{zones[-1]}'
    write_timeline(out, tag, mp4, r.marks, title, sound)
    print('영상:', mp4, '· 소리', '있음' if sound else '없음')


def merge(out):
    """두 부분을 다시 인코딩 없이 이어 붙이고, 시간표도 앞 부분 길이만큼 밀어 하나로"""
    ff = shutil.which('ffmpeg')
    files = [out / f'review_{p}.mp4' for p in PARTS]
    missing = [f.name for f in files if not f.exists()]
    if missing:
        raise SystemExit('먼저 찍어야 하는 부분: ' + ', '.join(missing))
    lst = out / '_concat.txt'
    lst.write_text(''.join(f"file '{f.as_posix()}'\n" for f in files), encoding='utf-8')
    full = out / 'review_launch.mp4'
    subprocess.run([ff, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', '-movflags', '+faststart', str(full)], check=True)
    lst.unlink()
    marks, offset = [], 0.0
    names = {'z1-4': '1부 · 구역 1~4', 'extras': '2부 · 추가 모드와 메뉴'}
    for p, f in zip(PARTS, files):
        marks.append((offset, f'【{names[p]}】', f'`{f.name}`와 같은 내용'))
        for m in json.loads((out / f'review_{p}_timeline.json').read_text(encoding='utf-8')):
            marks.append((offset + m['t'], m['title'], m['note']))
        offset += duration(f)
    write_timeline(out, 'launch', full, marks, '출시 범위 (구역 1~4 + 추가 모드)', True)
    print('합친 영상:', full, fmt(duration(full)))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=str(HERE / '_out' / 'review'))
    ap.add_argument('--zones', default='1-4')
    ap.add_argument('--extras', action='store_true', help='난이도 · 스페셜맵 · 성장 창 · 상점 · 확률 정보 부분')
    ap.add_argument('--merge', action='store_true', help='찍어 둔 두 부분을 영상 하나와 시간표 하나로 합침')
    ap.add_argument('--cap', type=int, default=320, help='보스 판 하나를 찍는 최대 초')
    ap.add_argument('--smoke', action='store_true', help='짧게 (동작 확인용)')
    ap.add_argument('--no-audio', action='store_true', help='소리를 함께 녹음하지 않음')
    a = ap.parse_args()
    if a.merge:
        merge(Path(a.out))
    else:
        lo, hi = (int(x) for x in a.zones.split('-'))
        run(Path(a.out), 'extras' if a.extras else f'z{lo}-{hi}', list(range(lo, hi + 1)), a.cap, a.smoke, not a.no_audio)
