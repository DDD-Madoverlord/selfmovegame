"""게임 글꼴을 앱 안에 넣기 (12-15, 출시 체크리스트 '글꼴을 앱 안에 넣기').
index.html이 Google Fonts에서 받아 쓰던 글꼴(Chakra Petch · Noto Sans KR · Orbitron — 모두 SIL OFL 1.1)을
assets/fonts/ 에 woff2로 받아 두고, 같은 내용의 assets/fonts/fonts.css 를 만든다.

  python tools/fonts/fetch_fonts.py          (저장소 맨 위에서)

Noto Sans KR은 Google이 글자 묶음(unicode-range) 120개쯤으로 나눠 준다. 그중 게임에 필요한 묶음만 받는다:
  게임 소스(js · html · css)에 나오는 글자 + 자주 쓰는 한글 2,350자(KS X 1001) + 기본 라틴 · 문장 부호.
한자만 든 묶음은 받지 않는다. 게임에 새 글자를 넣었으면 다시 돌린다 (없는 묶음의 글자는 기기 기본 글꼴로 보임).
"""
import os, re, sys, glob, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'fonts')
CSS_URL = ('https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,400;0,700;1,700'
           '&family=Noto+Sans+KR:wght@400;700;900&family=Orbitron:wght@500;800;900&display=swap')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'   # woff2를 받으려면 최신 브라우저 이름이 필요


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60).read()


def wanted_chars():
    chars = set(range(0x20, 0x7F))
    for b1 in range(0xB0, 0xC9):           # KS X 1001 한글 2,350자
        for b2 in range(0xA1, 0xFF):
            try: chars.add(ord(bytes([b1, b2]).decode('euc-kr')))
            except UnicodeDecodeError: pass
    files = [os.path.join(ROOT, 'index.html')] + glob.glob(os.path.join(ROOT, '*.css')) + glob.glob(os.path.join(ROOT, 'js', '**', '*.js'), recursive=True)
    for f in files:
        if os.sep + 'lib' + os.sep in f: continue
        chars.update(ord(c) for c in open(f, encoding='utf-8', errors='ignore').read())
    return chars


def in_range(spec, chars):
    for part in spec.replace(' ', '').split(','):
        m = re.fullmatch(r'U\+([0-9A-Fa-f?]+)(?:-([0-9A-Fa-f]+))?', part)
        if not m: continue
        lo = int(m.group(1).replace('?', '0'), 16)
        hi = int(m.group(2), 16) if m.group(2) else int(m.group(1).replace('?', 'F'), 16)
        if any(lo <= c <= hi for c in chars): return True
    return False


def main():
    os.makedirs(OUT, exist_ok=True)
    css = get(CSS_URL).decode('utf-8')
    chars = wanted_chars()
    blocks = re.findall(r'(?:/\*\s*([^*]+?)\s*\*/\s*)?(@font-face\s*\{[^}]+\})', css)
    out, names, skipped, total = [], {}, 0, 0
    for label, block in blocks:
        fam = re.search(r"font-family:\s*'([^']+)'", block).group(1)
        url = re.search(r'url\((https://[^)]+\.woff2)\)', block).group(1)
        rng = re.search(r'unicode-range:\s*([^;]+);', block)
        latin_only = fam != 'Noto Sans KR'
        if latin_only and (label or '') not in ('latin', ''):   # 라틴 글꼴은 기본 라틴 묶음만 (베트남어 · 태국어 · 확장 라틴 뺌)
            skipped += 1; continue
        if not latin_only and rng and not in_range(rng.group(1), chars - set(range(0x20, 0x7F)) if False else chars):
            skipped += 1; continue
        if url not in names:
            name = f"{fam.lower().replace(' ', '-')}-{len([n for n in names.values() if n.startswith(fam.lower().replace(' ', '-'))]):03d}.woff2"
            data = get(url)
            open(os.path.join(OUT, name), 'wb').write(data)
            names[url] = name; total += len(data)
        out.append(block.replace(url, names[url]))
    head = '/* 게임 글꼴 (앱 안에 넣음, 12-15) — tools/fonts/fetch_fonts.py가 만듦. 손으로 고치지 않음.\n   Chakra Petch · Noto Sans KR · Orbitron: SIL Open Font License 1.1 (assets/fonts/OFL-*.txt) */\n'
    open(os.path.join(OUT, 'fonts.css'), 'w', encoding='utf-8', newline='\n').write(head + '\n'.join(out) + '\n')
    print(f'글꼴 파일 {len(names)}개 · {total / 1024:.0f} KB · @font-face {len(out)}개 (안 받은 묶음 {skipped}개)')


if __name__ == '__main__':
    sys.exit(main())
