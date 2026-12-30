/* ==========================================================================
   PROJECT: MAD OVERLORD // 파츠 옵션 고정 표 (v2, D-200 — 2026-12-29)
   파츠마다 붙는 옵션이 정해져 있다. 무작위로 뽑지 않는다.
     왜: 유료 상품(보급 · 주간 패스)이 주는 DM · 조각으로 파츠를 사거나 만들 수 있어, 옵션을 무작위로 붙이면
         '간접적으로 돈을 주고 사는 확률형 아이템'으로 볼 수 있음 → 얻기 전에 옵션이 보이고, 누가 얻어도 같게.
   첫째 옵션은 레어부터, 둘째 옵션은 유니크부터 (개수는 growth_v2.js GRADES.options 그대로: 0 / 1 / 2 / 2).
   옵션 이름 · 수치는 growth_v2.js OPTIONS.

   세트는 '성격'(THEMES)을 하나씩 갖고, 성격이 네 부위의 옵션을 정한다. 성격마다 지키는 것:
     - 여덟 옵션이 모두 다름 (같은 옵션이 겹치면 한도 OPTION_CAPS에 걸려 버려지는 것이 생김)
     - 첫째 옵션 넷 = 늘 쓸모 있는 것 둘(공성 · 보스 · 엘리트 · 신속 · 재충전) + 상황에 맞는 것 둘(보호막 · 반사 · 치유 · 냉기)
       둘째 옵션 넷도 같음 → 세트끼리 세기가 비슷함
     - 한 캐릭터의 아홉 세트는 성격이 모두 다름
   세트 · 파츠를 더하면 SET_THEME · BASE_PARTS에도 한 줄 (tools/tests/test_part_options.py가 빠진 것을 찾음).
   ========================================================================== */

import { setIdOf } from './sets_v2.js';

/** 성격 → 부위마다 [레어부터 붙는 옵션, 유니크부터 붙는 옵션] */
export const THEMES = {
    siege: { name: '거점 공략', head: ['recharge', 'healBlock'], body: ['reflectBlock', 'shieldBreak'], arm: ['siege', 'bossHunter'], leg: ['ccResist', 'swift'] },
    rush: { name: '빠른 돌파', head: ['shieldBreak', 'recharge'], body: ['healBlock', 'reflectBlock'], arm: ['elite', 'siege'], leg: ['swift', 'ccResist'] },
    boss: { name: '보스 사냥', head: ['healBlock', 'recharge'], body: ['ccResist', 'reflectBlock'], arm: ['bossHunter', 'elite'], leg: ['swift', 'shieldBreak'] },
    hunter: { name: '엘리트 사냥', head: ['elite', 'shieldBreak'], body: ['reflectBlock', 'ccResist'], arm: ['healBlock', 'bossHunter'], leg: ['swift', 'recharge'] },
    guard: { name: '버티기', head: ['ccResist', 'recharge'], body: ['reflectBlock', 'healBlock'], arm: ['siege', 'shieldBreak'], leg: ['swift', 'elite'] },
    caster: { name: '스킬 연사', head: ['recharge', 'bossHunter'], body: ['ccResist', 'healBlock'], arm: ['shieldBreak', 'elite'], leg: ['swift', 'reflectBlock'] },
    breaker: { name: '방어 깨기', head: ['recharge', 'ccResist'], body: ['healBlock', 'reflectBlock'], arm: ['shieldBreak', 'bossHunter'], leg: ['siege', 'swift'] },
    sniper: { name: '저격', head: ['elite', 'healBlock'], body: ['ccResist', 'shieldBreak'], arm: ['bossHunter', 'recharge'], leg: ['reflectBlock', 'swift'] },
    decay: { name: '지속 피해', head: ['healBlock', 'bossHunter'], body: ['reflectBlock', 'recharge'], arm: ['elite', 'shieldBreak'], leg: ['siege', 'ccResist'] },
    control: { name: '발 묶기', head: ['ccResist', 'siege'], body: ['recharge', 'reflectBlock'], arm: ['elite', 'shieldBreak'], leg: ['healBlock', 'swift'] }
};

/** 세트 → 성격 (글자: 레어 a·b·c·d · 유니크 u·v·w · 레전더리 l·m) */
const S = (a, b, c, d, u, v, w, l, m) => ({ a, b, c, d, u, v, w, l, m });
export const SET_THEME = {
    // 포격 사령부 · 돌격 강습대 · 공병 중장비 · 정찰 저격대 / 천둥 거신 · 플라즈마 정화대 · 방주 수호기 / 기신 아포칼립스 · 성간 방랑자
    mech: S('siege', 'rush', 'guard', 'sniper', 'caster', 'decay', 'control', 'boss', 'hunter'),
    // 가시 갑각 · 독안개 · 화산 등딱지 · 늪지 포식자 / 원시의 군주 · 수정 거수 · 폭풍 해룡 / 종말의 거신 · 태고의 용왕
    kaiju: S('guard', 'decay', 'siege', 'control', 'hunter', 'breaker', 'caster', 'boss', 'rush'),
    // 타락 기사 · 그림자 마도사 · 사냥꾼 결사 · 몰락한 기사단장 / 어둠의 군주 · 공허의 예언자 · 심연 소환사 / 마왕 · 별을 먹는 자
    hero: S('rush', 'caster', 'hunter', 'breaker', 'boss', 'control', 'decay', 'siege', 'sniper'),
    // 광폭 실험체 · 조직 사령관 · 거미 실험체 · 박쥐 음파 연구체 / 완전체 키메라 · 사마귀 칼날 괴인 · 심해 상어 괴인 / 키메라 군단 총수 · 만수의 왕
    chimera: S('rush', 'siege', 'control', 'breaker', 'decay', 'hunter', 'guard', 'boss', 'caster'),
    // 설원 검무 · 눈보라 마녀 · 오로라 가희 · 서리 늑대 사냥꾼 / 얼음 여왕 · 빙하 거인 소환사 · 밤의 백조 / 영원한 겨울의 여제 · 달빛 검희
    frost: S('rush', 'caster', 'guard', 'hunter', 'breaker', 'siege', 'sniper', 'control', 'boss'),
    // 심해 잠수정 · 심해 등불지기 · 산호 수호자 · 해파리 발광체 / 유령선 선장 · 열수구 탐사대 · 고대 해신 기사 / 리바이어던 · 별바다 항해사
    diver: S('siege', 'guard', 'breaker', 'decay', 'control', 'rush', 'boss', 'hunter', 'caster'),
    // 종지기 수녀 · 붉은 실 재봉사 · 약초 치유사 · 눈물의 조각상 / 천 개의 실 날개 · 나비 실 수녀 · 흑철 재봉 기계 / 운명의 직조자 · 진홍 장미 성녀
    saint: S('breaker', 'decay', 'guard', 'control', 'hunter', 'caster', 'siege', 'boss', 'sniper'),
    // 태엽 장난감 공방 · 인형극 연출가 · 오르골 소녀 · 종이 인형 마술사 / 영원한 가족 · 그림자 인형극 · 도자기 인형 여왕 / 꼭두각시 황제 · 태엽 시계탑의 마녀
    doll: S('siege', 'hunter', 'control', 'rush', 'guard', 'decay', 'breaker', 'boss', 'caster'),
    // 현장 반장 · 폭파 기술자 · 크레인 기사 · 측량 설계사 / 불도저 장갑 · 타워크레인 거신 · 유압 해체 집게 / 대재건의 건축왕 · 종말의 해체 거신
    architect: S('guard', 'siege', 'breaker', 'sniper', 'rush', 'control', 'hunter', 'caster', 'boss'),
    // 거리 버스커 · 해적 방송 DJ · 전파 탐지 기사 · 확성기 시위대 / 심야 라디오의 유령 · 거대 스피커 탑 · 전파 해커 / 최후의 생방송 · 정적의 여제
    broadcaster: S('caster', 'rush', 'sniper', 'breaker', 'decay', 'siege', 'control', 'boss', 'guard')
};

// 세트가 아닌 커먼 파츠: 기본 네 부위(BASE)와 강화 네 부위(BASE_UP)도 세트와 같은 규칙. 커먼일 때는 옵션이 없고 승급하면 붙음
const BASE = { head: ['ccResist', 'recharge'], body: ['reflectBlock', 'healBlock'], arm: ['elite', 'bossHunter'], leg: ['swift', 'shieldBreak'] };
const BASE_UP = { head: ['recharge', 'shieldBreak'], body: ['ccResist', 'reflectBlock'], arm: ['siege', 'elite'], leg: ['healBlock', 'swift'] };
const four = (plan, head, body, arm, leg) => ({ [head]: plan.head, [body]: plan.body, [arm]: plan.arm, [leg]: plan.leg });
const pair = c => ({ ...four(BASE, `head_${c}`, `body_${c}`, `arm_${c}`, `leg_${c}`), ...four(BASE_UP, `head_${c}_up`, `body_${c}_up`, `arm_${c}_up`, `leg_${c}_up`) });
export const BASE_PARTS = {
    ...four(BASE_UP, 'head_red_robot', 'body_red_robot', 'arm_red_robot', 'leg_red_robot'),
    ...four(BASE, 'head_mech', 'body_mech', 'arm_mech_laser', 'leg_mech_wheel'),
    arm_mech_missile: ['siege', 'bossHunter'],
    ...four(BASE, 'head_mutant', 'body_mutant', 'arm_mutant', 'leg_mutant'),
    ...four(BASE, 'head_hero', 'body_hero', 'arm_hero_wave', 'leg_hero_hover'),
    ...four(BASE, 'head_chimera', 'body_chimera', 'arm_chimera', 'leg_chimera'),
    head_chimera_dragon: ['recharge', 'siege'],
    ...pair('frost'), ...pair('diver'), ...pair('saint'), ...pair('doll'), ...pair('architect'), ...pair('broadcaster')
};

/** 이 파츠에 붙을 옵션 차례 [레어부터, 유니크부터]. 표에 없는 파츠는 [] */
export function optionPlanOf(id) {
    const sid = setIdOf(id);
    if (!sid) return BASE_PARTS[id] || [];
    const cut = sid.lastIndexOf('_');
    const theme = THEMES[(SET_THEME[sid.slice(0, cut)] || {})[sid.slice(cut + 1)]];
    return (theme && theme[id.slice(0, id.indexOf('_'))]) || [];
}

/** 옵션이 count개인 등급일 때 이 파츠의 옵션 */
export const fixedOptionsOf = (id, count) => optionPlanOf(id).slice(0, count);
