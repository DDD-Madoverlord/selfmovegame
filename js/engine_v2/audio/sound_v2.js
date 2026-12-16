/* ==========================================================================
   PROJECT: MAD OVERLORD // 사운드 매니저 (v2)
   - 효과음: assets/audio/sfx/<이름>.ogg (tools/audio/build_audio.py로 만듦). 이름은 이펙트 정의의 sfx,
     전투 연출(director.sfx), 전투 엔진/HUD에서 부르는 이름과 같다.
   - 배경음: assets/audio/bgm/<menu|battle|boss>.ogg — 곡이 바뀔 때 서로 교차해 페이드
     전투는 구역마다 다른 곡(bgm/zone/, ZONE_BGM · battleBgmOf — 2026-12-05)
     앱판은 구역 곡을 앱에 넣지 않고 처음 쓸 때 서버에서 받음(remoteAssets_v2.js, D-162) — 받는 동안은 battle 곡, 다 받으면 바꿈
   - 음량은 settings_v2.js(전체/효과음/배경음/음소거)를 따른다.

   재생 규칙 (SFX 표)
     vol   : 기본 음량 (0~1)
     ext   : 외부 라이브러리 소리(sfx_ext/<이름>.ogg, tools/audio/build_ext.py — 저장소에 없음)를 읽었을 때의 음량.
             그 파일들은 표준 크기로 만들어 지금 소리와 같은 크기가 되게 1을 넘을 수 있음. 파일이 없으면 sfx/의 CC0 소리 + vol
     gap   : 같은 소리를 다시 낼 수 있는 최소 간격(초) — 연사/지속 피해가 소리로 뭉개지지 않게
     voices: 같은 소리 동시 재생 최대 수
     pitch : 재생마다 음높이를 ±pitch 만큼 흔듦 (같은 소리 반복이 기계적으로 들리지 않게)
     duck  : 재생하는 동안 배경음을 이 비율로 낮춤 (큰 연출 순간)
     vars  : 변형 파일 수 — <이름>.ogg, <이름>_2.ogg … 중 바로 앞과 다른 것을 골라 냄 (tools/audio/polish_audio.py가 만듦)
     with  : 같이 겹쳐 낼 소리 이름들 (몸통 + 꼬리처럼 레이어로 — 각자 자기 규칙대로)
     src   : 다른 소리 파일을 빌려 씀 (전용 소리가 생기기 전 임시), rate: 기본 음높이 배율
     pick  : '새 소리' 묶음(sfx_new/<이름>.ogg, tools/audio/build_picks.py — 11-16 선정 17개)을 읽었을 때의 음량
     pack  : 그 묶음에서만 나는 소리 ('new' = 새 소리 묶음에만 있는 새 이름 — 예전 묶음에서는 부르는 자리가 조용함)
     team  : 팀 소리(sfx_team/<이름>.ogg, tools/audio/build_sungyong.py — 성용 님 16종)를 읽었을 때의 음량.
             묶음과 상관없이 늘 먼저 읽음(기본 소리, 2026-12-05 D-161). 파일이 없으면(공개 저장소) 예전 순서 —
             sfx/에 파일이 없는 새 이름은 조용함, 부르는 쪽은 ready()로 보고 예전 소리로 대신
     teamVars: 팀 소리 파일의 변형 수 (sfx_team/<이름>_2.ogg …) — vars와 같지만 sfx_team/에서 읽을 때만

   소리 묶음 (적용 전 / 후 견주기, 2026-11-21): settings.sfxPack 'old'(지금 소리) | 'new'(새 소리) — 설정 창에서 고름.
     주소 ?sfxPack=new|old 는 켤 때의 묶음만 정함 (저장 안 함 — 설정 창에서 바꾸면 그쪽을 따름).
     'new'면 pick이 있는 이름은 sfx_new/를 먼저 읽고(없으면 예전 순서), pack: 'new' 이름이 켜짐. 바꾸면 그 이름들만 다시 읽음 (setPack)
     읽는 순서: ('new' && pick) sfx_new/ → team sfx_team/ → ext sfx_ext/ → sfx/

   묶음(catOf): 전투 소리(skill·enemy·player)와 연출·UI(cue·ui)를 따로 모아 CAT_VOL로 묶음 음량을 맞춘다.
   전투 소리만 받는 일:
     - 화면 위치: play(name, { x: -1(왼쪽) ~ 1(오른쪽) }) → 좌우로 조금 (PAN)
     - 느린 화면(gameTime.slowMo): 새로 나는 소리는 음높이가 내려가고, 전투 소리 전체가 잠깐 먹먹해짐(저역 통과)
     - 동시 재생 상한(MAX_VOICES): 넘치면 새 전투 소리를 건너뜀 (연출·UI 소리는 항상 남)

   브라우저 자동 재생 제한: 첫 클릭/키 입력 뒤에 소리를 켠다(unlock). 그 전의 배경음 요청은 기억했다가 재생.
   ========================================================================== */

import { settings } from '../settings_v2.js';
import { gameTime } from '../gameTime.js';
import { isRemote, cachedUrl, remoteUrl } from '../remoteAssets_v2.js';
import { devToolsAllowed } from '../devGate_v2.js';

const BASE = 'assets/audio/';
const PACK_DIR = 'sfx_new/';
const TEAM_DIR = 'sfx_team/';   // 팀 소리 (성용 님) — 두 묶음 모두
export const SFX_PACKS = ['old', 'new'];
/** 지금 쓸 소리 묶음: 주소 ?sfxPack= 이 설정보다 먼저 (저장은 안 함).
    묶음 견주기는 팀이 고르는 동안만 쓰는 기능 — 플레이 묶음 · 공개 웹판은 늘 지금 소리 (D-174, devGate_v2.js) */
function packNow() {
    if (!devToolsAllowed()) return 'old';
    let q = null;
    try { q = new URLSearchParams(location.search).get('sfxPack'); } catch (e) { /* 주소 없음 (검사 환경) */ }
    const v = SFX_PACKS.includes(q) ? q : settings.get('sfxPack');
    return SFX_PACKS.includes(v) ? v : 'old';
}
const PAN = 0.55;          // 화면 끝에서 좌우로 이만큼 (1 = 한쪽 귀만)
const MAX_VOICES = 28;     // 전투 소리 동시 재생 상한
const MISS_RETRY = 30000;  // 파일이 없던 이름을 다시 받으러 가기까지 (ms)
export const CAT_VOL = { skill: 1, enemy: 0.85, player: 1, cue: 1, ui: 0.9 };
const WORLD = new Set(['skill', 'enemy', 'player']);

/** 소리 이름 → 묶음 */
export function catOf(name) {
    if (name.startsWith('ui_') || name === 'reward_done') return 'ui';
    if (/^(warning|ult_|skill_|intro_|mission_|result_|star_get|low_hp|boss_appear|overload_)/.test(name)) return 'cue';
    if (name.startsWith('zone_') || name.startsWith('en_') || name === 'enemy_die' || name === 'kill_small') return 'enemy';
    if (name === 'player_hit' || name === 'player_down' || name.startsWith('shield_')) return 'player';
    return 'skill';
}

export const SFX = {
    // 거대로봇
    mech_laser: { vol: 0.26, gap: 0.045, voices: 4, pitch: 0.06 },
    mech_laser_big: { vol: 0.7, pick: 0.7 },
    mech_laser_hit: { vol: 0.22, gap: 0.06, voices: 3, pitch: 0.1 },
    mech_missile_launch: { vol: 0.32, gap: 0.05, voices: 4, pitch: 0.1 },
    mech_missile_blast: { vol: 0.42, gap: 0.05, voices: 4, pitch: 0.1 },
    mech_drone_launch: { vol: 0.35, gap: 0.08, pitch: 0.1 },
    mech_drone_blast: { vol: 0.42, gap: 0.06, voices: 4, pitch: 0.1 },
    mech_fist_hit: { vol: 0.55, gap: 0.05, pitch: 0.06 },
    mech_land: { vol: 0.7 },
    mech_thrust: { vol: 0.45 },
    giant_step: { vol: 0.22, gap: 0.12, pitch: 0.08 },                          // 팀 소리 step_big · step_small이 있으면 그쪽이 대신 (battle_v2.js)
    charge_up: { vol: 0.32, ext: 0.63, pick: 0.52 },
    // 거대괴수
    kaiju_bite: { vol: 0.5, gap: 0.08, pitch: 0.06 },
    kaiju_roar: { vol: 0.8, team: 0.8, duck: 0.45 },                            // 팀 소리: 성용 '거대괴수필살기'
    kaiju_spore: { vol: 0.16, gap: 0.25, pitch: 0.1 },
    kaiju_egg_lay: { vol: 0.45, gap: 0.1 },
    kaiju_egg_hatch: { vol: 0.5, gap: 0.08, pitch: 0.08 },
    kaiju_regen: { vol: 0.14, gap: 0.8 },
    // 타락 히어로
    hero_slash_hit: { vol: 0.48, gap: 0.05, pitch: 0.06 },
    hero_wave: { vol: 0.38, gap: 0.08, pitch: 0.05 },
    hero_wave_hit: { vol: 0.28, gap: 0.06, voices: 4, pitch: 0.1 },
    hero_orb: { vol: 0.35, gap: 0.1, pitch: 0.05 },
    hero_cast: { vol: 0.5, pick: 1.05 },
    hero_curse_tick: { vol: 0.15, gap: 0.3, pitch: 0.05 },
    hero_curse_nova: { vol: 0.7 },
    hero_mind_convert: { vol: 0.45, gap: 0.1 },
    // 합성괴인
    chimera_punch: { vol: 0.55, gap: 0.05, pitch: 0.06 },
    chimera_claw: { vol: 0.42, gap: 0.05, pitch: 0.08 },
    chimera_summon: { vol: 0.5, gap: 0.2 },
    chimera_quake: { vol: 0.18, gap: 0.3 },
    chimera_slam: { vol: 0.75 },
    // 심연의 길잡이 (합성음, tools/audio/build_audio.py)
    diver_jet: { vol: 0.31, gap: 0.08, voices: 3, pitch: 0.1 },
    diver_anchor_throw: { vol: 0.63, gap: 0.2 },
    diver_anchor_hit: { vol: 0.22, gap: 0.1, pitch: 0.05 },
    diver_surge: { vol: 1.02 },
    diver_hands: { vol: 0.83, duck: 0.6 },
    // 봉합 성녀 (합성음)
    saint_needle: { vol: 0.26, gap: 0.06, voices: 3, pitch: 0.08 },
    saint_stitch: { vol: 0.21, gap: 0.06, voices: 3, pitch: 0.1 },
    saint_seal: { vol: 0.98 },
    saint_revive: { vol: 1.22, duck: 0.55 },
    // 서리의 무희 (합성음)
    frost_fan: { vol: 0.37, gap: 0.08, voices: 3, pitch: 0.08 },
    frost_hit: { vol: 0.16, gap: 0.06, voices: 3, pitch: 0.12 },
    frost_freeze: { vol: 0.3, gap: 0.12, pitch: 0.1 },
    frost_shatter: { vol: 0.29, gap: 0.08, voices: 4, pitch: 0.1 },
    frost_crescent: { vol: 0.79 },
    frost_blizzard: { vol: 0.81 },
    frost_eternal: { vol: 0.3, duck: 0.55 },
    // 뒤틀린 인형사 (합성음)
    doll_snip: { vol: 0.47, gap: 0.06, voices: 3, pitch: 0.1 },
    doll_xcut: { vol: 0.55 },
    doll_summon: { vol: 0.74, gap: 0.1, pitch: 0.12 },
    doll_burst: { vol: 0.52, gap: 0.08, voices: 3, pitch: 0.12 },
    doll_strings: { vol: 0.75, duck: 0.55 },
    chimera_phase2: { vol: 0.8, duck: 0.45 },
    rampage_roar: { vol: 0.7, duck: 0.5 },                                     // 변신 (kit.kitTransform · 삼두 포효) — AI 소리 (D-109)
    kaiju_breath: { vol: 0.35 },                                               // 멸망의 숨결 · 용왕의 숨결 (불 뿜기) — AI 소리 (D-109)
    generic_slash: { vol: 0.42, gap: 0.05, pitch: 0.08 },
    // 설계자 · 방송자 기본 스킬 — AI 소리 (D-109, 전에는 남의 소리를 빌려 씀)
    arch_drill: { vol: 0.61 },                                                 // 기초 파쇄 (드릴 — 다이너마이트처럼 터짐)
    arch_scaffold: { vol: 0.6 },                                               // 강제 재건 (철골 바리케이드)
    arch_crane: { vol: 0.77, gap: 0.2, pitch: 0.06 },                          // 철거 명령 (철구 3번)
    bc_burst: { vol: 0.98 },                                                   // 공명 파열 (음파 고리 3겹 — 코드 음파 + AI)
    bc_dome: { vol: 1.62 },                                                    // 정적의 장막
    bc_emergency: { vol: 0.5, duck: 0.55 },                                    // 긴급 방송 (필살기)
    // 실드
    shield_on: { vol: 0.5 },
    shield_hit: { vol: 0.28, ext: 0.25, pick: 0.28, gap: 0.15, pitch: 0.1 },
    shield_break: { vol: 0.7 },
    // 전투 공용
    enemy_die: { vol: 0.28, ext: 0.41, pick: 0.38, gap: 0.06, voices: 3, pitch: 0.12 },
    player_hit: { vol: 0.22, ext: 0.3, gap: 0.4, pitch: 0.1 },
    // 새 소리 묶음에만 있는 이름 (11-16 선정, pack: 'new') — 예전 묶음에서는 안 남. vol은 점검실에서 맞출 때의 기준 값
    kill_small: { vol: 0.3, pick: 0.72, pack: 'new', gap: 0.06, voices: 3, pitch: 0.12 },        // 작은 적 처치 (enemy_die 대신 — battle/enemyField.js)
    hit_tail_metal: { vol: 0.25, pick: 0.25, pack: 'new', gap: 0.2, voices: 2, pitch: 0.1 },      // 갑옷·기계 적을 친 뒤 금속 울림
    en_melee: { vol: 0.35, pick: 0.35, pack: 'new', gap: 0.18, voices: 3, pitch: 0.1 },           // 적 근접 한 번 휘두름
    en_fire: { vol: 0.26, pick: 0.26, pack: 'new', gap: 0.1, voices: 3, pitch: 0.1 },             // 적 화염 (화염방사병 · 끓는 기름)
    en_holy: { vol: 0.24, pick: 0.7, pack: 'new', gap: 0.3, voices: 2, pitch: 0.08 },             // 적 성스러운 빛 (빛의 마법사)
    // 팀 소리 — 성용 님 효과음 (#참고자료방 11-06 ~ 07, tools/audio/build_sungyong.py → sfx_team/, 2026-12-05). 두 묶음 모두 기본 소리
    //   vol은 sfx_team/ 파일이 없을 때 sfx/ 소리의 음량 — sfx/에 파일이 없는 새 이름은 그때 조용함
    boss_appear: { vol: 0.98, team: 0.98, duck: 0.5 },                                     // 보스 등장 카드 (warning_danger 대신, '4회 반복'대로 이어 붙임)
    overload_recharge: { vol: 0.85, team: 0.85 },                                          // 과부하 → 긴급 수리 ('사망재충전' 2회 반복, shield_break와 같이)
    hit_melee: { vol: 0.33, team: 0.33, teamVars: 2, gap: 0.05, voices: 3, pitch: 0.06 },  // 근거리 기본 공격이 맞을 때 겹치는 공용 타격 ('근접 1 · 2')
    step_big: { vol: 0.22, team: 0.22, teamVars: 4, gap: 0.12, pitch: 0.06 },             // 큰 캐릭터 발걸음 (거대로봇 · 거대괴수 · 합성괴인 — 리그 stomp)
    step_small: { vol: 0.14, team: 0.14, teamVars: 4, gap: 0.12, pitch: 0.06 },           // 사람 크기 캐릭터 발걸음 (리그 step)
    en_die_male: { vol: 0.29, team: 0.29, gap: 0.2, voices: 2, pitch: 0.08 },             // 적 쓰러짐 목소리 — 사람 (DIE_VOICE · dieVoiceOf)
    en_die_female: { vol: 0.28, team: 0.28, gap: 0.2, voices: 2, pitch: 0.06 },           //   〃 여자
    en_die_robot: { vol: 0.36, team: 0.36, teamVars: 2, gap: 0.2, voices: 2, pitch: 0.08 },   //   〃 기계
    en_die_monster: { vol: 0.34, team: 0.34, teamVars: 2, gap: 0.2, voices: 2, pitch: 0.08 }, //   〃 괴물
    base_blast: { vol: 0.5, team: 0.52, teamVars: 2, gap: 0.08, voices: 4, pitch: 0.12 },  // 팀 소리: 성용 '터지는소리 2 · 4' 번갈아
    base_destroyed: { vol: 0.9, team: 0.9, duck: 0.35 },                                   // 팀 소리: 성용 '거점파괴 1 + 2' 이어 붙임
    base_crack: { vol: 0.44, team: 0.44, gap: 0.3 },                                       // 팀 소리: 거점이 반쯤 부서질 때 바위 갈라짐 (enemyField.js updateBaseArt)
    player_down: { vol: 0.8, duck: 0.35 },
    // 연출
    intro_whoosh: { vol: 0.45, ext: 0.59 },
    intro_sortie: { vol: 0.6, ext: 1.19 },
    warning: { vol: 0.32, ext: 1.72, pick: 0.6, duck: 0.6 },
    warning_danger: { vol: 0.38, ext: 1.27, pick: 0.71, duck: 0.5 },
    ult_cutin: { vol: 0.62, duck: 0.45 },
    ult_ready: { vol: 0.42, ext: 1.7, pick: 0.86, gap: 1 },
    skill_ready: { vol: 0.32, ext: 0.35, pick: 0.32, gap: 0.3 },
    skill_use: { vol: 0.55, gap: 0.1 },
    star_get: { vol: 0.55, ext: 2.06 },
    mission_complete: { vol: 0.7, ext: 1.79, pick: 1.41 },
    mission_failed: { vol: 0.7, ext: 1.76, pick: 1.44 },
    result_win: { vol: 0.4, ext: 1.14, team: 0.53 },                            // 팀 소리: 성용 '점수화면'
    result_lose: { vol: 0.52 },
    result_star: { vol: 0.5, ext: 1.07, gap: 0.1 },
    low_hp: { vol: 0.55, ext: 0.81 },
    // 구역 2·3·4 적·보스·거점 (합성, D-056)
    zone_gas: { vol: 0.55, gap: 0.5, duck: 0.7 },
    zone_judgment: { vol: 0.65, gap: 0.5, duck: 0.6 },
    zone_hellgate: { vol: 0.42, gap: 0.2, pitch: 0.06 },
    zone_knight: { vol: 0.65, gap: 0.5, duck: 0.6 },
    zone_axe: { vol: 0.45, gap: 0.15, pitch: 0.06 },
    zone_spell_fire: { vol: 0.26, gap: 0.08, voices: 3, pitch: 0.1 },
    zone_spell_bolt: { vol: 0.24, gap: 0.08, voices: 3, pitch: 0.12 },
    zone_spell_ice: { vol: 0.24, gap: 0.08, voices: 3, pitch: 0.1 },
    zone_arrow: { vol: 0.22, gap: 0.06, voices: 3, pitch: 0.1 },
    zone_venom: { vol: 0.26, gap: 0.1, voices: 3, pitch: 0.1 },
    zone_heal_holy: { vol: 0.2, gap: 0.1, voices: 3, pitch: 0.08 },
    zone_spore: { vol: 0.24, gap: 0.08, voices: 3, pitch: 0.1 },
    zone_goo: { vol: 0.38, gap: 0.15, pitch: 0.1 },
    zone_mutation: { vol: 0.7, gap: 0.5, duck: 0.6 },
    zone_charge: { vol: 0.5, gap: 0.2, pitch: 0.06 },
    zone_split: { vol: 0.32, gap: 0.12, pitch: 0.1 },
    // UI
    ui_click: { vol: 0.45, team: 0.45, gap: 0.04 },                             // 팀 소리: 성용 '결정버튼1'
    ui_toggle: { vol: 0.4, pick: 1.51, gap: 0.04 },
    ui_pause: { vol: 0.45, gap: 0.05 },
    ui_tab: { vol: 0.32, gap: 0.04 },
    ui_tick: { vol: 0.12, gap: 0.05, pitch: 0.04 },
    ui_equip: { vol: 0.55, team: 0.57 },                                        // 팀 소리: 성용 '결정버튼2' (장착 · 강화 성공)
    ui_error: { vol: 0.45, gap: 0.1 },
    reward_done: { vol: 0.5 }
};

export const BGM = { menu: 'bgm/menu.ogg', battle: 'bgm/battle.ogg', boss: 'bgm/boss.ogg' };

/* 구역별 전투 배경음 (2026-12-05) — 디스코드 #참고자료방 10-31 홍도도 "각 스테이지에 어울릴 듯 한 배경음악" 10곡.
   팀이 붙인 (s1)~(s10) = 구역 번호. 한 구역에 곡이 둘이면 판 번호로 번갈아(홀수 판 = 첫 곡, 짝수 판 = 둘째 곡, 보스 판 = 첫 곡).
   구역 8은 고른 곡이 없어 지금 전투곡(battle). 최종 기지가 나타나면 어느 구역이든 지금처럼 boss 곡으로 바뀜.
   파일: bgm/zone/<이름>.ogg (원본 mp3 bgm/stage/ → tools/audio/build_zone_bgm.py). 파일을 못 읽으면 battle 곡으로 대신 틂(playBgm). */
export const ZONE_BGM = {
    1: ['in_dark_down'],
    2: ['battle_maniacs', 'igyou'],
    3: ['ikari_no_tettsui'],
    4: ['dark_stagnation', 'battle_maniacs'],
    5: ['all_or_nothing'],
    6: ['fukumaden', 'tsuioku_private_eye'],
    7: ['igyou'],
    8: [],
    9: ['scarlet_chamber'],
    10: ['sound_wave']
};
for (const names of Object.values(ZONE_BGM)) names.forEach(n => { BGM[`zone_${n}`] = `bgm/zone/${n}.ogg`; });

/* 적 쓰러짐 목소리 (새 소리 묶음에만 — 성용 님 '적사망' 4종, 2026-12-05). 적 종류 → 목소리.
   여기 없는 적은 사람(남자). 성별 · 종류는 적 이름과 그림으로 Claude가 나눈 임시 분류 — 틀리면 이 표만 고치면 됨.
   보스는 따로 연출이 있어 목소리 없음 (enemyField.js onEnemyDeath). */
export const DIE_VOICE = {
    robot: ['empdrone', 'exo', 'wmdalpha', 'dozer', 'harpoon', 'sawdrone', 'acidmech', 'sonictower', 'spiderwalker', 'excavator', 'terraformer',
        'sonardrone', 'deckgun', 'subwalker', 'ironclad', 'bloodbagdrone', 'ambulance', 'mgnest', 'steamtank', 'behemoth', 'heatturret',
        'concretedrone', 'welderwalker', 'wreckingcrane', 'panopticon', 'speakerdrone', 'jammer', 'woofermech', 'mothervoice', 'scrapking'],
    monster: ['demon', 'demonknight', 'tentacle', 'carapace', 'slime', 'slimelet', 'sporer', 'oculus', 'mutant', 'boneshield', 'leechfiend',
        'chimeraslime', 'chimeraslimelet', 'sporecaster', 'parasite', 'eyetower', 'fusionbeast', 'hound', 'grailheart'],
    female: ['priest'],
    none: ['flare', 'frozenstatue']      // 물건 — 목소리 없음
};
const VOICE_OF = new Map(Object.entries(DIE_VOICE).flatMap(([v, ids]) => ids.map(id => [id, v])));
/** 적 종류 → 쓰러짐 목소리 소리 이름 (없으면 null) */
export function dieVoiceOf(type) {
    const v = VOICE_OF.get(type) || 'male';
    return v === 'none' ? null : `en_die_${v}`;
}

/** 전투 배경음 이름: 그 판의 구역 곡 (구역이 없거나 곡이 없으면 battle). 판 번호는 id '2-4' → 4, 보스 판 'B' → 첫 곡 */
export function battleBgmOf(stage) {
    const list = ZONE_BGM[stage?.zone] || [];
    if (!list.length) return 'battle';
    const n = parseInt(String(stage.id || '').split('-')[1], 10);
    return `zone_${list[(n > 0 ? n - 1 : 0) % list.length]}`;
}

class SoundManager {
    constructor() {
        this.ctx = null;
        this.unlocked = false;
        this.buffers = new Map();
        this.loading = new Map();
        this.lastAt = new Map();
        this.playing = new Map();
        this.loops = new Map();
        this.bgm = null;            // { name, el, gain }
        this.wantBgm = null;        // unlock 전에 요청된 배경음
        this.duckUntil = 0;
        this.active = 0;            // 지금 나는 전투 소리 수
        this.lastVar = new Map();   // 이름 → 바로 앞에 낸 변형 번호
        this.extLoaded = new Set();  // sfx_ext/에서 읽은 이름 (음량은 ext)
        this.pickLoaded = new Set(); // sfx_new/에서 읽은 이름 (음량은 pick)
        this.teamLoaded = new Set(); // sfx_team/에서 읽은 이름 (음량은 team)
        this.missing = new Map();    // 어디에도 파일이 없던 이름 → 그때 시각(ms) — 낼 때마다 다시 받으러 가지 않게 (MISS_RETRY 뒤 · 묶음을 바꾸면 다시 봄)
        this.pack = packNow();       // 소리 묶음 'old' | 'new'
        this.packGen = 0;            // 묶음을 바꾸면 +1 — 그 전에 읽기 시작한 파일은 버림
        settings.subscribe((key, value) => (key === 'sfxPack' ? this.setPack(value) : this.applyVolumes()));
        gameTime.onSlow = (scale, sec) => this.slowMo(scale, sec);
    }

    // ---- 시작 ----
    /** 첫 사용자 입력에서 소리를 켬 (브라우저 자동 재생 제한) */
    listenForUnlock() {
        const go = () => {
            this.unlock();
            window.removeEventListener('pointerdown', go, true);
            window.removeEventListener('keydown', go, true);
        };
        window.addEventListener('pointerdown', go, true);
        window.addEventListener('keydown', go, true);
        this.unlock();   // 이미 사용자가 클릭해 진입한 경우 바로 켜짐
    }

    unlock() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            this.ctx = new AC();
            this.master = this.ctx.createGain();
            this.sfxBus = this.ctx.createGain();
            this.bgmBus = this.ctx.createGain();
            this.bgmDuck = this.ctx.createGain();
            // 마지막 단: 리미터 (폭발이 겹쳐도 소리가 찢어지지 않게)
            this.limiter = this.ctx.createDynamicsCompressor();
            this.limiter.threshold.value = -8;
            this.limiter.knee.value = 6;
            this.limiter.ratio.value = 12;
            this.limiter.attack.value = 0.003;
            this.limiter.release.value = 0.25;
            this.sfxBus.connect(this.master);
            // 묶음별 버스: 전투 소리는 저역 통과(느린 화면에서 먹먹하게)를 거쳐 효과음 버스로
            this.worldFilter = this.ctx.createBiquadFilter();
            this.worldFilter.type = 'lowpass';
            this.worldFilter.frequency.value = 20000;
            this.worldFilter.connect(this.sfxBus);
            this.buses = {};
            for (const [cat, v] of Object.entries(CAT_VOL)) {
                const g = this.ctx.createGain();
                g.gain.value = v;
                g.connect(WORLD.has(cat) ? this.worldFilter : this.sfxBus);
                this.buses[cat] = g;
            }
            this.bgmDuck.connect(this.bgmBus);
            this.bgmBus.connect(this.master);
            this.master.connect(this.limiter);
            this.limiter.connect(this.ctx.destination);
            this.applyVolumes();
        }
        const resumed = this.ctx.state === 'running' ? Promise.resolve() : this.ctx.resume();
        resumed.then(() => {
            if (this.unlocked || this.ctx.state !== 'running') return;
            this.unlocked = true;
            Object.keys(SFX).forEach(name => this.load(name));
            if (this.wantBgm) this.playBgm(this.wantBgm);
        }).catch(() => { /* 아직 사용자 입력 전 — 다음 입력에서 다시 시도 */ });
    }

    applyVolumes() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const s = settings.values;
        this.master.gain.setTargetAtTime(s.mute ? 0 : s.master, t, 0.03);
        this.sfxBus.gain.setTargetAtTime(s.sfx, t, 0.03);
        this.bgmBus.gain.setTargetAtTime(s.bgm, t, 0.03);
    }

    /** 이 이름이 지금 묶음에서 나는 소리인가 (새 묶음에만 있는 이름은 예전 묶음에서 false) */
    has(name) {
        const def = SFX[name];
        return !!def && (!def.pack || def.pack === this.pack);
    }

    /** 이 소리 파일을 다 읽어 지금 낼 수 있는가 — 팀 소리처럼 파일이 없을 수 있는 이름을 예전 소리로 대신할 때 (켤 때 모두 미리 읽음) */
    ready(name) {
        return this.has(name) && this.buffers.has(name);
    }

    /** 소리 묶음 바꾸기: 묶음에 따라 달라지는 이름(pick · pack)만 비우고 다시 읽음. 나고 있는 소리는 끝까지 남.
        다 읽으면 끝나는 Promise (설정 창이 바꾼 뒤 한 번 들려줄 때 씀) */
    setPack(pack) {
        if (!devToolsAllowed()) pack = 'old';   // 플레이 묶음 · 공개 웹판: 저장된 값이 'new'여도 지금 소리 (D-174)
        if (!SFX_PACKS.includes(pack) || pack === this.pack) return Promise.resolve();
        this.pack = pack;
        this.packGen += 1;
        const jobs = [];
        for (const [name, def] of Object.entries(SFX)) {
            if (def.pick == null && !def.pack) continue;
            this.buffers.delete(name);
            this.loading.delete(name);
            this.pickLoaded.delete(name);
            this.teamLoaded.delete(name);
            this.extLoaded.delete(name);
            this.missing.delete(name);
            if (this.unlocked) jobs.push(this.load(name));
        }
        return Promise.all(jobs);
    }

    /** 소리 파일 읽기: 변형까지 모두 (buffers: 이름 → AudioBuffer 목록, 첫 파일이 없으면 무음).
        새 소리 묶음이면 pick이 있는 이름은 sfx_new/를 먼저 → team이 있으면 sfx_team/ → ext가 있으면 sfx_ext/ → sfx/ */
    load(name) {
        if (this.buffers.has(name) || this.loading.has(name) || !this.ctx) return this.loading.get(name);
        if (performance.now() - (this.missing.get(name) ?? -1e9) < MISS_RETRY) return undefined;   // 방금 못 찾음 (잠깐 끊긴 것일 수도 있어 조금 뒤 다시)
        if (!this.has(name)) return undefined;   // 다른 묶음에만 있는 이름
        const def = SFX[name] || {};
        const gen = this.packGen;
        const file = def.src || name;
        const one = f => fetch(`${BASE}${f}.ogg`)
            .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
            .then(buf => this.ctx.decodeAudioData(buf))
            .catch(() => null);   // 파일 없음/해석 실패: 그 변형만 빠짐
        const varsIn = dir => (dir === TEAM_DIR && def.teamVars) || def.vars || 1;
        const fromDir = dir => Promise.all([file, ...Array.from({ length: Math.max(0, varsIn(dir) - 1) }, (_, i) => `${file}_${i + 2}`)]
            .map(f => one(dir + f))).then(list => (list[0] ? list.filter(Boolean) : null));
        const fresh = () => gen === this.packGen;   // 읽는 사이 묶음이 바뀌면 이 결과는 버림
        const usual = () => (def.ext ? fromDir('sfx_ext/').then(l => (l ? (fresh() && this.extLoaded.add(name), l) : fromDir('sfx/'))) : fromDir('sfx/'));
        const team = () => (def.team != null ? fromDir(TEAM_DIR).then(l => (l ? (fresh() && this.teamLoaded.add(name), l) : usual())) : usual());
        const p = (this.pack === 'new' && def.pick != null ? fromDir(PACK_DIR).then(l => (l ? (fresh() && this.pickLoaded.add(name), l) : team())) : team())
            .then(list => { if (fresh()) { if (list) this.buffers.set(name, list); else this.missing.set(name, performance.now()); } })
            .finally(() => { if (this.loading.get(name) === p) this.loading.delete(name); });
        this.loading.set(name, p);
        return p;
    }

    /** 표의 기본 음량 (새 소리 묶음 파일을 읽었으면 pick, 팀 소리 파일이면 team, 외부 소리 파일이면 ext) */
    volOf(name) {
        const def = SFX[name] || {};
        return (this.pickLoaded.has(name) ? def.pick : this.teamLoaded.has(name) ? def.team : this.extLoaded.has(name) ? def.ext : def.vol) ?? 0.5;
    }

    /** 변형 고르기: 바로 앞과 다른 것 */
    pickVariant(name, bufs) {
        if (bufs.length === 1) return bufs[0];
        const last = this.lastVar.get(name) ?? -1;
        let i = Math.floor(Math.random() * (bufs.length - 1));
        if (i >= last && last >= 0) i += 1;
        this.lastVar.set(name, i);
        return bufs[i];
    }

    // ---- 효과음 ----
    /** opts: { vol(배율), rate(음높이 배율), x(화면 위치 -1 ~ 1, 전투 소리 좌우) } */
    play(name, opts = {}) {
        const def = SFX[name];
        if (!def || !this.unlocked || this.away) return;
        if (def.pack && def.pack !== this.pack) return;   // 다른 묶음에만 있는 소리
        const now = this.ctx.currentTime;
        if (def.gap && now - (this.lastAt.get(name) ?? -9) < def.gap) return;
        const count = this.playing.get(name) || 0;
        if (count >= (def.voices || 6)) return;
        const cat = catOf(name);
        const world = WORLD.has(cat);
        if (world && this.active >= MAX_VOICES) return;
        const bufs = this.buffers.get(name);
        if (!bufs) {
            this.load(name);
            return;
        }
        const buf = this.pickVariant(name, bufs);
        this.lastAt.set(name, now);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const wobble = def.pitch ? 1 + (Math.random() * 2 - 1) * def.pitch : 1;
        const slow = world ? 0.6 + 0.4 * gameTime.slowFactor(performance.now()) : 1;   // 느린 화면: 음높이도 내려감
        src.playbackRate.value = (def.rate || 1) * (opts.rate || 1) * wobble * slow;
        const g = this.ctx.createGain();
        g.gain.value = this.volOf(name) * (opts.vol ?? 1);
        let out = src.connect(g);
        if (world && Number.isFinite(opts.x) && this.ctx.createStereoPanner) {
            const pan = this.ctx.createStereoPanner();
            pan.pan.value = Math.max(-1, Math.min(1, opts.x)) * PAN;
            out = out.connect(pan);
        }
        out.connect(this.buses[cat]);
        this.playing.set(name, count + 1);
        if (world) this.active += 1;
        src.onended = () => {
            this.playing.set(name, Math.max(0, (this.playing.get(name) || 1) - 1));
            if (world) this.active = Math.max(0, this.active - 1);
        };
        src.start();
        if (def.duck) this.duck(def.duck, buf.duration + 0.3);
        if (def.with && !opts.layered) def.with.forEach(w => this.play(w, { ...opts, layered: true }));
    }

    /** 느린 화면 동안 전투 소리를 먹먹하게 (scale이 작을수록 더), 끝 30%에서 원래대로 (gameTime.slowMo와 같은 모양) */
    slowMo(scale, sec) {
        if (!this.ctx || !this.worldFilter) return;
        const t = this.ctx.currentTime;
        const f = this.worldFilter.frequency;
        f.cancelScheduledValues(t);
        f.setTargetAtTime(500 + 2500 * scale, t, 0.04);
        f.setTargetAtTime(20000, t + sec * 0.7, sec * 0.1);
    }

    /** 반복 재생 (저체력 심장 박동 등). 이미 켜져 있으면 무시 */
    loop(name) {
        if (!this.unlocked || this.loops.has(name)) return;
        const bufs = this.buffers.get(name);
        if (!bufs) {
            const p = this.load(name);
            if (p) p.then(() => this.buffers.has(name) && this.loop(name));
            return;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = bufs[0];
        src.loop = true;
        const g = this.ctx.createGain();
        g.gain.value = 0;
        g.gain.setTargetAtTime(this.volOf(name), this.ctx.currentTime, 0.1);
        src.connect(g).connect(this.buses[catOf(name)]);
        src.start();
        this.loops.set(name, { src, g });
    }

    stopLoop(name, fade = 0.3) {
        const l = this.loops.get(name);
        if (!l) return;
        this.loops.delete(name);
        const t = this.ctx.currentTime;
        l.g.gain.setTargetAtTime(0, t, fade / 3);
        l.src.stop(t + fade + 0.05);
    }

    stopAllLoops() {
        [...this.loops.keys()].forEach(name => this.stopLoop(name, 0.15));
    }

    // ---- 배경음 ----
    /** 곡 전환: 이전 곡은 fade초 동안 줄어들고 새 곡이 커짐 */
    playBgm(name, fade = 1.2) {
        this.wantBgm = name;
        if (!this.unlocked) return;
        if (this.bgm && this.bgm.name === name) return;
        let src = `${BASE}${BGM[name] || BGM.battle}`;
        if (isRemote(src)) {   // 앱 밖에 둔 구역 곡 (D-162): 받아 둔 것이 있으면 그것, 없으면 받는 동안 battle 곡 → 다 받으면 이 곡으로 바꿈
            const url = cachedUrl(src);
            if (url) src = url;
            else {
                const want = name;   // 아래에서 name을 battle로 바꾸므로 따로 잡아 둠
                remoteUrl(src).then(u => { if (u && this.wantBgm === want) this.playBgm(want); });
                if (this.bgm && this.bgm.name === 'battle') return;
                name = 'battle';   // wantBgm은 구역 곡 그대로
                src = `${BASE}${BGM.battle}`;
            }
        }
        this.stopBgm(fade);
        const el = new Audio(src);
        el.loop = true;
        el.preload = 'auto';
        // 구역 곡 파일이 없으면(못 받았거나 앱 밖 파일을 아직 못 받음) 지금 전투곡으로 대신
        if (name.startsWith('zone_')) {
            el.addEventListener('error', () => {
                if (this.bgm?.el !== el) return;
                this.stopBgm(0.1);
                this.playBgm('battle', 0.5);
            }, { once: true });
        }
        const node = this.ctx.createMediaElementSource(el);
        const gain = this.ctx.createGain();
        gain.gain.value = 0;
        node.connect(gain).connect(this.bgmDuck);
        gain.gain.setTargetAtTime(1, this.ctx.currentTime, fade / 3);
        if (!this.away) el.play().catch(() => { /* 재생 실패(파일 없음 등): 무음 */ });   // 앱이 뒤에 있으면 돌아올 때(resume) 재생
        this.bgm = { name, el, gain };
    }

    stopBgm(fade = 0.8) {
        if (!this.bgm) return;
        const { el, gain } = this.bgm;
        this.bgm = null;
        if (this.ctx) gain.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3);
        setTimeout(() => { el.pause(); el.removeAttribute('src'); el.load(); }, fade * 1000 + 200);   // 파일 연결을 확실히 끊음 (src = '' 는 페이지 주소를 다시 읽으려 함 — 구역 곡처럼 큰 파일을 자주 바꿀 때)
    }

    /** 잠깐 배경음 낮춤 (큰 효과음/연출 동안) */
    duck(level = 0.4, sec = 1.2) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const g = this.bgmDuck.gain;
        g.cancelScheduledValues(t);
        g.setTargetAtTime(level, t, 0.05);
        const until = t + sec;
        this.duckUntil = Math.max(this.duckUntil, until);
        g.setTargetAtTime(1, this.duckUntil, 0.35);
    }

    /** 앱·탭이 뒤로 가면 소리를 통째로 멈춤 (11-05 피드백 22번) — 효과음·반복음은 AudioContext를 세우고, 배경음은 재생기를 일시정지. 그동안 새 효과음은 안 냄 */
    suspend() {
        if (this.away) return;
        this.away = true;
        this.bgm?.el.pause();
        this.ctx?.suspend().catch(() => {});
    }

    /** 돌아오면 다시 (설정에서 끈 소리는 그대로 꺼져 있음 — 음량은 따로) */
    resume() {
        if (!this.away) return;
        this.away = false;
        this.ctx?.resume().catch(() => {});
        this.bgm?.el.play().catch(() => {});
    }

    /** 일시정지 중에는 배경음을 낮춰 둠 */
    setPaused(on) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        this.bgmDuck.gain.cancelScheduledValues(t);
        this.bgmDuck.gain.setTargetAtTime(on ? 0.35 : 1, t, 0.1);
        this.duckUntil = 0;
    }
}

export const sound = new SoundManager();
