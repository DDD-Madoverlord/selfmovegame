"""앱 밖에 둔 파일 (D-162, 2026-12-13 — 앱 용량 100MB 아래): 앱판은 구역 배경음 · 스토리 인트로 2~10을 서버에서 받음
(js/engine_v2/remoteAssets_v2.js). 브라우저에서는 window.madOverlordRemote 목록과 네이티브 RemoteFiles를 흉내 내서 봄 —
목록이 없으면(웹판 · 개발 서버) 지금처럼 경로 그대로 · 구역 곡을 받는 동안 battle 곡 → 다 받으면 구역 곡 ·
못 받으면 battle 그대로 · 인트로는 컷을 받은 주소로 틀고, 못 받으면 건너뜀(본 것으로 기록 안 함) · 뒤에서 하나씩 미리 받기.
네이티브(RemoteFilesPlugin.java)와 빌드(app/build_www.py)는 에뮬레이터에서 따로 확인 (MD/작업기록.md 12-13)."""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'app'))
import build_www  # noqa: E402

R = "const RA = await import('/js/engine_v2/remoteAssets_v2.js'); const S = await import('/js/ui_v2/storyIntro_v2.js');"
# 네이티브 RemoteFiles 흉내: 실제로 받아 보고(없으면 실패) 크기 확인, 받은 경로 = 주소 + '#got' (받은 주소로 쓰였는지 보려고)
MOCK = """
    window.__rf = { calls: [], delay: 0, fail: new Set() };
    window.Capacitor = { convertFileSrc: p => p, Plugins: { RemoteFiles: { get: async o => {
        window.__rf.calls.push(o.path);
        await new Promise(r => setTimeout(r, window.__rf.delay));
        if (window.__rf.fail.has(o.path)) throw new Error('offline');
        const res = await fetch(o.url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const n = (await res.arrayBuffer()).byteLength;
        if (o.size >= 0 && n !== o.size) throw new Error('size');
        return { path: o.url + '#got' };
    } } } };
"""


def run(ctx):
    # ---- 빌드: 앱 밖에 둘 경로 · 주소 규칙 ----
    far = ['assets/audio/bgm/zone/igyou.ogg', 'assets/sprites/intro/st2/A.webp', 'assets/sprites/intro/st10/C.webp']
    near = ['assets/audio/bgm/battle.ogg', 'assets/sprites/intro/st1/A.webp', 'assets/sprites/intro/face_victor.webp']
    ok = all(p.startswith(build_www.REMOTE) for p in far) and not any(p.startswith(build_www.REMOTE) for p in near)
    ctx.check(ok, '빌드: 구역 배경음 · 인트로 2~10만 앱 밖 (구역 1 컷 · 얼굴 · 기본 배경음은 앱에)')
    argv = sys.argv
    try:
        got = []
        for args in (['--assets', 'https://cdn.example.com/mo'], ['--feed', 'https://nas.example.com/madoverlord/latest.json'],
                     ['--feed', ''], ['--config', os.path.join(ROOT, 'app', '_none.json')]):
            sys.argv = ['build_www.py'] + args
            got.append(build_www.remote_base())
        sys.argv = ['build_www.py', '--assets', 'http://nas.example.com/']
        try:
            build_www.remote_base()
            bad = False
        except SystemExit:
            bad = True
    finally:
        sys.argv = argv
    ctx.check(got == ['https://cdn.example.com/mo/', 'https://nas.example.com/madoverlord/', None, None] and bad,
              '빌드: 주소 = --assets > 업데이트 주소 폴더, 없으면 모두 앱에 · HTTPS만', f'{got} http거절={bad}')
    ctx.check(build_www.rule_for('assets/sprites/rig/enemy/x/walk.webp')[0] == 'img' and build_www.rule_for('assets/audio/bgm/zone/a.ogg')[0] == 'media'
              and build_www.rule_for('assets/audio/sfx/ui_click.ogg')[0] is None and build_www.rule_for('js/main_v2.js')[0] is None,
              '빌드: 다시 압축 규칙 (적 시트 · 배경음 O, 효과음 · 코드 X)')

    g = ctx.game(fresh=True)
    g.enter_v2()
    g.wait(4500)   # 메인 화면 4초 뒤 미리 받기(main_v2.js)가 목록 없이 한 번 지나가게 — 아래에서 목록을 넣은 뒤 혼자 받지 않음

    # ---- 목록이 없으면(웹판 · 개발 서버) 지금처럼 경로 그대로 ----
    st = g.js(R + "const p = 'assets/audio/bgm/zone/igyou.ogg'; return { far: RA.isRemote(p), cached: RA.cachedUrl(p), url: await RA.remoteUrl(p) };")
    ctx.check(st == {'far': False, 'cached': 'assets/audio/bgm/zone/igyou.ogg', 'url': 'assets/audio/bgm/zone/igyou.ogg'}, '목록 없음: 경로 그대로', str(st))

    has_zone = os.path.exists(os.path.join(ROOT, 'assets', 'audio', 'bgm', 'zone', 'igyou.ogg'))
    has_intro = os.path.exists(os.path.join(ROOT, 'assets', 'sprites', 'intro', 'st2'))
    zone_files = ['assets/audio/bgm/zone/igyou.ogg', 'assets/audio/bgm/zone/fukumaden.ogg']
    intro2 = g.js(R + "const { STORY_INTROS } = await import('/js/engine_v2/storyIntros_v2.js');"
                  "return [...new Set(STORY_INTROS[2].pages.flatMap(p => Object.values(p.panels).flatMap(x => (x.layers || []).filter(l => l.img).map(l => l.img))))];")
    files = {}
    for p in zone_files + intro2:
        f = os.path.join(ROOT, p)
        files[p] = ['0' * 64, os.path.getsize(f) if os.path.exists(f) else 1]
    files['assets/audio/bgm/zone/zz_missing.ogg'] = ['0' * 64, 1]
    g.js(MOCK + f"window.madOverlordRemote = {{ base: location.origin + '/', files: {json.dumps(files)} }};"
         "const { BGM } = await import('/js/engine_v2/audio/sound_v2.js'); BGM.zone_zz_missing = 'bgm/zone/zz_missing.ogg';")

    # ---- 구역 곡: 받는 동안 battle → 다 받으면 구역 곡 (받은 주소로) ----
    if has_zone:
        st = g.js(R + """window.__rf.delay = 900; sound.playBgm('battle', 0.1); await new Promise(r => setTimeout(r, 200));
            sound.playBgm('zone_igyou', 0.2); await new Promise(r => setTimeout(r, 100));
            const during = { name: sound.bgm && sound.bgm.name, want: sound.wantBgm };
            await new Promise(r => setTimeout(r, 1800));
            return { during, after: sound.bgm && sound.bgm.name, src: sound.bgm && sound.bgm.el.src, calls: window.__rf.calls.length };""")
        ctx.check(st['during'] == {'name': 'battle', 'want': 'zone_igyou'} and st['after'] == 'zone_igyou' and st['src'].endswith('igyou.ogg#got') and st['calls'] == 1,
                  '구역 곡: 받는 동안 battle 곡 그대로 → 다 받으면 구역 곡(받은 파일)', str(st))
        # 이미 받은 곡은 바로
        st = g.js(R + "sound.playBgm('menu', 0.1); await new Promise(r => setTimeout(r, 150)); sound.playBgm('zone_igyou', 0.1); return { name: sound.bgm.name, calls: window.__rf.calls.length };")
        ctx.check(st == {'name': 'zone_igyou', 'calls': 1}, '구역 곡: 이미 받은 것은 다시 받지 않고 바로', str(st))
        # 받는 동안 다른 곡으로 바뀌면 다 받아도 그대로
        st = g.js(R + """window.__rf.delay = 600; sound.playBgm('zone_fukumaden', 0.1); await new Promise(r => setTimeout(r, 100)); sound.playBgm('menu', 0.1);
            await new Promise(r => setTimeout(r, 1200)); return { name: sound.bgm.name, ready: !!RA.cachedUrl('assets/audio/bgm/zone/fukumaden.ogg') };""")
        ctx.check(st == {'name': 'menu', 'ready': True}, '구역 곡: 받는 사이 메뉴로 나가면 메뉴 곡 그대로 (받은 것은 남김)', str(st))
    else:
        ctx.check(True, '구역 곡 파일 없음(공개 저장소) — 받기 흐름 검사 건너뜀')
    # 못 받으면(인터넷 없음 · 서버에 없음) battle 곡 그대로, 30초 안에는 다시 받으러 가지 않음
    st = g.js(R + """window.__rf.delay = 0; sound.playBgm('menu', 0.1); sound.playBgm('zone_zz_missing', 0.1); await new Promise(r => setTimeout(r, 900));
        const n = window.__rf.calls.filter(p => p.includes('zz_missing')).length;
        sound.playBgm('menu', 0.1); sound.playBgm('zone_zz_missing', 0.1); await new Promise(r => setTimeout(r, 400));
        return { name: sound.bgm.name, first: n, again: window.__rf.calls.filter(p => p.includes('zz_missing')).length };""")
    ctx.check(st == {'name': 'battle', 'first': 1, 'again': 1}, '구역 곡: 못 받으면 battle 곡 · 곧바로 다시 받지 않음', str(st))
    g.js("sound.playBgm('menu', 0.1);")

    # ---- 스토리 인트로 2: 못 받으면 건너뜀(본 것으로 기록 안 함) ----
    if has_intro:
        st = g.js(R + f"""window.__rf.fail.add({intro2[0]!r}); const t0 = performance.now(); const r = await S.playStoryIntro(2);
            window.__rf.fail.clear();
            return {{ r, ms: Math.round(performance.now() - t0), open: !!document.querySelector('.v2-story'), note: !!document.querySelector('.v2-story-loading'), seen: progress.hasTip('intro_z2') }};""")
        ctx.check(st['r'] is False and not st['open'] and not st['note'] and not st['seen'] and st['ms'] < 5000,
                  '인트로: 컷을 못 받으면 건너뜀 · 본 것으로 기록 안 함', str(st))
        # 받으면: 컷이 받은 주소로 · 처음 받는 동안 '불러오는 중' 가림막
        g.js(R + "window.__rf.delay = 400; window.__introDone = S.playStoryIntro(2);")
        g.wait(150)
        note = g.js("return !!document.querySelector('.v2-story-loading');")
        g.wait(2500)
        st = g.js("const imgs = [...document.querySelectorAll('.v2-story__img')].map(i => i.getAttribute('src'));"
                  "return { open: !!document.querySelector('.v2-story'), note: !!document.querySelector('.v2-story-loading'), n: imgs.length, got: imgs.filter(s => s.endsWith('#got')).length };")
        ctx.check(note and st['open'] and not st['note'] and st['n'] >= 1 and st['got'] == st['n'], '인트로: 처음엔 불러오는 중 → 받은 컷 그림으로 재생', f'note={note} {st}')
        g.page.click('.v2-story__skip')
        g.wait(900)
        st = g.js("return { r: await window.__introDone, seen: progress.hasTip('intro_z2'), gone: !document.querySelector('.v2-story') };")
        ctx.check(st == {'r': True, 'seen': True, 'gone': True}, '인트로: 끝나면 본 것으로 기록', str(st))
    else:
        ctx.check(True, '인트로 그림 없음 — 건너뜀')

    # ---- 뒤에서 하나씩 미리 받기: 고른 것 먼저, 이미 받은 것은 건너뜀, 한 번만 ----
    st = g.js(R + """RA._resetRemote(); window.__rf.calls = []; window.__rf.delay = 0;
        const first = 'assets/audio/bgm/zone/fukumaden.ogg';
        const a = RA.prefetchRemote([first]); const b2 = RA.prefetchRemote([]);
        await a; const files = Object.keys(window.madOverlordRemote.files);
        const again = window.__rf.calls.length; await RA.prefetchRemote([]);
        return { same: a === b2, first: window.__rf.calls[0], n: window.__rf.calls.length, total: files.length, after: window.__rf.calls.length === again };""")
    ctx.check(st['same'] and st['first'] == 'assets/audio/bgm/zone/fukumaden.ogg' and st['n'] == st['total'] and st['after'],
              '미리 받기: 고른 구역 곡 먼저 · 목록 전부 한 번씩 · 다시 불러도 한 번', str(st))
    g.js("delete window.madOverlordRemote; delete window.Capacitor; delete window.__rf; const RA = await import('/js/engine_v2/remoteAssets_v2.js'); RA._resetRemote();")
