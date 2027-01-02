"""
Android 앱(Capacitor WebView)에 넣을 게임 파일 모으기 → app/www/ (D-073)

실행: app 폴더에서  python build_www.py      (npm run sync / npm run apk 가 이것부터 부름)
웹판: app 폴더에서  python build_www.py --web → app/web/ (Cloudflare Pages 정적 호스팅용)
  같은 복사 규칙·WebP 캐시를 쓰고 v2로 바로 들어가지만 앱 표시·업데이트 주소는 넣지 않는다.
  SNS meta·_headers를 넣고 무료 파일 한도를 검사한다. Gradle 동기화·배포는 하지 않는다.

- 저장소 맨 위의 index.html · index.css · ui_v2.css · ui_v2_mobile.css · js/ · assets/ 를 복사한다.
- 게임이 읽지 않는 원본 그림은 뺀다: 폴더 이름이 src · png · _sets_tmp 인 곳, *_raw.png · *_gemini.png (Gemini 원본, 약 450MB).
- index.html 에는 앱용 두 줄을 넣는다: 모드 고르는 첫 화면을 숨기고 v2(디커플드 엔진)로 바로 들어감.
- 게임 코드는 상대 경로만 쓰므로(fetch·import) 고칠 것이 없다.
- 리그 조각 PNG는 .png 이름을 쓰는 코드 때문에 이름은 유지하고 내용만 손실 WebP로 넣는다(WebView는 내용으로 읽음).
- 앱 용량 100MB 아래 (D-162, 2026-12-13): 그림 · 배경음 · 로고 영상을 빌드 때 다시 압축한다(아래 IMG_RULES · MEDIA_RULES,
  저장소 원본은 그대로). 앱판은 구역 배경음 · 스토리 인트로 2~10(REMOTE)을 앱에 넣지 않고 app/remote/에 따로 모아
  서버(--assets 주소, 없으면 업데이트 정보 주소의 폴더)에 올리게 한다 — 앱은 처음 쓸 때 받아 둠
  (js/engine_v2/remoteAssets_v2.js · RemoteFilesPlugin.java). 웹판은 모두 넣는다(웹판이 곧 그 서버가 될 수 있음).
  --bundle-remote: 앱판에도 모두 넣음(예전처럼).
- 변환 캐시는 app/_webp_cache/에 보관하며, --no-webp로 원본 복사를 비교할 수 있다(이때는 다시 압축도 안 함).
- 버전: js/version_v2.js의 VERSION·BUILD로 android/app/build.gradle의 versionName·versionCode를 맞춘다 (D-074).
- 업데이트 정보 주소 (D-081): app/update.local.json(저장소에 올리지 않음)의 "feed"(NAS의 latest.json)를 앱에 넣는다.
  없으면 넣지 않음 → 앱은 GitHub 최신 릴리스를 읽음. --feed <주소> 또는 --config <설정 파일>로 바꿀 수 있음(시험용).
"""
from concurrent.futures import ProcessPoolExecutor
from html import escape
from io import BytesIO
from itertools import repeat
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'www')
WEB_OUT = os.path.join(HERE, 'web')
WEB_REVIEW_OUT = os.path.join(HERE, 'web_review')   # 심사용 웹판 (--web --review) — 공개 주소에 올리지 않음
WEBP_CACHE = os.path.join(HERE, '_webp_cache')
REMOTE_OUT = os.path.join(HERE, 'remote')   # 앱 밖에 둘 파일 (서버에 경로 그대로 올림)
WEBP_WORKERS = min(8, os.cpu_count() or 1)

# ---- 빌드 때 다시 압축 (D-162) — 위에서 처음 맞는 규칙 하나. 결과가 원본보다 크면 원본 그대로 ----
# 휴대폰 가로 화면(높이 1080 화소)에서 전투 화면은 논리 크기의 약 1.5배 화소로 그려짐(세로 약 730 논리 px를 화면 높이에 맞춤)
#   → 적 시트는 그 밀도(density)까지만: enemyArt_v2.js의 frameWidth × frames보다 2배로 저장된 것을 1.5배로
#   (CSS background-size: auto 100%라 해상도가 바뀌어도 코드는 그대로). 이펙트도 코드가 naturalWidth / frames로 칸을 재서 줄여도 됨
IMG_RULES = [
    ('assets/sprites/rig/', '.webp', {'quality': 72, 'alpha_quality': 75, 'density': 1.5}),   # 적 · 보스 시트
    ('assets/sprites/rig/', '.png', {'quality': 72, 'alpha_quality': 75}),                    # 리그 조각 (이름 .png, 내용 WebP — 10-26 D-089)
    ('assets/sprites/vfx/', '.webp', {'quality': 78, 'alpha_quality': 80, 'scale': 0.75}),     # 이펙트 시트
    ('assets/sprites/stage/', '.webp', {'quality': 70, 'alpha_quality': 80}),                  # 배경 · 거점
    ('assets/sprites/dispatch/', '.webp', {'quality': 70, 'alpha_quality': 80}),
    ('assets/sprites/intro/', '.webp', {'quality': 70, 'alpha_quality': 80}),                  # 스토리 인트로 컷 · 얼굴
    ('assets/sprites/player/', '.png', {'quality': 78, 'alpha_quality': 80}),                  # 예전 주인공 프레임 (이름 .png, 내용 WebP)
]
# ffmpeg가 PATH에 있어야 함 (없으면 원본 그대로)
MEDIA_RULES = [
    ('assets/audio/bgm/', '.ogg', ['-vn', '-c:a', 'libvorbis', '-q:a', '1']),               # 배경음 (구역 곡 포함) q3 → q1
    ('assets/video/', '.mp4', ['-an', '-vf', "scale='if(gt(iw,ih),1280,720)':-2", '-c:v', 'libx264', '-crf', '26',
                               '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']),   # 로고 영상 4.5초 1080p → 720p
]
# 앱판에서 앱 밖에 두는 파일 (처음 쓸 때 서버에서 받음) — 구역 배경음 · 스토리 인트로 컷(구역 2~10; 구역 1은 첫 출격 · 타이틀 그림이라 앱에)
REMOTE = ('assets/audio/bgm/zone/',) + tuple(f'assets/sprites/intro/st{n}/' for n in range(2, 11))

FILES = ['index.html', 'index.css', 'ui_v2.css', 'ui_v2_mobile.css',
         'rig_test.html']   # 연구소 스킬 미리보기가 iframe으로 씀 (11-05 피드백 11번, lab_v2.js previewSkill)
DIRS = ['js', 'assets']
SKIP_DIRS = {'src', 'png', '_sets_tmp', '__pycache__'}
SKIP_SUFFIX = ('_raw.png', '_gemini.png', '.psd', '.md', '.zip')
# 게임이 읽지 않는 폴더 (앱 묶음에서 뺌) — 배경음 후보 곡(11-06 추가, 약 97MB): 게임은 bgm/menu·battle·boss.ogg만 씀 (sound_v2.js BGM, 2026-11-10 빌드 24)
SKIP_PATHS = {'assets/audio/bgm/main', 'assets/audio/bgm/stage', 'assets/audio/sound_picks_20261116', 'assets/audio/sungyong_20261107',   # 선정 묶음 · 성용 효과음 원본 — 게임은 sfx_new/ · sfx_team/ · bgm/zone/의 ogg만 씀
              'assets/sprites/parts/doll/concepts'}   # 인형사 레전더리 콘셉트 원본 (게임이 안 읽음, 3.2MB — D-162)

MODE_STYLE = '<style>#screen-mode-selector{display:none!important}</style>'
APP_HEAD = MODE_STYLE + '<script>window.madOverlordApp = true;</script>'
# 기존 모드 선택 스크립트(모듈) 뒤에 실행 → v2 버튼을 눌러 main_v2.js를 불러옴
# (12-26부터 index.html이 스스로 v2로 들어가 선택 화면을 지움 — 단추가 없으면 아무것도 하지 않음. 주소에 ?mode=select가 붙어도 앱은 v2로)
APP_BOOT = '<script type="module">document.getElementById("btn-select-v2")?.click();</script>'
WEB_DESCRIPTION = '로봇·괴수·이형의 군단을 조립해 싸우는 자동 전투 게임'
WEB_IMAGE = ''   # 미리보기 그림이 정해지면 전체 주소를 넣음
WEB_HEADERS = '''/assets/*
  Cache-Control: public, max-age=86400
/index.html
  Cache-Control: no-cache
/
  Cache-Control: no-cache
/js/*
  Cache-Control: no-cache
/*.css
  Cache-Control: no-cache
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
'''
# 심사용 웹판: 검색에 걸리지 않게 ('/*' 묶음에 이어 붙음 — 12-28, 심사 전용 주소에 따로 올림)
REVIEW_HEADERS = '''  X-Robots-Tag: noindex, nofollow, noarchive
'''


def web_head():
    head = MODE_STYLE + '\n<meta property="og:title" content="매드 오버로드">'
    head += f'\n<meta property="og:description" content="{escape(WEB_DESCRIPTION, quote=True)}">'
    head += '\n<meta property="og:type" content="website">'
    head += '\n<meta name="twitter:card" content="summary">'
    if WEB_IMAGE:
        head += f'\n<meta property="og:image" content="{escape(WEB_IMAGE, quote=True)}">'
    return head


def check_web_limits(out):
    files = []
    errors = []
    for dirpath, dirnames, filenames in os.walk(out):
        dirnames.sort()
        for name in sorted(filenames):
            path = os.path.join(dirpath, name)
            size = os.path.getsize(path)
            rel = os.path.relpath(path, out)
            files.append((rel, size))
            if size > 25 * 1048576:
                errors.append(f'파일 크기 초과: {rel} ({size / 1048576:.2f} MiB > 25 MiB)')
    if len(files) > 20000:
        errors.append(f'파일 수 초과: {len(files)}개 > 20000개 · 한도를 넘긴 파일:')
        errors.extend(rel for rel, size in files[20000:])
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        sys.exit(1)
    return len(files), sum(size for rel, size in files)


def read_version():
    src = open(os.path.join(ROOT, 'js', 'version_v2.js'), encoding='utf-8').read()
    version = re.search(r"VERSION = '([^']+)'", src).group(1)
    build = int(re.search(r'BUILD = (\d+)', src).group(1))
    return version, build


def sync_gradle(version, build):
    path = os.path.join(HERE, 'android', 'app', 'build.gradle')
    if not os.path.exists(path):
        return
    g = open(path, encoding='utf-8').read()
    g2 = re.sub(r'versionCode \d+', f'versionCode {build}', g, count=1)
    g2 = re.sub(r'versionName "[^"]*"', f'versionName "{version}"', g2, count=1)
    if g2 != g:
        open(path, 'w', encoding='utf-8').write(g2)


def update_feed():
    """앱에 넣을 업데이트 정보 주소 — --feed > 설정 파일(--config, 기본 update.local.json)의 feed > 없음"""
    if '--feed' in sys.argv:
        return sys.argv[sys.argv.index('--feed') + 1]
    cfg = sys.argv[sys.argv.index('--config') + 1] if '--config' in sys.argv else os.path.join(HERE, 'update.local.json')
    if os.path.exists(cfg):
        return json.load(open(cfg, encoding='utf-8')).get('feed') or None
    return None


def keep(name):
    return not name.endswith(SKIP_SUFFIX)


def remote_base():
    """앱 밖 파일을 받을 주소(끝에 /) — --assets > (--feed를 주면) 그 주소의 폴더 > 설정 파일의 "assets" > 설정의 feed 폴더 > 없음(None)
    플레이판(release.py --play)은 --feed ""라 --assets를 따로 주지 않으면 모두 앱에 넣음"""
    if '--assets' in sys.argv:
        base = sys.argv[sys.argv.index('--assets') + 1]
    else:
        cfg = sys.argv[sys.argv.index('--config') + 1] if '--config' in sys.argv else os.path.join(HERE, 'update.local.json')
        conf = json.load(open(cfg, encoding='utf-8')) if os.path.exists(cfg) and '--feed' not in sys.argv else {}
        feed = update_feed()
        base = conf.get('assets') or (feed.rsplit('/', 1)[0] if feed else '')
    if not base:
        return None
    if not re.match(r'^(https://[^/]+|http://(localhost|127\.0\.0\.1)(:\d+)?)(/|$)', base):
        sys.exit(f'앱 밖 파일 주소는 HTTPS(시험용은 http://localhost)만: {base}')
    return base if base.endswith('/') else base + '/'


def enemy_spans():
    """적 시트 경로 → frameWidth × frames (논리 px) — 시트 가로 ÷ 이 값 = 저장 밀도 (enemyArt_v2.js)"""
    src = open(os.path.join(ROOT, 'js', 'engine_v2', 'enemyArt_v2.js'), encoding='utf-8').read()
    spans = {}
    for line in src.splitlines():
        m = re.match(r'\s+[a-z_0-9]+: \{ frameWidth: (\d+)', line)
        if m:
            for path, frames in re.findall(r"src: '([^']+)', frames: (\d+)", line):
                spans[path] = int(m.group(1)) * int(frames)
    return spans


def rule_for(rel):
    """다시 압축 규칙 → ('img', 설정) | ('media', ffmpeg 인자) | (None, None)"""
    for prefix, ext, conf in IMG_RULES:
        if rel.startswith(prefix) and rel.endswith(ext):
            return 'img', conf
    for prefix, ext, args in MEDIA_RULES:
        if rel.startswith(prefix) and rel.endswith(ext):
            return 'media', args
    return None, None


def encode_img(src, dst, conf):
    from PIL import Image

    with Image.open(src) as image:
        alpha = image.mode in ('RGBA', 'LA', 'PA') or (image.mode == 'P' and 'transparency' in image.info)
        im = image.convert('RGBA' if alpha else 'RGB')
    factor = conf.get('scale', 1)
    if conf.get('density') and conf.get('span'):
        dens = im.width / conf['span']
        if dens > conf['density'] * 1.15:   # 2배로 저장된 것만 (1.5배 근처는 그대로)
            factor = conf['density'] / dens
    if factor != 1:
        im = im.resize((max(1, round(im.width * factor)), max(1, round(im.height * factor))), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=conf['quality'], alpha_quality=conf.get('alpha_quality', 100), method=6)


def encode_media(src, dst, args):
    fmt = 'ogg' if src.endswith('.ogg') else 'mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, *args, '-f', fmt, dst], check=True, capture_output=True)


def convert(job):
    """빌드 때 다시 압축 (app/_webp_cache/에 캐시) → (원본 크기, 결과 크기, 줄었나, 캐시 적중)"""
    rel, kind, conf, dst = job
    src = os.path.join(ROOT, rel)
    cached = os.path.join(WEBP_CACHE, rel)
    key_path = cached + '.json'
    stat = os.stat(src)
    key = {'size': stat.st_size, 'mtime_ns': stat.st_mtime_ns, 'kind': kind, 'conf': conf, 'rules': 2}
    if kind == 'img':
        from PIL import __version__
        key['pillow'] = __version__
    hit = False
    try:
        with open(key_path, encoding='utf-8') as f:
            hit = json.load(f) == key and os.path.isfile(cached)
    except (OSError, ValueError):
        pass
    if not hit:
        os.makedirs(os.path.dirname(cached), exist_ok=True)
        tmp = cached + '.tmp'
        try:
            (encode_img if kind == 'img' else encode_media)(src, tmp, conf)
            smaller = os.path.getsize(tmp) < stat.st_size
        except Exception as e:   # ffmpeg 없음 · 못 읽는 그림 → 원본 그대로
            print(f'다시 압축 못 함 → 원본: {rel} ({e.__class__.__name__})', file=sys.stderr)
            smaller = False
        if not smaller:
            shutil.copy2(src, tmp)
        os.replace(tmp, cached)
        with open(key_path + '.tmp', 'w', encoding='utf-8') as f:
            json.dump(key, f, sort_keys=True)
        os.replace(key_path + '.tmp', key_path)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(cached, dst)
    size = os.path.getsize(dst)
    return stat.st_size, size, size < stat.st_size, hit


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def copy_files(out, webp, remote=None):
    """게임 파일 복사 (+ 다시 압축). remote: 앱 밖에 둘 파일을 모을 폴더(앱판) 또는 None(모두 넣음)
    → 통계 dict (total · count · conv_before · conv_after · converted · hits · remote {경로: [sha256, 크기]})"""
    for d in (out, remote):
        if d and os.path.exists(d):
            shutil.rmtree(d)
        if d:
            os.makedirs(d)
    st = {'total': 0, 'count': 0, 'conv_before': 0, 'conv_after': 0, 'converted': 0, 'hits': 0, 'remote': {}}
    jobs = []
    spans = enemy_spans() if webp else {}
    for f in FILES:
        shutil.copy2(os.path.join(ROOT, f), os.path.join(out, f))
    for d in DIRS:
        for dirpath, dirnames, filenames in os.walk(os.path.join(ROOT, d)):
            rel = os.path.relpath(dirpath, ROOT).replace(os.sep, '/')
            dirnames[:] = [x for x in dirnames if x not in SKIP_DIRS and f'{rel}/{x}' not in SKIP_PATHS]
            for name in filenames:
                if not keep(name):
                    continue
                if name.endswith('.png') and name[:-4] + '.webp' in filenames and rel.startswith('assets/sprites/stage'):
                    continue   # 거점·배경은 게임이 .webp를 읽음 — 무손실 원본 PNG는 앱에 넣지 않음 (2026-10-24)
                path = f'{rel}/{name}'
                far = remote is not None and path.startswith(REMOTE)
                dst = os.path.join(remote if far else out, rel, name)
                kind, conf = rule_for(path) if webp else (None, None)
                if kind:
                    if kind == 'img' and conf.get('density'):
                        conf = dict(conf, span=spans.get(path))
                    jobs.append(((path, kind, conf, dst), far))
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(os.path.join(dirpath, name), dst)
                done(st, path, dst, far)
    if jobs:
        with ProcessPoolExecutor(max_workers=WEBP_WORKERS) as pool:
            for (job, far), (before, after, changed, hit) in zip(jobs, pool.map(convert, [j for j, _ in jobs], chunksize=4)):
                st['conv_before'] += before
                st['conv_after'] += after
                st['converted'] += changed
                st['hits'] += hit
                done(st, job[0], job[3], far)
    return st


def done(st, path, dst, far):
    if far:
        st['remote'][path] = [sha256_of(dst), os.path.getsize(dst)]
    else:
        st['total'] += os.path.getsize(dst)
        st['count'] += 1


def server_of(name):
    """서버 이름 → { url, key }. 개발 서버 값은 게임 코드(js/engine_v2/supabase_v2.js)에 있는 것과 같은 것 — 둘 다 공개해도 되는 값"""
    if name != 'dev':
        sys.exit('--server는 지금 dev만 있습니다 (운영 프로젝트는 아직 없음).')
    text = open(os.path.join(ROOT, 'js', 'engine_v2', 'supabase_v2.js'), encoding='utf-8').read()
    pick = lambda k: re.search(rf"^\s*{k}: '([^']+)'", text, re.M).group(1)
    return {'url': pick('url'), 'key': pick('publishableKey')}


def main():
    web = '--web' in sys.argv
    review = '--review' in sys.argv   # 등급 심사용 (D-175 · 웹판은 D-177): 공개 웹판 폴더와 섞이지 않게 따로 둠
    out = (WEB_REVIEW_OUT if review else WEB_OUT) if web else OUT
    # 소리 묶음 견주기(sfx_new/)는 시험 기능이 열리는 빌드에서만 고를 수 있음 (D-174, js/engine_v2/devGate_v2.js) — 플레이판 · 공개 웹판에는 넣지 않음
    play = not web and '--feed' in sys.argv and sys.argv[sys.argv.index('--feed') + 1] == ''
    if play or (web and '--dev-tools' not in sys.argv):
        SKIP_PATHS.add('assets/audio/sfx_new')
    webp = '--no-webp' not in sys.argv
    base = None if web or '--bundle-remote' in sys.argv else remote_base()
    st = copy_files(out, webp, REMOTE_OUT if base else None)
    index = os.path.join(out, 'index.html')
    html = open(index, encoding='utf-8').read()
    if '</head>' not in html or '</body>' not in html:
        sys.exit('index.html에 </head> 또는 </body>가 없음')
    head = web_head() if web else APP_HEAD
    if web and '--dev-tools' in sys.argv:   # 팀만 보는 웹판: 시험 모드 · 밸런스 패널을 엶 (js/engine_v2/devGate_v2.js). 공개 웹판 · 플레이판에는 넣지 않음
        head += '<script>window.madOverlordDevTools = true;</script>'
    if review:   # 등급 심사용 묶음: 잠금 해제(메뉴 아이콘 5번)만 엶 (js/engine_v2/devGate_v2.js reviewBuild, D-175). 플레이판 · 공개 웹판에는 넣지 않음
        head += '<script>window.madOverlordReview = true;</script>'
    # 서버에 붙는 묶음 (D-194): --server dev = 개발용 Supabase 프로젝트 → 게임이 시작부터 서버를 씀(api_v2.js window.madOverlordSupabase).
    # 없으면 서버 없이(연동은 '준비 중'). 내부 테스트용 플레이 묶음만 개발 서버로 — 정식 출시 묶음은 운영 프로젝트가 생긴 뒤 --server prod를 추가해서 (release.py가 이름에 표시)
    if '--api' in sys.argv or '--google-real' in sys.argv:
        sys.exit('--api · --google-real은 없어졌습니다. 서버가 Supabase로 바뀌어 --server dev를 씁니다 (D-194).')
    if '--server' in sys.argv:
        head += f'<script>window.madOverlordSupabase = {json.dumps(server_of(sys.argv[sys.argv.index("--server") + 1]))};</script>'
    feed = None if web else update_feed()
    if feed:   # 업데이트 정보 주소 (appUpdate_v2.js가 GitHub 대신 읽음)
        head += f'<script>window.madOverlordUpdateFeed = {json.dumps(feed)};</script>'
    if st['remote']:   # 앱 밖에 둔 파일 목록 (remoteAssets_v2.js) — 경로 → [SHA-256, 크기]
        manifest = json.dumps({'base': base, 'files': st['remote']}, separators=(',', ':'), sort_keys=True)
        head += f'<script>window.madOverlordRemote = {manifest};</script>'
    html = html.replace('</head>', head + '\n</head>', 1)
    i = html.rindex('</body>')
    html = html[:i] + APP_BOOT + '\n' + html[i:]
    open(index, 'w', encoding='utf-8').write(html)
    version, build = read_version()
    total, count = st['total'], st['count']
    if web:
        with open(os.path.join(out, '_headers'), 'w', encoding='utf-8') as f:
            f.write(WEB_HEADERS + (REVIEW_HEADERS if review else ''))
        count, total = check_web_limits(out)
        print(f'web: 파일 {count}개, {total / 1048576:.1f} MB → {out} · 버전 {version} (빌드 {build})')
    else:
        sync_gradle(version, build)
        print(f'www: 파일 {count}개, {total / 1048576:.1f} MB → {OUT} · 버전 {version} (빌드 {build})'
              f' · 업데이트 정보: {"설정한 주소" if feed else "GitHub 릴리스"}')
        if st['remote']:
            size = sum(v[1] for v in st['remote'].values())
            print(f'앱 밖: 파일 {len(st["remote"])}개, {size / 1048576:.1f} MB → {REMOTE_OUT} (서버 {base} 에 경로 그대로 올릴 것)')
        else:
            print('앱 밖에 둔 파일 없음 — 모두 앱에 넣음' + ('' if '--bundle-remote' in sys.argv else ' (앱 밖 파일 주소 없음: --assets 또는 설정의 assets / feed)'))
    print(f'다시 압축: {st["converted"]}개 줄임, {st["conv_before"] / 1048576:.1f} → {st["conv_after"] / 1048576:.1f} MB'
          f' · 캐시 적중 {st["hits"]}개' + (' · --no-webp (다시 압축 안 함)' if not webp else ''))
    if web:
        print('심사용 웹판 — 출시용 · 팀 테스트용 주소에 올리지 말 것 (잠금 해제 기능이 들어 있음). 추측하기 어려운 이름의 심사 전용 Pages 프로젝트에만' if review else '배포 명령(저장소 루트에서): npx wrangler pages deploy app/web --project-name <이름>')


if __name__ == '__main__':
    main()
