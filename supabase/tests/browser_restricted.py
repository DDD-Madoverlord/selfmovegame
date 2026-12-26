"""이용 제한 안내 브라우저 검사 (D-186): 관리자가 계정을 제한하면 게임에 안내가 보이는지 — 진짜 게임 화면 + 로컬 서버

  python supabase/tests/browser_restricted.py        (프로젝트 루트에서 — browser_cloud.py와 같은 준비)
"""
import sys

from browser_cloud import after_restart, check, link_click, open_game, results, sql, start_server, start_worker, sync_playwright


def main():
    httpd, base = start_server()
    worker, api, state = start_worker(base)
    try:
        with sync_playwright() as pw:
            g = open_game(pw, base, api, 'limited')
            link_click(g)
            after_restart(g)
            sql(state, "UPDATE users SET status = 'restricted'")
            g.page.reload()
            g.enter_v2()
            g.page.wait_for_selector('.v2-account__panel [data-restricted]', timeout=15000)
            check('서버에 저장되지 않' in g.page.text_content('.v2-account__panel'), '게임: 이용 제한이면 저장되지 않는다고 안내')
            g.shot('restricted')
            sql(state, "UPDATE users SET status = 'active'")
            g.page.reload()
            g.enter_v2()
            g.wait(2500)
            check(g.page.query_selector('[data-restricted]') is None, '게임: 제한이 풀리면 안내도 없음')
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
