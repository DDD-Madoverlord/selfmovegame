"""서버 연동 — 기록 고르기 · 접속 끊김 (12-27 시험에서 찾은 네 가지). 서버는 이 파일 안의 가짜(Fake)로 바꿔 끼움 — 진짜 서버 · DB는 supabase/tests가 확인.
- 기록 고르기: 두 카드의 구역 · 캐릭터 수가 같은 셈 (서버 쪽 셈은 tools/tests/node/test_rules.mjs) · 처리하는 동안 단추가 잠기고 요청은 하나 · 끊기면 안내
- 끊긴 채 이긴 판: '서버 반영 대기' → 연결되면 몇 초 안에 저절로 보냄 → 떠 있는 결과 화면이 받은 보상으로 바뀜, 보상은 한 번
- '연결이 돌아옴' 신호가 오면 바로 보냄 · 서버가 처리했는데 답만 잃어도 한 번만
- 다음 판을 싸우는 중에 지난 판 보상이 와도 그 판에서 번 DM으로 세지 않음"""
import json
import time

URL = 'https://test-project.example'
CORS = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json'}


class Fake:
    """mode: ok | cut(서버에 못 닿음) | lost(서버는 처리, 답을 잃음) | hold(답을 미룸 — held에 쌓임)"""

    def __init__(self):
        self.save, self.rev, self.mode, self.calls, self.held, self.done, self.extra = None, 1, 'ok', [], [], {}, 0

    def handle(self, route):
        req = route.request
        path = req.url.split(URL)[1].split('?')[0].replace('/functions/v1/api', '')
        if req.method == 'OPTIONS':
            return route.fulfill(status=204, headers=CORS)
        body = json.loads(req.post_data or '{}')
        self.calls.append((path, body.get('requestKey'), time.time()))
        if path in ('/v1/events', '/v1/errors'):
            return self.send(route, {})
        if self.mode == 'hold' and path == '/v1/auth/choose':
            return self.held.append(route)
        if self.mode == 'cut':
            return route.abort()
        out = self.answer(path, body)
        if self.mode == 'lost':
            return route.abort()
        return self.send(route, out)

    def send(self, route, data):
        if data is None:
            return route.fulfill(status=503, headers=CORS, body=json.dumps({'ok': False, 'error': {'code': 'SERVER_ERROR', 'message': 'x'}}))
        raw = data if 'access_token' in data else {'ok': True, 'data': data, 'serverTime': int(time.time() * 1000)}
        return route.fulfill(status=200, headers=CORS, body=json.dumps(raw))

    def view(self, **more):
        return {'user': {'no': 'MO-000009'}, 'revision': self.rev, 'save': self.save, 'commerce': {}, **more}

    def answer(self, path, body):
        if path == '/auth/v1/token':
            return {'access_token': 'A1', 'refresh_token': 'R1', 'expires_in': 3600}
        if path == '/v1/auth/check':
            return {'email': 'tes****@gmail.com', 'hasServerRecord': True, 'userNo': 'MO-000009',
                    'serverSummary': {'zone': 1, 'characters': 1, 'dm': self.save['dm'], 'stars': 3, 'lastPlayed': int(time.time() * 1000)}}
        if path in ('/v1/auth/choose', '/v1/bootstrap'):
            return self.view(adjusted=[])
        if path == '/v1/battle/settle':
            key = body['requestKey']
            if key not in self.done:
                self.rev += 1
                dm = body['claimedDm']
                rec = {'cleared': True, 'stars': body['stars'], 'bestTime': body['clearTimeMs'] / 1000}
                old = self.save['stages'].get(body['stageId'], {}).get('stars', [False] * 3)
                bonus = 300 * sum(1 for i in range(3) if body['stars'][i] and not old[i])
                self.save['stages'][body['stageId']] = rec
                self.save['dm'] += dm + bonus + self.extra
                self.save['shards'] = self.save.get('shards', 0) + 2
                self.done[key] = {'granted': {'dm': dm, 'starBonus': bonus, 'dropDm': 0, 'totalDm': dm + bonus + self.extra, 'cores': 0, 'shards': 2, 'stones': 0,
                                              'drop': {'type': 'shards', 'grade': 'common', 'shards': 2, 'sure': False}},
                                  'stage': {'id': body['stageId'], 'difficulty': 'normal', 'record': rec, 'newStars': 3, 'firstClear': True}, 'flags': []}
            return self.view(**self.done[key])
        return None   # 저장 올리기 등은 이 검사에서 안 씀

    def count(self, path, since=0):
        return [c for c in self.calls if c[0] == path and c[2] >= since]


WIN = """b.starFlags = [true, true, true]; b.stats.time = 40; b.stats.kills = 5; gameState.darkMatter += 700; b.lockVictory(); b.finishBattle(true);"""
SHOWN = """const cb = await import('/js/engine_v2/cloudBattle_v2.js'); const r = document.querySelector('.v2-result');
    return { text: r ? r.innerText : '', loot: r?.querySelector('.v2-result__loot')?.innerText || '', count: Number(r?.querySelector('[data-count]')?.dataset.count || 0),
        shown: r?.querySelector('[data-count]')?.textContent || '', dm: gameState.darkMatter, shards: progress.shards, queue: cb.pendingBattles() };"""


def run(ctx):
    g = ctx.game(fresh=True)
    srv = Fake()
    g.page.add_init_script(f"window.madOverlordSupabase = {{ url: '{URL}', key: 'k' }}; window.madOverlordGoogleSignIn = async () => 'x.y.z';")
    g.page.context.route(f'{URL}/**', srv.handle)
    g.reload_v2()
    g.js("progress.recordStage('1-1', { stars: [true, true, true], cleared: true, time: 32 }, 'normal'); progress.save();")
    srv.save = g.js("return JSON.parse(localStorage.getItem('mo_v2_save'));")
    srv.save['dm'] = 10000

    def until(code, sec=10):
        end = time.time() + sec
        while time.time() < end:
            if g.js(code):
                return True
            g.wait(100)
        return False

    def link():
        g.js("const a = await import('/js/ui_v2/account_v2.js'); a.closeAccount(); a.openAccount('settings');")
        g.page.check('.v2-account [data-agree="0"]')
        g.page.check('.v2-account [data-agree="1"]')
        g.page.click('.v2-account [data-act=link]')
        g.page.wait_for_selector('.v2-account__panel[data-state="conflict"]', timeout=10000)

    def choose():
        g.page.click('.v2-account__card[data-side="server"]')
        g.page.click('.v2-account [data-act=choose]')
        g.page.click('.v2-account [data-act=choose]')

    # ---- 기록 고르기 ----
    link()
    cards = g.js("return [...document.querySelectorAll('.v2-account__card')].map(c => c.innerText.replace(/\\s+/g, ' '));")
    ctx.check(len(cards) == 2 and all('구역 1 · 캐릭터 1명' in c for c in cards), '기록이 둘: 같은 진행이면 두 카드의 구역 · 캐릭터 수가 같음', str(cards))
    srv.mode = 'hold'
    choose()
    g.wait(300)
    st = g.js("""const q = s => document.querySelector('.v2-account ' + s);
        q('[data-act=choose]').click(); q('[data-act=back]').click(); q('[data-side=device]').click();
        document.querySelector('.v2-account').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await new Promise(r => setTimeout(r, 200));
        return { state: q('.v2-account__panel')?.dataset.state, btn: q('[data-act=choose]')?.innerText, warn: q('.v2-account__warn')?.innerText,
            off: [...document.querySelectorAll('.v2-account button')].every(b => b.disabled), on: q('.v2-account__card.is-on')?.dataset.side };""")
    g.shot('cloud_choose_busy')
    ctx.check(st['state'] == 'conflict' and st['off'] and st['btn'] == '불러오는 중…' and '잠시만' in st['warn'] and st['on'] == 'server' and len(srv.count('/v1/auth/choose')) == 1,
              '고르는 동안: 단추 · 카드가 모두 잠기고 진행 표시, 더 눌러도(바깥도) 요청은 하나', str((st, len(srv.held))))
    srv.mode = 'cut'
    srv.held.pop().abort()
    ok = until("return document.querySelector('.v2-account__panel')?.dataset.state === 'error';")
    keys = {c[1] for c in srv.count('/v1/auth/choose')}
    st = g.js("return { text: document.querySelector('.v2-account__panel')?.innerText, cleared: progress.stage('1-1').cleared, s: localStorage.getItem('mo_api_session') };")
    ctx.check(ok and '인터넷에 연결되지' in st['text'] and st['cleared'] and st['s'] is None and len(keys) == 1, '고르는 중에 끊김: 안내 · 기기 기록 그대로 · 다시 보낸 것도 같은 요청 번호', str((st, keys)))
    srv.mode = 'ok'
    link()
    with g.page.expect_navigation(timeout=15000):
        choose()
    g.enter_v2()
    st = g.js("const a = await import('/js/engine_v2/api_v2.js'); return { dm: gameState.darkMatter, on: a.hasSession() };")
    ctx.check(st == {'dm': 10000, 'on': True}, '구글 계정 기록을 고름 → 다시 시작 → 서버 기록으로', str(st))

    # ---- 끊긴 채 이김 → 저절로 다시 보냄 → 결과 화면이 바뀜 ----
    def win(stage):
        g.js(f"const acc = await import('/js/ui_v2/account_v2.js'); acc.closeAccount(); progress.selectStage('{stage}');")
        g.battle('mech')
        g.js(WIN)
        return until("return !!document.querySelector('.v2-result');", 12)

    srv.mode = 'cut'
    win('1-2')
    a = g.js(SHOWN)
    ctx.check(a['queue'] == 1 and '서버 반영 대기' in a['loot'] and a['shards'] == 0, '끊긴 채 이김: 대기열에 남고 결과 화면에 서버 반영 대기', str(a))
    srv.mode = 'lost'   # 연결은 됐는데 답을 잃음 — 서버는 이때 처리함
    g.wait(7000)   # 첫 다시 보내기(5초)가 지나감
    ok_lost = len(srv.done) == 1
    b0 = g.js(SHOWN)
    srv.mode, t0 = 'ok', time.time()
    ok = until("const cb = await import('/js/engine_v2/cloudBattle_v2.js'); return !cb.pendingBattles();", 25)
    took = time.time() - t0
    g.wait(300)
    c = g.js(SHOWN)
    g.shot('cloud_result_late')
    ctx.check(ok_lost and b0['queue'] == 1 and b0['shards'] == 0, '서버는 처리하고 답만 잃음: 기기는 아직 받지 않음(대기열 그대로)', str((len(srv.done), b0)))
    ctx.check(ok and took < 22, f'연결이 돌아오면 저절로 다시 보냄 — 2분을 기다리지 않음 ({took:.1f}초)', str(c))
    ctx.check(c['shards'] == 2 and c['dm'] == srv.save['dm'] and len(srv.done) == 1, '여러 번 보내도 보상은 한 번 · 기기 DM = 서버 DM', str((c, srv.save['dm'])))
    ctx.check('반영 대기' not in c['text'] and '파츠 조각 +2' in c['loot'] and c['shown'] == f"+{c['count']:,}", '떠 있던 결과 화면이 받은 보상으로 바뀜', str(c))

    # ---- 연결이 돌아온 신호 · 서버 값이 기기와 다름 ----
    srv.mode, srv.extra = 'cut', 1000
    g.js("window.madOverlordGameV2.switchScreen('menu');")
    win('1-3')
    d0 = g.js(SHOWN)
    srv.mode, t0 = 'ok', time.time()
    g.js("window.dispatchEvent(new Event('online'));")
    ok = until("const cb = await import('/js/engine_v2/cloudBattle_v2.js'); return !cb.pendingBattles();", 3)
    g.wait(300)
    d = g.js(SHOWN)
    ctx.check(ok and time.time() - t0 < 3, "'연결이 돌아옴' 신호가 오면 바로 보냄")
    ctx.check(d['count'] == d0['count'] + 1000 and d['shown'] == f"+{d['count']:,}" and d['dm'] == srv.save['dm'], '서버 값이 다르면 결과 화면의 획득 DM도 서버 값으로', str((d0, d, srv.save['dm'])))

    # ---- 다음 판을 싸우는 중에 지난 판 보상이 옴 ----
    srv.mode = 'cut'
    g.js("window.madOverlordGameV2.switchScreen('menu');")
    win('1-4')
    g.js("progress.selectStage('1-5');")
    g.battle(None)
    e0 = g.js("return { dm: gameState.darkMatter, earned: gameState.darkMatter - b.stats.startDm, active: b.isActive };")
    srv.mode = 'ok'
    g.js("window.__pause = gameTime.speed; gameTime.speed = 0; window.dispatchEvent(new Event('online'));")
    ok = until("const cb = await import('/js/engine_v2/cloudBattle_v2.js'); return !cb.pendingBattles();", 5)
    e1 = g.js("return { dm: gameState.darkMatter, earned: gameState.darkMatter - b.stats.startDm, active: b.isActive, result: !!document.querySelector('.v2-result') };")
    ctx.check(ok and e0['active'] and e1['active'] and e1['dm'] >= e0['dm'] + 1000 and e1['earned'] - e0['earned'] < 1000 and not e1['result'],
              '다음 판을 싸우는 중에 지난 판 보상(+1,000)이 와도 이 판에서 번 DM으로 세지 않음 · 결과 화면을 띄우지 않음', str((e0, e1)))
    g.js("gameTime.speed = window.__pause || 1; window.madOverlordGameV2.switchScreen('menu');")
    g.errors = [e for e in g.errors if 'ERR_FAILED' not in e and 'status of 503' not in e]   # 일부러 끊은 요청
