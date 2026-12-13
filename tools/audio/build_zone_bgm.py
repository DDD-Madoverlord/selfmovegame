"""구역별 전투 배경음: 팀이 고른 mp3 → 게임용 ogg (assets/audio/bgm/zone/<이름>.ogg)

    python tools/audio/build_zone_bgm.py            # 전부 다시 만듦
    python tools/audio/build_zone_bgm.py igyou      # 이름 하나만

원본: assets/audio/bgm/stage/ — 디스코드 게만부 #참고자료방 2026-10-31 홍도도 "각 스테이지에 어울릴 듯 한 배경음악" 10곡.
파일 이름 앞의 (s1) ~ (s10)이 구역 번호(기획_스테이지설계.md 스테이지 1~10 = 게임 구역 1~10). 원본 폴더는 앱에 안 넣음(app/build_www.py SKIP_PATHS).
어느 구역에서 무엇을 트는지는 게임 코드 js/engine_v2/audio/sound_v2.js ZONE_BGM.

만드는 법:
- 앞뒤 무음(-50dB 아래)을 잘라 반복할 때 빈틈이 없게.
- 크기를 지금 전투곡 bgm/battle.ogg(통합 -15.8 LUFS)에 맞춤 — 곡이 바뀌어도 배경음 음량 설정이 같은 느낌이 되게.
  올려야 하는 곡이 최고치 -1dBFS를 넘으면 리미터로 누름.
- Vorbis q3(약 110kbps) · 44.1kHz · 스테레오. 지금 배경음 3곡(약 145kbps)보다 조금 가볍게 — 곡이 10개라 앱 크기 때문.
ffmpeg가 PATH에 있어야 함.
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'assets', 'audio', 'bgm', 'stage')
OUT = os.path.join(ROOT, 'assets', 'audio', 'bgm', 'zone')
REF = os.path.join(ROOT, 'assets', 'audio', 'bgm', 'battle.ogg')
PEAK_MAX = -1.0      # dBFS
SILENCE = '-50dB'

# 게임 이름 → 원본 파일 (팀이 붙인 구역 표시는 원본 이름에 그대로)
TRACKS = {
    'in_dark_down':        '(s1)In_Dark_Down.mp3',
    'battle_maniacs':      '(s2, s4)Battle_Maniacs.mp3',
    'igyou':               '(s2, s7)異形.mp3',
    'ikari_no_tettsui':    '(s3)怒りの鉄槌.mp3',
    'dark_stagnation':     '(s4)Dark_Stagnation.mp3',
    'all_or_nothing':      '(s5)All_Or_Nothing～乾坤一擲～.mp3',
    'fukumaden':           '(s6)伏魔殿.mp3',
    'tsuioku_private_eye': '(s6)追憶のプライベートアイ.mp3',
    'scarlet_chamber':     '(s9)Scarlet_Chamber.mp3',
    'sound_wave':          '(s10)Sound_Wave.mp3',
}


def ff(args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *args], capture_output=True, text=True, encoding='utf-8', errors='replace')


def loudness(path, pre=''):
    """통합 크기(LUFS) · 최고치(dBFS)"""
    af = (pre + ',' if pre else '') + 'ebur128=peak=sample'
    err = ff(['-i', path, '-af', af, '-f', 'null', '-']).stderr
    i = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])
    p = float(re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS', err)[-1])
    return i, p


def duration(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())


def trim_points(path):
    """앞 무음 끝 · 뒤 무음 시작 (초)"""
    total = duration(path)
    err = ff(['-i', path, '-af', f'silencedetect=noise={SILENCE}:d=0.05', '-f', 'null', '-']).stderr
    starts = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    head = ends[0] if starts and starts[0] <= 0.01 and ends else 0.0
    tail = total
    if starts and (len(ends) < len(starts) or ends[-1] >= total - 0.05):
        tail = starts[-1]
    return max(0.0, head - 0.02), min(total, tail + 0.05), total


def build(name, target):
    src = os.path.join(SRC, TRACKS[name])
    dst = os.path.join(OUT, name + '.ogg')
    head, tail, total = trim_points(src)
    cut = f'atrim=start={head:.3f}:end={tail:.3f},asetpts=PTS-STARTPTS'
    i, p = loudness(src, cut)
    gain = target - i
    chain = f'{cut},volume={gain:.2f}dB'
    if p + gain > PEAK_MAX:
        chain += f',alimiter=limit={10 ** ((PEAK_MAX - 0.7) / 20):.4f}:level=disabled'   # 인코딩하면 조금 넘쳐서 0.7dB 여유
    r = ff(['-y', '-i', src, '-af', chain, '-ar', '44100', '-ac', '2', '-c:a', 'libvorbis', '-q:a', '3', '-map_metadata', '-1', dst])
    if r.returncode:
        raise SystemExit(r.stderr[-800:])
    i2, p2 = loudness(dst)
    kb = os.path.getsize(dst) / 1024
    print(f'{name:20} {total:6.1f}s → {tail - head:6.1f}s  앞 {head:4.2f}s 뒤 {total - tail:4.2f}s  {i:6.1f} → {i2:6.1f} LUFS  peak {p2:5.1f}  {kb:7.0f}KB')


def main():
    names = sys.argv[1:] or list(TRACKS)
    os.makedirs(OUT, exist_ok=True)
    target, _ = loudness(REF)
    print(f'기준 battle.ogg {target:.1f} LUFS')
    for n in names:
        build(n, target)


if __name__ == '__main__':
    main()
