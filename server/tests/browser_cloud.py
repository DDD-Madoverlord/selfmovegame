"""서버 연동 브라우저 검사 (3단계 D-179 · 4단계 D-180 · 5단계 D-181 · 6단계 D-182 · 7단계 D-183 · 로그아웃 D-184): 진짜 게임 화면 + 로컬 서버(wrangler dev)로 끝까지.

  python server/tests/browser_cloud.py        (프로젝트 루트에서 — server 폴더에 npm install이 돼 있어야 함)

브라우저 A: 게스트로 판을 깨고 계정 연동 → 게임이 다시 시작 → 결과 안내 · 서버가 준 보상 · 로그인 토큰
브라우저 A: 연구소에서 강화 → 연구소를 나가면 저장이 서버로 (서버가 비용을 다시 계산해 DM 차감)
브라우저 A: 판을 이김 → 결과 화면 전에 서버 정산 → 결과 화면에 서버가 준 DM · 서버 판 기록
브라우저 A: 보스 러시를 실제로 이김 → 서버 정산 (보상 · 오늘 횟수 · 최고 단계는 서버 값)
브라우저 A: 상점 화면에서 시험 구매 · 패스 받기 → 피로도 창에서 DM 충전 → 판을 하다 나감(작전 포기) → 판을 하다 새로고침(앱 꺼짐) → 저장을 고침 → 서버 기록으로 되돌아감
브라우저 B: 같은 가짜 구글 계정 → '기록이 둘' → 구글 계정 기록 고름 → 다시 시작 → A의 기록으로 이어 함
브라우저 B: 인터넷 없이 로그아웃(경고) → 로그아웃 → 기기 비움 → 다시 로그인하면 고르기 화면 없이 그대로
브라우저 A: 계정 삭제 → 게스트. 화면 오류 · CORS 오류가 없어야 함.
필요: Python playwright (설치된 Chrome), Node, server/node_modules/wrangler (WRANGLER_JS로 경로 바꿈)
"""
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SERVER = os.path.join(ROOT, 'server')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'tests'))
from common import Game, start_server  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

WRANGLER = os.environ.get('WRANGLER_JS') or os.path.join(SERVER, 'node_modules', 'wrangler', 'bin', 'wrangler.js')
ENV = {**os.environ, 'CI': '1', 'WRANGLER_SEND_METRICS': 'false'}
results = []


def check(ok, desc, detail=''):
    results.append(bool(ok))
    print(f"  {'OK  ' if ok else 'FAIL'}  {desc}{'' if ok or not detail else '  → ' + str(detail)[:300]}", flush=True)


def free_port():
    s = socket.socket()
    s.bind(('127.0.0.1', 0))
    p = s.getsockname()[1]
    s.close()
    return p


def start_worker(origin):
    state = tempfile.mkdtemp(prefix='mo-d1-')
    subprocess.run(['node', WRANGLER, 'd1', 'migrations', 'apply', 'mad-overlord-dev', '--local', '--persist-to', state],
                   cwd=SERVER, env=ENV, check=True, capture_output=True)
    port = free_port()
    proc = subprocess.Popen(['node', WRANGLER, 'dev', '--local', '--port', str(port), '--ip', '127.0.0.1', '--persist-to', state,
                             '--var', 'JWT_SECRET:browser-test-secret-0123456789abcdef', '--var', f'ALLOWED_ORIGINS:{origin}',
                             '--show-interactive-dev-session=false'], cwd=SERVER, env=ENV, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    base = f'http://127.0.0.1:{port}'
    for _ in range(120):
        try:
            urllib.request.urlopen(base + '/v1/time', timeout=2)
            break
        except Exception:
            time.sleep(0.5)
    else:
        proc.kill()
        raise RuntimeError('wrangler dev가 뜨지 않음')
    return proc, base, state


def sql(state, command):
    out = subprocess.run(['node', WRANGLER, 'd1', 'execute', 'mad-overlord-dev', '--local', '--persist-to', state, '--json', '--command', command],
                         cwd=SERVER, env=ENV, check=True, capture_output=True).stdout
    return json.loads(out)[0]['results']


def open_game(pw, base, api, who):
    g = Game(pw, base, fresh=True)
    g.page.goto(f'{base}/index.html?openGroups=1&skipTitle=1&server={api}&devGoogle={who}&t={time.time()}')
    g.enter_v2()
    return g


def link_click(g):
    g.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.openAccount('settings');")
    g.page.check('.v2-account [data-agree="0"]')
    g.page.check('.v2-account [data-agree="1"]')
    g.page.click('.v2-account [data-act=link]')


def after_restart(g):
    """연동 · 고르기 뒤 게임이 다시 시작됨 → 모드 고르기 화면부터 다시 들어감 → 계정 화면이 결과 안내와 함께 열림"""
    g.page.wait_for_selector('#btn-select-v2', timeout=30000)
    g.wait(500)
    g.enter_v2()
    g.page.wait_for_selector('.v2-account__panel[data-state="linked"]', timeout=10000)
    return g.js("""const p = document.querySelector('.v2-account__panel');
        return { text: p.textContent, notice: p.querySelector('[data-notice]')?.textContent || '', dm: gameState.darkMatter,
            stages: Object.keys(progress.stages).filter(k => progress.stages[k].cleared).length, owned: progress.owned.size,
            token: !!localStorage.getItem('mo_api_session'), acct: JSON.parse(localStorage.getItem('mo_v2_account') || '{}').status };""")


def main():
    httpd, base = start_server()
    worker, api, state = start_worker(base)
    try:
        with sync_playwright() as pw:
            # ===== 브라우저 A: 게스트로 진행 → 연동 =====
            a = open_game(pw, base, api, 'webA')
            a.js("""const S = await import('/js/engine_v2/stages_v2.js');
                for (const s of S.STAGES) { progress.recordStage(s.id, { stars: [true, true, true], cleared: true, time: 50 }, 'normal'); if (s.id === '1-B') break; }   // 구역 1 끝까지 (스페셜맵 열림)
                gameState.darkMatter += 7000; gameState.notify(); progress.save();""")
            before = a.js("return { dm: gameState.darkMatter, stages: Object.keys(progress.stages).filter(k => progress.stages[k].cleared).length, owned: progress.owned.size };")
            link_click(a)
            st = after_restart(a)
            check(st['acct'] == 'linked' and st['token'], 'A 연동: 게임이 다시 시작된 뒤 연동됨 · 로그인 토큰 저장', st)
            check(st['dm'] == before['dm'] + 5000, f"A 연동 보상: 서버가 준 DM 5,000이 한 번만 ({before['dm']} → {st['dm']})", st['dm'])
            check(st['stages'] == before['stages'] and st['owned'] == before['owned'], 'A: 서버에서 받은 기록 = 연동 전 진행 (깬 판 · 보유 파츠)', (before, st))
            check('서버에 옮겼어요' in st['notice'] and '5,000' in st['notice'], 'A: 다시 시작 뒤 결과 안내 한 줄', st['notice'])
            a.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.closeAccount();")
            a.page.reload()
            a.enter_v2()
            a.wait(800)
            check(not a.js("return !!document.querySelector('.v2-account__panel');"), '안내는 한 번만 (다시 켜면 계정 화면이 저절로 안 열림)')
            users = sql(state, 'SELECT user_no, status, progress_label FROM users')
            check(len(users) == 1 and users[0]['status'] == 'active', f"서버에 계정 생성 ({users[0]['user_no'] if users else '-'} · {users[0]['progress_label'] if users else '-'})", users)

            # ===== 브라우저 A: 강화 → 연구소를 나가면 저장 올리기 (4단계) =====
            up = a.js("""const id = Object.values(gameState.equippedParts).find(x => progress.upgradeCost(x) != null && progress.upgradeCost(x) <= gameState.darkMatter);
                const cost = progress.upgradeCost(id), lv = progress.levelOf(id);
                window.madOverlordGameV2.switchScreen('lab'); progress.upgrade(id); window.madOverlordGameV2.switchScreen('menu');
                return { id, cost, lv: lv + 1, dm: gameState.darkMatter };""")
            row = None
            for _ in range(20):
                a.wait(300)
                row = sql(state, 'SELECT revision, dark_matter, equipment FROM user_state')[0]
                if json.loads(row['equipment'])['levels'].get(up['id']) == up['lv']:
                    break
            check(json.loads(row['equipment'])['levels'].get(up['id']) == up['lv'] and row['dark_matter'] == st['dm'] - up['cost'],
                  f"A 연구소에서 강화 → 나가면 서버에 저장 (Lv{up['lv']} · 서버가 {up['cost']} DM 차감)", (up, row['dark_matter']))
            st['dm'] = row['dark_matter']
            ledger = sql(state, "SELECT count(*) AS n FROM asset_ledger WHERE action = 'SAVE_SYNC'")[0]['n']
            check(ledger == 1, '원장 SAVE_SYNC 1행', ledger)

            # ===== 브라우저 A: 판 이기기 → 서버 정산 (5단계) =====
            a.battle()
            sid = a.js("return b.stage.id;")
            a.js("gameState.darkMatter += 1200; b.starFlags = [true, true, false]; b.stats.time = 40; b.finishBattle(true);")
            a.page.wait_for_selector('.v2-result', timeout=15000)
            a.wait(500)
            shown = a.js("""const el = document.querySelector('.v2-result [data-count]');
                return { dm: Number(el?.dataset.count), pending: !!document.querySelector('.v2-result')?.textContent.includes('서버 반영 대기'),
                    cleared: progress.stage(b.stage.id, 'normal').cleared, devDm: gameState.darkMatter };""")
            blog = sql(state, 'SELECT stage_id, result, claimed_dm, granted_dm, new_stars FROM battle_logs')
            row = sql(state, 'SELECT dark_matter, stages FROM user_state')[0]
            srec = json.loads(row['stages'])['normal'].get(sid, {})
            check(len(blog) == 1 and blog[0]['stage_id'] == sid and blog[0]['claimed_dm'] == 1200 and srec.get('cleared'),
                  f"A {sid} 승리 → 서버 정산 (보고 DM 1,200 · 서버 판 기록)", (blog, srec))
            check(shown['dm'] == row['dark_matter'] - st['dm'] and not shown['pending'] and shown['cleared'],
                  f"A 결과 화면의 획득 DM = 서버가 준 DM ({shown['dm']}) · '서버 반영 대기' 없음", (shown, row['dark_matter'] - st['dm']))
            st['dm'] = row['dark_matter']
            a.js("window.madOverlordGameV2.switchScreen('menu');")

            # ===== 브라우저 A: 스페셜맵(보스 러시) 이기기 → 서버 정산 (6단계) =====
            a.wait(500)
            sp = a.js("""const r = progress.startSpecial('boss'); if (!r.success) return { err: r.reason };
                window.madOverlordGameV2.startSpecial(r.stage); return { step: r.stage.specialStep };""")
            check('err' not in sp, f"A 보스 러시 들어가기 ({sp})", sp)
            if 'err' not in sp:
                a.wait(2800)
                a.js("b.finishBattle(true);")
                a.page.wait_for_selector('.v2-result', timeout=15000)
                a.wait(500)
                shown = a.js("""const el = document.querySelector('.v2-result [data-count]');
                    return { dm: Number(el?.dataset.count), best: progress.special.bossBest, pending: document.querySelector('.v2-result').textContent.includes('서버 반영 대기') };""")
                slog = sql(state, "SELECT mode, step, granted_dm FROM battle_logs WHERE mode = 'boss'")
                row = sql(state, 'SELECT dark_matter, special FROM user_state')[0]
                ssp = json.loads(row['special'])
                check(len(slog) == 1 and ssp.get('bossBest') == sp['step'] and shown['best'] == sp['step'] and not shown['pending'],
                      f"A 보스 러시 {sp['step']}단계 → 서버 정산 · 서버 최고 단계 = 기기", (slog, ssp.get('bossBest'), shown))
                check(shown['dm'] == row['dark_matter'] - st['dm'], f"A 결과 화면 획득 DM = 서버 지급 ({shown['dm']})", (shown['dm'], row['dark_matter'] - st['dm']))
                st['dm'] = row['dark_matter']
                a.js("window.madOverlordGameV2.switchScreen('menu');")

            # ===== 브라우저 A: 상점 · 피로도 충전 (7단계) =====
            wallet = lambda: sql(state, 'SELECT dark_matter AS dm, shards, cores FROM user_state')[0]
            device = lambda: a.js("return { dm: gameState.darkMatter, shards: progress.shards, cores: progress.cores };")

            def buy(pid):
                a.page.click(f'.v2-shop [data-buy="{pid}"]')
                a.page.click('.v2-shop [data-act="purchase"]')
                a.page.wait_for_function("!document.querySelector('.v2-shop [data-act=claim]').disabled || document.querySelector('.v2-shop [data-result]').textContent", timeout=10000)
                a.wait(400)
                return a.page.locator('.v2-shop [data-result]').inner_text()
            a.wait(400)
            a.page.click('#btn-menu-shop-v2')
            mode = a.page.locator('.v2-shop [data-mode]').inner_text()
            m1, m2 = buy('supply_small'), buy('weekly_pass_7d')
            a.shot('cloud_shop')
            check('실제 청구 없음' in mode and '구매 성공' in m1 and '구매 성공' in m2, 'A 상점 화면에서 소형 보급 · 주간 패스 시험 구매', (mode, m1, m2))
            a.page.click('.v2-shop [data-act="claim"]')
            a.wait(900)
            label = a.page.locator('.v2-shop [data-act="claim"]').inner_text()
            check('오늘 받음 · 1/7회' in label and device() == wallet(), 'A 패스 오늘 받기 → 단추 "오늘 받음 · 1/7회" · 기기 잔고 = 서버', (label, device(), wallet()))
            a.key('Escape')
            check(a.js("return progress.activePass() && progress.staminaMax() === 160;"), 'A 패스 효과: 피로도 최대치 160')
            a.js("window.madOverlordNoStamina = false; const ui = await import('/js/ui_v2/staminaUi_v2.js'); (ui.openStaminaShort || ui.openStamina)?.();")
            a.wait(400)
            if a.page.locator('[data-act="buy"]').count():
                n0, w0 = a.js("return progress.stamina.buy.n;"), wallet()
                a.page.click('[data-act="buy"]')
                a.wait(1500)
                check(a.js("return progress.stamina.buy.n;") == n0 + 1 and wallet()['dm'] < w0['dm'] and device() == wallet(), 'A 피로도 창 DM 충전 → 서버가 차감 · 기기 = 서버', (w0, wallet(), device()))
                a.key('Escape')
            else:
                check(False, 'A 피로도 창의 DM 충전 단추를 찾지 못함')
            a.js("window.madOverlordNoStamina = true; document.querySelector('.v2-stamina-short [data-act=close], [data-act=close]')?.click();")

            # ===== 브라우저 A: 결과 화면 없이 끝나는 판 (7단계) =====
            a.js("window.madOverlordGameV2.switchScreen('menu');")
            a.battle()
            w0 = wallet()
            a.js("gameState.addDarkMatter(333);")
            earned = a.js("return gameState.darkMatter - b.stats.startDm;")
            a.js("document.getElementById('btn-battle-leave-v2').click();")
            a.wait(1200)
            last = sql(state, 'SELECT result, claimed_dm FROM battle_logs ORDER BY id DESC LIMIT 1')[0]
            check(last['result'] == 'quit' and wallet()['dm'] - w0['dm'] == last['claimed_dm'] >= earned and device() == wallet(), f"A 퇴각 단추 → 작전 포기로 보고 (DM {last['claimed_dm']}) · 기기 = 서버", (last, earned, device(), wallet()))
            a.battle()
            w0 = wallet()
            a.js("gameState.addDarkMatter(444);")
            a.wait(3600)   # 진행 사본(3초마다)이 남을 때까지
            a.page.reload()
            a.enter_v2()
            a.wait(11000)  # 방금 남긴 사본은 다른 탭일 수 있어 9초 뒤에 보냄
            last = sql(state, 'SELECT result, claimed_dm FROM battle_logs ORDER BY id DESC LIMIT 1')[0]
            check(last['result'] == 'quit' and last['claimed_dm'] >= 444 and wallet()['dm'] - w0['dm'] == last['claimed_dm'], f"A 전투 중 새로고침 → 다음 접속 때 그 판을 보고 (DM {last['claimed_dm']})", (last, w0, wallet()))
            a.js("window.madOverlordGameV2.switchScreen('lab'); window.madOverlordGameV2.switchScreen('menu');")
            a.wait(1200)
            check(device() == wallet(), 'A 연구소를 나가면 기기 잔고 = 서버', (device(), wallet()))

            # ===== 브라우저 A: 저장을 고침 → 되돌리기 (7단계) =====
            hid = a.js("""const { isDropOnly } = await import('/js/engine_v2/sets_v2.js'); const { PARTS_DB } = await import('/js/data/parts.js');
                const p = Object.values(PARTS_DB).flat().find(p => isDropOnly(p) && !progress.owned.has(p.id)); progress.owned.add(p.id); gameState.darkMatter += 999999; gameState.notify(); return p.id;""")
            a.js("window.madOverlordGameV2.switchScreen('lab'); window.madOverlordGameV2.switchScreen('menu');")
            a.page.wait_for_selector('#btn-select-v2', state='visible', timeout=15000)
            a.wait(500)
            a.enter_v2()
            a.page.wait_for_selector('.v2-account__panel [data-notice]', timeout=10000)
            note = a.page.locator('.v2-account__panel [data-notice]').inner_text()
            check('되돌렸어요' in note and not a.js(f"return progress.owned.has('{hid}');") and device() == wallet(), 'A 저장을 고침(드랍 파츠 + DM 99만) → 서버가 거부 → 서버 기록으로 다시 시작 · 안내', (note, device(), wallet()))
            a.shot('cloud_reverted')
            a.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.closeAccount();")
            st['dm'] = wallet()['dm']
            st['stages'] = a.js("return Object.keys(progress.stages).filter(k => progress.stages[k].cleared).length;")

            # ===== 브라우저 B: 같은 구글 계정 → 기록이 둘 → 서버 기록 =====
            b = open_game(pw, base, api, 'webA')
            b.js("progress.recordStage('1-1', { stars: [true, false, false], cleared: true, time: 70 }, 'normal'); gameState.darkMatter += 500; gameState.notify(); progress.save();")   # 게스트 진행이 있어야 고르기 화면
            link_click(b)
            b.page.wait_for_selector('.v2-account__panel[data-state="conflict"]', timeout=10000)
            cards = b.js("return [...document.querySelectorAll('.v2-account__card')].map(c => c.textContent);")
            check(len(cards) == 2 and f"{st['dm']:,}" in cards[1], 'B: 기록이 둘 — 구글 계정 카드에 A의 DM', cards)
            b.page.click('.v2-account__card[data-side="server"]')
            b.page.click('.v2-account [data-act=choose]')
            b.page.click('.v2-account [data-act=choose]')
            sb = after_restart(b)
            check(sb['dm'] == st['dm'] and sb['stages'] == st['stages'], 'B: 구글 계정 기록으로 이어 함 (A와 같은 DM · 깬 판)', sb)
            lvb = b.js(f"return progress.levelOf('{up['id']}');")
            check(lvb == up['lv'], f"B: A가 강화한 레벨 그대로 (Lv{lvb})", lvb)
            check('구글 계정에 저장된 기록' in sb['notice'] and '5,000' not in sb['notice'], 'B: 안내 — 서버 기록으로, 보상 없음', sb['notice'])
            # ===== 브라우저 B: 로그아웃 → 기기 비움 → 다시 로그인 (D-184) =====
            b.js("progress.stamina.v = 11; progress.save(); const acc = await import('/js/ui_v2/account_v2.js'); acc.closeAccount();")
            b.js("const s = await import('/js/ui_v2/settingsPanel_v2.js'); s.openSettings();")
            b.page.wait_for_selector('[data-act="wipe"]', state='attached', timeout=5000)
            b.js("window.confirm = () => true; document.querySelector('[data-act=wipe]').click(); document.querySelector('[data-act=import-save]').click();")
            b.wait(300)
            guard = b.js("return { wipe: document.querySelector('[data-act=wipe]').textContent, imp: document.querySelector('[data-out=import]').textContent, save: !!localStorage.getItem('mo_v2_save') };")
            check('초기화할 수 없어요' in guard['wipe'] and '로그아웃한 뒤' in guard['imp'] and guard['save'], 'B 연동 중에는 진행 초기화 · 백업 불러오기를 막고 이유를 보임', guard)
            b.key('Escape')
            b.wait(400)
            b.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.openAccount('settings');")
            # 인터넷이 끊긴 채 로그아웃 → 지우지 않고 알림
            b.page.context.route(f'{api}/**', lambda route: route.abort())
            b.page.click('.v2-account [data-act=signout]')
            b.page.wait_for_selector('.v2-account__panel [data-unsynced]', timeout=20000)
            b.shot('cloud_signout_offline')
            un = b.js("return { state: document.querySelector('.v2-account__panel').dataset.state, text: document.querySelector('[data-unsynced]').textContent, btn: document.querySelector('[data-act=signout]').textContent, save: !!localStorage.getItem('mo_v2_save') };")
            check(un['state'] == 'linked' and '저장하지 못한' in un['text'] and un['btn'] == '그래도 로그아웃' and un['save'], 'B 인터넷 없이 로그아웃 → 지우지 않고 경고 · 한 번 더 확인', un)
            b.page.context.unroute(f'{api}/**')
            b.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.closeAccount(); acc.openAccount('settings');")
            b.page.click('.v2-account [data-act=signout]')
            b.page.wait_for_selector('#btn-select-v2', state='visible', timeout=30000)
            b.wait(500)
            b.enter_v2()
            b.page.wait_for_selector('.v2-account__panel[data-state="guest"]', timeout=10000)
            b.shot('cloud_signed_out')
            sg = b.js("""return { notice: document.querySelector('.v2-account__panel [data-notice]')?.textContent || '', token: !!localStorage.getItem('mo_api_session'), dm: gameState.darkMatter,
                stages: Object.keys(progress.stages).length, base: !!localStorage.getItem('mo_api_base') };""")
            revoked = sql(state, 'SELECT count(*) AS n FROM auth_sessions WHERE revoked_at IS NOT NULL')[0]['n']
            check('로그아웃했어요' in sg['notice'] and not sg['token'] and sg['dm'] == 2500 and sg['stages'] == 0 and not sg['base'] and revoked == 1, 'B 로그아웃: 기기 기록을 비우고 처음 상태로 · 안내 · 서버 세션 폐기', (sg, revoked))
            link_click(b)
            sb2 = after_restart(b)
            stam = b.js("return progress.stamina.v;")
            again = b.js("const c = await import('/js/engine_v2/cloudSave_v2.js'); await c.uploadNow('t1'); return await c.uploadNow('t2');")
            check(again == 'same', 'B 바뀐 것이 없으면 저장을 다시 올리지 않음 (무료 한도)', again)
            check(sb2['dm'] == st['dm'] and sb2['stages'] == st['stages'] and b.js(f"return progress.levelOf('{up['id']}');") == up['lv'], 'B 다시 로그인: 고르기 화면 없이 이전 진행이 그대로 (DM · 깬 판 · 강화)', sb2)
            check(11 <= stam <= 12, f'B 피로도도 이어짐 (로그아웃 · 로그인으로 다시 가득 차지 않음 — {stam})', stam)

            # ===== 브라우저 A: 계정 삭제 =====
            a.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.openAccount('settings');")
            a.page.click('.v2-account [data-act=delete]')
            a.page.click('.v2-account [data-act=delete]')
            a.page.wait_for_selector('.v2-account__panel[data-state="guest"]', timeout=10000)
            status = sql(state, 'SELECT status FROM users')[0]['status']
            check(status == 'deleted' and not a.js("return !!localStorage.getItem('mo_api_session');"), 'A 계정 삭제: 서버 deleted · 게스트로', status)
            for name, g in (('A', a), ('B', b)):
                errors = [e for e in g.errors if not (name == 'B' and 'ERR_FAILED' in e)]   # B는 일부러 인터넷을 끊음
                refused = [e for e in errors if '409' in e]
                if name == 'A' and len(refused) == 1:   # 고친 저장을 서버가 거부한 것 (되돌리기 검사)
                    errors.remove(refused[0])
                check(not errors, f'{name}: 화면 오류 · CORS 오류 없음', errors[:3])
                g.close()
    finally:
        worker.terminate()
        httpd.shutdown()
    fail = results.count(False)
    print(f"\n== 통과 {results.count(True)} / 실패 {fail} ==")
    sys.exit(1 if fail else 0)


if __name__ == '__main__':
    main()
