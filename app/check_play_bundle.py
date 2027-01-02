# 플레이 스토어용 AAB의 필수 파일, 개발판 표식, 용량을 점검한다.
# 실행 예: python app/check_play_bundle.py app/dist/MadOverlord-0.2.4-b7-play.aab --top 10 --out 결과.md

import argparse
from collections import defaultdict
import math
from pathlib import Path, PurePosixPath
import re
import sys
from zipfile import BadZipFile, ZipFile


MB = 1024 * 1024
DIST = Path(__file__).resolve().parent / 'dist'
PUBLIC = 'base/assets/public/'
ASSETS = PUBLIC + 'assets/'
INDEX = PUBLIC + 'index.html'
FONTS = ASSETS + 'fonts/'
DEX_PATH = re.compile(r'base/dex/classes[0-9]*\.dex')
MANIFEST = 'base/manifest/AndroidManifest.xml'


def check_bundle(bundle, files):
    names = {file.filename for file in files}
    checks = []
    index_files = [file for file in files if file.filename == INDEX]
    pages = [bundle.read(file) for file in index_files]
    for marker in ('madOverlordUpdateFeed', 'madOverlordDevTools', 'fonts.googleapis.com'):
        count = sum(marker.encode('ascii') in page for page in pages)
        evidence = f'`{INDEX}` 검사 {len(pages)}개 · 발견 {count}개' if pages else f'`{INDEX}` 누락'
        checks.append((bool(pages) and count == 0, f'`{marker}` 없음', evidence))

    plugins = ('AppUpdatePlugin', 'AppBackPlugin', 'RemoteFilesPlugin', 'PlayBillingPlugin')
    matches = {plugin: [] for plugin in plugins}
    dex_count = 0
    for file in files:
        if DEX_PATH.fullmatch(file.filename):
            dex_count += 1
            dex = bundle.read(file)
            for plugin in plugins:
                if plugin.encode('ascii') in dex:
                    matches[plugin].append(f'`{file.filename}`')

    for plugin, required in zip(plugins, (False, True, True, True)):
        found = matches[plugin]
        label = '포함' if required else '없음'
        evidence = f'DEX 검사 {dex_count}개 · 발견 {len(found)}개'
        if found:
            evidence += ' · ' + ', '.join(found)
        checks.append((dex_count > 0 and bool(found) == required, f'`{plugin}` {label}', evidence))

    # 구글 플레이 결제 (D-202) — 이 권한과 라이브러리가 든 묶음을 올려야 플레이 콘솔에서 상품을 만들 수 있음
    manifest = bundle.read(MANIFEST) if MANIFEST in names else b''
    library = re.search(rb'billingclient\.version.{1,120}?([0-9]+\.[0-9]+\.[0-9]+)', manifest, re.S)
    checks.append((b'com.android.vending.BILLING' in manifest and library is not None, '결제 권한 · 결제 라이브러리 포함',
                   f'`{MANIFEST}` · 라이브러리 {library.group(1).decode() if library else "없음"}'))

    for path in (FONTS + 'fonts.css', PUBLIC + 'js/engine_v2/devGate_v2.js',
                 PUBLIC + 'js/engine_v2/errorLog_v2.js', PUBLIC + 'js/ui_v2/backButton_v2.js'):
        found = path in names
        checks.append((found, f'`{path}` 포함', '파일 확인' if found else '파일 누락'))

    font_count = sum(file.filename.startswith(FONTS) and file.filename.lower().endswith('.woff2')
                     for file in files)
    checks.append((font_count > 0, '`.woff2` 글꼴 1개 이상', f'`{FONTS}` 아래 {font_count}개'))
    return checks


def size_table(first_column, groups):
    lines = [f'| {first_column} | 압축 크기(MB) | 원래 크기(MB) | 파일 수 |',
             '| --- | ---: | ---: | ---: |']
    totals = [(name, sum(file.compress_size for file in files),
               sum(file.file_size for file in files), len(files)) for name, files in groups]
    for name, compressed, original, count in sorted(totals, key=lambda row: -row[1]):
        name = name.replace('|', r'\|')
        lines.append(f'| `{name}` | {compressed / MB:.3f} | {original / MB:.3f} | {count:,} |')
    return lines


def make_report(path, limit_mb, top):
    size = path.stat().st_size
    with ZipFile(path) as bundle:
        files = [file for file in bundle.infolist() if not file.is_dir()]
        checks = check_bundle(bundle, files)

    size_mb = size / MB
    ratio = size_mb / limit_mb
    over_limit = size_mb > limit_mb
    if over_limit:
        status = '⚠ 한도 초과'
    elif ratio > 0.8:
        status = '주의 · 한도의 80% 초과'
    else:
        status = '한도 이내'

    original = sum(file.file_size for file in files)
    lines = [
        '# 플레이 스토어용 AAB 점검', '',
        '## 요약', '',
        f'- 파일 이름 `{path.name}`',
        f'- AAB 크기 {size_mb:,.2f} MB · 압축을 푼 크기 합 {original / MB:,.2f} MB · 파일 {len(files):,}개',
        f'- 점검 한도 {limit_mb:g} MB 대비 {ratio:.1%} · {status}',
        '- 한도는 `--limit-mb`로 지정한 점검 기준입니다. 실제 플레이 스토어 한도는 스토어 문서를 확인하세요.',
        '- 크기는 1 MB를 1,048,576바이트로 계산합니다.', '',
        '## 점검표', '',
        '| 결과 | 항목 | 근거 |',
        '| --- | --- | --- |',
    ]
    for passed, label, evidence in checks:
        mark = '✅' if passed else '❌'
        lines.append(f'| {mark} | {label} | {evidence} |')

    folders = defaultdict(list)
    extensions = defaultdict(list)
    for file in files:
        name = file.filename
        if name.startswith(ASSETS):
            parts = name[len(ASSETS):].split('/')
            folder = '/'.join(parts[:-1][:2]) or '(assets 바로 아래)'
            folders[folder].append(file)
        extensions[PurePosixPath(name).suffix.lower() or '(확장자 없음)'].append(file)

    largest = sorted(files, key=lambda file: -file.compress_size)[:top]
    lines += ['', '## 폴더별 크기 (`base/assets/public/assets/` 아래 두 단계)', '']
    lines += size_table('폴더', folders.items())
    lines += ['', f'## 가장 큰 파일 {len(largest)}개 (압축 크기 기준)', '']
    lines += size_table('파일', ((file.filename, [file]) for file in largest))
    lines += ['', '## 확장자별 합계', '']
    lines += size_table('확장자', extensions.items())
    return '\n'.join(lines) + '\n', int(over_limit or any(not passed for passed, _, _ in checks))


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description='플레이 스토어용 AAB를 점검합니다.')
    parser.add_argument('aab', nargs='?', type=Path, help='AAB 경로 (기본값은 app/dist의 최신 플레이판)')
    parser.add_argument('--limit-mb', type=float, default=200, help='점검 한도 (기본값 200 MB)')
    parser.add_argument('--top', type=int, default=25, help='큰 파일을 표시할 개수 (기본값 25)')
    parser.add_argument('--out', type=Path, help='마크다운 결과를 함께 저장할 경로')
    args = parser.parse_args()
    if not math.isfinite(args.limit_mb) or args.limit_mb <= 0:
        parser.error('--limit-mb는 0보다 큰 유한한 수여야 합니다.')
    if args.top < 0:
        parser.error('--top은 0 이상의 정수여야 합니다.')

    try:
        path = args.aab
        if path is None:
            candidates = (file for file in DIST.glob('*-play.aab') if file.is_file())
            path = max(candidates, key=lambda file: file.stat().st_mtime_ns, default=None)
            if path is None:
                raise FileNotFoundError(f'{DIST}에 -play.aab로 끝나는 파일이 없습니다.')
        report, status = make_report(path, args.limit_mb, args.top)
        if args.out is not None:
            if args.out.exists() and args.out.samefile(path):
                raise ValueError('--out에는 입력 AAB와 다른 경로를 지정해야 합니다.')
            args.out.write_text(report, encoding='utf-8')
    except (OSError, BadZipFile, RuntimeError, ValueError) as error:
        print(f'점검 결과를 만들 수 없습니다. {error}', file=sys.stderr)
        return 1

    print(report, end='')
    return status


if __name__ == '__main__':
    sys.exit(main())
