"""성용 님 효과음 20개 → 게임 팀 소리 (assets/audio/sfx_team/<이름>.ogg) — 16종

    python tools/audio/build_sungyong.py

원본: assets/audio/sungyong_20261107/원본/ — 디스코드 게만부 #참고자료방 2026-11-06 ~ 07 성용 님이 올린 효과음
(받을 때 이름을 영어로 바꿈 — 원래 이름은 아래 표). 사용 조건 확인 전이라 공개 저장소에는 원본 · 결과 모두 안 올림.
기본 소리: 소리 묶음(적용 전 / 후)과 상관없이 늘 남 (12-05 D-161, js/engine_v2/audio/sound_v2.js 표의 team · teamVars).
파일이 없으면 예전 소리로 대신 (공개 저장소에서 받은 사람).

만드는 법 (이름마다 아래 표):
- 쓸 구간만 자르기(초) · 끝을 짧게 줄이기(fade) · '반복'은 그 구간을 이어 붙임(팀 메모의 "4회 반복" 등) · 둘을 이어 붙이기(거점 파괴 1 + 2)
- 크기: 바꿔 끼우는 소리(ref)의 '울리는 구간 RMS'에 맞춤 → 표 음량(pick)을 지금 vol과 같게 두면 지금 소리와 같은 크기.
  최고치가 0.95를 넘으면 통째로 줄이고, 그만큼 team 음량을 올리라고 알려 줌(sound_v2.js 표에 손으로).
- 모노 44.1kHz · Vorbis q4. 변형은 <이름>.ogg, <이름>_2.ogg … (표의 teamVars)
ffmpeg가 PATH에 있어야 함.
"""
import os
import subprocess

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'assets', 'audio', 'sungyong_20261107', '원본')
OUT = os.path.join(ROOT, 'assets', 'audio', 'sfx_team')
SFX = os.path.join(ROOT, 'assets', 'audio', 'sfx')
SR = 44100

ORIGINAL = {   # 받은 파일 → 원래 이름 (디스코드)
    'rock_crack.mp3': '바위가갈라지는소리(거점파괴2).mp3', 'blast2.mp3': '터지는소리2.mp3', 'blast4.mp3': '터지는소리4.mp3',
    'boss_appear.mp3': '보스출현(4회반복).mp3', 'button1.mp3': '결정버튼1.mp3', 'button2.mp3': '결정버튼2.mp3', 'score.mp3': '점수화면.mp3',
    'recharge.mp3': '사망재충전(2회반복).mp3', 'melee1.mp3': '근접1.mp3', 'melee2.mp3': '근접2.mp3', 'kaiju_ult.mp3': '거대괴수필살기.mp3',
    'base_down1.ogg': '거점파괴_1_12붙여서쓰면좋아보임.ogg', 'base_down2.ogg': '거점파괴_2.ogg',
    'step_small.mp3': '발걸음_작은캐릭_잘라써야됨.mp3', 'step_big.mp3': '발걸음_큰캐릭_잘라써야됨.mp3',
    'die_male.mp3': '적사망1_남자.mp3', 'die_robot.mp3': '적사망로봇계열_잘라써야됨.mp3', 'die_female.mp3': '적사망2_여자.mp3',
    'die_monster2.mp3': '적사망_괴물2.mp3', 'die_monster.mp3': '적사망_괴물.mp3',
}

# 게임 이름 → 변형마다 (원본, 시작, 끝, 반복) 목록 · ref(크기를 맞출 지금 소리 파일) · fade(끝 줄이기 초)
#   parts가 여럿이면 차례로 이어 붙임 (거점 파괴 1 + 2)
PLAN = {
    'base_blast':        {'ref': 'base_blast', 'fade': 0.6, 'vars': [[('blast2.mp3', 0, 2.6)], [('blast4.mp3', 0, 2.6)]]},
    'base_destroyed':    {'ref': 'base_destroyed', 'fade': 0.4, 'vars': [[('base_down1.ogg', 0, 1.34), ('base_down2.ogg', 0, 1.95)]]},
    'base_crack':        {'ref': 'base_blast', 'fade': 0.5, 'vars': [[('rock_crack.mp3', 0, 2.6)]]},
    'boss_appear':       {'ref': 'warning_danger', 'fade': 0.15, 'vars': [[('boss_appear.mp3', 0, 1.12, 4)]]},
    'ui_click':          {'ref': 'ui_click', 'fade': 0.15, 'vars': [[('button1.mp3', 0, 0.75)]]},
    'ui_equip':          {'ref': 'ui_equip', 'fade': 0.2, 'vars': [[('button2.mp3', 0, 1.4)]]},
    'result_win':        {'ref': 'result_win', 'fade': 0.4, 'vars': [[('score.mp3', 0, 2.7)]]},
    'overload_recharge': {'ref': 'shield_break', 'fade': 0.15, 'vars': [[('recharge.mp3', 0, 0.82, 2)]]},
    'hit_melee':         {'ref': 'mech_fist_hit', 'fade': 0.12, 'vars': [[('melee1.mp3', 0, 0.5)], [('melee2.mp3', 0.02, 0.6)]]},
    'kaiju_roar':        {'ref': 'kaiju_roar', 'fade': 0.3, 'vars': [[('kaiju_ult.mp3', 0, 1.45)]]},
    'step_small':        {'ref': 'giant_step', 'fade': 0.08, 'vars': [[('step_small.mp3', t - 0.02, t + 0.3)] for t in (0.07, 1.03, 1.98, 2.93)]},
    'step_big':          {'ref': 'giant_step', 'fade': 0.3, 'vars': [[('step_big.mp3', t - 0.02, t + 0.95)] for t in (0.07, 1.79, 3.52, 5.22)]},
    'en_die_male':       {'ref': 'enemy_die', 'fade': 0.1, 'vars': [[('die_male.mp3', 0.12, 0.66)]]},
    'en_die_female':     {'ref': 'enemy_die', 'fade': 0.08, 'vars': [[('die_female.mp3', 0.06, 0.42)]]},
    'en_die_robot':      {'ref': 'enemy_die', 'fade': 0.15, 'vars': [[('die_robot.mp3', 0.22, 0.92)], [('die_robot.mp3', 1.66, 2.45)]]},
    'en_die_monster':    {'ref': 'enemy_die', 'fade': 0.12, 'vars': [[('die_monster.mp3', 0.12, 0.7)], [('die_monster2.mp3', 0, 0.44)]]},
}


def decode(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def active_rms(a):
    """울리는 구간(20ms 칸 중 최고 대비 -40dB 위)의 RMS"""
    n = int(SR * 0.02)
    m = max(1, len(a) // n)
    rms = np.sqrt((a[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)
    on = rms > rms.max() * 0.01
    return float(np.sqrt((rms[on] ** 2).mean()))


def part(name, s, e, rep=1):
    a = decode(os.path.join(SRC, name))
    seg = a[int(max(0, s) * SR):int(e * SR)]
    seg = seg.copy()
    k = min(len(seg), int(0.004 * SR))                 # 자른 앞쪽 딸깍 소리 막기 (4ms)
    seg[:k] *= np.linspace(0, 1, k)
    return np.concatenate([seg] * rep)


def build(name, p):
    ref = active_rms(decode(os.path.join(SFX, p['ref'] + '.ogg')))
    outs, boost = [], 1.0
    for i, parts in enumerate(p['vars']):
        a = np.concatenate([part(*x) for x in parts])
        f = min(len(a), int(p['fade'] * SR))
        a[len(a) - f:] *= np.linspace(1, 0, f) ** 2
        a *= ref / active_rms(a)
        pk = float(np.abs(a).max())
        if pk > 0.95:                                    # 찢어짐 방지: 줄인 만큼 pick을 올려야 같은 크기
            boost = max(boost, pk / 0.95)
        outs.append(a)
    for i, a in enumerate(outs):
        a = a / boost
        dst = os.path.join(OUT, name + ('' if i == 0 else f'_{i + 1}') + '.ogg')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', dst],
                       input=a.astype(np.float32).tobytes(), check=True)
    lens = ' '.join(f'{len(a) / SR:.2f}s' for a in outs)
    print(f'{name:18} 변형 {len(outs)}  {lens:28}  ref {p["ref"]:15}  team × {boost:.2f}')


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, p in PLAN.items():
        build(name, p)


if __name__ == '__main__':
    main()
