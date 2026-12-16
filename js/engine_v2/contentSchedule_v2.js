/* 콘텐츠 공개 일정 (v2): 빈 설정은 전부 공개. 한국 시간 0시부터 공개한다.
   예: zones: { 2: '2027-01-15' }, characters: { frost: '2027-02-01' }
   기본은 게임 시계(gameNow)를 쓰고, 호출자가 now 인자로 시각을 전달할 수 있다.

   숨김 캐릭터 그룹 (D-119 8번, Q-042 임시): 숨김 캐릭터 4명을 2명씩 두 번, 그 캐릭터의 구역과 **같은 날** 공개한다.
   그룹에 든 구역·캐릭터는 그룹 date가 없으면 숨김(공개 전) — 위 '빈 설정 = 공개'와 뜻이 반대라 그룹에 든 것만 이렇게.
   구역·캐릭터에 따로 날짜(RELEASE)를 적으면 그 날짜가 그룹보다 먼저다. */

import { unlockCheatAllowed } from './devGate_v2.js';
import { gameNow } from './clock_v2.js';
export const RELEASE = { zones: {}, characters: {} };
// 출시 범위 (회의 ① · D-154 ⑥, 2026-11-21): 출시 때는 캐릭터 4명(거대로봇 · 거대괴수 · 타락 히어로 · 합성괴인) + 구역 1~4만.
//   구역 5 · 6과 심연의 길잡이 · 봉합 성녀도 숨김 묶음으로 (id 'launch2' — 날짜를 넣으면 그날 공개, 구역 7~10과 같은 '???' 실루엣).
//   scale: 판 세기·난이도 배율에 쓰는 그룹 번호 (stages_v2.js GROUP_SCALE · difficulty_v2.js GROUP_DIFF_K). 구역 5 · 6은 예전처럼 그룹 1 값 그대로
//   — 숨기기만 하고 세기는 안 바꿈. 구역 7~10은 예전처럼 id가 곧 배율 그룹(2 · 3)
export const RELEASE_GROUPS = [
    { id: 'launch2', scale: 1, zones: [5, 6], characters: ['diver', 'saint'], date: null },
    { id: 2, zones: [7, 8], characters: ['doll', 'frost'], date: null },
    { id: 3, zones: [9, 10], characters: ['architect', 'broadcaster'], date: null }
];

// 1차 오픈에서 잠그는 기능 (Q-038 팀 답 2026-12-13): 특성 트리 — 탭을 숨기고 연 단의 효과도 끔(저장은 그대로 둠).
//   true로 바꾸면 다시 열림. 시험용 전체 해제(revealAllTemp) 동안에는 열림
//   나이트메어 난이도 (Q-051 팀 답 · 12-16 사용자 확인, D-168): 1차 오픈에서는 잠금 — 난이도 탭에서 숨기고, 헬 마지막 판을 깨도 열리지 않음.
//   이미 남은 나이트메어 기록(별 · 방치 보상 값)은 지우지 않음
export const FEATURES = { traitTree: false, nightmare: false };
let features = FEATURES;

/** 검사·QA용 기능 스위치 교체. null이면 기본 설정 */
export function setFeatures(obj) {
    features = obj ? { ...features, ...obj } : FEATURES;   // 준 것만 바꿈 (나머지는 지금 값 그대로)
}

export function isFeatureOn(name) {
    return revealAll || features[name] === true;
}

let schedule = RELEASE;
let groups = RELEASE_GROUPS;
let revealAll = false;

/** 검사·QA용 설정 교체. null이면 기본 설정으로 돌아간다. */
export function setReleaseSchedule(obj) {
    schedule = obj || RELEASE;
}

/** 검사·QA용 그룹 교체. null이면 기본 그룹, []이면 그룹 숨김 없음 */
export function setReleaseGroups(list) {
    groups = list || RELEASE_GROUPS;
}

/** 시험용 전체 해제 2단계(메뉴 아이콘)와 함께 — 숨김 그룹도 이번 실행 동안만 공개 (progress_v2.js unlockEverythingTemp) */
export function revealAllTemp() {
    if (!unlockCheatAllowed()) return;   // 플레이 묶음 · 공개 웹판에서는 안 열림 (심사용 묶음은 열림, D-175)
    revealAll = true;
}

function dateTime(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const time = Date.parse(`${date}T00:00:00+09:00`);
    return Number.isFinite(time) ? time : null;
}

function releaseTime(kind, key) {
    return dateTime(schedule[kind]?.[key]);
}

/** 구역·캐릭터가 든 숨김 그룹 (없으면 null) */
export function releaseGroupOf(kind, key) {
    return groups.find(g => kind === 'zones' ? g.zones.includes(Number(key)) : g.characters.includes(key)) || null;
}

/** 구역의 그룹 번호: 처음부터 공개된 구역은 1 (그룹 배율·난이도 — stages_v2.js · difficulty_v2.js) */
export function groupOfZone(zone) {
    const g = RELEASE_GROUPS.find(x => x.zones.includes(Number(zone)));
    return g ? g.scale ?? g.id : 1;
}

function localHost() {
    return typeof location !== 'undefined' && ['localhost', '127.0.0.1', ''].includes(location.hostname);
}

/** 내부 시험용 전부 공개(?allContent=1) — 로컬 주소에서만 (공개 웹판에서는 주소만 바꿔 미리 여는 것을 막음) */
function allContentOverride() {
    return localHost() && new URLSearchParams(location.search).get('allContent') === '1';
}

// 자동 검사용(?openGroups=1, 로컬 주소만): 숨김 그룹만 공개 — 공개 일정(RELEASE) 검사는 그대로 (tools/tests/common.py)
if (localHost() && new URLSearchParams(location.search).get('openGroups') === '1') groups = [];
// 자동 검사용(?features=nightmare,traitTree — 로컬 주소만): 잠근 기능을 켜고 검사. 잠금 자체는 test_decisions_1216.py가 끄고 확인
if (localHost()) {
    const on = (new URLSearchParams(location.search).get('features') || '').split(',').filter(k => k in FEATURES);
    if (on.length) features = { ...FEATURES, ...Object.fromEntries(on.map(k => [k, true])) };
}

function isReleased(kind, key, now, opts) {
    if (allContentOverride() || revealAll) return true;
    const time = releaseTime(kind, key);
    if (time != null) return now >= time;
    const g = opts && opts.ignoreGroups ? null : releaseGroupOf(kind, key);
    if (g) {
        const t = dateTime(g.date);
        return t != null && now >= t;
    }
    return true;
}

/** opts.ignoreGroups: 숨김 그룹은 보지 않고 날짜만 (상점·패스로 파는 펫 — 구역 7의 태엽 묘지기, pets_v2.js) */
export function isZoneReleased(zone, now = gameNow(), opts = null) {
    return isReleased('zones', zone, now, opts);
}

export function isCharacterReleased(id, now = gameNow()) {
    return isReleased('characters', id, now);
}

/** kind는 zones 또는 characters. 설정된 날짜의 표시 문구 (없으면 null). 그룹에 든 것은 그룹 날짜 */
export function releaseDateOf(kind, key) {
    const date = releaseTime(kind, key) != null ? schedule[kind][key] : dateTime(releaseGroupOf(kind, key)?.date) != null ? releaseGroupOf(kind, key).date : null;
    if (!date) return null;
    const [, month, day] = date.split('-');
    return `${Number(month)}월 ${Number(day)}일`;
}

/** '곧 공개 · 12월 31일' (날짜가 안 정해졌으면 '곧 공개') */
export function releaseLabelOf(kind, key) {
    const d = releaseDateOf(kind, key);
    return d ? `곧 공개 · ${d}` : '곧 공개';
}
