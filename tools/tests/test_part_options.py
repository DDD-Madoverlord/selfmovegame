"""
파츠 옵션 고정 (D-200): 옵션은 파츠마다 정해져 있고, DM · 조각을 쓰는 길에는 무작위가 하나도 없다.
(유료 상품이 DM · 조각을 주므로, 여기에 무작위가 생기면 '간접적으로 돈을 주고 사는 확률형 아이템'으로 볼 수 있음)
"""
IMPORTS = """
    const G = await import('/js/engine_v2/growth_v2.js');
    const O = await import('/js/engine_v2/partOptions_v2.js');
    const S = await import('/js/engine_v2/sets_v2.js');
    const { PARTS_DB } = await import('/js/data/parts.js');
    const { ROSTER, SLOTS, partsOfCharacter } = await import('/js/engine_v2/roster_v2.js');
    const { THEMES, SET_THEME } = O;
"""

# 세트 카드를 고른 것과 같게: 캐릭터 · 부위 · 파츠
OPEN_LAB = """window.madOverlordGameV2.switchScreen('lab'); await new Promise(r => setTimeout(r, 500));
    document.querySelector('#screen-lab-v2 .v2-slottab[data-slot="arm"]').click(); await new Promise(r => setTimeout(r, 200));"""


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()

    # ===== 1. 표: 빠진 파츠 없음 · 규칙 =====
    st = g.js(IMPORTS + """
        const known = new Set(Object.keys(G.OPTIONS)), bad = [], ids = new Set();
        for (const c of ROSTER) for (const slot of SLOTS) for (const p of partsOfCharacter(c.id, slot)) {
            if (p.id === 'none') continue;
            ids.add(p.id);
            const plan = O.optionPlanOf(p.id);
            if (plan.length !== 2 || plan[0] === plan[1] || !plan.every(o => known.has(o))) bad.push(p.id);
        }
        const most = Math.max(...G.GRADES.map(v => v.options));
        const all = SLOTS.flatMap(s => PARTS_DB[s] || []).filter(p => p.id !== 'none' && p.faction !== undefined);
        return { n: ids.size, bad, most, extra: Object.keys(O.BASE_PARTS).filter(id => !ids.has(id)),
            noSet: Object.entries(S.SETS).filter(([id, s]) => !THEMES[(SET_THEME[s.character] || {})[id.slice(id.lastIndexOf('_') + 1)]]).map(([id]) => id) };""")
    ctx.check(st['n'] > 400 and not st['bad'] and not st['extra'] and not st['noSet'] and st['most'] == 2,
              f"표: 캐릭터 10명 파츠 {st['n']}개 모두 옵션 2개가 정해져 있음 (빠진 것 · 없는 파츠 없음)", str(st)[:400])
    st = g.js(IMPORTS + """
        const strong = new Set(['siege', 'bossHunter', 'elite', 'swift', 'recharge']);
        const wrong = Object.entries(THEMES).filter(([, t]) => {
            const first = SLOTS.map(s => t[s][0]), second = SLOTS.map(s => t[s][1]);
            return new Set([...first, ...second]).size !== 8 || first.filter(o => strong.has(o)).length !== 2 || second.filter(o => strong.has(o)).length !== 2;
        }).map(([id]) => id);
        const dup = Object.entries(SET_THEME).filter(([, v]) => new Set(Object.values(v)).size !== 9).map(([c]) => c);
        const firsts = Object.values(THEMES).map(t => SLOTS.map(s => t[s][0]).join());
        return { wrong, dup, same: new Set(firsts).size !== firsts.length, n: Object.keys(SET_THEME).length };""")
    ctx.check(not st['wrong'] and not st['dup'] and not st['same'] and st['n'] == 10,
              '표 규칙: 세트마다 서로 다른 옵션 8개 · 늘 쓸모 2 + 상황 2 · 한 캐릭터의 아홉 세트는 성격이 모두 다름', str(st))

    # ===== 2. DM · 조각을 쓰는 길: 무작위를 부르지 않음 · 누가 얻어도 같음 =====
    st = g.js(IMPORTS + """
        const real = Math.random; let calls = [];
        const watch = v => { Math.random = () => { calls.push((new Error()).stack.split('\\n').slice(2, 4).map(s => s.trim()).join(' < ')); return v; }; };
        const out = [];
        const plan = id => O.optionPlanOf(id);
        for (const v of [0, 0.37, 0.999]) {   // 난수가 무엇이든 결과가 같아야 함
            progress.owned.clear(); progress.grades = {}; progress.options = {}; progress.levels = {}; progress.skillLevels = {};
            ['head_red_robot', 'body_red_robot', 'arm_red_robot', 'leg_red_robot', 'head_mech', 'body_mech', 'arm_mech_laser', 'leg_mech_wheel'].forEach(id => progress.owned.add(id));
            gameState.darkMatter = 9e6; progress.shards = 9000; progress.stones = 900; progress.cores = 900;
            watch(v);
            gameState.cartParts = { head: 'head_mech', body: 'body_mech', arm: 'arm_mech_a', leg: 'leg_mech_wheel' };
            const buy = progress.confirmCart();
            const craft = progress.craftPart('head_mech_b');
            const up = [];
            for (let i = 0; i < 3; i++) { progress.levels.arm_mech_laser = progress.shardUpgradeCost('arm_mech_laser').needLevel; up.push(progress.upgradeGradeWithShards('arm_mech_laser')); }
            const lv = progress.upgrade ? progress.upgrade('arm_mech_a') : progress.upgradePart('arm_mech_a');
            progress.stamina.on = true;
            const more = [progress.upgradeSkill('rush'), progress.buyStamina(), (progress.pets.owned = ['scrap_drone'], progress.pets.earned = ['scrap_drone'], progress.pets.levels = {}, progress.upgradePet('scrap_drone'))].map(x => !!(x && x.success));
            Math.random = real;
            out.push({ buy: buy.success, bought: progress.optionsOf('arm_mech_a'), craft: [craft.success, ...(craft.options || [])], up: up.map(r => [r.grade, ...(r.options || [])]), lv: lv && lv.success, more });
        }
        const game = calls.filter(c => !/saveId|requestId|claimId|track|analytics/i.test(c));
        return { out, calls: game.slice(0, 5), plan: { arm: plan('arm_mech_a'), head: plan('head_mech_b'), laser: plan('arm_mech_laser') } };""")
    o = st['out']
    ctx.check(all(x == o[0] for x in o) and o[0]['buy'] and o[0]['craft'][0] and o[0]['lv'], '구매 · 제작 · 승급 · 강화 · 스킬 · 피로도 · 펫: 난수를 바꿔도 결과가 똑같음', str(o)[:600])
    ctx.check(all(x['more'] == [True, True, True] for x in o), '스킬 강화 · 피로도 충전 · 펫 강화도 실제로 실행됨 (난수 확인 대상)', str([x['more'] for x in o]))
    ctx.check(not st['calls'], 'DM · 조각을 쓰는 동안 Math.random을 한 번도 부르지 않음', str(st['calls']))
    ctx.check(o[0]['bought'] == [st['plan']['arm'][0]] == ['siege'] and o[0]['craft'][1:] == [st['plan']['head'][0]] == ['shieldBreak'],
              '레어: 표의 첫째 옵션 하나 (레일건 = 공성, 돌격 지휘 헬름 = 보호막 파쇄)', str(o[0]))
    ctx.check(o[0]['up'] == [['rare', 'elite'], ['unique', 'elite', 'bossHunter'], ['legendary', 'elite', 'bossHunter']],
              '승급: 레이저 포대 레어 = 엘리트 사냥꾼, 유니크 = 보스 사냥꾼 추가, 레전더리 = 그대로', str(o[0]['up']))
    st = g.js(IMPORTS + """
        const got = [0, 0.5, 0.999].map(v => { progress.owned.delete('leg_mech_c'); delete progress.options.leg_mech_c; progress.grantPart('leg_mech_c', 'common', () => v); return progress.optionsOf('leg_mech_c').join(); });
        const pre = id => progress.optionPreview(id);
        progress.owned.delete('arm_kaiju_u');
        return { got, common: pre('arm_mutant'), unique: pre('arm_kaiju_u'), plan: O.optionPlanOf('arm_kaiju_u') };""")
    ctx.check(len(set(st['got'])) == 1 and st['got'][0], '직접 받는 길(grantPart)로 얻어도 같은 옵션', str(st['got']))
    ctx.check(st['common'] == {'now': [], 'next': {'grade': 'rare', 'options': ['elite']}} and st['unique'] == {'now': st['plan'], 'next': None},
              '미리 보기: 안 가진 커먼은 "레어부터", 안 가진 유니크 세트는 옵션 2개', str(st))

    # ===== 3. 예전 저장(무작위이던 때) → 정해진 옵션으로 =====
    g.js("""progress.owned.add('arm_mech_laser'); progress.grades.arm_mech_laser = 'legendary'; progress.owned.add('arm_mech_a'); progress.save();
        const raw = JSON.parse(localStorage.getItem('mo_v2_save')); raw.options = { arm_mech_laser: ['swift', 'ccResist'], arm_mech_a: ['healBlock'], arm_hero_l: ['siege'] };
        window.__keep = JSON.stringify(raw); window.addEventListener('pagehide', () => localStorage.setItem('mo_v2_save', window.__keep)); localStorage.setItem('mo_v2_save', window.__keep);""")
    g.reload_v2()
    st = g.js("return { laser: progress.optionsOf('arm_mech_laser'), rail: progress.optionsOf('arm_mech_a'), none: progress.optionsOf('arm_hero_l'), grade: progress.gradeOf('arm_mech_laser') };")
    ctx.check(st == {'laser': ['elite', 'bossHunter'], 'rail': ['siege'], 'none': [], 'grade': 'legendary'}, '예전 저장: 무작위 옵션이 정해진 옵션으로 바뀜 (등급 · 파츠는 그대로)', str(st))

    # ===== 4. 화면: 얻기 전에 보임 =====
    g.js("gameState.equippedParts = { ...gameState.equippedParts, arm: 'arm_mech_laser' }; gameState.cartParts = { ...gameState.equippedParts }; progress.owned.delete('arm_mech_a'); progress.grades = {}; progress.loadGrowth({ ...progress.growthData(), grades: {} });")
    st = g.js(OPEN_LAB + """
        const card = id => document.querySelector(`.v2-partcard[data-id="${id}"]`);
        const txt = id => [...card(id).querySelectorAll('.v2-partcard__opt')].map(e => e.textContent.replace(/\\s+/g, ' ').trim());
        const before = { rail: txt('arm_mech_a'), laser: txt('arm_mech_laser'), uniq: txt('arm_mech_u'), badge: card('arm_mech_a').querySelector('.v2-partcard__badge').textContent };
        const over = [...document.querySelectorAll('#parts-grid-v2 .v2-partcard')].filter(c => c.querySelector('.v2-partcard__body').getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1).map(c => c.dataset.id);
        card('arm_mech_a').click(); await new Promise(r => setTimeout(r, 200));
        return { before, over, line: document.getElementById('lab-upg-opts-v2').textContent, owned: progress.isOwned('arm_mech_a') };""")
    ctx.check(not st['owned'] and st['before']['rail'] == ['공성 거점·바리케이드 피해 +15%', '유니크부터 보스 사냥꾼 보스 피해 +12%'] and 'DM' in st['before']['badge'],
              '연구소 카드: 사기 전에 옵션 · 승급하면 붙을 옵션이 보임', str(st))
    ctx.check(st['before']['laser'] == ['레어부터 엘리트 사냥꾼 엘리트에게 주는 피해 +15%'] and len(st['before']['uniq']) == 2, '연구소 카드: 커먼은 "레어부터", 유니크 세트는 두 개', str(st['before']))
    ctx.check(st['line'].startswith('옵션: 공성(') and '유니크로 올리면 + 보스 사냥꾼(' in st['line'] and '확정 보상' not in st['line'], '연구소 강화 줄: 옵션 · 다음 옵션 (없어진 보스 확정 보상 안내는 빠짐)', st['line'])
    ctx.check(not st['over'], '연구소 카드: 글이 카드 아래로 넘치지 않음 (팔 부위 전체)', str(st['over']))
    g.shot('part_options_lab', '#screen-lab-v2')
    st = g.js("""const { openProbInfo } = await import('/js/ui_v2/probInfo_v2.js'); openProbInfo();
        const el = document.querySelector('.v2-prob-info'), t = el.textContent; const r = { t, rows: el.querySelectorAll('[data-option]').length, drop: !!el.querySelector('[data-prob="drop"]') };
        return r;""")
    ctx.check(st['rows'] == 0 and '무작위가 아닙니다' in st['t'] and st['drop'] and '옵션을 무작위' not in st['t'] and '파견 보상도 모두 정해져' in st['t'] and '묶음 확률' not in st['t'], '확률 정보: 옵션 확률표 없음 · 정해져 있다는 안내 · 판 보상 확률은 그대로 · 파견 파츠 확률 없음 (D-201)', st['t'][:300])
    g.shot('part_options_prob', '.v2-prob-info')
    g.key('Escape')
    ctx.check(not g.errors, '페이지 오류 없음', '; '.join(g.errors[:3]))

    # 휴대폰 (강화 줄의 옵션은 숨어 있으므로 고른 카드에 보여야 함)
    m = ctx.game(fresh=True, viewport=(844, 390), touch=True)
    m.enter_v2()
    st = m.js(OPEN_LAB + """
        const card = id => document.querySelector(`.v2-partcard[data-id="${id}"]`), shown = id => [...card(id).querySelectorAll('.v2-partcard__opt')].filter(e => e.offsetParent).length;
        const before = shown('arm_mech_a'); card('arm_mech_a').click(); await new Promise(r => setTimeout(r, 300));
        card('arm_mech_a').scrollIntoView({ block: 'center' });
        const c = card('arm_mech_a').getBoundingClientRect(), last = [...card('arm_mech_a').querySelectorAll('.v2-partcard__opt')].pop().getBoundingClientRect();
        return { mobile: document.documentElement.classList.contains('v2-mobile') || !!document.querySelector('.v2-mobile'), before, after: shown('arm_mech_a'), inside: last.bottom <= c.bottom + 1 && last.right <= c.right + 1, owned: progress.isOwned('arm_mech_a') };""")
    m.shot('part_options_mobile')
    ctx.check(st['mobile'] and st['before'] == 0 and st['after'] == 2 and st['inside'] and not st['owned'], '휴대폰: 고른 카드에 옵션이 보이고 카드 밖으로 넘치지 않음 (사기 전)', str(st))
    ctx.check(not m.errors, '휴대폰: 페이지 오류 없음', '; '.join(m.errors[:3]))
