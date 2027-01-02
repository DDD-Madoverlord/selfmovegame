"""구글 플레이 결제 (D-202) — 기기 플러그인은 window.Capacitor의 가짜로, 서버는 test_cloud_offline.py의 가짜(Fake)를 늘려서. 진짜 구글 결제 창 · 상품은 사람이 확인.
- 가격: 구글이 알려 준 글자를 그대로 보임(모르면 상품표 값) · 웹과 개발판에는 결제 플러그인이 없음
- 잠금: 서버가 'play'라고 할 때만 구글 결제 — 게스트 · 서버가 준비 중 · 개발 서버의 시험 구매에서는 결제 창을 띄우지 않음
- 구매: 결제 창 → 서버가 구매 토큰 확인 → 지급. 취소 · 대기 · 실패는 지급 없음
- 결제는 됐는데 서버 확인을 못 함 → 상점을 다시 열거나 게임을 다시 켜면 지급, 한 번만
- 패스 설명의 숫자 = 실제 혜택 · 상품 ID = 구글 콘솔 규칙 · 결제 라이브러리는 플레이판에만"""
import json
import os
import re
import time

from common import ROOT
from test_cloud_offline import CORS, URL, Fake

WON = {'remove_ads_forever': 9900, 'weekly_pass_7d': 5500, 'supply_small': 1500, 'supply_medium': 4400, 'pet_clockwork_keeper': 4400}

# 가짜 결제 플러그인 (PlayBillingPlugin.java와 같은 모양). 기록은 localStorage에 둬서 게임을 다시 켜도 남음
PLUGIN = """
window.__gp = JSON.parse(localStorage.getItem('test_gp') || 'null') || { items: %s, owned: [], buys: [], reads: 0, next: 'purchased', error: '', buyError: '' };
window.__gp.keep = () => localStorage.setItem('test_gp', JSON.stringify(window.__gp));
(() => {
    const gp = window.__gp, fail = code => { throw Object.assign(new Error(code), { code, data: { detail: '구글이 준 내용 ' + code } }); };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { PlayBilling: {
        products: async ({ ids }) => { if (gp.error) fail(gp.error);
            return { items: gp.items.filter(i => ids.includes(i.id)), missing: ids.filter(id => !gp.items.some(i => i.id === id)).map((id, n) => ({ id, code: n ? 4 : 3 })) }; },
        buy: async ({ id, account }) => { gp.buys.push({ id, account }); gp.keep(); if (gp.buyError) fail(gp.buyError);
            const p = { id, token: 'token-' + gp.buys.length, orderId: 'GPA.' + gp.buys.length, state: gp.next, acknowledged: false, account };
            gp.owned.push(p); gp.keep(); return { purchases: [p] }; },
        purchases: async () => { gp.reads++; return { purchases: gp.owned.map(p => ({ ...p })) }; },
        addListener: (name, fn) => { if (name === 'purchases') gp.tell = fn; }
    } } };
})();
""" % json.dumps([{'id': k, 'price': f'₩{v:,}', 'micros': v * 1000000, 'currency': 'KRW'} for k, v in WON.items()], ensure_ascii=False)


class Store(Fake):
    """shop: 서버가 알려 주는 결제 방식(test · play · off), down: 구매 확인만 안 됨, bad: 구매가 맞지 않다고 함"""

    def __init__(self, week):
        super().__init__()
        self.shop, self.down, self.bad, self.tokens, self.permanents, self.weekly, self.week = 'test', False, False, {}, [], [], week

    def commerce(self):
        return {'mode': self.shop, 'permanents': self.permanents, 'pets': [], 'pass': None, 'weekly': {'week': self.week, 'products': self.weekly}}

    def view(self, **more):
        return super().view(commerce=self.commerce(), **more)

    def send(self, route, data):
        if isinstance(data, dict) and 'error' in data:
            return route.fulfill(status=422, headers=CORS, body=json.dumps({'ok': False, 'error': data['error']}))
        return super().send(route, data)

    def grant(self, product):
        dm, shards = {'supply_small': (3000, 6)}.get(product, (0, 0))
        self.rev += 1
        self.save['dm'] += dm
        self.save['shards'] = self.save.get('shards', 0) + shards
        (self.weekly if product.startswith('supply') else self.permanents).append(product)
        return {'dm': dm, 'shards': shards, 'pet': None}

    def answer(self, path, body):
        if path == '/v1/iap/play/verify':
            if self.down:
                return None
            if self.bad:
                return {'error': {'code': 'PURCHASE_INVALID', 'message': '확인되지 않는 구매입니다'}}
            token, again = body['purchaseToken'], body['purchaseToken'] in self.tokens
            granted = {'dm': 0, 'shards': 0, 'pet': None} if again else self.grant(body['productId'])
            self.tokens[token] = self.tokens.get(token, 0) + 1
            return self.view(purchase={'productId': body['productId'], 'orderId': body['orderId'], 'status': 'fulfilled'}, granted=granted, **({'retried': True} if again else {}))
        if path == '/v1/iap/mock/verify':
            return self.view(purchase={'productId': body['productId'], 'orderId': body['orderId'], 'status': 'fulfilled'}, granted=self.grant(body['productId']))
        if path == '/v1/iap/restore':
            return {'commerce': self.commerce()}
        if path == '/v1/save':   # 저장 올리기 — saveCheck_v2.js mergeBundles와 같은 방법
            d = body['gameData']
            self.rev += 1
            self.save.update({**{k: d['equipment'].get(k) for k in ('equipped', 'owned', 'levels', 'loadouts')}, **d['growth'], **d['ui'],
                              'pets': d['pets'], 'tutorial': d['tutorial'], 'character': d['character'], 'difficulty': d['difficulty'], 'selectedStage': d['selectedStage']})
            return self.view(assigned={'options': {}})
        return super().answer(path, body)


SHOP = """const q = s => document.querySelector('.v2-shop ' + s);
    return { mode: q('[data-mode]').textContent, note: q('[data-store]').hidden ? '' : q('[data-store]').textContent, result: q('[data-result]').textContent,
        items: Object.fromEntries([...document.querySelectorAll('.v2-shop__product')].map(a => [a.querySelector('[data-buy]').dataset.buy,
            [a.querySelector('h3').textContent.split(' · ')[1], a.querySelector('[data-buy]').textContent]])), dm: gameState.darkMatter, shards: progress.shards, buys: window.__gp?.buys.length };"""


def run(ctx):
    static(ctx)
    g = ctx.game(fresh=True)
    week = g.js("return (await import('/js/engine_v2/kstTime_v2.js')).kstWeekKey(Date.now());")
    srv = Store(week)
    catalog = {k: f'{v:,}원' for k, v in WON.items()}
    google = {k: f'₩{v:,}' for k, v in WON.items()}

    def open_shop():
        g.js("document.querySelector('.v2-shop [data-act=close]')?.click(); await new Promise(r => setTimeout(r, 260)); (await import('/js/ui_v2/shop_v2.js')).openShop();")
        g.wait(500)
        return g.js(SHOP)

    def buy(product):
        g.page.click(f'.v2-shop [data-buy="{product}"]')
        box = g.page.inner_text('.v2-shop [data-confirm]')
        g.page.click('.v2-shop [data-act="purchase"]')
        g.page.wait_for_selector('.v2-shop [data-products]:not([hidden])', timeout=15000)
        return box, g.js(SHOP)

    # ---- 개발 PC: 결제 플러그인이 없음 ----
    g.enter_v2()
    st = open_shop()
    more = g.js("const p = (await import('/js/engine_v2/commerceProviders_v2.js')).payment; return p.id;")
    ctx.check({k: v[0] for k, v in st['items'].items()} == catalog and not st['note'] and more == 'unavailable' and all(v[1] == '결제 준비 중' for v in st['items'].values()),
              '개발 PC: 상품표 가격 · 모두 결제 준비 중 · 구글 안내 없음', str(st))

    # ---- 앱 · 게스트: 가격은 구글 값, 구매는 닫힘 ----
    g.page.add_init_script(PLUGIN)
    g.page.add_init_script(f"window.madOverlordSupabase = {{ url: '{URL}', key: 'k' }}; window.madOverlordGoogleSignIn = async () => 'x.y.z';")
    g.page.context.route(f'{URL}/**', srv.handle)
    g.reload_v2()
    st = open_shop()
    ctx.check({k: v[0] for k, v in st['items'].items()} == google and all(v[1] == '결제 준비 중' for v in st['items'].values()) and '결제 준비 중' in st['mode'] and not st['note'],
              '앱 게스트: 구글이 알려 준 가격이 보이고 구매는 닫혀 있음', str(st))

    # ---- 플러그인 오류 · 상태별 문구 ----
    st = g.js("""const pb = await import('/js/engine_v2/playBilling_v2.js'), { readErrorLog, clearErrorLog } = await import('/js/engine_v2/errorLog_v2.js');
        const gp = window.__gp, all = gp.items, out = {};
        out.full = pb.playStoreNote();
        gp.items = all.slice(0, 3); await pb.loadPlayProducts(); out.part = pb.playStoreNote(); out.blocked = [pb.playBlocked(all[0].id), pb.playBlocked(all[4].id)];
        gp.error = 'UNAVAILABLE'; await pb.loadPlayProducts(); out.error = pb.playStoreNote(); out.keepPrice = pb.playPrice(all[0].id);
        gp.items = all; gp.error = ''; await pb.loadPlayProducts();
        clearErrorLog();
        for (const code of ['CANCELED', 'OWNED', 'NO_ITEM', 'UNAVAILABLE', 'NETWORK', 'FAILED']) { gp.buyError = code; out[code] = await pb.playBuy('supply_small', 'a'); }
        gp.buyError = ''; gp.next = 'pending'; out.pending = await pb.playBuy('supply_small', 'a');
        out.log = readErrorLog().map(e => e.message); gp.next = 'purchased'; gp.buys = []; gp.owned = []; gp.keep();
        return out;""")
    ctx.check('5개 모두 확인됨' in st['full'] and '5개 중 3개 확인됨' in st['part'] and 'supply_medium(콘솔에 없음)' in st['part'] and 'pet_clockwork_keeper(활성 상태 아님)' in st['part']
              and '플레이 스토어 로그인' in st['error'] and st['blocked'] == [None, '결제 준비 중'] and st['keepPrice'] == google['remove_ads_forever'],
              '상품 등록 확인 줄: 모두 · 일부(안 보이는 상품과 이유) · 연결 안 됨', str(st))
    ctx.check(st['CANCELED'] == {'status': 'cancelled'} and st['pending'] == {'status': 'pending'} and '구매 복원' in st['OWNED']['reason'] and '로그인' in st['UNAVAILABLE']['reason']
              and '인터넷' in st['NETWORK']['reason'] and all(st[c]['status'] == 'failed' and st[c]['reason'] for c in ('OWNED', 'NO_ITEM', 'UNAVAILABLE', 'NETWORK', 'FAILED')),
              '결제 창 결과: 취소 · 대기 · 이유별 실패를 구분', str(st))
    ctx.check(len(st['log']) == 5 and not any('CANCELED' in m for m in st['log']) and '구글이 준 내용 OWNED' in st['log'][0], '실패는 오류 기록에 구글 내용과 함께, 사람이 닫은 취소는 남기지 않음', str(st['log']))

    # ---- 연동 ----
    srv.save = g.js("progress.save(); return JSON.parse(localStorage.getItem('mo_v2_save'));")
    srv.save['dm'] = 10000
    g.js("document.querySelector('.v2-shop [data-act=close]')?.click(); (await import('/js/ui_v2/account_v2.js')).openAccount('settings');")
    g.page.check('.v2-account [data-agree="0"]')
    g.page.check('.v2-account [data-agree="1"]')
    with g.page.expect_navigation(timeout=15000):
        g.page.click('.v2-account [data-act=link]')
    g.enter_v2()
    g.js("(await import('/js/ui_v2/account_v2.js')).closeAccount();")

    # ---- 개발 서버: 시험 구매 그대로 + 상품 등록 확인 줄 ----
    st = open_shop()
    g.shot('play_shop_test')
    ctx.check('실제 청구 없음' in st['mode'] and '5개 모두 확인됨' in st['note'] and st['items']['supply_small'] == ['₩1,500', '구매'] and st['dm'] == 10000, '개발 서버: 시험 구매 안내 · 구글 상품 확인 줄 · 구글 가격', str(st))
    box, st = buy('supply_small')
    ctx.check('₩1,500' in box and '실제 청구 없음' in box and st['buys'] == 0 and len(srv.count('/v1/iap/mock/verify')) == 1 and not srv.count('/v1/iap/play/verify') and st['dm'] == 13000,
              '개발 서버의 시험 구매는 구글 결제 창을 띄우지 않음', str((box, st)))

    # ---- 서버가 아직 준비 중 (지금의 운영 상태) ----
    def server(shop, **state):
        srv.shop = shop
        for k, v in state.items():
            setattr(srv, k, v)
        g.js("const s = await import('/js/engine_v2/cloudSave_v2.js'); await s.bootstrap();")

    server('off', weekly=[])
    st = open_shop()
    r = g.js("return await progress.purchaseProduct('supply_small');")
    ctx.check(all(v[1] == '결제 준비 중' for v in st['items'].values()) and r['reason'] == '결제 준비 중' and g.js("return window.__gp.buys.length;") == 0,
              '서버가 구매를 확인할 수 없으면 구글 상품이 있어도 결제가 열리지 않음', str((st, r)))

    # ---- 구글 결제 ----
    server('play')
    st = open_shop()
    box, after = buy('supply_small')
    sent = g.js("return window.__gp.buys;")
    ctx.check('구글 플레이로 결제' in st['mode'] and not st['note'] and '구글 플레이 창에서' in box and '시험' not in box and after['dm'] == st['dm'] + 3000 and after['shards'] == st['shards'] + 6
              and '구매 성공' in after['result'] and after['items']['supply_small'][1] == '이번 주 구매 완료', '구글 결제: 서버가 확인한 뒤 지급 · 안내 문구', str((box, st, after)))
    ctx.check(len(sent) == 1 and re.fullmatch('[0-9a-f]{64}', sent[0]['account']) and srv.tokens == {'token-1': 1}, '구글에는 알아볼 수 없게 바꾼 계정 값만, 서버에는 구매 토큰을 보냄', str((sent, srv.tokens)))
    st = open_shop()
    ctx.check(srv.tokens == {'token-1': 2} and st['dm'] == after['dm'] and not st['result'], '서버가 이미 지급한 구매를 또 확인해도 다시 지급하지 않고 안내도 없음', str((srv.tokens, st)))
    g.js("window.__gp.owned.forEach(p => { p.acknowledged = true; }); window.__gp.keep();")

    server('play', weekly=[])
    n = len(srv.count('/v1/iap/play/verify'))
    st = open_shop()
    g.js("window.__gp.buyError = 'CANCELED';")
    _, cancel = buy('supply_small')
    g.js("window.__gp.buyError = ''; window.__gp.next = 'pending';")
    _, wait = buy('supply_small')
    ctx.check(cancel['result'] == '구매를 취소했습니다.' and '구매 확인 중' in wait['result'] and wait['dm'] == st['dm'] and len(srv.count('/v1/iap/play/verify')) == n,
              '취소 · 결제 대기: 지급도 서버 확인도 없음', str((cancel['result'], wait['result'])))

    # 기다리던 결제가 게임을 하는 중에 끝남
    g.js("const gp = window.__gp; gp.owned.at(-1).state = 'purchased'; gp.keep(); gp.tell({ purchases: [] });")
    g.wait(700)
    late = g.js(SHOP)
    ctx.check(late['dm'] == st['dm'] + 3000 and len(srv.count('/v1/iap/play/verify')) == n + 1, '기다리던 결제가 끝났다는 알림이 오면 바로 확인하고 지급', str(late))
    g.js("window.__gp.owned.forEach(p => { p.acknowledged = true; }); window.__gp.next = 'purchased'; window.__gp.keep();")

    # ---- 결제는 됐는데 서버 확인을 못 함 ----
    server('play', weekly=[], down=True)
    st = open_shop()
    _, stuck = buy('supply_small')
    ctx.check('결제는 됐고' in stuck['result'] and stuck['dm'] == st['dm'], '결제 뒤 서버 확인이 안 되면 실패라고 하지 않고 기다린다고 알림', str(stuck))
    srv.down = False
    back = open_shop()
    g.wait(300)
    back = g.js(SHOP)
    ctx.check(back['dm'] == st['dm'] + 3000 and '미뤄졌던 구매를 지급' in back['result'], '상점을 다시 열면 지급하고 알림', str(back))
    g.js("window.__gp.owned.forEach(p => { p.acknowledged = true; }); window.__gp.keep();")

    server('play', weekly=[], down=True)
    st = open_shop()
    buy('remove_ads_forever')
    srv.down = False
    g.reload_v2()
    end = time.time() + 10
    while time.time() < end and 'remove_ads_forever' not in srv.permanents:
        g.wait(100)
    g.wait(300)
    got = g.js("return progress.hasAdRemoval();")
    ctx.check(srv.permanents == ['remove_ads_forever'] and got, '지급 전에 게임이 꺼져도 다시 켜면 지급', str((srv.permanents, got)))
    g.js("window.__gp.owned.forEach(p => { p.acknowledged = true; }); window.__gp.keep();")

    # ---- 맞지 않는 구매 · 다른 게임 계정의 구매 · 복원 ----
    server('play', weekly=[], bad=True)
    st = open_shop()
    _, bad = buy('supply_small')
    srv.bad = False
    ctx.check(bad['result'] == '확인되지 않는 구매입니다' and bad['dm'] == st['dm'], '서버가 맞지 않는 구매라고 하면 지급하지 않음', str(bad))
    n = len(srv.count('/v1/iap/play/verify'))
    g.js("""const gp = window.__gp; gp.owned = [{ id: 'supply_medium', token: 'other-1', orderId: 'GPA.x', state: 'purchased', acknowledged: false, account: 'f'.repeat(64) },
        { id: 'pet_clockwork_keeper', token: 'mine-1', orderId: 'GPA.y', state: 'purchased', acknowledged: true, account: null }]; gp.keep();""")
    st = open_shop()
    only_open = len(srv.count('/v1/iap/play/verify')) == n
    g.page.click('.v2-shop [data-act="restore"]')
    g.wait(900)
    rest = g.js(SHOP)
    ctx.check(only_open and 'other-1' not in srv.tokens and srv.tokens.get('mine-1') == 1 and '복원' in rest['result'] and 'pet_clockwork_keeper' in srv.permanents,
              '다른 게임 계정으로 산 것은 보내지 않음 · 구매 복원은 서버 기록에 없는 영구 상품을 다시 확인', str((only_open, srv.tokens, rest['result'])))
    g.errors = [e for e in g.errors if 'status of 503' not in e and 'status of 422' not in e]   # 일부러 낸 서버 오류


def static(ctx):
    read = lambda *p: open(os.path.join(ROOT, *p), encoding='utf-8').read()
    catalog, tuning, stamina, offline = (read('js', 'engine_v2', *p) for p in (['shopCatalog_v2.js'], ['battle', 'tuning.js'], ['stamina_v2.js'], ['progressCommerce_v2.js']))
    desc = re.search(r"id: 'weekly_pass_7d'.*?desc: '([^']*)'", catalog, re.S).group(1)
    free, with_pass = re.search(r'LIVES = \{ free: (\d+), pass: (\d+) \}', tuning).groups()
    top, bonus = (int(re.search(rf'^\s*{k}: (\d+),', stamina, re.M).group(1)) for k in ('max', 'passBonus'))
    cap, base = re.search(r'offlineCapHours\(.*?\? (\d+) : (\d+);', offline).groups()
    want = [f'방치 상한 {base}→{cap}시간', f'피로도 최대 {top}→{top + bonus}', f'긴급 수리 {free}→{with_pass}회', '168시간', '자동 갱신 없음']
    ctx.check(all(w in desc for w in want), '주간 패스 설명의 숫자가 실제 혜택과 같음', str((want, desc)))
    ids = re.findall(r"\{ id: '([^']+)', name", catalog)
    ctx.check(ids == list(WON) and all(re.fullmatch(r'[a-z0-9][a-z0-9_.]*', i) for i in ids) and all(f"priceKRW: {WON[i]}" in catalog for i in ids), '상품 ID 5개가 구글 콘솔 규칙(소문자 · 숫자 · _ · .)에 맞음', str(ids))
    app = ('app', 'android', 'app')
    gradle, play, dev = read(*app, 'build.gradle'), read(*app, 'src', 'play', 'java', 'com', 'madoverlord', 'game', 'FlavorPlugins.java'), read(*app, 'src', 'dev', 'java', 'com', 'madoverlord', 'game', 'FlavorPlugins.java')
    ctx.check(len(re.findall(r'billingclient:billing', gradle)) == 1 and 'playImplementation "com.android.billingclient:billing' in gradle and 'PlayBillingPlugin' in play and 'PlayBilling' not in dev
              and '@CapacitorPlugin(name = "PlayBilling")' in read(*app, 'src', 'play', 'java', 'com', 'madoverlord', 'game', 'PlayBillingPlugin.java'), '결제 라이브러리와 플러그인은 플레이판에만')
