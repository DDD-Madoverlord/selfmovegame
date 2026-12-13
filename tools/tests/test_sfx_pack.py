"""소리 묶음 (적용 전 / 후 견주기, 2026-11-21): 기본은 지금 소리, 설정·주소로 새 소리(11-16 선정 17개 — sfx_new/)로 바꿈.
새 묶음에서만: 바꿔 끼운 12개 = sfx_new 파일 + pick 음량, 새 이름 5개(작은 적 처치 · 금속 울림 · 적 근접 · 화염 · 빛)가 전투에서 남.
예전 묶음에서는 새 이름 5개가 하나도 안 나고 예전 소리 그대로.
성용 님 효과음 16종(sfx_team/, 12-05 D-161)은 두 묶음 모두 기본 — 파일이 없으면 보스 카드 · 발걸음은 예전 소리로 대신."""
import os
import time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NEW5 = ['kill_small', 'hit_tail_metal', 'en_melee', 'en_fire', 'en_holy']
# 성용 님 효과음 (#참고자료방 11-06 ~ 07, 2026-12-05): 새 이름 10개 + 바꿔 끼운 6개 (tools/audio/build_sungyong.py → sfx_team/, 두 묶음 모두)
SY_NEW = ['base_crack', 'boss_appear', 'overload_recharge', 'hit_melee', 'step_big', 'step_small', 'en_die_male', 'en_die_female', 'en_die_robot', 'en_die_monster']
SY_SWAP = ['base_blast', 'base_destroyed', 'result_win', 'ui_click', 'ui_equip', 'kaiju_roar']
TEAM = SY_NEW + SY_SWAP
PICKS = 17

# 성용 님 소리가 나는 자리: 종류별 처치 목소리 · 보스 등장 카드 · 과부하 · 발걸음 · 거점 반파 · 근거리 기본 공격
SY_SCENE = """
    const { spawnEnemy } = await import('/js/engine_v2/enemies_v2.js');
    b.spawnInterval = 999;
    b.enemies.filter(e => !e.isBuilding).forEach(e => e.dom && e.dom.remove());
    b.enemies = b.enemies.filter(e => e.isBuilding);
    const front = b.monsterX + 100, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
    const put = (type, dx) => { const e = spawnEnemy(b, type, { x: front + dx, elite: false }); e.speed = 0; e.hp = e.maxHp = 1e9; e.cd.skill = 99; return e; };
    // 그동안 실제로 재생이 시작된 소리 (lastAt이 바뀐 이름) — lastAt을 비우지 않아야 간격 · 동시 수 규칙이 실제 게임처럼 남
    const run = async (fn, ms = 250) => { const before = new Map(sound.lastAt); await fn(); const got = [...sound.lastAt].filter(([k, t]) => before.get(k) !== t).map(([k]) => k); await wait(ms); return got; };
    const kill = type => run(() => b.dealDamageToEnemy(put(type, 300), 9e12, false, null));
    out.male = await kill('conscript'); out.female = await kill('priest'); out.robot = await kill('empdrone'); out.monster = await kill('hound'); out.object = await kill('flare');
    out.boss = await run(() => b.director.bossCard('wmdalpha', { name: '시험 보스' }, ''), 400);
    out.overload = await run(() => b.director.overload(1));
    // 걷는 중인 주인공의 실제 발걸음과 간격(gap)이 겹치지 않게 발소리 이름의 마지막 시각을 지우고 부름
    const stepNow = ev => () => { ['giant_step', 'step_big', 'step_small'].forEach(n => sound.lastAt.delete(n)); m.onRigEvent(ev); };
    out.stomp = await run(stepNow('stomp'));
    out.step = await run(stepNow('step'));
    const base = b.enemies.find(e => e.isBuilding) || b.spawnBase('mid');
    base.artState = 0; base.hp = base.maxHp * 0.4;
    out.crack = await run(() => { ['base_blast', 'base_crack'].forEach(n => sound.lastAt.delete(n)); b.updateBaseArt(); });
    return out;
"""
# 팀 소리 파일이 없을 때(공개 저장소): 보스 카드 · 발걸음은 예전 소리 — 파일 없음 표시를 붙여 흉내 냄, 끝나면 다시 읽음
NO_TEAM_SCENE = """
    const names = ['boss_appear', 'step_big', 'step_small'], wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
    names.forEach(n => { sound.buffers.delete(n); sound.missing.set(n, performance.now()); });
    const run = async (fn, ms = 300) => { const before = new Map(sound.lastAt); await fn(); const got = [...sound.lastAt].filter(([k, t]) => before.get(k) !== t).map(([k]) => k); await wait(ms); return got; };
    out.ready = names.filter(n => sound.ready(n));
    out.boss = await run(() => b.director.bossCard('wmdalpha', { name: '시험 보스' }, ''), 400);
    const stepNow = ev => () => { ['giant_step', 'step_big', 'step_small'].forEach(n => sound.lastAt.delete(n)); m.onRigEvent(ev); };
    out.stomp = await run(stepNow('stomp'));
    out.step = await run(stepNow('step'));
    names.forEach(n => sound.missing.delete(n));
    await Promise.all(names.map(n => sound.load(n)));
    out.back = names.filter(n => sound.ready(n));
    // 어디에도 없는 파일: 한 번 찾아보고(sfx_team/ → sfx/) 그 뒤로 낼 때마다 다시 받으러 가지 않음
    SFX.zz_nofile = { vol: 0.1, team: 0.1 };
    let n = 0; const of = window.fetch;
    window.fetch = (...a) => { if (String(a[0]).includes('zz_nofile')) n += 1; return of(...a); };
    await sound.load('zz_nofile'); out.first = n;
    sound.play('zz_nofile'); sound.play('zz_nofile'); await wait(300);
    out.after = n; out.marked = sound.missing.has('zz_nofile');
    window.fetch = of; delete SFX.zz_nofile; sound.missing.delete('zz_nofile');
    return out;
"""
# 근거리 기본 공격 (거대괴수 물기): 앞에 적 하나 두고 전투 루프가 돌게 기다림
MELEE_SCENE = """
    const { spawnEnemy } = await import('/js/engine_v2/enemies_v2.js');
    b.spawnInterval = 999;
    b.enemies.filter(e => !e.isBuilding).forEach(e => e.dom && e.dom.remove());
    b.enemies = b.enemies.filter(e => e.isBuilding);
    const e = spawnEnemy(b, 'conscript', { x: b.monsterX + 120, elite: false }); e.speed = 0; e.hp = e.maxHp = 1e9; e.dps = 0;
    const seen = new Set(); const orig = sound.play.bind(sound);
    sound.play = (n, o) => { seen.add(n); return orig(n, o); };
    await new Promise(r => setTimeout(r, 2500));
    sound.play = orig;
    return { seen: [...seen], played: sound.lastAt.has('hit_melee') };
"""

# 전투에 적을 놓고 한 번씩 일으킴 → 그동안 실제로 난 소리 이름 (sound.lastAt = 재생이 시작된 소리만)
SCENE = """
    const { spawnEnemy } = await import('/js/engine_v2/enemies_v2.js');
    b.spawnInterval = 999;
    b.enemies.filter(e => !e.isBuilding).forEach(e => e.dom && e.dom.remove());
    b.enemies = b.enemies.filter(e => e.isBuilding);
    const front = b.monsterX + 100, out = {};
    const put = (type, dx) => { const e = spawnEnemy(b, type, { x: front + dx, elite: false }); e.speed = 0; e.hp = e.maxHp = 1e9; e.cd.skill = 99; return e; };
    // 처치: 작은 적(징집 보병) / 갑옷 적(진압 방패병)
    sound.lastAt.clear();
    b.dealDamageToEnemy(put('conscript', 300), 9e9, false, null);
    out.smallKill = [...sound.lastAt.keys()];
    sound.lastAt.clear();
    const riot = put('riot', 320);
    b.dealDamageToEnemy(riot, 10, false, {});          // 직접 타격 → 금속 울림
    out.armorHit = [...sound.lastAt.keys()];
    sound.lastAt.clear();
    b.dealDamageToEnemy(riot, 10, false, { dot: true });   // 지속 피해는 울림 없음
    out.armorDot = [...sound.lastAt.keys()];
    sound.lastAt.clear();
    b.dealDamageToEnemy(riot, 9e12, false, null);
    out.armorKill = [...sound.lastAt.keys()];
    // 붙어서 휘두르는 보병 · 불 던지는 화염방사병 · 빛의 마법사 (전투 루프가 돌게 기다림)
    sound.lastAt.clear();
    put('conscript', 20); put('flamer', 150); put('lightmage', 220);
    await new Promise(r => setTimeout(r, 1600));
    out.loop = [...sound.lastAt.keys()];
    return out;
"""


def run(ctx):
    has_new = os.path.exists(os.path.join(ROOT, 'assets', 'audio', 'sfx_new', 'warning.ogg'))
    ctx.check(has_new, '새 소리 묶음 파일이 있음 (assets/audio/sfx_new — tools/audio/build_picks.py)')
    has_team = all(os.path.exists(os.path.join(ROOT, 'assets', 'audio', 'sfx_team', n + '.ogg')) for n in TEAM)
    ctx.check(has_team, '팀 소리 파일 16종이 있음 (assets/audio/sfx_team — tools/audio/build_sungyong.py)')
    g = ctx.game(fresh=True)
    g.enter_v2()

    # ---- 기본 = 지금 소리 ----
    st = g.js("""const names = Object.keys(SFX);
        return { pack: sound.pack, set: settings.get('sfxPack'), picked: sound.pickLoaded.size, has: sound.has('kill_small'),
                 buf: sound.buffers.has('kill_small'), loaded: names.filter(n => sound.has(n)).every(n => sound.buffers.has(n)),
                 picks: names.filter(n => SFX[n].pick != null).length, only: names.filter(n => SFX[n].pack === 'new'),
                 team: names.filter(n => SFX[n].team != null), teamLoaded: names.filter(n => sound.teamLoaded.has(n)),
                 teamVol: ['boss_appear', 'base_blast', 'ui_equip'].every(n => sound.volOf(n) === SFX[n].team),
                 dur: sound.buffers.get('warning')[0].duration, vol: sound.volOf('mission_complete') };""")
    old_dur = st['dur']
    ctx.check(st['pack'] == 'old' and st['set'] == 'old' and st['picked'] == 0 and st['loaded'], '기본: 지금 소리 묶음 — 새 파일은 하나도 안 읽음', str(st))
    ctx.check(not st['has'] and not st['buf'] and sorted(st['only']) == sorted(NEW5), '기본: 새 묶음 새 이름 5개(11-16)는 꺼져 있음 (읽지도 않음)', str(st))
    ctx.check(st['picks'] == PICKS, f'표: 새 묶음 음량(pick)이 붙은 소리 {PICKS}개 (11-16 선정)', str(st['picks']))
    ctx.check(sorted(st['team']) == sorted(TEAM) and sorted(st['teamLoaded']) == sorted(TEAM) and st['teamVol'],
              '기본: 성용 님 16종은 지금 소리에서도 sfx_team/에서 읽고 음량은 team', str(st))
    nv = g.js("return Object.fromEntries(['base_blast', 'hit_melee', 'step_big', 'step_small', 'en_die_robot', 'en_die_monster'].map(n => [n, (sound.buffers.get(n) || []).length]));")
    ctx.check(nv == {'base_blast': 2, 'hit_melee': 2, 'step_big': 4, 'step_small': 4, 'en_die_robot': 2, 'en_die_monster': 2},
              '기본: 팀 소리 변형(teamVars)을 모두 읽음 — 폭발 2 · 근접 2 · 발걸음 4 + 4 · 기계 2 · 괴물 2', str(nv))

    g.battle('hero')   # 미사일을 쏘지 않는 주인공 — 미사일 발사음은 빛의 마법사 것만
    old = g.js(SCENE)
    played = set(old['smallKill'] + old['armorHit'] + old['armorDot'] + old['armorKill'] + old['loop'])
    ctx.check(not played & set(NEW5), '지금 소리: 전투에서 새 묶음 새 이름 5개가 하나도 안 남', str(old))
    sy = g.js(SY_SCENE)
    ctx.check('en_die_male' in sy['male'] and 'en_die_female' in sy['female'] and 'en_die_robot' in sy['robot'] and 'en_die_monster' in sy['monster']
              and not any(n.startswith('en_die_') for n in sy['object']), '성용(기본): 처치 목소리 — 보병 남자 · 신관 여자 · EMP 드론 기계 · 군견 괴물, 조명탄(물건)은 없음', str(sy))
    ctx.check('boss_appear' in sy['boss'] and 'warning_danger' not in sy['boss'], '성용(기본): 보스 등장 카드 = 보스출현 (warning_danger 대신)', str(sy['boss']))
    ctx.check('overload_recharge' in sy['overload'] and 'shield_break' in sy['overload'], '성용(기본): 과부하 = 실드 깨짐 + 사망재충전', str(sy['overload']))
    ctx.check('step_big' in sy['stomp'] and 'step_small' in sy['step'] and 'giant_step' not in sy['stomp'] + sy['step'], '성용(기본): 발걸음 — 큰 캐릭터 step_big · 사람 크기 step_small (giant_step 대신)', str(sy))
    ctx.check('base_crack' in sy.get('crack', []), '성용(기본): 거점이 반쯤 부서질 때 바위 갈라짐 (폭발 base_blast와 같이)', str(sy.get('crack')))
    nt = g.js(NO_TEAM_SCENE)
    ctx.check(not nt['ready'] and 'warning_danger' in nt['boss'] and 'boss_appear' not in nt['boss']
              and 'giant_step' in nt['stomp'] and 'giant_step' in nt['step'] and len(nt['back']) == 3,
              '팀 소리 파일이 없으면: 보스 카드 = warning_danger, 발걸음 = giant_step (다시 읽으면 돌아옴)', str(nt))
    ctx.check(nt['first'] == 2 and nt['after'] == nt['first'] and nt['marked'], '없는 소리 파일은 한 번만 찾고 낼 때마다 다시 받으러 가지 않음', str(nt))
    ctx.check('enemy_die' in old['smallKill'] and 'enemy_die' in old['armorKill'], '지금 소리: 처치는 모두 enemy_die', str(old))
    ctx.check('mech_missile_launch' in old['loop'], '지금 소리: 빛의 마법사 발사 = 예전 미사일 발사음', str(old['loop']))

    # ---- 새 소리로 바꿈 (전투 중에도 바로) ----
    st = g.js("""await sound.setPack('new');
        const names = Object.keys(SFX).filter(n => SFX[n].pick != null);
        return { pack: sound.pack, picked: names.filter(n => sound.pickLoaded.has(n)).length, n: names.length,
                 dur: sound.buffers.get('warning')[0].duration, vol: sound.volOf('mission_complete'), want: SFX.mission_complete.pick,
                 keep: sound.volOf('mech_fist_hit') === SFX.mech_fist_hit.vol, has: sound.has('kill_small') && sound.buffers.has('kill_small') };""")
    ctx.check(st['pack'] == 'new' and st['picked'] == st['n'] == PICKS and st['has'], f'새 소리: {PICKS}개 모두 sfx_new/에서 읽음', str(st))
    tk = g.js("return { team: Object.keys(SFX).filter(n => sound.teamLoaded.has(n) && sound.buffers.has(n)).length, steps: (sound.buffers.get('step_big') || []).length };")
    ctx.check(tk == {'team': len(TEAM), 'steps': 4}, '새 소리로 바꿔도 성용 님 16종은 그대로 (다시 읽지 않음)', str(tk))
    ctx.check(abs(st['dur'] - old_dur) > 0.05 and st['vol'] == st['want'] and st['keep'],
              '새 소리: 파일이 바뀌고(경보 길이 다름) 음량은 pick, 묶음에 없는 소리는 그대로', f"{old_dur:.2f}s → {st['dur']:.2f}s {st}")
    new = g.js(SCENE)
    ctx.check('kill_small' in new['smallKill'] and 'enemy_die' not in new['smallKill'], '새 소리: 작은 적 처치 = kill_small (enemy_die 대신)', str(new['smallKill']))
    ctx.check('enemy_die' in new['armorKill'] and 'kill_small' not in new['armorKill'], '새 소리: 방패병 처치 = enemy_die', str(new['armorKill']))
    ctx.check('hit_tail_metal' in new['armorHit'] and 'hit_tail_metal' not in new['armorDot'], '새 소리: 갑옷 적 직접 타격에 금속 울림 (지속 피해는 없음)', str(new))
    ctx.check(all(n in new['loop'] for n in ('en_melee', 'en_fire', 'en_holy')), '새 소리: 적 근접 · 화염 · 빛 공격 소리가 남', str(new['loop']))
    ctx.check('mech_missile_launch' not in new['loop'], '새 소리: 빛의 마법사는 미사일 발사음 대신 자기 소리', str(new['loop']))
    sy = g.js(SY_SCENE)
    ctx.check(all(n in sy[k] for k, n in (('male', 'en_die_male'), ('boss', 'boss_appear'), ('overload', 'overload_recharge'), ('stomp', 'step_big'), ('step', 'step_small'))),
              '새 소리에서도 성용 님 소리가 남 — 목소리 · 보스 카드 · 과부하 · 발걸음', str(sy))
    g.js("window.madOverlordGameV2.switchScreen('menu');")
    g.wait(500)
    g.battle('kaiju')
    mel = g.js(MELEE_SCENE)
    ctx.check(mel['played'] and 'kaiju_bite' in mel['seen'], '성용: 근거리 기본 공격(거대괴수 물기)에 공용 타격 층 hit_melee가 겹침', str(mel))

    # 되돌리기
    st = g.js("""await sound.setPack('old');
        return { pack: sound.pack, picked: sound.pickLoaded.size, dur: sound.buffers.get('warning')[0].duration, buf: sound.buffers.has('kill_small'),
                 vol: sound.volOf('warning'), want: sound.extLoaded.has('warning') ? SFX.warning.ext : SFX.warning.vol };""")
    ctx.check(st['pack'] == 'old' and st['picked'] == 0 and abs(st['dur'] - old_dur) < 0.01 and not st['buf'] and st['vol'] == st['want'],
              '되돌리기: 지금 소리 파일·음량으로 돌아옴', str(st))

    # ---- 설정 창 · 저장 ----
    g.js("window.madOverlordGameV2.switchScreen('menu');")
    g.wait(600)
    g.js("(await import('/js/ui_v2/settingsPanel_v2.js')).openSettings();")
    g.page.wait_for_selector('.v2-settings [data-sfx-pack="new"]')
    ctx.check(g.page.evaluate("() => document.querySelector('[data-sfx-pack=\"old\"]').classList.contains('is-on')"), '설정 창: 소리 묶음 줄 — 지금 소리가 켜져 있음')
    g.page.click('.v2-settings [data-sfx-pack="new"]')
    g.wait(900)
    st = g.js("""return { pack: sound.pack, set: settings.get('sfxPack'), on: document.querySelector('[data-sfx-pack="new"]').classList.contains('is-on'),
        picked: sound.pickLoaded.size };""")
    ctx.check(st['pack'] == 'new' and st['set'] == 'new' and st['on'] and st['picked'] == PICKS, '설정 창: 새 소리를 누르면 바로 바뀌고 저장됨', str(st))
    g.shot('sfx_pack_settings', '.v2-settings__panel')
    g.reload_v2()
    st = g.js("return { pack: sound.pack, picked: sound.pickLoaded.size };")
    ctx.check(st['pack'] == 'new' and st['picked'] == PICKS, '새로고침 뒤에도 새 소리 (저장)', str(st))
    g.js("settings.reset();")
    g.wait(600)
    ctx.check(g.js("return sound.pack;") == 'old', '설정 기본값 → 지금 소리')
    bad = g.js("""const { importSave, exportSave } = await import('/js/engine_v2/progress_v2.js');
        const pack = value => {
            const payload = btoa(unescape(encodeURIComponent(JSON.stringify(value))));
            let hash = 2166136261;
            for (let i = 0; i < payload.length; i++) hash = Math.imul(hash ^ payload.charCodeAt(i), 16777619);
            return `MO1:${payload}:${(hash >>> 0).toString(16).padStart(8, '0')}`;
        };
        const entries = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(exportSave().split(':')[1]), c => c.charCodeAt(0)))).entries;
        const snapshot = JSON.stringify({ ...localStorage });
        const r = importSave(pack({ entries: { ...entries, mo_v2_settings: JSON.stringify({ ...JSON.parse(entries.mo_v2_settings), sfxPack: 'loud' }) } }));
        return { rejected: !r.success, reason: r.reason, same: JSON.stringify({ ...localStorage }) === snapshot };""")
    ctx.check(bad['rejected'] and bad['same'], '백업 코드: 모르는 소리 묶음 값은 불러오지 않음 (저장 내용 그대로)', str(bad))

    # ---- 주소 ?sfxPack=new : 켤 때만, 저장은 안 함 ----
    g.page.goto(f'{g.base}/index.html?openGroups=1&skipTitle=1&sfxPack=new&t={time.time()}')
    g.enter_v2()
    st = g.js("return { pack: sound.pack, set: settings.get('sfxPack'), picked: sound.pickLoaded.size };")
    ctx.check(st['pack'] == 'new' and st['set'] == 'old' and st['picked'] == PICKS, '주소 ?sfxPack=new: 새 소리로 켜짐 (설정 저장은 그대로)', str(st))
