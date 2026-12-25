import http.server, socketserver

PORT = 8099
H = http.server.SimpleHTTPRequestHandler
# Windows에서 .js가 text/plain으로 나가 ES 모듈이 차단되는 문제를 막는다.
H.extensions_map['.js']  = 'text/javascript'
H.extensions_map['.mjs'] = 'text/javascript'
H.extensions_map['.css'] = 'text/css'
H.extensions_map['.webp'] = 'image/webp'   # 이펙트 그림 시트 (D-062)


# 브라우저가 이미지를 한꺼번에 요청해도 연결이 거부되지 않도록 요청마다 스레드로 처리하고 대기열을 늘린다.
class Server(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True
    request_queue_size = 64


def open_server():
    # Windows가 8099를 예약했거나(Hyper-V · WSL · Docker) 다른 프로그램이 쓰면 WinError 10013 → 80번으로 (2026-12-25).
    # 개발 서버(server/wrangler.jsonc ALLOWED_ORIGINS)가 받는 주소가 http://localhost:8099 와 http://localhost 뿐이라 다른 번호는 쓰지 않음
    try:
        return Server(('0.0.0.0', PORT), H), f'http://localhost:{PORT}/'
    except OSError as e:
        print(f'{PORT}번 포트를 쓸 수 없어 80번으로 켭니다. ({e})')
    try:
        return Server(('127.0.0.1', 80), H), 'http://localhost/'
    except OSError as e:
        raise SystemExit(f'80번 포트도 쓸 수 없습니다. ({e})\n이 글을 Claude에게 알려 주세요.')


httpd, url = open_server()
with httpd:
    print(f'serving on {url}')
    httpd.serve_forever()
