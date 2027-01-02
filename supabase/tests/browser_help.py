"""8단계 브라우저 검사 (D-185): 사용 기록 · 오류 보내기(동의 · 끄기) · 버그 제보 창 · 구매 내역과 환불 요청 — 진짜 게임 화면 + 로컬 서버

  python supabase/tests/browser_help.py        (프로젝트 루트에서 — browser_cloud.py와 같은 준비)
"""
import json
import sys
import time

from browser_cloud import Game, check, link_click, after_restart, results, sql, start_server, start_worker, sync_playwright


def enter(pw, base, api, who, consent):
    g = Game(pw, base, fresh=True)
    if consent:
        g.page.add_init_script("if (!localStorage.getItem('mo_v2_consent')) localStorage.setItem('mo_v2_consent', '{\"at\":1}');")
    g.page.goto(f'{base}/index.html?openGroups=1&skipTitle=1&server={api}&utm_source=tiktok&t={time.time()}')
    g.enter_v2()
    g.api, g.who = api, who
    g.wait(1200)
    return g


def main():
    httpd, base = start_server()
    worker, api, state = start_worker(base)
    n = lambda q: sql(state, f'SELECT count(*) AS n FROM {q}')[0]['n']
    try:
        with sync_playwright() as pw:
            g = enter(pw, base, api, 'help0', False)
            g.js("setTimeout(() => { throw new Error('동의 전 오류'); }, 0);")
            g.wait(300)
            g.js("window.dispatchEvent(new Event('pagehide'));")
            g.wait(800)
            check(n('installs') == 0 and n('error_groups') == 0, '약관 동의 전에는 사용 기록 · 오류를 보내지 않음')
            g.close()

            g = enter(pw, base, api, 'help1', True)
            inst = sql(state, 'SELECT * FROM installs')
            act = sql(state, 'SELECT * FROM daily_activity')
            check(len(inst) == 1 and not inst[0]['attribution'] and act[0]['sessions'] == 1, '동의한 게스트: 세션 시작 1번 · 주소에 붙은 utm은 보내지 않음 (D-204)', (inst, act))
            g.js("setTimeout(() => { throw new Error('시험 오류 123'); }, 0);")
            g.wait(300)
            g.js("const o = Date.now; Date.now = () => o() + 90000; window.dispatchEvent(new Event('pagehide')); Date.now = o;")   # 90초 플레이한 것처럼
            g.wait(1200)
            act = sql(state, 'SELECT * FROM daily_activity')[0]
            eg = sql(state, 'SELECT * FROM error_groups')
            check(act['play_sec'] >= 90 and act['error_count'] == 1, f"화면을 닫을 때 플레이 시간({act['play_sec']}초) · 오류 1건", act)
            check(len(eg) == 1 and '시험 오류' in eg[0]['title'], '오류 묶음에 보임', eg)
            raw = json.dumps(sql(state, 'SELECT * FROM error_events'), ensure_ascii=False)
            check('utm_source' not in raw and '127.0.0.1' not in raw, '오류 기록에 주소 · 시험 값이 섞이지 않음', raw[:300])

            # 버그 제보
            g.page.click('#btn-menu-settings-v2')
            g.page.locator('[data-act="bug-report"]').scroll_into_view_if_needed()
            g.shot('help_settings')
            g.page.click('[data-act="bug-report"]')
            g.page.click('.v2-bugreport [data-act="send"]')
            check('두 글자' in g.page.locator('.v2-bugreport [data-result]').inner_text(), '빈 제보 → 무엇을 적어야 하는지 안내')
            g.page.fill('.v2-bugreport [data-f="title"]', '2-B 보스전에서 멈춤')
            g.page.fill('.v2-bugreport [data-f="description"]', '보스가 나올 때 화면이 멈춰요 <b>태그</b>')
            g.page.fill('.v2-bugreport [data-f="steps"]', '2-B 출격\n보스 등장')
            g.page.select_option('.v2-bugreport [data-f="frequency"]', 'often')
            g.shot('help_bug')
            g.page.context.route(f'{api}/**', lambda r: r.abort())
            g.page.click('.v2-bugreport [data-act="send"]')
            g.wait(1800)
            off = g.js("return { t: document.querySelector('.v2-bugreport [data-result]').textContent, v: document.querySelector('.v2-bugreport [data-f=title]').value };")
            check('연결하지 못했어요' in off['t'] and off['v'], '인터넷이 끊김 → 안내 · 적은 내용은 그대로', off)
            g.page.context.unroute(f'{api}/**')
            g.page.click('.v2-bugreport [data-act="send"]')
            g.page.wait_for_selector('.v2-bugreport [data-done]', timeout=8000)
            br = sql(state, 'SELECT * FROM bug_reports')
            check(len(br) == 1 and 'BUG-0001' in g.page.locator('.v2-bugreport').inner_text() and br[0]['frequency'] == 'often' and json.loads(br[0]['steps']) == ['2-B 출격', '보스 등장'] and br[0]['related_error_id'] == eg[0]['id'],
                  '제보 접수 번호 · 재현 절차 · 마지막 오류와 연결', br)
            g.shot('help_bug_done')
            g.key('Escape')
            g.wait(200)
            check(g.page.locator('.v2-bugreport').count() == 0 and g.page.locator('.v2-settings').count() == 1, 'Escape는 위의 제보 창만 닫음')

            # 사용 기록 끄기
            g.page.click('[data-toggle="sendStats"]')
            g.page.click('.v2-settings [data-act="reset"]')
            check(g.js("return JSON.parse(localStorage.getItem('mo_v2_settings')).sendStats === false;"), "사용 기록 보내기를 끄면 '기본값'을 눌러도 꺼진 채")
            before = sql(state, 'SELECT sessions FROM daily_activity')[0]['sessions']
            g.page.reload()
            g.enter_v2()
            g.wait(1200)
            check(sql(state, 'SELECT sessions FROM daily_activity')[0]['sessions'] == before, '끈 뒤에는 보내지 않음')

            # 구매 내역 · 환불 요청
            link_click(g)
            after_restart(g)
            g.js("const acc = await import('/js/ui_v2/account_v2.js'); acc.closeAccount();")
            g.page.click('#btn-menu-shop-v2')
            g.page.click('.v2-shop [data-buy="supply_small"]')
            g.page.click('.v2-shop [data-act="purchase"]')
            g.page.wait_for_function("document.querySelector('.v2-shop [data-result]').textContent.includes('구매 성공')", timeout=8000)
            g.page.click('.v2-shop [data-act="purchases"]')
            g.page.wait_for_selector('.v2-purchases [data-ask]', timeout=8000)
            g.shot('help_purchases')
            g.page.click('.v2-purchases [data-ask]')
            g.page.select_option('.v2-purchases [data-f="reason"]', 'mistake')
            g.page.fill('.v2-purchases [data-f="message"]', '잘못 눌렀어요')
            g.shot('help_refund')
            g.page.click('.v2-purchases [data-act="request"]')
            g.page.wait_for_function("document.querySelector('.v2-purchases').textContent.includes('REF-0001')", timeout=8000)
            txt = g.page.locator('.v2-purchases').inner_text()
            rr = sql(state, 'SELECT * FROM refund_requests')
            check('환불 요청 접수' in txt and g.page.locator('.v2-purchases [data-ask]').count() == 0 and len(rr) == 1 and rr[0]['reason'] == 'mistake', '환불 요청 → 접수 번호 · 상태가 보이고 단추가 사라짐', (txt, rr))
            g.js("return window.madOverlordBack();")
            g.wait(200)
            check(g.page.locator('.v2-purchases').count() == 0 and g.page.locator('.v2-shop').count() == 1, '휴대폰 뒤로 단추 → 구매 내역만 닫힘')
            g.key('Escape')
            # 휴대폰 크기
            g.page.set_viewport_size({'width': 844, 'height': 390})
            g.wait(500)
            g.js("const h = await import('/js/ui_v2/helpDesk_v2.js'); h.openBugReport();")
            g.wait(300)
            g.shot('help_bug_phone')
            box = g.js("const p = document.querySelector('.v2-bugreport .v2-commerce__panel'), r = p.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight, scroll: p.scrollHeight > p.clientHeight ? getComputedStyle(p).overflowY : 'fit' };")
            check(box['top'] >= 0 and box['bottom'] <= box['h'] + 1 and box['scroll'] in ('auto', 'scroll', 'fit'), '휴대폰 가로 화면에서도 창이 안에 들어오고 밀어서 볼 수 있음', box)
            errors = [e for e in g.errors if 'ERR_FAILED' not in e and '시험 오류' not in e]
            check(not errors, '화면 오류 없음', errors[:3])
            g.close()
    finally:
        worker.stdin.close()
        worker.wait(20)
        httpd.shutdown()
    fail = results.count(False)
    print(f"\n== 통과 {results.count(True)} / 실패 {fail} ==")
    sys.exit(1 if fail else 0)


if __name__ == '__main__':
    main()
