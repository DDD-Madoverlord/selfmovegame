"""9단계 브라우저 검사 (D-186 · D-187): 로그인 화면 · 관리자 대시보드 화면(PC · 휴대폰) + 이용 제한 안내가 게임에 보이는지

  python supabase/tests/browser_admin.py        (프로젝트 루트에서 — browser_cloud.py와 같은 준비)
  화면 사진을 남기려면: ADMIN_SHOTS=폴더
"""
import csv
import io
import json
import os
import subprocess
import sys
import time

from browser_cloud import SERVER, after_restart, check, link_click, open_game, results, sql, start_server, start_worker, sync_playwright

SHOTS = os.environ.get('ADMIN_SHOTS')
PAGES = ['overview', 'users', 'payments', 'payments?view=refunds', 'errors', 'audit', 'economy', 'retention', 'archive', 'settings']


def start_admin(state, api):
    seed = subprocess.run(['node', os.path.join(SERVER, 'tests', 'worker', 'admin_seed.mjs')], check=True, capture_output=True).stdout
    subprocess.run(['node', os.path.join(SERVER, 'tests', 'sqlrun.mjs'), 'file'], cwd=SERVER, env={**os.environ, 'DB_URL': state}, input=seed, check=True, capture_output=True)
    # 이번 주 기록을 '다음 주 월요일 새벽'에 파일로 저장한 것처럼
    import urllib.request
    later = int(time.time() * 1000) + 8 * 86400000
    day = time.strftime('%Y-%m-%d', time.gmtime(later / 1000 + 9 * 3600))
    keep = sql(state, "SELECT value FROM admin_settings WHERE key = 'cron.state'")[0]['value']
    put = lambda v: sql(state, f"UPDATE admin_settings SET value = '{v}' WHERE key = 'cron.state'")
    put(json.dumps({'hourlyAt': later, 'day': day, 'step': 0}))
    urllib.request.urlopen(urllib.request.Request(f'{api}/functions/v1/api/internal/cron?time={later}', method='POST', headers={'x-cron-secret': 'test-secret-0123456789abcdef0123456789abcdef'})).read()
    put(keep)
    proc = subprocess.Popen(['node', os.path.join(SERVER, 'tests', 'serve_test.mjs'), 'admin', state, api], cwd=SERVER, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    return proc, json.loads(proc.stdout.readline())['url']


def until(page, expr, sec=15):
    """화면의 보안 규칙(CSP)이 eval을 막아 wait_for_function을 못 씀 → 직접 되풀이해 확인"""
    end = time.time() + sec
    while time.time() < end:
        if page.evaluate(expr):
            return
        time.sleep(0.05)
    raise TimeoutError(expr)


def ready(page):
    until(page, "!document.querySelector('.loading') && !document.querySelector('#page-content').hasAttribute('aria-busy') && document.querySelector('#page-content').children.length")


def go(page, route):
    page.evaluate("r => { if (location.hash === '#' + r) navigate(r); else location.hash = r; }", route)
    page.wait_for_timeout(80)
    ready(page)


PW1, PW2 = '파란 고래가 춤춘다 77', '초록 거북이 88 마리'
ME = 'local-admin@localhost'


def login(page, password=PW1):
    page.fill('#email', ME)
    page.fill('#password', password)
    page.click('#submit')


def shot(page, name, full=True):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        page.screenshot(path=os.path.join(SHOTS, name + '.png'), full_page=full)


def main():
    httpd, base = start_server()
    worker, api, state = start_worker(base)
    admin = None
    try:
        with sync_playwright() as pw:
            # ===== 게임: 연동한 계정이 이용 제한되면 안내가 보임 =====
            g = open_game(pw, base, api, 'limited')
            link_click(g)
            after_restart(g)
            sql(state, "UPDATE users SET status = 'restricted'")
            g.page.reload()
            g.enter_v2()
            g.page.wait_for_selector('.v2-account__panel [data-restricted]', timeout=15000)
            check('서버에 저장되지 않' in g.page.text_content('.v2-account__panel'), '게임: 이용 제한이면 저장되지 않는다고 안내')
            if SHOTS:
                shot(g.page, 'game_restricted', False)
            sql(state, "UPDATE users SET status = 'active'")
            g.page.reload()
            g.enter_v2()
            g.wait(2500)
            check(g.page.query_selector('[data-restricted]') is None, '게임: 제한이 풀리면 안내도 없음')
            g.close()
            wipe = '; '.join(f'DELETE FROM {t}' for t in ('refund_requests', 'audit_flags', 'battle_logs', 'asset_ledger', 'pass_claims', 'purchases', 'user_state', 'save_snapshots', 'consent_logs', 'daily_activity', 'installs', 'balance_checkpoints', 'users'))
            for i in range(5):   # 게임 서버가 마지막 기록을 쓰는 중이면 잠겨 있음
                try:
                    sql(state, wipe)
                    break
                except subprocess.CalledProcessError:
                    if i == 4:
                        raise
                    time.sleep(1)

            admin, url = start_admin(state, api)
            browser = pw.chromium.launch()
            # ===== 비밀번호 정하기 링크 → 로그인 =====
            ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, locale='ko-KR')
            page = ctx.new_page()
            page.goto(url)
            check(page.inner_text('#title') == '관리자 로그인' and not page.query_selector('#page-content'), '로그인 전에는 로그인 화면만')
            shot(page, 'login_pc', False)
            login(page, 'wrong password 1234')
            until(page, "document.querySelector('#error').textContent !== ''")
            check('맞지 않습니다' in page.inner_text('#error') and page.is_enabled('#submit'), '틀린 비밀번호 → 까닭을 알려 주고 다시 할 수 있음')
            # 배포 직후처럼 key.js를 못 받은 경우: 까닭을 알려 주고, 새로 고침하면 링크가 이어짐
            page.route('**/key.js', lambda route: route.fulfill(status=503, body='x', content_type='text/html'))
            page.goto('about:blank')
            page.goto(f'{url}/#setup=local-admin%40localhost:test-setup-code-0123456789abcdef')
            until(page, "document.querySelector('#error').textContent !== ''")
            broken = page.inner_text('#error')
            page.unroute('**/key.js')
            page.reload()
            until(page, "document.querySelector('#title')?.textContent === '비밀번호 정하기'")
            check('새로 고침' in broken, '파일을 덜 받은 화면: 새로 고침 안내 → 새로 고치면 비밀번호 정하기가 이어짐', broken)
            page.goto('about:blank')
            page.goto(f'{url}/#setup=local-admin%40localhost:test-setup-code-0123456789abcdef')
            until(page, "document.querySelector('#title')?.textContent === '비밀번호 정하기'")
            check('setup' not in page.url and page.input_value('#email') == ME, '링크의 코드를 주소창에 남기지 않음')
            page.fill('#password', PW1)
            page.fill('#again', PW1 + 'x')
            page.click('#submit')
            check('서로 다릅니다' in page.inner_text('#error'), '두 칸이 다르면 알려 줌')
            shot(page, 'setup_pc', False)
            page.fill('#again', PW1)
            page.click('#submit')
            page.wait_for_selector('#page-content')
            ready(page)
            check('운영 현황' in page.inner_text('#page-title') and page.evaluate('document.cookie') == '', '비밀번호를 정하면 바로 들어감 · 쿠키는 화면에서 못 읽음')
            # 비밀번호 바꾸기 · 로그아웃 · 다시 로그인
            go(page, 'settings')
            page.click('#change-password')
            page.fill('[data-f=now]', PW1)
            page.fill('[data-f=next]', PW2)
            page.fill('[data-f=again]', PW2)
            shot(page, 'pc_change_password', False)
            page.click('#save-password')
            until(page, "document.querySelector('#toast').textContent.includes('비밀번호를 바꿨습니다')")
            ready(page)
            page.click('#logout')
            page.wait_for_selector('#password')
            login(page, PW1)
            until(page, "document.querySelector('#error').textContent !== ''")
            page.fill('#password', PW2)
            page.click('#submit')
            page.wait_for_selector('#page-content')
            ready(page)
            check(True, '비밀번호 바꾸기 → 로그아웃 → 새 비밀번호로만 들어감')
            sql(state, 'DELETE FROM admin_sessions')
            page.click('#navigation [data-page=users]')
            page.wait_for_selector('.problem')
            check('다시 로그인' in page.inner_text('.problem'), '로그인 시간이 끝나면 다시 로그인하라고 안내')
            page.click('.problem button')
            page.wait_for_selector('#password')
            check(True, '단추를 누르면 로그인 화면으로')
            ctx.close()
            for name, size in (('pc', {'width': 1440, 'height': 900}), ('mobile', {'width': 390, 'height': 844})):
                ctx = browser.new_context(viewport=size, locale='ko-KR', timezone_id='America/New_York', accept_downloads=True)   # 관리자 PC 시간대가 달라도 한국 시각으로
                page = ctx.new_page()
                errors, dialogs = [], []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'net::ERR' not in m.text and 'status of 400' not in m.text else None)
                page.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
                page.goto(url)
                shot(page, f'{name}_login', False)
                login(page, PW2)
                page.wait_for_selector('#page-content')
                ready(page)
                wide, bad = [], []
                for route in PAGES:
                    go(page, route)
                    if page.query_selector('.problem'):
                        bad.append(route)
                    if page.evaluate('document.documentElement.scrollWidth > innerWidth + 1'):
                        wide.append(route)
                    text = page.inner_text('body')
                    if any(w in text for w in ('undefined', 'NaN', '[object', '샘플', '데모', 'SAMPLE')):
                        bad.append((route, [w for w in ('undefined', 'NaN', '[object', '샘플', '데모', 'SAMPLE') if w in text]))
                    shot(page, f"{name}_{route.replace('?view=', '_')}")
                check(not bad, f'{name}: 화면 {len(PAGES)}가지가 모두 열림 · 빈 값 글자 없음', bad)
                check(not wide, f'{name}: 화면이 옆으로 넘치지 않음', wide)
                # 상세 창 6가지
                bad = []
                for fn, i in (('openUser', 'MO-000001'), ('openPayment', 'PAY-000004'), ('openRefund', 'REF-0001'), ('openError', 'ERR-0001'), ('openBug', 'BUG-0001'), ('openAudit', 'AUD-0001'), ('showProducts', '')):
                    page.evaluate(f"{fn}('{i}')")
                    until(page, "document.querySelector('#dialog-content h2')?.textContent !== '불러오는 중…'")
                    t = page.inner_text('#dialog-content')
                    if '불러오지 못했' in t or 'undefined' in t or 'NaN' in t or page.evaluate("(d => d.scrollWidth > d.clientWidth + 1)(document.querySelector('#detail-dialog'))"):
                        bad.append((fn, t[:120]))
                    shot(page, f'{name}_detail_{fn}', False)
                check(not bad, f'{name}: 상세 창 7가지', bad)
                page.click('#close-dialog')
                if name == 'pc':
                    # 검색 · 상태 고르기
                    go(page, 'users')
                    page.fill('#list-search', '여우')
                    until(page, "document.querySelectorAll('#list-body tr').length === 1")
                    check('빠른여우' in page.inner_text('#list-body'), '닉네임 검색')
                    page.fill('#list-search', '')
                    until(page, "document.querySelectorAll('#list-body tr').length === 4")
                    check('<img src=x' in page.inner_text('#list-body') and not page.query_selector('#list-body img'), '유저가 쓴 태그는 글자로만 보임')
                    # 보고서
                    with page.expect_download() as dl:
                        page.click('#export')
                    rows = list(csv.reader(io.StringIO(open(dl.value.path(), encoding='utf-8-sig').read())))
                    body = [r for r in rows if r and r[0].startswith('MO-')]
                    check(len(body) == 4 and any(r[1].startswith("'=1+1") for r in body), '보고서: 4명 · 계산식으로 시작하는 닉네임을 막음', rows)
                    # 기록 보관함: 받아서 풀린 CSV · 한 명만
                    go(page, 'archive')
                    with page.expect_download() as dl:
                        page.click('[data-archive=battle]')
                    name1 = dl.value.suggested_filename
                    rows = list(csv.reader(io.StringIO(open(dl.value.path(), encoding='utf-8-sig').read())))
                    check(name1.startswith('판기록_') and name1.endswith('.csv') and rows[0][:3] == ['번호', '유저', '시각(한국)'] and len(rows) == 2 and rows[1][1] == 'MO-000001' and rows[1][3] == '스테이지', '기록 보관함: 압축이 풀린 엑셀용 파일', (name1, rows[:2]))
                    page.fill('#archive-user', '1')
                    with page.expect_download() as dl:
                        page.click('[data-archive=ledger]')
                    rows = list(csv.reader(io.StringIO(open(dl.value.path(), encoding='utf-8-sig').read())))
                    check('_MO-000001.csv' in dl.value.suggested_filename and len(rows) >= 2 and all(r[1] == 'MO-000001' for r in rows[1:]), '기록 보관함: 한 명만 골라 받기', rows[:2])
                    page.fill('#archive-user', 'MO-000004')
                    page.click('[data-archive=battle]')
                    until(page, "document.querySelector('#toast').textContent.includes('없습니다')")
                    check('MO-000004' in page.inner_text('#toast'), '기록 보관함: 그 주에 기록이 없으면 알려 줌')
                    # 알림에서 미지급 결제로
                    page.click('#notifications')
                    shot(page, 'pc_notifications', False)
                    page.click('#notification-panel [data-alert=payment]')
                    page.wait_for_timeout(100)
                    ready(page)
                    check(page.locator('#list-body tr').count() == 1 and 'PAY-000004' in page.inner_text('#list-body'), '알림 → 미지급 결제만')
                    # 환불 처리: 메모 없이 → 안내, 완료는 두 번 눌러야
                    go(page, 'payments?view=refunds')
                    page.click('[data-refund="REF-0001"]')
                    page.wait_for_selector('[data-save=refund]')
                    page.select_option('[data-f=status]', 'refunded')
                    page.click('[data-save=refund]')
                    check(sql(state, 'SELECT status FROM purchases WHERE id = 1')[0]['status'] == 'fulfilled' and '한 번 더' in page.inner_text('[data-save=refund]'), '환불 완료: 첫 번째 누름은 확인만')
                    page.click('[data-save=refund]')
                    until(page, "document.querySelector('[data-result]').textContent !== ''")
                    check('메모' in page.inner_text('[data-result]'), '메모가 없으면 이유를 알려 줌')
                    page.fill('[data-f=adminNote]', '콘솔에서 환불')
                    page.click('[data-save=refund]')
                    page.click('[data-save=refund]')
                    until(page, "document.querySelector('#dialog-content')?.textContent.includes('처리 이력')")
                    check(sql(state, 'SELECT status FROM purchases WHERE id = 1')[0]['status'] == 'refunded', '환불 완료 저장 → 결제도 환불')
                    page.click('#close-dialog')
                    # 설정: 알림 끄기 · 관리자 추가
                    go(page, 'settings')
                    page.click('[data-setting=auditHigh]')
                    until(page, "document.querySelector('#toast').textContent.includes('껐습니다')")
                    page.click('[data-admin=""]')
                    page.fill('[data-f=email]', 'helper@example.com')
                    page.fill('[data-f=name]', '도우미')
                    page.click('[data-save=admin]:not([data-value])')
                    page.wait_for_selector('#setup-link')
                    link = page.input_value('#setup-link')
                    shot(page, 'pc_setup_link', False)
                    page.click('#close-dialog')
                    until(page, "document.querySelector('#page-content').textContent.includes('helper@example.com')")
                    check(sql(state, "SELECT role FROM admins WHERE email = 'helper@example.com'")[0]['role'] == 'viewer', '관리자 추가 (기본은 보기만)')
                else:
                    page.click('#more-menu')
                    page.click('#dialog-content [data-page=audit]')
                    page.wait_for_timeout(100)
                    ready(page)
                    check('이상행위 감사' in page.inner_text('#page-title') and not page.evaluate("document.querySelector('#detail-dialog').open"), '휴대폰: 더보기 메뉴로 이동')
                check(not errors, f'{name}: 화면 오류 없음', errors[:5])
                check(not dialogs, f'{name}: 유저가 쓴 스크립트가 실행되지 않음', dialogs)
                ctx.close()
            # 추가한 관리자가 받은 링크로 들어옴
            helper = browser.new_page()
            helper.goto(link)
            until(helper, "document.querySelector('#title')?.textContent === '비밀번호 정하기'")
            helper.fill('#password', PW1)
            helper.fill('#again', PW1)
            helper.click('#submit')
            helper.wait_for_selector('#page-content')
            ready(helper)
            check('보기만' in helper.text_content('#operator'), '추가한 관리자: 받은 링크에서 비밀번호를 정하고 들어옴 (보기만)')
            # 보기만 · 막힘
            sql(state, "UPDATE admins SET role = 'viewer' WHERE email = 'local-admin@localhost'")
            page = browser.new_page(viewport={'width': 1440, 'height': 900})
            page.goto(url + '/#settings')
            login(page, PW2)
            page.wait_for_selector('#page-content')
            ready(page)
            page.evaluate("openAudit('AUD-0002')")
            until(page, "document.querySelector('#dialog-content').textContent.includes('탐지 규칙')")
            check(page.is_disabled('[data-setting=auditHigh]') and not page.query_selector('[data-save]') and not page.query_selector('[data-admin]'), '보기만: 바꾸는 단추가 없음')
            sql(state, "UPDATE admins SET is_active = 0 WHERE email = 'local-admin@localhost'")
            page.reload()
            check(page.wait_for_selector('#password') and not page.query_selector('#page-content'), '막은 관리자: 로그인 화면으로 돌아감')
            browser.close()
    finally:
        worker.stdin.close()
        if admin:
            admin.stdin.close()
        httpd.shutdown()
    fails = [r for r in results if not r]
    print(f'{len(results) - len(fails)}/{len(results)}')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
