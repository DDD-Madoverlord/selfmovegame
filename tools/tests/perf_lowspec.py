"""
휴대폰 크기 화면에서 저사양 옵션이 전투 프레임에 미치는 영향을 잰다.

실행: 프로젝트 루트에서 python tools/tests/perf_lowspec.py
      python tools/tests/perf_lowspec.py --quick (CPU 4배 느림만)
결과는 tools/tests/_out/perf_lowspec.json에 저장한다.
PC에서 CPU만 느리게 한 값이라 실제 기기의 발열 · 그래픽 칩 한계는 못 본다.
"""
import json
import os
import sys
import time

from common import Game, OUT, start_server
from perf_battle import BUILD, ENEMIES, MEASURE, SECONDS, STAGE, WARM_MS
from playwright.sync_api import sync_playwright

VIEWPORT = (892, 412)
DPR = 2  # 화면 맞춤으로 축소된 상태에서도 선명한 그림이 1배를 넘도록 휴대폰 배율 사용
CASES = [
    # 이름, 선명한 그림(sharp), 저사양 모드(lowSpec)
    ('모두 끔', True, False),
    ('해상도 낮춤만', False, False),
    ('저사양 모드만', True, True),
    ('모두 켬', False, True),
]


def main(quick=False):
    # perf_battle의 장면과 계측을 쓴다. 출격 직후 자동 소환을 막고 수동 소환의 난수를 고정한다.
    measure = (
        MEASURE.replace('await new Promise(r => setTimeout(r, 3500));\nb.spawnInterval = 999;',
                        'b.spawnInterval = 999;\nawait new Promise(r => setTimeout(r, 3500));', 1)
        .replace('for (let i = 0; i < %(n)d;', '''const random = Math.random;
let seed = 42;
Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < %(n)d;''', 1)
        .replace('// 계산·그리기 시간 재기', 'Math.random = random;\n// 계산·그리기 시간 재기', 1)
        # 데우기 시간은 프레임당 JS 시간에서 뺀다.
        .replace('const gaps =', 'acc.loop = acc.rig = acc.fx = 0;\nconst gaps =', 1)
    ) % {
        'stage': STAGE, 'h': BUILD[0], 'b': BUILD[1], 'a': BUILD[2], 'l': BUILD[3],
        'n': ENEMIES, 'sec': SECONDS, 'warm': WARM_MS,
    }
    rows = []
    started = time.monotonic()
    httpd, base = start_server()
    try:
        with sync_playwright() as pw:
            print('조건 | FPS | p95 간격(ms) | 최대 간격(ms) | 전투 계산(ms) | 리그 그리기(ms) | 이펙트 그리기(ms) | 캔버스 배율 | 끔 대비 FPS', flush=True)
            for throttle in ((4,) if quick else (1, 4, 6)):
                for name, sharp, low_spec in CASES:
                    g = Game(pw, base, fresh=True, viewport=VIEWPORT, touch=True)
                    try:
                        cdp = g.page.context.new_cdp_session(g.page)
                        cdp.send('Emulation.setDeviceMetricsOverride', {
                            'width': VIEWPORT[0], 'height': VIEWPORT[1], 'deviceScaleFactor': DPR, 'mobile': True,
                        })
                        g.enter_v2()
                        g.js(f"settings.set('sharp', {json.dumps(sharp)}); settings.set('lowSpec', {json.dumps(low_spec)});")
                        cdp.send('Emulation.setCPUThrottlingRate', {'rate': throttle})
                        r = g.js(measure)
                        errors = g.errors[:]
                    finally:
                        g.close()

                    if not rows or rows[-1]['throttle'] != throttle:
                        baseline = r['fps']
                    change = (r['fps'] / baseline - 1) * 100
                    r.update(name=name, throttle=throttle, sharp=sharp, lowSpec=low_spec,
                             fpsChangePct=round(change, 2), errors=errors)
                    rows.append(r)
                    print(f"CPU {throttle}배 · {name} | {r['fps']:.1f} | {r['p95']:.1f} | {r['max']:.1f} | "
                          f"{r['loopMs']:.2f} | {r['rigMs']:.2f} | {r['fxMs']:.2f} | {r['res']} | {change:+.2f}%", flush=True)
                    if errors:
                        print('  브라우저 오류:', errors[:2], flush=True)
    finally:
        httpd.shutdown()
        httpd.server_close()

    out = os.path.join(OUT, 'perf_lowspec.json')
    os.makedirs(OUT, exist_ok=True)
    elapsed = round(time.monotonic() - started, 1)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump({'time': time.strftime('%Y-%m-%d %H:%M'), 'elapsedSeconds': elapsed,
                   'stage': STAGE, 'spawnedEnemies': ENEMIES, 'seconds': SECONDS,
                   'viewport': list(VIEWPORT), 'touch': True, 'devicePixelRatio': DPR, 'rows': rows},
                  f, ensure_ascii=False, indent=2)
    print(f'저장 → {out} ({elapsed:g}초)')


if __name__ == '__main__':
    main('--quick' in sys.argv)
