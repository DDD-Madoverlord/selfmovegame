# 자동 전투 결과 폴더 두 개를 비교하거나 한 폴더를 요약한다.
# 실행 예: python tools/tests/balance_compare.py <앞 폴더> <뒤 폴더> --out 결과.md
# 실행 예: python tools/tests/balance_compare.py <뒤 폴더>
import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean


ROOT = Path(__file__).resolve().parents[2]
ZONE_SUFFIX = re.compile(r'_z(\d+)$')


def load_results(folder):
    if not folder.is_dir():
        raise ValueError(f'{folder} 폴더를 찾을 수 없습니다.')
    groups = {}
    error_count = 0
    for path in sorted(folder.glob('balance_*.json')):
        data = json.loads(path.read_text(encoding='utf-8-sig'))
        build = data['build']
        level = int(data['level'])
        difficulty = data.get('difficulty', 'normal')
        error_count += len(data.get('errors', []))
        match = ZONE_SUFFIX.search(path.stem)
        zone = int(match[1]) if match else None
        if zone is not None:
            groups.setdefault((zone, build, level, difficulty), {})
        for result in data['results']:
            stage = result['stage']
            result_zone = zone if zone is not None else int(stage.split('-', 1)[0])
            groups.setdefault((result_zone, build, level, difficulty), {})[stage] = result
    return groups, error_count


def summarize(results):
    if results is None:
        return ('-', '-', '-')
    times = [result['time'] for result in results if result['win']]
    average = f'{mean(times):.0f}' if times else '-'
    return (f'{len(times)}/{len(results)}', average, str(sum(result['stars'] for result in results)))


def by_zone(groups):
    zones = defaultdict(list)
    for key, stages in groups.items():
        zones[key[0]].extend(stages.values())
    return zones


def loss_causes(stages):
    if stages is None:
        return '-'
    losses = [result for result in stages.values() if not result['win']]
    # 시간 초과: timeout 표시가 있거나, 남은 목숨 없이 진 것이 아닌데 제한 시간을 다 쓴 판 (예전 자료는 timeout 이 늘 False)
    timeouts = sum(bool(result.get('timeout')) or (result.get('limit') and result.get('time', 0) >= result['limit']) for result in losses)
    return f'시간 {timeouts} · 쓰러짐 {len(losses) - timeouts}'


def changed_stages(before, after):
    def stage_order(stage):
        number = stage.split('-', 1)[1]
        return (0, int(number)) if number.isdigit() else (1, number)

    stages = sorted(before.keys() & after.keys(), key=stage_order)
    lost = [f'−{stage}' for stage in stages if before[stage]['win'] and not after[stage]['win']]
    won = [f'+{stage}' for stage in stages if not before[stage]['win'] and after[stage]['win']]
    return ' '.join(lost + won) or '-'


def notable_results(key, before, after):
    zone, build, level, difficulty = key
    label = f'{zone}구역 {build} Lv{level} ({difficulty})'
    times = [result['time'] for result in after.values() if result['win']]
    limits = [result['limit'] for result in after.values() if result.get('limit') is not None]
    if len(after) == 11 and len(times) <= 4:
        yield f'너무 약함 · {label} · {len(times)}/11 클리어'
    average_limit = mean(limits) if limits else 0
    if times and average_limit > 0:
        ratio = mean(times) / average_limit
        if ratio <= 0.35:
            yield f'너무 빠름 · {label} · 제한 시간 대비 {ratio:.1%}'
    if before is not None:
        change = len(times) - sum(result['win'] for result in before.values())
        if abs(change) >= 3:
            yield f'클리어 {abs(change)}판 {"감소" if change < 0 else "증가"} · {label}'


def table_row(cells):
    return '| ' + ' | '.join(map(str, cells)) + ' |'


def render(before, after):
    comparing = before is not None
    before = before or {}
    lines = ['## 조합별 결과', '']
    headers = ['구역', '조합', '레벨', '난이도', '클리어', '평균 클리어 시간(초)', '별 합', '진 판 원인']
    if comparing:
        headers.append('달라진 판')
    lines.extend((table_row(headers), table_row(['---'] * len(headers))))
    notable = []

    def metrics(old, new):
        after_stats = summarize(new)
        if not comparing:
            return after_stats
        return tuple(f'{a} → {b}' for a, b in zip(summarize(old), after_stats))

    for key in sorted(before.keys() | after.keys()):
        old, new = before.get(key), after.get(key)
        old_results = None if old is None else list(old.values())
        new_results = None if new is None else list(new.values())
        cells = [*key, *metrics(old_results, new_results), loss_causes(new)]
        if comparing:
            cells.append(changed_stages(old, new) if old is not None and new is not None else '-')
        lines.append(table_row(cells))
        if new:
            notable.extend(notable_results(key, old, new))

    before_zones, after_zones = by_zone(before), by_zone(after)
    lines.extend(['', '## 구역별 합계', '',
                  table_row(['구역', '전체 클리어', '평균 클리어 시간(초)']),
                  table_row(['---'] * 3)])
    for zone in sorted(before_zones.keys() | after_zones.keys()):
        lines.append(table_row([zone, *metrics(before_zones.get(zone), after_zones.get(zone))[:2]]))
    lines.extend(['', '## 눈에 띄는 것', ''])
    lines.extend(f'- {item}' for item in notable or ['해당 없음'])
    return '\n'.join(lines)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description='자동 전투 결과를 마크다운으로 비교하거나 요약합니다.')
    parser.add_argument('folders', nargs='+', metavar='폴더', help='앞·뒤 폴더 또는 요약할 폴더 (저장소 기준)')
    parser.add_argument('--out', type=Path, metavar='파일', help='마크다운을 함께 저장할 파일')
    args = parser.parse_args()
    if len(args.folders) > 2:
        parser.error('폴더를 하나 또는 두 개 지정하세요.')

    before = None
    notes = []
    try:
        for label, folder in zip(('앞', '뒤')[-len(args.folders):], args.folders):
            groups, error_count = load_results(ROOT / folder)
            if not groups:
                notes.append(f'- {label} 폴더에 집계할 결과가 없습니다.')
            if error_count:
                notes.append(f'- {label} 폴더의 측정 오류 기록 {error_count}건')
            if label == '앞':
                before = groups
            else:
                after = groups

        report = '# 밸런스 측정 ' + ('비교' if before is not None else '요약') + '\n\n'
        if notes:
            report += '\n'.join(notes) + '\n\n'
        report += render(before, after) + '\n'
        if args.out is not None:
            args.out.write_text(report, encoding='utf-8')
    except (OSError, KeyError, ValueError) as exc:
        parser.error(str(exc))
    print(report, end='')


if __name__ == '__main__':
    main()
