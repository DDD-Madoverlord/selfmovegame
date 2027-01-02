// 자동으로 만든 파일 — supabase/src를 고친 뒤 node tools/build.mjs (직접 고치지 않음)

// src/generated/game_data.json
var game_data_default = { format: 1, hash: "938ba6d785ad82f1", appVersion: "0.2.4", appBuild: 29, parts: { head: [{ id: "none", name: "[파츠제거]", faction: "해제", cost: 0, src: "", animType: "pivot", stats: { hp: 0, dps: 0, range: 0, speed: 0 } }, { id: "head_red_robot", name: "기본 머리", faction: "거대로봇 (메카닉)", cost: 0, src: "assets/sprites/parts/robot/red_head.png", animType: "pivot", stats: { hp: 800, dps: 80, range: 40, speed: 10 }, skillDesc: "다안 레이저 센서: 치명타 확률 20% 및 범위 조준", live2dStyle: { background: "linear-gradient(135deg, #ff0055, #330011)", clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)", boxShadow: "0 0 15px #ff0055" }, pixelStyle: { background: "#ff0055", borderColor: "#440011", boxShadow: "inset -4px -4px 0 #aa0033, 0 0 10px rgba(255, 0, 85, 0.8)" } }, { id: "head_chimera", name: "바이오 키메라 헤드", faction: "합성괴인 (키메라)", cost: 0, stats: { hp: 500, dps: 50, range: 0, speed: 10 }, skillDesc: "체력 50% 이하 시 자동 거대화 및 실드 전개 기믹 작동", live2dStyle: { background: "linear-gradient(135deg, #00ffcc, #9900ff)", clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)", boxShadow: "0 0 15px #00ffcc" }, pixelStyle: { background: "#00ffcc", borderColor: "#004433", boxShadow: "inset -4px -4px 0 #00aa88, 0 0 10px rgba(0, 255, 204, 0.6)" } }, { id: "head_mutant", name: "돌연변이 포자 뿔", faction: "거대괴수 (돌연변이)", cost: 300, stats: { hp: 900, dps: 30, range: 0, speed: 0 }, skillDesc: "전투 중 초당 최대 체력의 2%씩 지속 재생", live2dStyle: { background: "linear-gradient(135deg, #00ff66, #225500)", clipPath: "polygon(50% 0%, 90% 20%, 100% 80%, 70% 100%, 30% 100%, 0% 80%, 10% 20%)", boxShadow: "0 0 15px #00ff66" }, pixelStyle: { background: "#00ff66", borderColor: "#003311", boxShadow: "inset -4px -4px 0 #008833, 0 0 10px rgba(0, 255, 102, 0.6)" } }, { id: "head_mech", name: "타겟팅 레이저 바이저", faction: "거대로봇 (메카닉)", cost: 500, stats: { hp: 400, dps: 120, range: 50, speed: 5 }, skillDesc: "적의 대공망 교란 및 치명타 확률 15% 증가", live2dStyle: { background: "linear-gradient(135deg, #ffcc00, #ff0055)", clipPath: "polygon(20% 0%, 80% 0%, 100% 50%, 80% 100%, 20% 100%, 0% 50%)", boxShadow: "0 0 15px #ffcc00" }, pixelStyle: { background: "#ffcc00", borderColor: "#554400", boxShadow: "inset -4px -4px 0 #aa8800, 0 0 10px rgba(255, 204, 0, 0.8)" } }, { id: "head_hero", name: "세뇌 스마트 구속구", faction: "타락 히어로 (세뇌)", cost: 700, stats: { hp: 600, dps: 90, range: 30, speed: 15 }, skillDesc: "적 보병 소멸 시 25% 확률로 즉시 아군 미니언 징집", live2dStyle: { background: "linear-gradient(135deg, #ff0055, #330011)", clipPath: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)", boxShadow: "0 0 15px #ff0055" }, pixelStyle: { background: "#ff0055", borderColor: "#440011", boxShadow: "inset -4px -4px 0 #aa0033, 0 0 10px rgba(255, 0, 85, 0.8)" } }, { id: "head_mech_a", name: "포격 관측 레이더", faction: "거대로봇 (메카닉)", set: "A 포격 사령부", rigVariant: "a", cost: 750, stats: { hp: 500, dps: 130, range: 80, speed: 0 }, look: "접시 안테나 달린 관측 헤드, 붉은 조준 렌즈", skillDesc: "필살기 궤도 폭격: 앞쪽 5곳에 위성 레이저가 차례로 떨어짐 (큰 범위 피해, 거점 1.5배)" }, { id: "head_mech_b", name: "돌격 지휘 헬름", faction: "거대로봇 (메카닉)", set: "B 돌격 강습대", rigVariant: "b", cost: 750, stats: { hp: 600, dps: 90, range: 20, speed: 10 }, look: "뿔 달린 강습 헬멧, 청록 바이저", skillDesc: "필살기 오버드라이브: 6초간 공격 속도 +50%·진격 속도 +40%·받는 피해 -30%" }, { id: "head_kaiju_a", name: "가시 왕관 뿔", faction: "거대괴수 (돌연변이)", set: "A 가시 갑각", rigVariant: "a", cost: 750, stats: { hp: 1100, dps: 50, range: 0, speed: 5 }, look: "머리 위 가시 왕관", skillDesc: "필살기 가시 폭풍: 등 가시를 사방으로 쏴 범위 피해 + 4초 가시 독(지속 피해)" }, { id: "head_kaiju_b", name: "독 분사 턱", faction: "거대괴수 (돌연변이)", set: "B 독안개", rigVariant: "b", cost: 750, stats: { hp: 800, dps: 70, range: 40, speed: 5 }, look: "독샘이 부푼 넓은 턱", skillDesc: "필살기 독안개 숨결: 앞쪽에 6초 독 구름 — 지속 피해 + 감속" }, { id: "head_hero_a", name: "타락 기사 투구", faction: "타락 히어로 (세뇌)", set: "A 타락 기사", rigVariant: "a", cost: 750, stats: { hp: 800, dps: 90, range: 10, speed: 10 }, look: "뿔 달린 검은 기사 투구", skillDesc: "필살기 심판의 일격: 하늘에서 거대한 보라 검이 떨어짐 — 큰 범위 피해 + 2초 기절" }, { id: "head_hero_b", name: "그림자 왕관", faction: "타락 히어로 (세뇌)", set: "B 그림자 마도사", rigVariant: "b", cost: 750, stats: { hp: 600, dps: 110, range: 40, speed: 15 }, look: "연기처럼 흩어지는 그림자 왕관", skillDesc: "필살기 그림자 분신: 6초간 분신 2명이 함께 공격 (기본 공격을 같이 쏨) — 4부위 세트면 3명" }, { id: "head_chimera_a", name: "광폭 투견 머리", faction: "합성괴인 (키메라)", set: "A 광폭 실험체", rigVariant: "a", cost: 750, stats: { hp: 700, dps: 70, range: 0, speed: 10 }, look: "재갈 물린 사나운 개 머리", skillDesc: "필살기 광견 돌진: 앞으로 돌진하며 지나간 적 모두 밀쳐내고 1.5초 기절" }, { id: "head_chimera_b", name: "사령관 통신 헬멧", faction: "합성괴인 (키메라)", set: "B 조직 사령관", rigVariant: "b", cost: 750, stats: { hp: 600, dps: 70, range: 20, speed: 10 }, look: "안테나 달린 지휘관 헬멧", skillDesc: "필살기 총동원령: 졸개 4기 소환 + 6초간 모든 졸개 피해 2배" }, { id: "head_chimera_dragon", name: "화룡 머리", faction: "합성괴인 (키메라)", rigVariant: "dragon", cost: 750, stats: { hp: 650, dps: 75, range: 20, speed: 10 }, look: "돼지 코 대신 용의 주둥이, 검은 뿔과 호랑이 줄무늬 비늘, 입안에 불씨", skillDesc: "필살기 용의 숨결: 포효하며 입에서 불길을 뿜어 앞쪽에 화염 피해 + 4초간 불바다(지속 피해, 거점 포함)" }, { id: "head_diver", name: "황동 잠수모", faction: "심연의 길잡이 (심해)", cost: 400, src: "assets/sprites/rig/diver/head.png", animType: "pivot", stats: { hp: 700, dps: 60, range: 20, speed: 0 }, skillDesc: "심연의 손: 유령 손이 적을 붙잡아 묶고 지속 피해" }, { id: "head_diver_up", name: "심해 등불 잠수모", faction: "심연의 길잡이 (심해)", cost: 950, src: "assets/sprites/rig/diver/head_up.png", animType: "pivot", stats: { hp: 950, dps: 90, range: 30, speed: 0 }, rigUpgrade: true, skillDesc: "심연의 손 (강화 잠수모: 관·밝은 창)" }, { id: "head_saint", name: "봉합 두건", faction: "봉합 성녀 (뒤틀린 구원)", cost: 400, src: "assets/sprites/rig/saint/head.png", animType: "pivot", stats: { hp: 600, dps: 70, range: 20, speed: 10 }, skillDesc: "억지 부활: 봉합된 시체를 아군으로" }, { id: "head_saint_up", name: "금빛 후광 두건", faction: "봉합 성녀 (뒤틀린 구원)", cost: 950, src: "assets/sprites/rig/saint/head_up.png", animType: "pivot", stats: { hp: 800, dps: 100, range: 30, speed: 10 }, rigUpgrade: true, skillDesc: "억지 부활 (강화 두건: 큰 금빛 후광)" }, { id: "head_frost", name: "눈꽃 머리 장식", faction: "서리의 무희 (얼어붙은 안식)", cost: 400, src: "assets/sprites/rig/frost/head.png", animType: "pivot", stats: { hp: 550, dps: 80, range: 30, speed: 10 }, skillDesc: "영원한 안식: 적을 얼음에 가뒀다 깨뜨림" }, { id: "head_frost_up", name: "얼음 결정 왕관", faction: "서리의 무희 (얼어붙은 안식)", cost: 950, src: "assets/sprites/rig/frost/head_up.png", animType: "pivot", stats: { hp: 750, dps: 110, range: 40, speed: 10 }, rigUpgrade: true, skillDesc: "영원한 안식 (강화 왕관: 얼음 결정)" }, { id: "head_doll", name: "꿰맨 천 얼굴", faction: "뒤틀린 인형사 (버려진 가족)", cost: 400, src: "assets/sprites/rig/doll/head.png", animType: "pivot", stats: { hp: 650, dps: 70, range: 10, speed: 10 }, skillDesc: "인형 실: 적을 몇 초간 꼭두각시로" }, { id: "head_doll_up", name: "깨진 도자기 가면", faction: "뒤틀린 인형사 (버려진 가족)", cost: 950, src: "assets/sprites/rig/doll/head_up.png", animType: "pivot", stats: { hp: 850, dps: 100, range: 20, speed: 10 }, rigUpgrade: true, skillDesc: "인형 실 (강화 가면: 청록 눈)" }, { id: "head_kaiju_u", name: "원시 왕관 머리", faction: "거대괴수 (돌연변이)", set: "유니크 ① 원시의 군주", rigVariant: "u", stats: { hp: 1100, dps: 90, range: 30, speed: 0 }, look: "큰 뿔 왕관, 빛나는 초록 눈", skillDesc: "필살기 멸망의 숨결: 등지느러미가 빛난 뒤 4초간 초록 열선 (일직선 지속 피해, 거점 2배)", dropOnly: true }, { id: "head_kaiju_c", name: "분화구 머리", faction: "거대괴수 (돌연변이)", set: "레어 ③ 화산 등딱지", rigVariant: "c", stats: { hp: 860, dps: 70, range: 20, speed: 5 }, look: "정수리에 김이 오르는 분화구", skillDesc: "필살기 화산 분화: 용암탄 8개 (범위 피해 + 4초 용암 장판)", cost: 750 }, { id: "head_kaiju_d", name: "악어 턱 머리", faction: "거대괴수 (돌연변이)", set: "레어 ④ 늪지 포식자", rigVariant: "d", stats: { hp: 1190, dps: 50, range: 20, speed: 5 }, look: "길쭉한 악어 턱, 이끼 낀 비늘", skillDesc: "필살기 늪 삼키기: 앞쪽 바닥이 8초 늪 — 적이 느려지고 초당 피해", cost: 750 }, { id: "head_kaiju_v", name: "수정 왕관 머리", faction: "거대괴수 (돌연변이)", set: "유니크 ② 수정 거수", rigVariant: "v", stats: { hp: 1090, dps: 70, range: 20, speed: 5 }, look: "머리에 솟은 청백 수정 왕관", skillDesc: "필살기 수정 감옥: 적 6명을 3초 가둠 → 깨지며 큰 피해 + 파편", dropOnly: true }, { id: "head_kaiju_w", name: "해룡 지느러미 머리", faction: "거대괴수 (돌연변이)", set: "유니크 ③ 폭풍 해룡", rigVariant: "w", stats: { hp: 1010, dps: 70, range: 50, speed: 5 }, look: "귀 대신 큰 지느러미, 청록 비늘", skillDesc: "필살기 해일: 큰 파도가 화면을 쓸고 감 — 피해 + 멀리 밀어냄 (거점 큰 피해)", dropOnly: true }, { id: "head_kaiju_l", name: "종말 뿔 왕관", faction: "거대괴수 (돌연변이)", set: "레전더리 ① 종말의 거신", rigVariant: "l", stats: { hp: 1540, dps: 70, range: 20, speed: 5 }, look: "검은 화산암 뿔, 갈라진 틈의 붉은 빛", skillDesc: "필살기 대멸종: 3초 경고 뒤 거대 운석 — 화면 전체 큰 피해 + 3초 기절 (거점 2배)", dropOnly: true }, { id: "head_kaiju_m", name: "용왕 왕관 머리", faction: "거대괴수 (돌연변이)", set: "레전더리 ② 태고의 용왕", rigVariant: "m", stats: { hp: 1110, dps: 90, range: 20, speed: 5 }, look: "금빛 뿔 왕관, 청록 비늘", skillDesc: "필살기 용왕의 숨결: 6초간 금빛 숨결 — 매초 피해 + 화상 (거점 2배)", dropOnly: true }, { id: "head_chimera_u", name: "삼두 키메라 머리", faction: "합성괴인 (키메라)", set: "유니크 ① 완전체 키메라", rigVariant: "u", stats: { hp: 800, dps: 100, range: 20, speed: 10 }, look: "사자 머리 + 어깨 위 독수리·뱀 머리", skillDesc: "필살기 삼두 포효: 사자 포효(1.5초 기절) → 독수리 돌풍(밀쳐냄) → 뱀 독(4초)", dropOnly: true }, { id: "head_chimera_c", name: "복안 거미 머리", faction: "합성괴인 (키메라)", set: "레어 ③ 거미 실험체", rigVariant: "c", stats: { hp: 600, dps: 70, range: 40, speed: 10 }, look: "얼굴 가득 빛나는 보라 겹눈", skillDesc: "필살기 거미줄 덫: 앞쪽 6초 거미줄 — 느려지고 받는 피해 +20%", cost: 750 }, { id: "head_chimera_d", name: "거대 귀 박쥐 머리", faction: "합성괴인 (키메라)", set: "레어 ④ 박쥐 음파 연구체", rigVariant: "d", stats: { hp: 650, dps: 70, range: 10, speed: 10 }, look: "거대한 박쥐 귀와 납작한 코", skillDesc: "필살기 초음파 폭풍: 6초간 음파 고리 — 피해 + 적 공격 -40%", cost: 750 }, { id: "head_chimera_v", name: "사마귀 겹눈 머리", faction: "합성괴인 (키메라)", set: "유니크 ② 사마귀 칼날 괴인", rigVariant: "v", stats: { hp: 670, dps: 90, range: 10, speed: 10 }, look: "은보라 큰 겹눈과 큰 턱", skillDesc: "필살기 천 갈래 참격: 1.5초 동안 앞쪽을 수십 번 벰 (방어 무시)", dropOnly: true }, { id: "head_chimera_w", name: "상어 머리", faction: "합성괴인 (키메라)", set: "유니크 ③ 심해 상어 괴인", rigVariant: "w", stats: { hp: 710, dps: 80, range: 10, speed: 10 }, look: "하얀 이빨 줄의 상어 머리", skillDesc: "필살기 사냥의 광란: 8초간 체력 낮은 적부터 물어뜯음 (쓰러뜨리면 체력 3%)", dropOnly: true }, { id: "head_chimera_l", name: "총수의 왕관 투구", faction: "합성괴인 (키메라)", set: "레전더리 ① 키메라 군단 총수", rigVariant: "l", stats: { hp: 930, dps: 90, range: 10, speed: 10 }, look: "붉은 깃 장식의 금빛 지휘관 왕관 투구", skillDesc: "필살기 최종 병기 투입: 거대 키메라 병기 1기 12초 (범위 공격)", dropOnly: true }, { id: "head_chimera_m", name: "만수 왕관", faction: "합성괴인 (키메라)", set: "레전더리 ② 만수의 왕", rigVariant: "m", stats: { hp: 850, dps: 90, range: 10, speed: 10 }, look: "여러 짐승 뿔로 엮은 왕관, 흰빛 눈", skillDesc: "필살기 만수 행진: 동물 영혼 5마리가 차례로 돌진 (기절·밀침·큰 피해·독·감속)", dropOnly: true }, { id: "head_mech_u", name: "뇌운 관제 헬름", faction: "거대로봇 (메카닉)", set: "유니크 ① 천둥 거신", rigVariant: "u", stats: { hp: 600, dps: 140, range: 60, speed: 5 }, look: "피뢰침 뿔 둘, 청록 눈 줄", skillDesc: "필살기 천둥 폭풍: 8초간 0.5초마다 무작위 적에게 번개 (옆 적 2명에게 튐, 0.3초 기절)", dropOnly: true }, { id: "head_mech_c", name: "작업 관제 헬멧", faction: "거대로봇 (메카닉)", set: "레어 ③ 공병 중장비", rigVariant: "c", stats: { hp: 690, dps: 90, range: 50, speed: 5 }, look: "노랑·검정 경고 줄무늬 헬멧과 경광등", skillDesc: "필살기 철거 철구: 거대 철구가 앞쪽을 쓸고 지나감 — 모든 적 피해 + 크게 밀침 (거점 2배)", cost: 750 }, { id: "head_mech_d", name: "정찰 바이저", faction: "거대로봇 (메카닉)", set: "레어 ④ 정찰 저격대", rigVariant: "d", stats: { hp: 510, dps: 110, range: 80, speed: 5 }, look: "돔 앞의 큰 주황 조준 렌즈와 안테나", skillDesc: "필살기 표적 지정 포격: 강한 적 3명(엘리트·보스 먼저)에 표적 → 1.2초 뒤 정밀 포격", cost: 750 }, { id: "head_mech_v", name: "정화 헬름", faction: "거대로봇 (메카닉)", set: "유니크 ② 플라즈마 정화대", rigVariant: "v", stats: { hp: 630, dps: 130, range: 50, speed: 5 }, look: "흰 장갑 헬름과 청백 빛 줄", skillDesc: "필살기 플라즈마 융단: 앞쪽 전체 폭격 → 6초 타는 장판 (거점에도)", dropOnly: true }, { id: "head_mech_w", name: "방주 관제 헬름", faction: "거대로봇 (메카닉)", set: "유니크 ③ 방주 수호기", rigVariant: "w", stats: { hp: 790, dps: 110, range: 50, speed: 5 }, look: "흰·금 장갑 헬름과 금빛 문장", skillDesc: "필살기 방주 방벽: 6초 금빛 돔 — 받는 피해 -70%, 적 투사체 막음, 아군 보호막", dropOnly: true }, { id: "head_mech_l", name: "종말 연산 헬름", faction: "거대로봇 (메카닉)", set: "레전더리 ① 기신 아포칼립스", rigVariant: "l", stats: { hp: 640, dps: 160, range: 50, speed: 5 }, look: "검은 장갑 헬름과 붉은 눈 줄", skillDesc: "필살기 종말의 포: 2초 충전 후 화면 끝까지 거대 광선 3초 (거점 2배)", dropOnly: true }, { id: "head_mech_m", name: "항성 관측 헬름", faction: "거대로봇 (메카닉)", set: "레전더리 ② 성간 방랑자", rigVariant: "m", stats: { hp: 680, dps: 150, range: 50, speed: 5 }, look: "은빛 헬름과 별빛 청록 렌즈", skillDesc: "필살기 유성우: 7초간 유성 18개 (큰 범위 + 0.5초 기절)", dropOnly: true }, { id: "head_hero_u", name: "부서진 왕관", faction: "타락 히어로 (세뇌)", set: "유니크 ① 어둠의 군주", rigVariant: "u", stats: { hp: 700, dps: 130, range: 40, speed: 15 }, look: "금이 간 검은 왕관, 보라 불꽃", skillDesc: "필살기 일식: 8초간 검은 해 — 모든 적 주는 피해 -40%·느려짐, 내 기본 공격이 화면 끝까지 닿는 어둠 파동", dropOnly: true }, { id: "head_hero_c", name: "사냥꾼 두건", faction: "타락 히어로 (세뇌)", set: "레어 ③ 사냥꾼 결사", rigVariant: "c", stats: { hp: 640, dps: 100, range: 55, speed: 12 }, look: "짙은 녹색 두건과 은빛 가면", skillDesc: "필살기 사냥 개시: 가장 강한 적에 표식 10초 — 받는 피해 +60%, 쓰러지면 필살기 게이지 50%", cost: 750 }, { id: "head_hero_d", name: "기사단장 투구", faction: "타락 히어로 (세뇌)", set: "레어 ④ 몰락한 기사단장", rigVariant: "d", stats: { hp: 880, dps: 90, range: 25, speed: 12 }, look: "녹슨 금빛 투구와 흰 깃", skillDesc: "필살기 기사단 돌격: 유령 기사 5기 (4부위 세트 8기)가 화면을 가로지름 — 피해 + 밀침", cost: 750 }, { id: "head_hero_v", name: "예언자 눈가리개", faction: "타락 히어로 (세뇌)", set: "유니크 ② 공허의 예언자", rigVariant: "v", stats: { hp: 800, dps: 110, range: 25, speed: 12 }, look: "별무늬 청자색 눈가리개", skillDesc: "필살기 시간 정지: 4초간 화면 모든 적 멈춤 (보스 2초), 끝날 때 멈춘 동안 받은 피해의 50% 한 번 더", dropOnly: true }, { id: "head_hero_w", name: "소환사 뿔관", faction: "타락 히어로 (세뇌)", set: "유니크 ③ 심연 소환사", rigVariant: "w", stats: { hp: 720, dps: 130, range: 25, speed: 12 }, look: "보라·청록 문양이 빛나는 뿔관", skillDesc: "필살기 그림자 군단: 그림자 병사 6기 8초 (근접, 사라질 때 폭발)", dropOnly: true }, { id: "head_hero_l", name: "마왕의 뿔 투구", faction: "타락 히어로 (세뇌)", set: "레전더리 ① 마왕", rigVariant: "l", stats: { hp: 820, dps: 150, range: 25, speed: 12 }, look: "진홍·검정 큰 뿔 투구", skillDesc: "필살기 마왕 강림: 10초간 마왕 모습 — 1.4배, 넓은 어둠 베기, 받는 피해 -40%", dropOnly: true }, { id: "head_hero_m", name: "은하 왕관", faction: "타락 히어로 (세뇌)", set: "레전더리 ② 별을 먹는 자", rigVariant: "m", stats: { hp: 840, dps: 130, range: 55, speed: 12 }, look: "은하가 소용돌이치는 왕관", skillDesc: "필살기 별자리 심판: 별 7개에서 차례로 빛줄기 → 별자리 전체 폭발", dropOnly: true }, { id: "head_frost_a", name: "서리 칼날 관", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ① 설원 검무", rigVariant: "a", stats: { hp: 750, dps: 120, range: 20, speed: 10 }, look: "칼날 모양 얼음 머리 장식", skillDesc: "필살기 백야의 검무: 앞쪽을 6번 연속 베기 — 냉기 가득(빙결), 얼어 있으면 깨져 큰 피해", cost: 1e3, rigUpgrade: true }, { id: "head_frost_b", name: "눈구름 왕관", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ② 눈보라 마녀", rigVariant: "b", stats: { hp: 700, dps: 100, range: 50, speed: 10 }, look: "머리 위에 작은 눈구름", skillDesc: "필살기 극야: 10초간 전장 전체에 눈 — 모든 적 매초 냉기 1 + 느려짐", cost: 1e3, rigUpgrade: true }, { id: "head_frost_u", name: "얼음 여왕의 왕관", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ① 얼음 여왕", rigVariant: "u", stats: { hp: 850, dps: 140, range: 50, speed: 10 }, look: "높이 솟은 얼음 결정 왕관, 하늘빛 광채", skillDesc: "필살기 절대 영도: 화면 모든 적 빙결 → 2초 뒤 차례로 깨짐 (둘레에 연쇄 피해)", dropOnly: true, rigUpgrade: true }, { id: "head_frost_c", name: "오로라 머리띠", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ③ 오로라 가희", rigVariant: "c", stats: { hp: 730, dps: 110, range: 35, speed: 10 }, look: "초록·분홍 오로라 빛띠 머리띠", skillDesc: "필살기 오로라 장막: 8초간 오로라 — 내 스킬 쿨다운 2배 빨리 + 적 초당 냉기 1", cost: 1e3, rigUpgrade: true }, { id: "head_frost_d", name: "늑대 머리 망토", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ④ 서리 늑대 사냥꾼", rigVariant: "d", stats: { hp: 690, dps: 120, range: 35, speed: 10 }, look: "흰 늑대 머리 모양 두건", skillDesc: "필살기 늑대 무리 사냥: 얼음 늑대 4마리가 6초간 적을 물어뜯음 (냉기 2)", cost: 1e3, rigUpgrade: true }, { id: "head_frost_v", name: "빙하 왕관", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ② 빙하 거인 소환사", rigVariant: "v", stats: { hp: 1040, dps: 110, range: 35, speed: 10 }, look: "청록 빙하 덩어리 왕관", skillDesc: "필살기 빙하 거인: 얼음 거인 8초 — 걸으며 내려침 (범위 + 빙결)", dropOnly: true, rigUpgrade: true }, { id: "head_frost_w", name: "흑조 깃털관", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ③ 밤의 백조", rigVariant: "w", stats: { hp: 750, dps: 150, range: 35, speed: 10 }, look: "검은 백조 깃털관", skillDesc: "필살기 흑조의 군무: 6초간 검은 깃털 소용돌이 — 매초 피해 + 냉기, 마지막에 깃털 폭발", dropOnly: true, rigUpgrade: true }, { id: "head_frost_l", name: "영원한 겨울 왕관", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ① 영원한 겨울의 여제", rigVariant: "l", stats: { hp: 870, dps: 140, range: 65, speed: 10 }, look: "흰·파랑 수정이 솟은 왕관", skillDesc: "필살기 영겁의 겨울: 12초간 겨울 왕국 — 모든 적 느려짐, 3초마다 냉기 파도, 끝날 때 얼은 적 모두 깨짐", dropOnly: true, rigUpgrade: true }, { id: "head_frost_m", name: "초승달 관", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ② 달빛 검희", rigVariant: "m", stats: { hp: 850, dps: 160, range: 35, speed: 10 }, look: "은빛 초승달 머리 장식", skillDesc: "필살기 월식 낙하: 달이 떨어져 큰 폭발 + 8초 달빛 장판 (적 냉기·피해, 나 공격 속도 +30%)", dropOnly: true, rigUpgrade: true }, { id: "head_diver_a", name: "잠망경 잠수모", faction: "심연의 길잡이 (심해)", set: "레어 ① 심해 잠수정", rigVariant: "a", stats: { hp: 800, dps: 110, range: 40, speed: 0 }, look: "잠망경과 탐조등이 달린 둥근 잠수모", skillDesc: "필살기 심해 수압: 6초간 화면 모든 적이 짓눌림 — 느려짐 + 매초 피해 (거점에도 절반)", cost: 1e3, rigUpgrade: true }, { id: "head_diver_b", name: "등대 잠수모", faction: "심연의 길잡이 (심해)", set: "레어 ② 심해 등불지기", rigVariant: "b", stats: { hp: 1e3, dps: 80, range: 20, speed: 0 }, look: "정수리에 큰 청록 등불, 빛이 새는 창", skillDesc: "필살기 심연의 등대: 8초간 등불 빛 — 빛 안 적은 받는 피해 +30%, 원거리 적은 빛을 향해 걸어 나옴", cost: 1e3, rigUpgrade: true }, { id: "head_diver_u", name: "선장 잠수 투구", faction: "심연의 길잡이 (심해)", set: "유니크 ① 유령선 선장", rigVariant: "u", stats: { hp: 900, dps: 130, range: 40, speed: 0 }, look: "낡은 선장 모자를 얹은 황동 투구, 청록 유령 불빛", skillDesc: "필살기 유령선 돌격: 반투명 유령선이 화면을 가로지름 — 큰 피해 + 앞으로 밀어 모음 (거점에도)", dropOnly: true, rigUpgrade: true }, { id: "head_diver_c", name: "산호 왕관 잠수모", faction: "심연의 길잡이 (심해)", set: "레어 ③ 산호 수호자", rigVariant: "c", stats: { hp: 1130, dps: 80, range: 30, speed: 0 }, look: "분홍·주황 산호가 자란 잠수모", skillDesc: "필살기 산호초 성벽: 앞쪽에 산호 벽 3개 8초 — 적 진격 막음, 닿은 적 가시 피해", cost: 1e3, rigUpgrade: true }, { id: "head_diver_d", name: "해파리 갓 잠수모", faction: "심연의 길잡이 (심해)", set: "레어 ④ 해파리 발광체", rigVariant: "d", stats: { hp: 900, dps: 100, range: 30, speed: 0 }, look: "반투명 해파리 갓 잠수모", skillDesc: "필살기 해파리 떼: 해파리 12마리가 떠다니며 닿은 적 감전 (0.5초 기절)", cost: 1e3, rigUpgrade: true }, { id: "head_diver_v", name: "열수 탐사 헬멧", faction: "심연의 길잡이 (심해)", set: "유니크 ② 열수구 탐사대", rigVariant: "v", stats: { hp: 930, dps: 130, range: 30, speed: 0 }, look: "주황 열선이 달린 탐사 헬멧", skillDesc: "필살기 열수 분출: 앞쪽 5곳에서 증기 기둥 — 피해 + 1초 기절 + 화상", dropOnly: true, rigUpgrade: true }, { id: "head_diver_w", name: "고대 해신 투구", faction: "심연의 길잡이 (심해)", set: "유니크 ③ 고대 해신 기사", rigVariant: "w", stats: { hp: 950, dps: 110, range: 60, speed: 0 }, look: "금·청록 고대 해신 투구", skillDesc: "필살기 해신의 삼지창: 하늘에서 거대 삼지창 — 넓게 큰 피해 + 물결이 밀침 + 3초 감속", dropOnly: true, rigUpgrade: true }, { id: "head_diver_l", name: "리바이어던 두개골 투구", faction: "심연의 길잡이 (심해)", set: "레전더리 ① 리바이어던", rigVariant: "l", stats: { hp: 1460, dps: 100, range: 30, speed: 0 }, look: "거대 바다뱀 두개골 투구", skillDesc: "필살기 리바이어던 강림: 거대 바다뱀이 솟아 화면을 가로지름 (거점 2배)", dropOnly: true, rigUpgrade: true }, { id: "head_diver_m", name: "별빛 유리 헬멧", faction: "심연의 길잡이 (심해)", set: "레전더리 ② 별바다 항해사", rigVariant: "m", stats: { hp: 1110, dps: 130, range: 30, speed: 0 }, look: "은하가 비치는 유리 헬멧", skillDesc: "필살기 은하 해류: 8초간 별빛 해류 — 적을 계속 밀며 매초 피해, 내 진격 속도 +30%", dropOnly: true, rigUpgrade: true }, { id: "head_saint_a", name: "종 장식 베일", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ① 종지기 수녀", rigVariant: "a", stats: { hp: 800, dps: 90, range: 20, speed: 10 }, look: "작은 금종이 달린 흰 베일", skillDesc: "필살기 만종: 큰 종이 울려 화면 적 2초 기절 + 꿰맨 아군 체력 50% 회복·8초 공격 +50%", cost: 1e3, rigUpgrade: true }, { id: "head_saint_b", name: "실타래 관", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ② 붉은 실 재봉사", rigVariant: "b", stats: { hp: 700, dps: 110, range: 40, speed: 10 }, look: "머리 위로 떠도는 붉은 실타래들", skillDesc: "필살기 운명의 실타래: 6초간 화면 모든 적을 붉은 실로 이음 — 한 적이 받은 피해의 30%가 이어진 적 모두에게", cost: 1e3, rigUpgrade: true }, { id: "head_saint_u", name: "실타래 고리 베일", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ① 천 개의 실 날개", rigVariant: "u", stats: { hp: 900, dps: 130, range: 40, speed: 10 }, look: "머리 위를 도는 금빛 실 고리, 붉은 실로 풀리는 베일", skillDesc: "필살기 구원의 비: 8초간 빛 바늘 비 — 맞은 적 피해, 이 동안 쓰러진 적 최대 5명이 꿰맨 아군으로", dropOnly: true, rigUpgrade: true }, { id: "head_saint_c", name: "약초 화관 베일", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ③ 약초 치유사", rigVariant: "c", stats: { hp: 830, dps: 100, range: 30, speed: 10 }, look: "약초 화관을 얹은 베일", skillDesc: "필살기 치유의 비: 8초간 초록 빛비 — 나·아군 초당 3% 회복, 적 느려짐", cost: 1e3, rigUpgrade: true }, { id: "head_saint_d", name: "대리석 베일", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ④ 눈물의 조각상", rigVariant: "d", stats: { hp: 940, dps: 90, range: 30, speed: 10 }, look: "대리석으로 굳은 베일", skillDesc: "필살기 석화의 눈물: 화면 적 3초 돌로 굳음 (멈춤, 받는 피해 +30%)", cost: 1e3, rigUpgrade: true }, { id: "head_saint_v", name: "나비 베일", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ② 나비 실 수녀", rigVariant: "v", stats: { hp: 790, dps: 110, range: 60, speed: 10 }, look: "붉은 나비가 앉은 베일", skillDesc: "필살기 나비 떼의 춤: 8초간 붉은 나비 30마리 — 피해, 쓰러진 적 최대 3명 꿰맨 아군", dropOnly: true, rigUpgrade: true }, { id: "head_saint_w", name: "재봉틀 투구", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ③ 흑철 재봉 기계", rigVariant: "w", stats: { hp: 780, dps: 130, range: 30, speed: 10 }, look: "재봉틀 바늘이 달린 검은 강철 투구", skillDesc: "필살기 기계 재봉: 거대 재봉틀 바늘이 12번 내리찍음 — 속박 + 꿰맨 표식", dropOnly: true, rigUpgrade: true }, { id: "head_saint_l", name: "운명의 실타래 관", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ① 운명의 직조자", rigVariant: "l", stats: { hp: 1070, dps: 120, range: 30, speed: 10 }, look: "금·진홍 실타래가 도는 관", skillDesc: "필살기 운명 재봉: 화면 모든 적을 실로 꿰어 4초 매달고 → 꿰인 수만큼 커지는 폭발", dropOnly: true, rigUpgrade: true }, { id: "head_saint_m", name: "장미 가시 관", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ② 진홍 장미 성녀", rigVariant: "m", stats: { hp: 1220, dps: 110, range: 30, speed: 10 }, look: "진홍 장미와 가시 넝쿨 관", skillDesc: "필살기 장미 정원: 8초간 넝쿨 — 3초마다 속박 + 매초 피해, 아군 회복", dropOnly: true, rigUpgrade: true }, { id: "head_doll_a", name: "태엽 열쇠 모자", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ① 태엽 장난감 공방", rigVariant: "a", stats: { hp: 800, dps: 90, range: 30, speed: 10 }, look: "머리에 꽂힌 큰 태엽 열쇠", skillDesc: "필살기 장난감 행진: 태엽 병정 6기가 행진 — 쓰러지거나 시간이 다 되면 터짐 (범위)", cost: 1e3, rigUpgrade: true }, { id: "head_doll_b", name: "연출가 가면", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ② 인형극 연출가", rigVariant: "b", stats: { hp: 850, dps: 100, range: 20, speed: 10 }, look: "웃는·우는 두 얼굴 가면", skillDesc: "필살기 커튼콜: 8초간 화면 보통 적 절반을 꼭두각시로, 끝날 때 꼭두각시가 터짐", cost: 1e3, rigUpgrade: true }, { id: "head_doll_u", name: "곰 귀 보닛", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ① 영원한 가족", rigVariant: "u", stats: { hp: 950, dps: 120, range: 30, speed: 10 }, look: "곰 귀가 달린 크림색 보닛, 단추 장식", skillDesc: "필살기 아빠 곰: 거대한 곰 인형이 8초간 나타나 앞으로 걸으며 내려침 (범위 + 짧은 기절)", dropOnly: true, rigUpgrade: true }, { id: "head_doll_c", name: "오르골 왕관", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ③ 오르골 소녀", rigVariant: "c", stats: { hp: 910, dps: 90, range: 25, speed: 10 }, look: "분홍·금 오르골 왕관", skillDesc: "필살기 자장가: 6초간 화면 보통 적 잠듦 (맞으면 깸)", cost: 1e3, rigUpgrade: true }, { id: "head_doll_d", name: "종이 모자", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ④ 종이 인형 마술사", rigVariant: "d", stats: { hp: 760, dps: 100, range: 55, speed: 10 }, look: "흰 종이 접기 모자", skillDesc: "필살기 종이학 폭풍: 종이학 40마리가 화면을 날며 벰", cost: 1e3, rigUpgrade: true }, { id: "head_doll_v", name: "그림자극 램프 모자", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ② 그림자 인형극", rigVariant: "v", stats: { hp: 950, dps: 110, range: 25, speed: 10 }, look: "작은 램프가 달린 검은 모자", skillDesc: "필살기 그림자 연극: 8초간 적들의 그림자가 일어나 주인을 공격 (적마다 매초 자기 공격력만큼)", dropOnly: true, rigUpgrade: true }, { id: "head_doll_w", name: "도자기 티아라", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ③ 도자기 인형 여왕", rigVariant: "w", stats: { hp: 1190, dps: 90, range: 25, speed: 10 }, look: "분홍 보석이 박힌 금빛 도자기 왕관", skillDesc: "필살기 티 파티: 보통 적 5명을 찻잔 의자에 앉혀 6초 멈춤 → 찻잔이 깨지며 폭발", dropOnly: true, rigUpgrade: true }, { id: "head_doll_l", name: "황제의 실 왕관", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ① 꼭두각시 황제", rigVariant: "l", stats: { hp: 970, dps: 140, range: 25, speed: 10 }, look: "수천 가닥 실이 늘어진 검은·금 왕관", skillDesc: "필살기 실의 왕좌: 10초간 1초마다 가장 강한 적을 끌어와 내리꽂음 (큰 피해 + 기절), 받는 피해 -50%", dropOnly: true, rigUpgrade: true }, { id: "head_doll_m", name: "시계탑 모자", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ② 태엽 시계탑의 마녀", rigVariant: "m", stats: { hp: 1070, dps: 120, range: 25, speed: 10 }, look: "시계 톱니가 도는 자정 보라 모자", skillDesc: "필살기 자정의 종: 1초마다 종 12번 — 울릴 때마다 화면 적 피해 + 0.3초 멈춤, 12번째에 큰 폭발", dropOnly: true, rigUpgrade: true }, { id: "head_architect", name: "주황 안전모", faction: "철거의 설계자 (무너진 보금자리)", cost: 400, src: "assets/sprites/rig/architect/head.png", animType: "pivot", stats: { hp: 700, dps: 60, range: 10, speed: 5 }, skillDesc: "필살기 철거 명령: 크레인 철구가 앞쪽을 세 번 내리침 (거점 3배)" }, { id: "head_architect_up", name: "작업등 안전모", faction: "철거의 설계자 (무너진 보금자리)", cost: 950, src: "assets/sprites/rig/architect/head_up.png", animType: "pivot", stats: { hp: 900, dps: 90, range: 20, speed: 5 }, skillDesc: "철거 명령 (강화 안전모: 작업등)", rigUpgrade: true }, { id: "head_architect_a", name: "반장 안전모", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ① 현장 반장", rigVariant: "a", stats: { hp: 1130, dps: 80, range: 20, speed: 5 }, look: "노란 띠를 두른 반장 안전모, 호루라기", skillDesc: "필살기 안전 점검: 화면 적 4초 감속 + 취약 20%, 나 6초 받는 피해 -30%", cost: 1e3, rigUpgrade: true }, { id: "head_architect_b", name: "폭파 고글", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ② 폭파 기술자", rigVariant: "b", stats: { hp: 810, dps: 110, range: 20, speed: 5 }, look: "붉은 렌즈 폭파 고글", skillDesc: "필살기 연쇄 발파: 앞쪽 다이너마이트 6개가 차례로 폭발", cost: 1e3, rigUpgrade: true }, { id: "head_architect_c", name: "크레인 조종 헬멧", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ③ 크레인 기사", rigVariant: "c", stats: { hp: 830, dps: 100, range: 50, speed: 5 }, look: "무전기 달린 조종 헬멧", skillDesc: "필살기 철골 낙하: 철골 8개가 떨어짐", cost: 1e3, rigUpgrade: true }, { id: "head_architect_d", name: "측량 고글", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ④ 측량 설계사", rigVariant: "d", stats: { hp: 860, dps: 100, range: 20, speed: 5 }, look: "눈금 렌즈 측량 고글", skillDesc: "필살기 정밀 측량: 10초 피해 +40%, 공격 속도 +20%", cost: 1e3, rigUpgrade: true }, { id: "head_architect_u", name: "불도저 조종석", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ① 불도저 장갑", rigVariant: "u", stats: { hp: 1290, dps: 90, range: 20, speed: 5 }, look: "유리 덮개가 달린 조종석 투구", skillDesc: "필살기 평탄화 돌진: 삽날로 앞으로 돌진 — 지나간 적 피해 + 밀어냄", dropOnly: true, rigUpgrade: true }, { id: "head_architect_v", name: "타워크레인 관제모", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ② 타워크레인 거신", rigVariant: "v", stats: { hp: 950, dps: 110, range: 50, speed: 5 }, look: "꼭대기에 경고등이 달린 관제모", skillDesc: "필살기 철골 폭우: 철골 16개가 화면에 떨어짐", dropOnly: true, rigUpgrade: true }, { id: "head_architect_w", name: "유압 투구", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ③ 유압 해체 집게", rigVariant: "w", stats: { hp: 930, dps: 130, range: 20, speed: 5 }, look: "유압 호스가 달린 투구", skillDesc: "필살기 해체 분쇄: 집게로 가장 강한 적을 붙잡아 세 번 쥐어짬", dropOnly: true, rigUpgrade: true }, { id: "head_architect_l", name: "황금 설계도 왕관", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ① 대재건의 건축왕", rigVariant: "l", stats: { hp: 1170, dps: 120, range: 20, speed: 5 }, look: "황금 설계도가 떠도는 왕관", skillDesc: "필살기 도시 재건: 황금 비계 성벽이 솟음 — 솟을 때 화면 피해, 8초 적 진격 막음, 무너질 때 큰 피해", dropOnly: true, rigUpgrade: true }, { id: "head_architect_m", name: "해체 거신 투구", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ② 종말의 해체 거신", rigVariant: "m", stats: { hp: 1050, dps: 140, range: 20, speed: 5 }, look: "붉은 경고등 해체 로봇 투구", skillDesc: "필살기 최종 철거: 거대 굴착기가 앞을 세 번 내리찍음 — 거점 3배", dropOnly: true, rigUpgrade: true }, { id: "head_broadcaster", name: "안테나 헤드폰", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 400, src: "assets/sprites/rig/broadcaster/head.png", animType: "pivot", stats: { hp: 550, dps: 80, range: 30, speed: 10 }, skillDesc: "필살기 긴급 방송: 화면 적 4초 침묵 + 음파 폭발 3번" }, { id: "head_broadcaster_up", name: "바이저 헤드셋", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 950, src: "assets/sprites/rig/broadcaster/head_up.png", animType: "pivot", stats: { hp: 750, dps: 110, range: 40, speed: 10 }, skillDesc: "긴급 방송 (강화 헤드셋: 분홍 바이저)", rigUpgrade: true }, { id: "head_broadcaster_a", name: "버스커 모자", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ① 거리 버스커", rigVariant: "a", stats: { hp: 800, dps: 100, range: 35, speed: 10 }, look: "깃털 꽂은 중절모와 작은 마이크", skillDesc: "필살기 앵콜 공연: 8초 노래 — 나 초당 2% 회복, 적 느려짐", cost: 1e3, rigUpgrade: true }, { id: "head_broadcaster_b", name: "DJ 헤드셋", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ② 해적 방송 DJ", rigVariant: "b", stats: { hp: 650, dps: 130, range: 35, speed: 10 }, look: "보랏빛 대형 DJ 헤드셋", skillDesc: "필살기 비트 드롭: 베이스 폭발 6번", cost: 1e3, rigUpgrade: true }, { id: "head_broadcaster_c", name: "레이더 안테나 모자", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ③ 전파 탐지 기사", rigVariant: "c", stats: { hp: 670, dps: 110, range: 65, speed: 10 }, look: "회전 레이더가 달린 모자", skillDesc: "필살기 전파 교란: 화면 적 5초 침묵 + 감속", cost: 1e3, rigUpgrade: true }, { id: "head_broadcaster_d", name: "확성기 헬멧", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ④ 확성기 시위대", rigVariant: "d", stats: { hp: 910, dps: 90, range: 35, speed: 10 }, look: "확성기가 달린 헬멧", skillDesc: "필살기 함성: 화면 적 2초 공포 + 나 보호막 25%", cost: 1e3, rigUpgrade: true }, { id: "head_broadcaster_u", name: "라디오 다이얼 관", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ① 심야 라디오의 유령", rigVariant: "u", stats: { hp: 830, dps: 130, range: 35, speed: 10 }, look: "빛나는 라디오 다이얼이 도는 관", skillDesc: "필살기 유령 주파수: 8초 화면 적 매초 피해 + 침묵", dropOnly: true, rigUpgrade: true }, { id: "head_broadcaster_v", name: "스피커 왕관", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ② 거대 스피커 탑", rigVariant: "v", stats: { hp: 1040, dps: 110, range: 35, speed: 10 }, look: "작은 스피커를 두른 왕관", skillDesc: "필살기 초저음 폭격: 2초마다 초저음 충격파 4번 (화면 피해 + 0.5초 기절)", dropOnly: true, rigUpgrade: true }, { id: "head_broadcaster_w", name: "글리치 바이저", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ③ 전파 해커", rigVariant: "w", stats: { hp: 770, dps: 130, range: 65, speed: 10 }, look: "깨진 화면 무늬 바이저", skillDesc: "필살기 방송 탈취: 적 6명 4초 꼭두각시 (적끼리 싸움)", dropOnly: true, rigUpgrade: true }, { id: "head_broadcaster_l", name: "생방송 조명관", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ① 최후의 생방송", rigVariant: "l", stats: { hp: 1040, dps: 140, range: 35, speed: 10 }, look: "무대 조명이 달린 금빛 관", skillDesc: "필살기 진실의 방송: 12초 — 모든 적 침묵, 받는 피해 +30%, 나 초당 2% 회복", dropOnly: true, rigUpgrade: true }, { id: "head_broadcaster_m", name: "정적의 관", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ② 정적의 여제", rigVariant: "m", stats: { hp: 1180, dps: 120, range: 35, speed: 10 }, look: "소리를 삼키는 검은 은빛 관", skillDesc: "필살기 절대 정적: 10초 적 느려짐·침묵, 끝날 때 화면 큰 피해", dropOnly: true, rigUpgrade: true }], body: [{ id: "none", name: "[파츠제거]", faction: "해제", cost: 0, src: "", animType: "pivot", stats: { hp: 0, dps: 0, range: 0, speed: 0 } }, { id: "body_red_robot", name: "기본 가슴", faction: "거대로봇 (메카닉)", cost: 0, src: "assets/sprites/parts/robot/red_body.png", animType: "pivot", stats: { hp: 1600, dps: 60, range: 0, speed: 5 }, skillDesc: "중앙 엑시온 코어: 피격 시 에너지 반사 파동 방출 및 방어력 상승", live2dStyle: { background: "linear-gradient(180deg, #441122, #11050c)", borderColor: "#ff0055" }, pixelStyle: { background: "#441122", borderColor: "#11050c", boxShadow: "inset -6px -6px 0 #220811, 4px 4px 0 #ff0055" } }, { id: "body_chimera", name: "강화 생체 코어", faction: "합성괴인 (키메라)", cost: 0, stats: { hp: 1200, dps: 50, range: 0, speed: 10 }, skillDesc: "기본 데미지 감소 10% 및 출격 시 졸개 미니언 2기 소환", live2dStyle: { background: "linear-gradient(180deg, #2a2a4e, #111122)", borderColor: "#00ffcc" }, pixelStyle: { background: "#332255", borderColor: "#110022", boxShadow: "inset -6px -6px 0 #221133, 4px 4px 0 #00ffcc" } }, { id: "body_mutant", name: "재생 세포 외피", faction: "거대괴수 (돌연변이)", cost: 400, stats: { hp: 2e3, dps: 30, range: 0, speed: -10 }, skillDesc: "압도적인 최대 체력 보강 및 적 포화 돌파 시 경직 저항", live2dStyle: { background: "linear-gradient(180deg, #1f3a1f, #081108)", borderColor: "#00ff66" }, pixelStyle: { background: "#224422", borderColor: "#051105", boxShadow: "inset -6px -6px 0 #112211, 4px 4px 0 #00ff66" } }, { id: "body_mech", name: "아다만티움 장갑 코어", faction: "거대로봇 (메카닉)", cost: 600, stats: { hp: 1500, dps: 80, range: 0, speed: 0 }, skillDesc: "물리 방어력 극대화 및 피격 시 에너지 반사 실드 가동", live2dStyle: { background: "linear-gradient(180deg, #444455, #111122)", borderColor: "#ffcc00" }, pixelStyle: { background: "#444455", borderColor: "#111122", boxShadow: "inset -6px -6px 0 #222233, 4px 4px 0 #ffcc00" } }, { id: "body_hero", name: "흑마법 룬 갑옷", faction: "타락 히어로 (세뇌)", cost: 800, stats: { hp: 1300, dps: 120, range: 0, speed: 20 }, skillDesc: "주변 150px 내 적 전체에게 매초 흑마법 저주 지속 데미지", live2dStyle: { background: "linear-gradient(180deg, #330022, #110008)", borderColor: "#ff0055" }, pixelStyle: { background: "#440022", borderColor: "#110005", boxShadow: "inset -6px -6px 0 #220011, 4px 4px 0 #ff0055" } }, { id: "body_mech_a", name: "포탑 탑재 장갑", faction: "거대로봇 (메카닉)", set: "A 포격 사령부", rigVariant: "a", cost: 800, stats: { hp: 1700, dps: 100, range: 0, speed: -5 }, look: "어깨에 작은 자동 포탑", skillDesc: "스킬 2 자동 포탑 전개 (14초): 8초간 어깨 포탑이 가장 가까운 적을 연사" }, { id: "body_mech_b", name: "제트 추진 코어", faction: "거대로봇 (메카닉)", set: "B 돌격 강습대", rigVariant: "b", cost: 800, stats: { hp: 1600, dps: 80, range: 0, speed: 15 }, look: "등에 대형 추진기 둘", skillDesc: "스킬 2 로켓 돌진 (13초): 앞으로 200px 돌진, 부딪힌 적 밀쳐내고 피해" }, { id: "body_kaiju_a", name: "반사 가시 갑각", faction: "거대괴수 (돌연변이)", set: "A 가시 갑각", rigVariant: "a", cost: 800, stats: { hp: 2600, dps: 40, range: 0, speed: 0 }, look: "등 전체를 덮은 가시 껍질", skillDesc: "스킬 2 가시 갑옷 (15초): 6초간 받는 피해 -25%, 나를 때린 적에게 받은 피해 50% 되돌림" }, { id: "body_kaiju_b", name: "독주머니 외피", faction: "거대괴수 (돌연변이)", set: "B 독안개", rigVariant: "b", cost: 800, stats: { hp: 1900, dps: 50, range: 0, speed: 0 }, look: "부푼 독주머니가 달린 몸", skillDesc: "스킬 2 독 포자 폭발 (14초): 몸 둘레 폭발 — 피해 + 산성 부식 4초" }, { id: "body_hero_a", name: "찢어진 망토 갑옷", faction: "타락 히어로 (세뇌)", set: "A 타락 기사", rigVariant: "a", cost: 800, stats: { hp: 1700, dps: 110, range: 0, speed: 15 }, look: "붉게 물든 찢어진 망토", skillDesc: "스킬 2 어둠의 서약 (15초): 6초간 준 피해의 20%만큼 체력 회복" }, { id: "body_hero_b", name: "저주 룬 로브", faction: "타락 히어로 (세뇌)", set: "B 그림자 마도사", rigVariant: "b", cost: 800, stats: { hp: 1200, dps: 130, range: 0, speed: 20 }, look: "룬 자수가 빛나는 긴 로브", skillDesc: "스킬 2 저주의 사슬 (14초): 적 3명을 사슬로 4초 속박 + 지속 피해" }, { id: "body_chimera_a", name: "변이 근육 몸통", faction: "합성괴인 (키메라)", set: "A 광폭 실험체", rigVariant: "a", cost: 800, stats: { hp: 1600, dps: 70, range: 0, speed: 10 }, look: "부풀어 터질 듯한 근육, 주사관", skillDesc: "스킬 2 아드레날린 주입 (15초): 8초간 주는 피해 +40%" }, { id: "body_chimera_b", name: "지휘 장갑복", faction: "합성괴인 (키메라)", set: "B 조직 사령관", rigVariant: "b", cost: 800, stats: { hp: 1400, dps: 60, range: 0, speed: 10 }, look: "견장·훈장 달린 장갑 코트", skillDesc: "스킬 2 강화 주사 (14초): 모든 아군 졸개 체력 50% 회복 + 6초 공격 속도 증가" }, { id: "body_diver", name: "잠수복", faction: "심연의 길잡이 (심해)", cost: 450, src: "assets/sprites/rig/diver/torso.png", animType: "pivot", stats: { hp: 1800, dps: 40, range: 0, speed: 0 }, skillDesc: "고압 분사: 물살로 적을 밀어내고 감속" }, { id: "body_diver_up", name: "산소통 잠수복", faction: "심연의 길잡이 (심해)", cost: 1e3, src: "assets/sprites/rig/diver/torso_up.png", animType: "pivot", stats: { hp: 2300, dps: 70, range: 0, speed: 0 }, rigUpgrade: true, skillDesc: "고압 분사 (강화 잠수복: 산소통 관·청록 빛)" }, { id: "body_saint", name: "봉합 수녀복", faction: "봉합 성녀 (뒤틀린 구원)", cost: 450, src: "assets/sprites/rig/saint/torso.png", animType: "pivot", stats: { hp: 1500, dps: 50, range: 0, speed: 10 }, skillDesc: "생명 봉인: 붉은 실 장판으로 적을 묶음" }, { id: "body_saint_up", name: "수혈 부적 갑옷", faction: "봉합 성녀 (뒤틀린 구원)", cost: 1e3, src: "assets/sprites/rig/saint/torso_up.png", animType: "pivot", stats: { hp: 1900, dps: 80, range: 0, speed: 10 }, rigUpgrade: true, skillDesc: "생명 봉인 (강화 갑옷: 수혈 팩·부적)" }, { id: "body_frost", name: "서리 무희복", faction: "서리의 무희 (얼어붙은 안식)", cost: 450, src: "assets/sprites/rig/frost/torso.png", animType: "pivot", stats: { hp: 1300, dps: 60, range: 0, speed: 10 }, skillDesc: "눈보라 춤: 둘레 눈보라로 냉기 + 받는 피해 감소" }, { id: "body_frost_up", name: "얼음 하트 갑옷", faction: "서리의 무희 (얼어붙은 안식)", cost: 1e3, src: "assets/sprites/rig/frost/torso_up.png", animType: "pivot", stats: { hp: 1700, dps: 90, range: 0, speed: 10 }, rigUpgrade: true, skillDesc: "눈보라 춤 (강화 갑옷: 얼음 하트 코어)" }, { id: "body_doll", name: "앞치마·멜빵", faction: "뒤틀린 인형사 (버려진 가족)", cost: 450, src: "assets/sprites/rig/doll/torso.png", animType: "pivot", stats: { hp: 1500, dps: 50, range: 0, speed: 10 }, skillDesc: "인형 가족: 토끼 인형 3기 소환" }, { id: "body_doll_up", name: "실패·톱니 몸통", faction: "뒤틀린 인형사 (버려진 가족)", cost: 1e3, src: "assets/sprites/rig/doll/torso_up.png", animType: "pivot", stats: { hp: 1900, dps: 80, range: 0, speed: 10 }, rigUpgrade: true, skillDesc: "인형 가족 (강화 몸통: 청록 실패)" }, { id: "body_kaiju_u", name: "발광 등판 외피", faction: "거대괴수 (돌연변이)", set: "유니크 ① 원시의 군주", rigVariant: "u", stats: { hp: 2800, dps: 60, range: 0, speed: 0 }, look: "등에 수정 같은 발광 지느러미 줄", skillDesc: "진화 탈피: 체력 25% 회복 + 해로운 효과 풀림 + 5초 진격 속도 +30%", dropOnly: true }, { id: "body_kaiju_c", name: "현무암 등딱지", faction: "거대괴수 (돌연변이)", set: "레어 ③ 화산 등딱지", rigVariant: "c", stats: { hp: 2030, dps: 50, range: 0, speed: 0 }, look: "검은 현무암 판, 틈새로 흐르는 용암", skillDesc: "용암 갑옷: 6초간 받는 피해 -30%, 근접으로 때린 적 화상", cost: 800 }, { id: "body_kaiju_d", name: "이끼 비늘", faction: "거대괴수 (돌연변이)", set: "레어 ④ 늪지 포식자", rigVariant: "d", stats: { hp: 2810, dps: 40, range: 0, speed: 0 }, look: "두꺼운 이끼와 덩굴이 덮인 등", skillDesc: "늪 위장: 4초간 받는 피해 -70%, 나올 때 앞 적 물어 2초 기절", cost: 800 }, { id: "body_kaiju_v", name: "수정 등뼈", faction: "거대괴수 (돌연변이)", set: "유니크 ② 수정 거수", rigVariant: "v", stats: { hp: 2590, dps: 50, range: 0, speed: 0 }, look: "등뼈를 따라 솟은 수정 기둥", skillDesc: "반사 수정막: 5초간 원거리 피해 되돌림 + 근접 피해 -30%", dropOnly: true }, { id: "body_kaiju_w", name: "번개 지느러미 등", faction: "거대괴수 (돌연변이)", set: "유니크 ③ 폭풍 해룡", rigVariant: "w", stats: { hp: 2380, dps: 50, range: 0, speed: 0 }, look: "등에 번개가 튀는 지느러미", skillDesc: "폭풍 충전: 8초간 기본 공격마다 번개가 가까운 적 2명에게", dropOnly: true }, { id: "body_kaiju_l", name: "핵 심장 갑각", faction: "거대괴수 (돌연변이)", set: "레전더리 ① 종말의 거신", rigVariant: "l", stats: { hp: 3660, dps: 50, range: 0, speed: 0 }, look: "가슴 갑각 아래 고동치는 붉은 핵", skillDesc: "핵 심장 고동: 박동 3번 — 넓은 충격파 + 박동마다 체력 4% 회복", dropOnly: true }, { id: "body_kaiju_m", name: "용 날개 등", faction: "거대괴수 (돌연변이)", set: "레전더리 ② 태고의 용왕", rigVariant: "m", stats: { hp: 2630, dps: 70, range: 0, speed: 0 }, look: "등에 금빛 막 날개 한 쌍", skillDesc: "날개 돌풍: 앞 적 모두 멀리 밀어냄", dropOnly: true }, { id: "body_chimera_u", name: "합성 날개 몸통", faction: "합성괴인 (키메라)", set: "유니크 ① 완전체 키메라", rigVariant: "u", stats: { hp: 1900, dps: 90, range: 0, speed: 10 }, look: "등에 박쥐 날개 + 독수리 깃", skillDesc: "비상 강하: 날아올라(1초 무적) 앞쪽에 내리꽂힘 — 넓은 범위 + 밀쳐냄", dropOnly: true }, { id: "body_chimera_c", name: "거미 다리 몸통", faction: "합성괴인 (키메라)", set: "레어 ③ 거미 실험체", rigVariant: "c", stats: { hp: 1380, dps: 70, range: 0, speed: 10 }, look: "등에서 솟은 마디 거미 다리 넷", skillDesc: "새끼 거미 떼: 새끼 거미 4기 (8초, 독)", cost: 800 }, { id: "body_chimera_d", name: "날개막 몸통", faction: "합성괴인 (키메라)", set: "레어 ④ 박쥐 음파 연구체", rigVariant: "d", stats: { hp: 1500, dps: 70, range: 0, speed: 10 }, look: "커진 회색 날개막, 어깨 음파 장치", skillDesc: "박쥐 떼: 8초간 앞 적을 쪼아 피해 + 내 회복", cost: 800 }, { id: "body_chimera_v", name: "키틴 날개 몸통", faction: "합성괴인 (키메라)", set: "유니크 ② 사마귀 칼날 괴인", rigVariant: "v", stats: { hp: 1550, dps: 90, range: 0, speed: 10 }, look: "등에 겹겹 보라 키틴 날개", skillDesc: "잔상 이동: 앞으로 순간 이동하며 베기 + 2초 회피 50%", dropOnly: true }, { id: "body_chimera_w", name: "지느러미 몸통", faction: "합성괴인 (키메라)", set: "유니크 ③ 심해 상어 괴인", rigVariant: "w", stats: { hp: 1640, dps: 80, range: 0, speed: 10 }, look: "등에 솟은 큰 상어 등지느러미", skillDesc: "상어 급강하: 높이 뛰어올라(공중 동안 피해 무시) 앞 적에게 내리꽂혀 큰 피해 + 1.5초 기절", dropOnly: true }, { id: "body_chimera_l", name: "사령 장갑", faction: "합성괴인 (키메라)", set: "레전더리 ① 키메라 군단 총수", rigVariant: "l", stats: { hp: 2150, dps: 80, range: 0, speed: 10 }, look: "금빛 장갑과 붉은 망토", skillDesc: "전군 강화: 졸개 2기 + 8초 졸개 피해·공격 +60%", dropOnly: true }, { id: "body_chimera_m", name: "진화 심장 몸통", faction: "합성괴인 (키메라)", set: "레전더리 ② 만수의 왕", rigVariant: "m", stats: { hp: 1950, dps: 80, range: 0, speed: 10 }, look: "흰 깃과 금빛 막이 섞인 빛나는 날개", skillDesc: "진화 순환: 10초간 무작위 진화 (공격·받는 피해·이동·회복 중 하나)", dropOnly: true }, { id: "body_mech_u", name: "테슬라 코일 코어", faction: "거대로봇 (메카닉)", set: "유니크 ① 천둥 거신", rigVariant: "u", stats: { hp: 1900, dps: 100, range: 0, speed: 0 }, look: "가슴에 도는 코일, 어깨 방전구", skillDesc: "전자기 펄스: 날아오는 적 투사체를 지우고 둘레 적 2초 기절", dropOnly: true }, { id: "body_mech_c", name: "굴착기 동체", faction: "거대로봇 (메카닉)", set: "레어 ③ 공병 중장비", rigVariant: "c", stats: { hp: 2060, dps: 80, range: 0, speed: 5 }, look: "노랑 굴착기 장갑과 배기관", skillDesc: "강철 방벽: 앞에 강철 벽 5초 — 적 진격·투사체를 막고, 끝날 때 무너지며 앞쪽 피해", cost: 800 }, { id: "body_mech_d", name: "광학 위장 장갑", faction: "거대로봇 (메카닉)", set: "레어 ④ 정찰 저격대", rigVariant: "d", stats: { hp: 1520, dps: 90, range: 0, speed: 5 }, look: "모래색 위장 무늬 장갑", skillDesc: "광학 위장: 4초간 받는 피해 -80%, 끝나면 다음 기본 공격 3배", cost: 800 }, { id: "body_mech_v", name: "냉각 배기 동체", faction: "거대로봇 (메카닉)", set: "유니크 ② 플라즈마 정화대", rigVariant: "v", stats: { hp: 1900, dps: 100, range: 0, speed: 5 }, look: "흰 장갑 동체, 등에 냉각 배기구", skillDesc: "냉각 배출: 내 해로운 효과 풀림 + 앞 적 밀침 + 2초 감속", dropOnly: true }, { id: "body_mech_w", name: "수리 정거장 동체", faction: "거대로봇 (메카닉)", set: "유니크 ③ 방주 수호기", rigVariant: "w", stats: { hp: 2370, dps: 90, range: 0, speed: 5 }, look: "흰 장갑 동체와 등의 수리 드론 정거장", skillDesc: "수리 드론: 6초간 초당 체력 2% (아군도)", dropOnly: true }, { id: "body_mech_l", name: "과부하 동력로", faction: "거대로봇 (메카닉)", set: "레전더리 ① 기신 아포칼립스", rigVariant: "l", stats: { hp: 1930, dps: 130, range: 0, speed: 5 }, look: "가슴에 붉게 빛나는 동력로 코어", skillDesc: "동력 과부하: 8초간 공격 속도 +40%·쿨다운 2배 빨리, 대신 초당 체력 1%", dropOnly: true }, { id: "body_mech_m", name: "워프 코어", faction: "거대로봇 (메카닉)", set: "레전더리 ② 성간 방랑자", rigVariant: "m", stats: { hp: 2040, dps: 120, range: 0, speed: 5 }, look: "가슴에 도는 청록 워프 고리", skillDesc: "차원 도약: 앞으로 200px 순간 이동 — 도착한 자리에 시간 균열 5초 (안의 적 감속 · 받는 피해 +15%)", dropOnly: true }, { id: "body_hero_u", name: "검은 날개 갑주", faction: "타락 히어로 (세뇌)", set: "유니크 ① 어둠의 군주", rigVariant: "u", stats: { hp: 1500, dps: 130, range: 0, speed: 15 }, look: "등에 큰 검은 날개 한 쌍", skillDesc: "날개 방패: 3초간 모든 피해를 막음 → 펼치며 둘레 적 밀쳐냄 + 막은 피해의 50% 돌려줌", dropOnly: true }, { id: "body_hero_c", name: "덫 사냥복", faction: "타락 히어로 (세뇌)", set: "레어 ③ 사냥꾼 결사", rigVariant: "c", stats: { hp: 1330, dps: 120, range: 0, speed: 18 }, look: "덫·볼트가 매달린 짙은 녹색 사냥복", skillDesc: "덫 설치: 앞에 곰덫 3개 (4부위 세트 5개) — 밟은 적 2초 속박 + 피해", cost: 800 }, { id: "body_hero_d", name: "기사단 판금", faction: "타락 히어로 (세뇌)", set: "레어 ④ 몰락한 기사단장", rigVariant: "d", stats: { hp: 1810, dps: 100, range: 0, speed: 18 }, look: "녹슨 금빛 판금과 흰 망토", skillDesc: "방패 진형: 6초간 나·아군 받는 피해 -40%", cost: 800 }, { id: "body_hero_v", name: "별무늬 로브", faction: "타락 히어로 (세뇌)", set: "유니크 ② 공허의 예언자", rigVariant: "v", stats: { hp: 1670, dps: 140, range: 0, speed: 18 }, look: "별무늬가 수놓인 청자색 로브", skillDesc: "예지: 5초 동안 공격 3번을 피함 + 피할 때마다 어둠 탄 반격", dropOnly: true }, { id: "body_hero_w", name: "소환 문양 갑주", faction: "타락 히어로 (세뇌)", set: "유니크 ③ 심연 소환사", rigVariant: "w", stats: { hp: 1500, dps: 160, range: 0, speed: 18 }, look: "청록 소환 문양이 새겨진 갑주", skillDesc: "영혼 흡수: 앞 적 최대 5명 피해 + 피해의 50% 회복", dropOnly: true }, { id: "body_hero_l", name: "마왕 망토 갑주", faction: "타락 히어로 (세뇌)", set: "레전더리 ① 마왕", rigVariant: "l", stats: { hp: 1700, dps: 180, range: 0, speed: 18 }, look: "진홍 안감의 검은 망토 갑주", skillDesc: "공포의 오라: 6초간 둘레 적이 겁먹어 뒤로 물러남", dropOnly: true }, { id: "body_hero_m", name: "성운 망토", faction: "타락 히어로 (세뇌)", set: "레전더리 ② 별을 먹는 자", rigVariant: "m", stats: { hp: 1730, dps: 160, range: 0, speed: 18 }, look: "보라 성운이 흐르는 망토", skillDesc: "성운 장막: 6초간 나·아군 받는 피해 -40%, 원거리 피해·효과 -80%", dropOnly: true }, { id: "body_frost_a", name: "얼음 거울 갑옷", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ① 설원 검무", rigVariant: "a", stats: { hp: 1800, dps: 90, range: 0, speed: 10 }, look: "가슴에 얼음 거울판", skillDesc: "얼음 거울: 4초간 원거리 공격을 되돌리고, 근접으로 때린 적은 빙결", cost: 1050, rigUpgrade: true }, { id: "body_frost_b", name: "정령 깃 망토", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ② 눈보라 마녀", rigVariant: "b", stats: { hp: 1600, dps: 80, range: 0, speed: 10 }, look: "눈 정령이 깃든 털 망토", skillDesc: "서리 정령: 눈 정령 2기 (8초) — 가까운 적에게 냉기", cost: 1050, rigUpgrade: true }, { id: "body_frost_u", name: "서리 왕실 드레스", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ① 얼음 여왕", rigVariant: "u", stats: { hp: 1900, dps: 100, range: 0, speed: 10 }, look: "긴 얼음 망토가 달린 드레스", skillDesc: "얼음 기사 소환: 얼음 기사 2기 (10초) — 벤 적에 냉기", dropOnly: true, rigUpgrade: true }, { id: "body_frost_c", name: "빛띠 드레스", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ③ 오로라 가희", rigVariant: "c", stats: { hp: 1700, dps: 90, range: 0, speed: 10 }, look: "오로라 빛띠가 감긴 드레스", skillDesc: "빛띠 회전: 4초간 둘레 적 매초 피해 + 냉기", cost: 1050, rigUpgrade: true }, { id: "body_frost_d", name: "털 망토 갑옷", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ④ 서리 늑대 사냥꾼", rigVariant: "d", stats: { hp: 1620, dps: 90, range: 0, speed: 10 }, look: "흰 털 망토와 회청 갑옷", skillDesc: "늑대 울음: 6초간 나·아군 공격 +30%, 적 공격 -20%", cost: 1050, rigUpgrade: true }, { id: "body_frost_v", name: "빙하 갑옷 드레스", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ② 빙하 거인 소환사", rigVariant: "v", stats: { hp: 2440, dps: 80, range: 0, speed: 10 }, look: "두꺼운 빙하 판 갑옷 드레스", skillDesc: "빙벽: 앞에 얼음 벽 5초 — 진격을 막고 부딪친 적 냉기", dropOnly: true, rigUpgrade: true }, { id: "body_frost_w", name: "백조 깃 드레스", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ③ 밤의 백조", rigVariant: "w", stats: { hp: 1760, dps: 110, range: 0, speed: 10 }, look: "검은 깃털 드레스", skillDesc: "깃털 장막: 4초간 받는 피해 -60%, 끝날 때 둘레 피해", dropOnly: true, rigUpgrade: true }, { id: "body_frost_l", name: "눈꽃 망토 드레스", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ① 영원한 겨울의 여제", rigVariant: "l", stats: { hp: 2030, dps: 110, range: 0, speed: 10 }, look: "눈꽃 무늬 긴 망토 드레스", skillDesc: "눈꽃 결계: 6초간 결계 — 안의 적 공격 못 함, 나 받는 피해 -30%", dropOnly: true, rigUpgrade: true }, { id: "body_frost_m", name: "월광 드레스", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ② 달빛 검희", rigVariant: "m", stats: { hp: 1990, dps: 130, range: 0, speed: 10 }, look: "보라 밤빛 드레스와 은빛 달무늬", skillDesc: "달의 가호: 6초 보호막 (최대 체력 30%) + 필살기 게이지 초당 +2%", dropOnly: true, rigUpgrade: true }, { id: "body_diver_a", name: "기포 방패 잠수복", faction: "심연의 길잡이 (심해)", set: "레어 ① 심해 잠수정", rigVariant: "a", stats: { hp: 2100, dps: 80, range: 0, speed: -5 }, look: "등 뒤 기포 발생기·유리 돔", skillDesc: "기포 방패: 6초간 원거리 피해·효과 흡수, 끝날 때 터지며 둘레 적 밀쳐냄", cost: 1050, rigUpgrade: true }, { id: "body_diver_b", name: "유령 불꽃 잠수복", faction: "심연의 길잡이 (심해)", set: "레어 ② 심해 등불지기", rigVariant: "b", stats: { hp: 2500, dps: 60, range: 0, speed: 0 }, look: "가슴 유리창 안 청록 유령 불길", skillDesc: "유령 불길: 5초간 둘레 불길 장판 — 지속 피해 + 안의 적 주는 피해 -30%", cost: 1050, rigUpgrade: true }, { id: "body_diver_u", name: "유령 선장 코트", faction: "심연의 길잡이 (심해)", set: "유니크 ① 유령선 선장", rigVariant: "u", stats: { hp: 2500, dps: 90, range: 0, speed: 0 }, look: "잠수복 위 낡은 선장 코트, 소매에서 유령 불길", skillDesc: "닻 내리기: 앞쪽에 큰 유령 닻 — 둘레 적을 모으고 2초 기절", dropOnly: true, rigUpgrade: true }, { id: "body_diver_c", name: "산호 갑주 잠수복", faction: "심연의 길잡이 (심해)", set: "레어 ③ 산호 수호자", rigVariant: "c", stats: { hp: 2880, dps: 60, range: 0, speed: 0 }, look: "산호 판 갑주 잠수복", skillDesc: "산호 재생: 6초간 초당 2.5% 회복 + 받는 피해 -20%", cost: 1050, rigUpgrade: true }, { id: "body_diver_d", name: "촉수 망토 잠수복", faction: "심연의 길잡이 (심해)", set: "레어 ④ 해파리 발광체", rigVariant: "d", stats: { hp: 2300, dps: 70, range: 0, speed: 0 }, look: "발광 촉수 망토", skillDesc: "발광 섬광: 앞 적 2초 눈부심 (주는 피해 -70%)", cost: 1050, rigUpgrade: true }, { id: "body_diver_v", name: "내압 증기 잠수복", faction: "심연의 길잡이 (심해)", set: "유니크 ② 열수구 탐사대", rigVariant: "v", stats: { hp: 2380, dps: 90, range: 0, speed: 0 }, look: "증기 배출구가 달린 내압 잠수복", skillDesc: "증기 장막: 6초간 원거리 피해 -60%, 둘레 적 초당 피해", dropOnly: true, rigUpgrade: true }, { id: "body_diver_w", name: "고대 비늘 갑주", faction: "심연의 길잡이 (심해)", set: "유니크 ③ 고대 해신 기사", rigVariant: "w", stats: { hp: 2430, dps: 80, range: 0, speed: 0 }, look: "금빛 고대 비늘 갑주", skillDesc: "고대 방벽: 5초간 물 보호막 (최대 체력 25%), 끝날 때 물 폭발", dropOnly: true, rigUpgrade: true }, { id: "body_diver_l", name: "고래뼈 갑주", faction: "심연의 길잡이 (심해)", set: "레전더리 ① 리바이어던", rigVariant: "l", stats: { hp: 3740, dps: 80, range: 0, speed: 0 }, look: "고래뼈와 검은 남색 비늘 갑주", skillDesc: "심해 압력장: 8초간 넓은 압력장 — 적 느려짐·주는 피해 -30% + 초당 피해", dropOnly: true, rigUpgrade: true }, { id: "body_diver_m", name: "항성 잠수복", faction: "심연의 길잡이 (심해)", set: "레전더리 ② 별바다 항해사", rigVariant: "m", stats: { hp: 2840, dps: 100, range: 0, speed: 0 }, look: "남보라 별빛 잠수복", skillDesc: "별빛 거품: 5초간 해로운 효과 무시 + 나·아군 받는 피해 -30%", dropOnly: true, rigUpgrade: true }, { id: "body_saint_a", name: "촛불 수도복", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ① 종지기 수녀", rigVariant: "a", stats: { hp: 1900, dps: 70, range: 0, speed: 10 }, look: "허리에 촛대·초 장식", skillDesc: "봉헌의 촛불: 8초간 촛불 자리 — 나·아군 초당 회복, 다가온 적 불티 피해", cost: 1050, rigUpgrade: true }, { id: "body_saint_b", name: "실 고치 드레스", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ② 붉은 실 재봉사", rigVariant: "b", stats: { hp: 1700, dps: 90, range: 0, speed: 10 }, look: "실을 겹겹이 감은 드레스", skillDesc: "실 고치: 4초간 받는 피해 -60%, 끝나면 실이 사방으로 튀어 피해", cost: 1050, rigUpgrade: true }, { id: "body_saint_u", name: "실 날개 드레스", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ① 천 개의 실 날개", rigVariant: "u", stats: { hp: 2100, dps: 100, range: 0, speed: 10 }, look: "등에 붉은 실로 짠 큰 날개 한 쌍, 금빛 수", skillDesc: "수호 실타래: 나와 아군 모두에게 6초간 실 보호막 (최대 체력 20%)", dropOnly: true, rigUpgrade: true }, { id: "body_saint_c", name: "약초 주머니 수도복", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ③ 약초 치유사", rigVariant: "c", stats: { hp: 1980, dps: 80, range: 0, speed: 10 }, look: "약초 주머니를 단 수도복", skillDesc: "약초 연기: 앞 적 5초 독 연기 + 내 해로운 효과 풀림", cost: 1050, rigUpgrade: true }, { id: "body_saint_d", name: "대리석 수도복", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ④ 눈물의 조각상", rigVariant: "d", stats: { hp: 2250, dps: 70, range: 0, speed: 10 }, look: "대리석 결의 흰 수도복", skillDesc: "석상 자세: 4초간 받는 피해 -80%, 끝날 때 돌 조각 폭발", cost: 1050, rigUpgrade: true }, { id: "body_saint_v", name: "나비 날개 드레스", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ② 나비 실 수녀", rigVariant: "v", stats: { hp: 1900, dps: 90, range: 0, speed: 10 }, look: "붉은 나비 날개 드레스", skillDesc: "나비 가루: 앞 적 4초 도취 (주는 피해 -50%, 느려짐)", dropOnly: true, rigUpgrade: true }, { id: "body_saint_w", name: "재봉틀 동체", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ③ 흑철 재봉 기계", rigVariant: "w", stats: { hp: 1860, dps: 110, range: 0, speed: 10 }, look: "톱니와 실패가 도는 강철 동체", skillDesc: "실 감기 장갑: 6초간 받는 피해 -40%, 때린 적 1초 속박", dropOnly: true, rigUpgrade: true }, { id: "body_saint_l", name: "베틀 날개 드레스", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ① 운명의 직조자", rigVariant: "l", stats: { hp: 2570, dps: 100, range: 0, speed: 10 }, look: "등에 베틀 같은 금빛 날개", skillDesc: "생명의 직물: 아군 모두 체력 전부 회복 + 8초 공격 +50%", dropOnly: true, rigUpgrade: true }, { id: "body_saint_m", name: "장미 드레스", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ② 진홍 장미 성녀", rigVariant: "m", stats: { hp: 2930, dps: 90, range: 0, speed: 10 }, look: "진홍 장미 꽃잎 드레스", skillDesc: "꽃잎 폭풍: 4초 회오리 — 둘레 적 매초 피해 + 투사체 막음", dropOnly: true, rigUpgrade: true }, { id: "body_doll_a", name: "태엽 상자 몸통", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ① 태엽 장난감 공방", rigVariant: "a", stats: { hp: 1900, dps: 70, range: 0, speed: 10 }, look: "등에 큰 태엽 감는 상자", skillDesc: "태엽 감기: 6초간 아군 공격 +50%, 스킬 쿨다운 2배 빨리", cost: 1050, rigUpgrade: true }, { id: "body_doll_b", name: "무대 장치 코트", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ② 인형극 연출가", rigVariant: "b", stats: { hp: 2e3, dps: 80, range: 0, speed: 10 }, look: "등에 접힌 무대 막·도르래", skillDesc: "무대 막: 앞쪽에 무대 막(벽) 4초 — 적 진격과 원거리 공격을 막음", cost: 1050, rigUpgrade: true }, { id: "body_doll_u", name: "인형 수선 앞치마", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ① 영원한 가족", rigVariant: "u", stats: { hp: 2300, dps: 90, range: 0, speed: 10 }, look: "바늘꽂이·실패·천 조각 앞치마", skillDesc: "인형 수선: 모든 아군 체력 전부 회복 + 6초간 받는 피해 -50%", dropOnly: true, rigUpgrade: true }, { id: "body_doll_c", name: "태엽 오르골 몸통", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ③ 오르골 소녀", rigVariant: "c", stats: { hp: 2150, dps: 70, range: 0, speed: 10 }, look: "등에 오르골 태엽", skillDesc: "회전 무대: 4초간 돌며 둘레 적 밀침 + 매초 피해", cost: 1050, rigUpgrade: true }, { id: "body_doll_d", name: "종이 망토", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ④ 종이 인형 마술사", rigVariant: "d", stats: { hp: 1790, dps: 80, range: 0, speed: 10 }, look: "흰 종이와 검은 잉크 망토", skillDesc: "종이 분신: 종이 인형 3기 — 적이 노림, 6초 뒤나 맞으면 찢어지며 작은 폭발", cost: 1050, rigUpgrade: true }, { id: "body_doll_v", name: "램프 코트", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ② 그림자 인형극", rigVariant: "v", stats: { hp: 2240, dps: 90, range: 0, speed: 10 }, look: "촛불 램프가 달린 코트", skillDesc: "촛불 무대: 6초간 촛불 원 — 아군 공격 +40%, 안의 적 감속", dropOnly: true, rigUpgrade: true }, { id: "body_doll_w", name: "도자기 드레스", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ③ 도자기 인형 여왕", rigVariant: "w", stats: { hp: 2800, dps: 70, range: 0, speed: 10 }, look: "장미 장식 도자기 무도회 드레스와 금빛 망토", skillDesc: "금 이음: 4초에 걸쳐 체력 8% 회복 + 보호막 15%", dropOnly: true, rigUpgrade: true }, { id: "body_doll_l", name: "황제의 망토", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ① 꼭두각시 황제", rigVariant: "l", stats: { hp: 2280, dps: 110, range: 0, speed: 10 }, look: "금실로 수놓은 검은 망토", skillDesc: "충성 서약: 8초간 아군·꼭두각시 피해 +60%, 꼭두각시 시간 +3초", dropOnly: true, rigUpgrade: true }, { id: "body_doll_m", name: "톱니 드레스", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ② 태엽 시계탑의 마녀", rigVariant: "m", stats: { hp: 2540, dps: 100, range: 0, speed: 10 }, look: "톱니바퀴가 돌아가는 드레스", skillDesc: "시간 되감기: 3초 전 체력으로 되돌림 + 팔 스킬 쿨다운 초기화", dropOnly: true, rigUpgrade: true }, { id: "body_architect", name: "작업 조끼·비계", faction: "철거의 설계자 (무너진 보금자리)", cost: 450, src: "assets/sprites/rig/architect/torso.png", animType: "pivot", stats: { hp: 1700, dps: 50, range: 0, speed: 5 }, skillDesc: "강제 재건: 앞에 철골 바리케이드 6초 — 적 진격을 막고 무너지며 피해" }, { id: "body_architect_up", name: "설계도 장갑 조끼", faction: "철거의 설계자 (무너진 보금자리)", cost: 1e3, src: "assets/sprites/rig/architect/torso_up.png", animType: "pivot", stats: { hp: 2100, dps: 80, range: 0, speed: 5 }, skillDesc: "강제 재건 (강화 조끼: 어깨 설계도 통)", rigUpgrade: true }, { id: "body_architect_a", name: "형광 안전 조끼", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ① 현장 반장", rigVariant: "a", stats: { hp: 2690, dps: 60, range: 0, speed: 5 }, look: "형광 주황 안전 조끼", skillDesc: "안전 펜스: 앞에 펜스 벽 5초 + 보호막 20%", cost: 1050, rigUpgrade: true }, { id: "body_architect_b", name: "다이너마이트 조끼", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ② 폭파 기술자", rigVariant: "b", stats: { hp: 1940, dps: 90, range: 0, speed: 5 }, look: "다이너마이트를 꽂은 조끼", skillDesc: "발파 준비: 6초 피해 +30%, 끝날 때 둘레 폭발", cost: 1050, rigUpgrade: true }, { id: "body_architect_c", name: "크레인 조종복", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ③ 크레인 기사", rigVariant: "c", stats: { hp: 1980, dps: 80, range: 0, speed: 5 }, look: "갈고리 줄을 감은 조종복", skillDesc: "훅 끌어올리기: 가장 먼 적 3명을 끌어와 1.5초 기절", cost: 1050, rigUpgrade: true }, { id: "body_architect_d", name: "설계도 망토", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ④ 측량 설계사", rigVariant: "d", stats: { hp: 2040, dps: 80, range: 0, speed: 5 }, look: "푸른 설계도로 지은 망토", skillDesc: "도면 투영: 앞 적 6초 표식 (받는 피해 +25%)", cost: 1050, rigUpgrade: true }, { id: "body_architect_u", name: "불도저 차체", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ① 불도저 장갑", rigVariant: "u", stats: { hp: 3090, dps: 70, range: 0, speed: 5 }, look: "두꺼운 노랑·주황 차체 갑옷", skillDesc: "삽날 방패: 6초 받는 피해 -50%, 투사체 막음", dropOnly: true, rigUpgrade: true }, { id: "body_architect_v", name: "평형추 코어", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ② 타워크레인 거신", rigVariant: "v", stats: { hp: 2270, dps: 90, range: 0, speed: 5 }, look: "등에 거대한 평형추", skillDesc: "평형추 낙하: 거대 평형추 — 큰 범위 피해 + 2초 기절", dropOnly: true, rigUpgrade: true }, { id: "body_architect_w", name: "유압 펌프 몸통", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ③ 유압 해체 집게", rigVariant: "w", stats: { hp: 2230, dps: 100, range: 0, speed: 5 }, look: "펌프가 끓는 몸통 갑옷", skillDesc: "과압: 8초 공격 속도 +40%", dropOnly: true, rigUpgrade: true }, { id: "body_architect_l", name: "비계 날개 망토", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ① 대재건의 건축왕", rigVariant: "l", stats: { hp: 2800, dps: 100, range: 0, speed: 5 }, look: "등에 황금 비계 날개", skillDesc: "설계 수정: 8초 받는 피해 -30%, 진격 +20%", dropOnly: true, rigUpgrade: true }, { id: "body_architect_m", name: "철거 엔진", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ② 종말의 해체 거신", rigVariant: "m", stats: { hp: 2520, dps: 110, range: 0, speed: 5 }, look: "불을 뿜는 철거 엔진", skillDesc: "엔진 과열: 6초 피해 +50%, 끝날 때 둘레 폭발", dropOnly: true, rigUpgrade: true }, { id: "body_broadcaster", name: "파형 롱코트", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 450, src: "assets/sprites/rig/broadcaster/torso.png", animType: "pivot", stats: { hp: 1300, dps: 60, range: 0, speed: 10 }, skillDesc: "정적의 장막: 앞에 분홍 반구 6초 — 안의 적 침묵 + 투사체 막음" }, { id: "body_broadcaster_up", name: "스피커 코트", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 1e3, src: "assets/sprites/rig/broadcaster/torso_up.png", animType: "pivot", stats: { hp: 1700, dps: 90, range: 0, speed: 10 }, skillDesc: "정적의 장막 (강화 코트: 가슴 스피커)", rigUpgrade: true }, { id: "body_broadcaster_a", name: "앰프 배낭", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ① 거리 버스커", rigVariant: "a", stats: { hp: 1870, dps: 80, range: 0, speed: 10 }, look: "등에 멘 작은 기타 앰프", skillDesc: "볼륨 업: 6초 피해 +30%, 스킬 쿨다운 1.5배 빨리", cost: 1050, rigUpgrade: true }, { id: "body_broadcaster_b", name: "턴테이블 조끼", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ② 해적 방송 DJ", rigVariant: "b", stats: { hp: 1530, dps: 100, range: 0, speed: 10 }, look: "가슴에 턴테이블", skillDesc: "스크래치: 앞 적 4초 약화 (주는 피해 -40%)", cost: 1050, rigUpgrade: true }, { id: "body_broadcaster_c", name: "송신기 배낭", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ③ 전파 탐지 기사", rigVariant: "c", stats: { hp: 1560, dps: 90, range: 0, speed: 10 }, look: "안테나 꽂힌 송신기 배낭", skillDesc: "위치 추적: 가장 강한 적 3명 8초 표식 (받는 피해 +30%)", cost: 1050, rigUpgrade: true }, { id: "body_broadcaster_d", name: "피켓 갑옷", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ④ 확성기 시위대", rigVariant: "d", stats: { hp: 2130, dps: 70, range: 0, speed: 10 }, look: "피켓 판을 겹친 갑옷", skillDesc: "피켓 방벽: 앞에 벽 5초 + 투사체 막음", cost: 1050, rigUpgrade: true }, { id: "body_broadcaster_u", name: "진공관 코트", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ① 심야 라디오의 유령", rigVariant: "u", stats: { hp: 1950, dps: 100, range: 0, speed: 10 }, look: "진공관이 빛나는 코트", skillDesc: "잡음 장막: 6초 받는 피해 -40%, 때린 적 1초 기절", dropOnly: true, rigUpgrade: true }, { id: "body_broadcaster_v", name: "스피커 탑", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ② 거대 스피커 탑", rigVariant: "v", stats: { hp: 2440, dps: 80, range: 0, speed: 10 }, look: "등에 짊어진 스피커 탑", skillDesc: "음파 방벽: 6초 투사체 막음 + 받는 피해 -30%", dropOnly: true, rigUpgrade: true }, { id: "body_broadcaster_w", name: "서버 코트", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ③ 전파 해커", rigVariant: "w", stats: { hp: 1800, dps: 100, range: 0, speed: 10 }, look: "서버 불빛이 깜빡이는 코트", skillDesc: "방화벽: 5초 보호막 30%", dropOnly: true, rigUpgrade: true }, { id: "body_broadcaster_l", name: "무대 코트", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ① 최후의 생방송", rigVariant: "l", stats: { hp: 2430, dps: 100, range: 0, speed: 10 }, look: "금빛 술 장식 무대 코트", skillDesc: "스포트라이트: 가장 강한 적 6초 표식 +50% + 1초 기절", dropOnly: true, rigUpgrade: true }, { id: "body_broadcaster_m", name: "무음 망토", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ② 정적의 여제", rigVariant: "m", stats: { hp: 2760, dps: 90, range: 0, speed: 10 }, look: "빛을 삼키는 검은 망토", skillDesc: "진공 장막: 6초 장막 — 투사체 막음 + 안 적 침묵·감속", dropOnly: true, rigUpgrade: true }], arm: [{ id: "none", name: "[파츠제거]", faction: "해제", cost: 0, src: "", rightSrc: "", leftSrc: "", animType: "pivot", stats: { hp: 0, dps: 0, range: 0, speed: 0 } }, { id: "arm_red_robot", name: "기본 팔", faction: "거대로봇 (메카닉)", cost: 0, src: "assets/sprites/parts/robot/red_arm_r.png", rightSrc: "assets/sprites/parts/robot/red_arm_l.png", leftSrc: "assets/sprites/parts/robot/red_arm_r.png", animType: "pivot", stats: { hp: 400, dps: 520, range: 170, speed: 10 }, skillDesc: "양팔 더블 블레이드 고속 연타 참격 및 범위 공격", attackType: "melee", live2dStyle: { background: "linear-gradient(180deg, #ff0055, #330011)", borderColor: "#ff0055" }, pixelStyle: { background: "#ff0055", borderColor: "#550011", boxShadow: "inset -4px -4px 0 #aa0033, 0 0 12px rgba(255, 0, 85, 0.8)" } }, { id: "arm_chimera", name: "플라즈마 커터 팔", faction: "합성괴인 (키메라)", cost: 0, stats: { hp: 300, dps: 200, range: 150, speed: 10 }, skillDesc: "단일 대상 고속 참격 (공격 모션 시 전방 클로 이펙트 생성)", attackType: "melee", live2dStyle: { background: "linear-gradient(180deg, #ff0055, #330011)", borderColor: "#ff0055" }, pixelStyle: { background: "#ff0055", borderColor: "#550011", boxShadow: "inset -4px -4px 0 #aa0033, 0 0 12px rgba(255, 0, 85, 0.8)" } }, { id: "arm_mech_laser", name: "레이저 포대", faction: "거대로봇 (메카닉)", cost: 500, src: "assets/sprites/parts/robot/arm_laser_r.png", rightSrc: "assets/sprites/parts/robot/arm_laser_r.png", leftSrc: "assets/sprites/parts/robot/red_arm_r.png", rightPivot: { pivotX: 22, pivotY: 18, offsetX: 13, offsetY: 2, renderWidth: 44, renderHeight: 79 }, animType: "pivot", stats: { hp: 200, dps: 350, range: 300, speed: 0 }, skillDesc: "단일 보스급 영웅 타겟 방어력 관통 지속 레이저 파동 딜링", attackType: "laser", live2dStyle: { background: "linear-gradient(180deg, #00ccff, #002244)", borderColor: "#00ccff" }, pixelStyle: { background: "#00ccff", borderColor: "#003366", boxShadow: "inset -4px -4px 0 #006699, 0 0 15px rgba(0, 204, 255, 0.8)" } }, { id: "arm_mech_missile", name: "미사일 포드", faction: "거대로봇 (메카닉)", cost: 650, stats: { hp: 250, dps: 280, range: 340, speed: -5 }, skillDesc: "적 쫄몹 웨이브를 지우기 위한 광역 폭발형 유도 미사일 동시 3발 사출", attackType: "missile", live2dStyle: { background: "linear-gradient(180deg, #ffcc00, #332200)", borderColor: "#ffcc00" }, pixelStyle: { background: "#ffcc00", borderColor: "#554400", boxShadow: "inset -4px -4px 0 #aa8800, 0 0 15px rgba(255, 204, 0, 0.8)" } }, { id: "arm_hero_wave", name: "세뇌 파동 지팡이", faction: "타락 히어로 (세뇌)", cost: 850, stats: { hp: 400, dps: 300, range: 300, speed: 15 }, skillDesc: "전방 광역 어둠 파동 방출 및 피격 적군 속도 50% 감속 CC", attackType: "wave", live2dStyle: { background: "linear-gradient(180deg, #9900ff, #220033)", borderColor: "#9900ff" }, pixelStyle: { background: "#9900ff", borderColor: "#330055", boxShadow: "inset -4px -4px 0 #6600aa, 0 0 15px rgba(153, 0, 255, 0.8)" } }, { id: "arm_mutant", name: "산성 발톱 팔", faction: "거대괴수 (돌연변이)", cost: 450, src: "assets/sprites/rig/kaiju/armF.png", rightSrc: "assets/sprites/rig/kaiju/armF.png", leftSrc: "assets/sprites/rig/kaiju/armF.png", animType: "pivot", stats: { hp: 500, dps: 380, range: 160, speed: 0 }, attackType: "melee", skillDesc: "산성 이빨: 물어뜯은 적과 거점을 산성으로 부식시켜 몇 초간 지속 피해 (거점 2배)" }, { id: "arm_mech_a", name: "레일건", faction: "거대로봇 (메카닉)", set: "A 포격 사령부", rigVariant: "a", cost: 900, stats: { hp: 250, dps: 380, range: 360, speed: -5 }, attackType: "rail", look: "긴 포신, 청록 전자기 코일", skillDesc: "기본 공격 레일건(일직선 관통, 첫 적 뒤로 감쇠) · 스킬 1 충전 레일 사격 (9초): 1초 충전 뒤 전장 끝까지 관통 큰 피해" }, { id: "arm_mech_b", name: "파일 벙커", faction: "거대로봇 (메카닉)", set: "B 돌격 강습대", rigVariant: "b", cost: 900, stats: { hp: 450, dps: 520, range: 170, speed: 0 }, attackType: "melee", look: "거대한 말뚝 박는 팔", skillDesc: "기본 공격 말뚝 찌르기 · 스킬 1 파일 벙커 관통 (9초): 한 적에 큰 피해 + 1.5초 기절 (거점 2배)" }, { id: "arm_kaiju_a", name: "분쇄 집게", faction: "거대괴수 (돌연변이)", set: "A 가시 갑각", rigVariant: "a", cost: 900, stats: { hp: 650, dps: 440, range: 160, speed: 0 }, attackType: "melee", look: "게 집게 같은 거대한 집게발", skillDesc: "스킬 1 지면 내려찍기 (9초): 앞쪽 충격파 — 피해 + 0.8초 기절" }, { id: "arm_kaiju_b", name: "산성 침 촉수", faction: "거대괴수 (돌연변이)", set: "B 독안개", rigVariant: "b", cost: 900, stats: { hp: 450, dps: 380, range: 320, speed: 0 }, attackType: "spit", look: "끝에 독샘 달린 촉수 팔", skillDesc: "기본 공격 산성 침(포물선, 맞은 자리 작은 산성 웅덩이) · 스킬 1 산성 침 3연발 (8초)" }, { id: "arm_hero_a", name: "타락 대검", faction: "타락 히어로 (세뇌)", set: "A 타락 기사", rigVariant: "a", cost: 900, stats: { hp: 600, dps: 480, range: 200, speed: 10 }, attackType: "melee", look: "넓은 검은 대검", skillDesc: "스킬 1 회전 베기 (8초): 제자리 3회전, 둘레 적 모두 피해" }, { id: "arm_hero_b", name: "암흑 구체 지팡이", faction: "타락 히어로 (세뇌)", set: "B 그림자 마도사", rigVariant: "b", cost: 900, stats: { hp: 350, dps: 340, range: 320, speed: 15 }, attackType: "orb", look: "끝에 검은 구체가 뜬 지팡이", skillDesc: "기본 공격 암흑 구체(따라가 폭발, 작은 범위) · 스킬 1 블랙홀 (10초): 3초간 적을 한곳으로 빨아들이며 피해" }, { id: "arm_chimera_a", name: "거대 해머 팔", faction: "합성괴인 (키메라)", set: "A 광폭 실험체", rigVariant: "a", cost: 900, stats: { hp: 500, dps: 400, range: 160, speed: 0 }, attackType: "melee", look: "쇠망치가 된 팔", skillDesc: "스킬 1 대지 강타 (9초): 크게 내리쳐 넓은 충격파 (거점 1.5배)" }, { id: "arm_chimera_b", name: "산탄 개조 팔", faction: "합성괴인 (키메라)", set: "B 조직 사령관", rigVariant: "b", cost: 900, stats: { hp: 350, dps: 360, range: 240, speed: 10 }, attackType: "shotgun", look: "팔에 박은 산탄총", skillDesc: "기본 공격 산탄(가까운 부채꼴 여러 적) · 스킬 1 화염 방사 (9초): 3초간 앞쪽 화염 지속 피해" }, { id: "arm_diver", name: "고압 방수포", faction: "심연의 길잡이 (심해)", cost: 500, src: "assets/sprites/rig/diver/armF.png", animType: "pivot", stats: { hp: 350, dps: 430, range: 250, speed: 0 }, attackType: "water", skillDesc: "고압 방수포: 앞의 적을 꿰뚫는 물줄기 · 앵커 견인" }, { id: "arm_diver_up", name: "심해 방수포·앵커", faction: "심연의 길잡이 (심해)", cost: 1100, src: "assets/sprites/rig/diver/armF_up.png", animType: "pivot", stats: { hp: 450, dps: 480, range: 280, speed: 0 }, attackType: "water", rigUpgrade: true, skillDesc: "더 긴 강화 방수포 · 앵커 견인" }, { id: "arm_saint", name: "봉합 주사기", faction: "봉합 성녀 (뒤틀린 구원)", cost: 500, src: "assets/sprites/rig/saint/armF.png", animType: "pivot", stats: { hp: 300, dps: 430, range: 230, speed: 0 }, attackType: "needle", skillDesc: "봉합 주사: 바늘이 꽂힌 적에 봉합 표식 · 3연발" }, { id: "arm_saint_up", name: "이중 주사기·집게", faction: "봉합 성녀 (뒤틀린 구원)", cost: 1100, src: "assets/sprites/rig/saint/armF_up.png", animType: "pivot", stats: { hp: 400, dps: 520, range: 260, speed: 0 }, attackType: "needle", rigUpgrade: true, skillDesc: "이중 주사기 · 봉합 주사 3연발" }, { id: "arm_frost", name: "얼음 부채", faction: "서리의 무희 (얼어붙은 안식)", cost: 500, src: "assets/sprites/rig/frost/armF.png", animType: "pivot", stats: { hp: 300, dps: 420, range: 270, speed: 0 }, attackType: "frost", skillDesc: "서리 부채: 얼음 칼날로 냉기 → 빙결 · 초승달 참격" }, { id: "arm_frost_up", name: "얼음 칼날 부채", faction: "서리의 무희 (얼어붙은 안식)", cost: 1100, src: "assets/sprites/rig/frost/armF_up.png", animType: "pivot", stats: { hp: 400, dps: 510, range: 300, speed: 0 }, attackType: "frost", rigUpgrade: true, skillDesc: "큰 얼음 칼날 부채 · 초승달 참격" }, { id: "arm_doll", name: "재단 가위", faction: "뒤틀린 인형사 (버려진 가족)", cost: 500, src: "assets/sprites/rig/doll/armF.png", animType: "pivot", stats: { hp: 400, dps: 430, range: 190, speed: 0 }, attackType: "scissors", skillDesc: "가위 참격: 두 번 자름, 방어 일부 무시 · X자" }, { id: "arm_doll_up", name: "가위 집게·대포 팔", faction: "뒤틀린 인형사 (버려진 가족)", cost: 1100, src: "assets/sprites/rig/doll/armF_up.png", animType: "pivot", stats: { hp: 500, dps: 520, range: 200, speed: 0 }, attackType: "scissors", rigUpgrade: true, skillDesc: "가위 칼날 집게 · 가위 참격 X자" }, { id: "arm_kaiju_u", name: "대지 파쇄 앞발", faction: "거대괴수 (돌연변이)", set: "유니크 ① 원시의 군주", rigVariant: "u", stats: { hp: 800, dps: 500, range: 170, speed: 0 }, look: "바위 같은 큰 앞발, 발톱", skillDesc: "기본 공격 땅울림 (뒤 적까지) · 포식: 보통 적을 한입에, 엘리트·보스는 큰 피해 + 체력 10%", dropOnly: true, attackType: "kit" }, { id: "arm_kaiju_c", name: "흑요석 발톱", faction: "거대괴수 (돌연변이)", set: "레어 ③ 화산 등딱지", rigVariant: "c", stats: { hp: 500, dps: 470, range: 225, speed: 0 }, look: "검게 빛나는 흑요석 발톱", skillDesc: "용암 할퀴기: 3번 할퀴기 — 3초 화상", cost: 900 }, { id: "arm_kaiju_d", name: "덫 발톱", faction: "거대괴수 (돌연변이)", set: "레어 ④ 늪지 포식자", rigVariant: "d", stats: { hp: 690, dps: 350, range: 225, speed: 0 }, look: "갈고리처럼 휜 긴 발톱", skillDesc: "물어 끌기: 사거리 안 가장 먼 적을 끌어와 물기 (큰 피해)", cost: 900 }, { id: "arm_kaiju_v", name: "수정 송곳 앞발", faction: "거대괴수 (돌연변이)", set: "유니크 ② 수정 거수", rigVariant: "v", stats: { hp: 630, dps: 470, range: 225, speed: 0 }, look: "발톱 끝이 수정 송곳", skillDesc: "수정 창 투척: 수정 창 3개 — 떨어진 자리 1초 속박", dropOnly: true }, { id: "arm_kaiju_w", name: "해룡 앞발", faction: "거대괴수 (돌연변이)", set: "유니크 ③ 폭풍 해룡", rigVariant: "w", stats: { hp: 580, dps: 470, range: 230, speed: 0 }, look: "물갈퀴 달린 앞발", skillDesc: "소용돌이: 3초간 적을 가운데로 모으며 초당 피해", dropOnly: true }, { id: "arm_kaiju_l", name: "대지 붕괴 앞발", faction: "거대괴수 (돌연변이)", set: "레전더리 ① 종말의 거신", rigVariant: "l", stats: { hp: 890, dps: 450, range: 225, speed: 0 }, look: "용암이 흐르는 거대한 앞발", skillDesc: "기본 공격 균열 강타 (뒤 적까지 + 감속) · 대지 뒤집기: 1.5초 기절 + 큰 피해", dropOnly: true, attackType: "kit" }, { id: "arm_kaiju_m", name: "용 발톱", faction: "거대괴수 (돌연변이)", set: "레전더리 ② 태고의 용왕", rigVariant: "m", stats: { hp: 640, dps: 610, range: 225, speed: 0 }, look: "금빛 비늘 덮인 세 갈래 발톱", skillDesc: "기본 공격 용 발톱 3연 · 용린 비: 비늘 20개 — 방어 -20% 5초", dropOnly: true, attackType: "kit" }, { id: "arm_chimera_u", name: "뱀 머리 팔", faction: "합성괴인 (키메라)", set: "유니크 ① 완전체 키메라", rigVariant: "u", stats: { hp: 500, dps: 480, range: 190, speed: 0 }, look: "팔 끝이 커다란 뱀 머리", skillDesc: "기본 공격 독니 (독) · 독사 연타: 5번 물기, 마지막에 1초 기절", dropOnly: true, attackType: "kit" }, { id: "arm_chimera_c", name: "독침 앞발", faction: "합성괴인 (키메라)", set: "레어 ③ 거미 실험체", rigVariant: "c", stats: { hp: 390, dps: 380, range: 230, speed: 5 }, look: "보라 독이 맺힌 긴 독침", skillDesc: "독침 연사: 독침 5발 — 4초 독", cost: 900 }, { id: "arm_chimera_d", name: "음파 발톱", faction: "합성괴인 (키메라)", set: "레어 ④ 박쥐 음파 연구체", rigVariant: "d", stats: { hp: 430, dps: 380, range: 185, speed: 5 }, look: "팔에 작은 스피커 창살, 긴 발톱", skillDesc: "음파 할퀴기: 음파 칼날 3줄 관통", cost: 900 }, { id: "arm_chimera_v", name: "낫 칼날 팔", faction: "합성괴인 (키메라)", set: "유니크 ② 사마귀 칼날 괴인", rigVariant: "v", stats: { hp: 440, dps: 500, range: 185, speed: 5 }, look: "주먹 대신 커다란 은빛 낫", skillDesc: "회전 낫: 부메랑처럼 갔다 돌아옴 — 갈 때·올 때 피해", dropOnly: true }, { id: "arm_chimera_w", name: "톱니 이빨 팔", faction: "합성괴인 (키메라)", set: "유니크 ③ 심해 상어 괴인", rigVariant: "w", stats: { hp: 460, dps: 460, range: 185, speed: 5 }, look: "상어 이빨 톱니 건틀릿", skillDesc: "톱니 물기: 3번 물기 — 5초 방어 -30%", dropOnly: true }, { id: "arm_chimera_l", name: "지휘 건틀릿", faction: "합성괴인 (키메라)", set: "레전더리 ① 키메라 군단 총수", rigVariant: "l", stats: { hp: 610, dps: 470, range: 185, speed: 5 }, look: "무거운 금빛 지휘 건틀릿", skillDesc: "기본 공격 지휘 강타 (맞은 적 3초 받는 피해 +25%) · 포위 섬멸: 졸개가 강한 적에게 몰려듦", dropOnly: true, attackType: "kit" }, { id: "arm_chimera_m", name: "변이 발톱", faction: "합성괴인 (키메라)", set: "레전더리 ② 만수의 왕", rigVariant: "m", stats: { hp: 550, dps: 490, range: 185, speed: 5 }, look: "금빛 문양이 빛나는 거대한 짐승 팔", skillDesc: "기본 공격 변이 발톱 (화상·독·감속·짧은 기절 중 하나) · 영혼 독수리 3마리", dropOnly: true, attackType: "kit" }, { id: "arm_mech_u", name: "로켓 펀치 건틀릿", faction: "거대로봇 (메카닉)", set: "유니크 ① 천둥 거신", rigVariant: "u", stats: { hp: 400, dps: 540, range: 310, speed: 0 }, look: "팔꿈치 추진기가 달린 큰 주먹", skillDesc: "기본 공격 연쇄 번개 (가까운 적 2명에게 튐, 60%) · 로켓 펀치: 일직선을 꿰뚫고 되돌아옴", dropOnly: true, attackType: "kit", rigArm: "fist" }, { id: "arm_mech_c", name: "유압 드릴 팔", faction: "거대로봇 (메카닉)", set: "레어 ③ 공병 중장비", rigVariant: "c", stats: { hp: 440, dps: 380, range: 230, speed: 0 }, look: "팔 끝 거대 회전 드릴", skillDesc: "드릴 관통: 가장 가까운 적을 6번 갈아냄 (방어 무시), 마지막에 밀침", cost: 900, rigArm: "fist" }, { id: "arm_mech_d", name: "장거리 저격포", faction: "거대로봇 (메카닉)", set: "레어 ④ 정찰 저격대", rigVariant: "d", stats: { hp: 320, dps: 450, range: 340, speed: 0 }, look: "아주 긴 저격포 포신", skillDesc: "관통 저격: 사거리 끝까지 꿰뚫는 한 발, 엘리트·보스 피해 2배", cost: 900, rigArm: "cannon", shotFx: { hue: 35, speed: 1900, size: 120, flash: 82, hitVfx: { layers: [{ type: "sprite", sheet: "fire_burst", at: 0, dur: 0.32, size: 90, glow: 1.1, hue: 20 }] } } }, { id: "arm_mech_v", name: "플라즈마 방사 팔", faction: "거대로봇 (메카닉)", set: "유니크 ② 플라즈마 정화대", rigVariant: "v", stats: { hp: 400, dps: 520, range: 310, speed: 0 }, look: "청백 빛 고리가 감긴 방사기 팔", skillDesc: "플라즈마 고리: 도는 고리가 앞으로 날아가며 지나는 적을 여러 번", dropOnly: true, rigArm: "cannon", shotFx: { hue: 35, speed: 1900, size: 120, flash: 82, hitVfx: { layers: [{ type: "sprite", sheet: "fire_burst", at: 0, dur: 0.32, size: 90, glow: 1.1, hue: 20 }] } } }, { id: "arm_mech_w", name: "방패 팔", faction: "거대로봇 (메카닉)", set: "유니크 ③ 방주 수호기", rigVariant: "w", stats: { hp: 500, dps: 440, range: 230, speed: 0 }, look: "팔에 붙은 커다란 흰·금 방패", skillDesc: "방패 돌진: 짧게 돌진 — 앞 적 크게 밀침 + 1초 기절", dropOnly: true, rigArm: "fist" }, { id: "arm_mech_l", name: "쌍열 가속포", faction: "거대로봇 (메카닉)", set: "레전더리 ① 기신 아포칼립스", rigVariant: "l", stats: { hp: 410, dps: 670, range: 310, speed: 0 }, look: "포신 두 개가 나란한 검붉은 가속포", skillDesc: "기본 공격 쌍열 포격 (두 발, 작은 범위 폭발) · 가속포 난사: 1.5초 동안 포탄 12발", dropOnly: true, attackType: "kit", rigArm: "cannon" }, { id: "arm_mech_m", name: "광자 블레이드", faction: "거대로봇 (메카닉)", set: "레전더리 ② 성간 방랑자", rigVariant: "m", stats: { hp: 430, dps: 610, range: 230, speed: 0 }, look: "팔 끝에서 뻗은 청록 빛 칼날", skillDesc: "기본 공격 광자 베기 (중거리 호, 둘레까지) · 차원 절단: 일직선 베기 → 1초 뒤 같은 줄 두 번째 베기", dropOnly: true, attackType: "kit", rigArm: "fist" }, { id: "arm_hero_u", name: "군주의 어둠 창", faction: "타락 히어로 (세뇌)", set: "유니크 ① 어둠의 군주", rigVariant: "u", stats: { hp: 450, dps: 480, range: 300, speed: 10 }, look: "검보라 긴 창", skillDesc: "기본 공격 어둠 창 던지기 (관통, 짧은 경직) · 창의 비: 넓은 자리에 창 5자루 — 피해 + 1.5초 속박", dropOnly: true, attackType: "kit" }, { id: "arm_hero_c", name: "연발 석궁", faction: "타락 히어로 (세뇌)", set: "레어 ③ 사냥꾼 결사", rigVariant: "c", stats: { hp: 440, dps: 410, range: 350, speed: 12 }, look: "은빛 연발 석궁", skillDesc: "기본 공격 석궁 볼트 · 연사 볼트: 볼트 6발을 가까운 적들에게 나눠 쏨", cost: 900, shotFx: { hue: 120, speed: 1700, size: 100, flash: 56, hitVfx: { layers: [{ type: "sprite", sheet: "needle_crimson", at: 0, dur: 0.22, size: 70, glow: 1.1, hue: 120, frameRange: [2, 4] }] } }, rigAttack: "attack_shoot" }, { id: "arm_hero_d", name: "기사단장 장검", faction: "타락 히어로 (세뇌)", set: "레어 ④ 몰락한 기사단장", rigVariant: "d", stats: { hp: 590, dps: 350, range: 230, speed: 12 }, look: "곧고 긴 기사 장검", skillDesc: "찌르기 돌파: 짧게 돌진하며 찌르기 — 관통 + 1초 기절", cost: 900 }, { id: "arm_hero_v", name: "예언의 지팡이", faction: "타락 히어로 (세뇌)", set: "유니크 ② 공허의 예언자", rigVariant: "v", stats: { hp: 550, dps: 470, range: 230, speed: 12 }, look: "별이 박힌 긴 지팡이", skillDesc: "혜성 소환: 혜성이 떨어짐 — 큰 범위 + 2초 불타는 자리", dropOnly: true }, { id: "arm_hero_w", name: "영혼 낫", faction: "타락 히어로 (세뇌)", set: "유니크 ③ 심연 소환사", rigVariant: "w", stats: { hp: 490, dps: 540, range: 230, speed: 12 }, look: "보라 빛 날의 큰 낫", skillDesc: "낫 휘두르기: 반원 크게 — 피해 + 3초 감속", dropOnly: true }, { id: "arm_hero_l", name: "마검", faction: "타락 히어로 (세뇌)", set: "레전더리 ① 마왕", rigVariant: "l", stats: { hp: 560, dps: 610, range: 300, speed: 12 }, look: "진홍 빛이 흐르는 검은 마검", skillDesc: "기본 공격 마검 참격 (관통 반달) · 마검 연무: 앞 적들 사이를 오가며 5번 베기", dropOnly: true, attackType: "kit" }, { id: "arm_hero_m", name: "별빛 오브", faction: "타락 히어로 (세뇌)", set: "레전더리 ② 별을 먹는 자", rigVariant: "m", stats: { hp: 570, dps: 530, range: 350, speed: 12 }, look: "손 위에 떠 있는 별빛 구슬", skillDesc: "기본 공격 별빛 구슬 (원거리 유도, 작은 폭발) · 유성 사슬: 별빛이 적 6명을 튀며 피해 + 0.5초 기절", dropOnly: true, attackType: "kit" }, { id: "arm_frost_a", name: "얼음 쌍검", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ① 설원 검무", rigVariant: "a", stats: { hp: 500, dps: 560, range: 170, speed: 0 }, look: "양손 얼음 단검", skillDesc: "기본 공격 얼음 쌍검 2연타 (냉기) · 빙창 찌르기: 앞으로 파고드는 관통 찌르기, 얼어 있으면 깨져 2배", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_frost_b", name: "우박 지팡이", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ② 눈보라 마녀", rigVariant: "b", stats: { hp: 400, dps: 480, range: 320, speed: 0 }, look: "끝에 얼음 결정이 도는 지팡이", skillDesc: "우박 낙하: 앞쪽 넓은 자리에 우박 3번 — 피해 + 냉기 (거점에도)", cost: 1150, rigUpgrade: true, attackType: "frost" }, { id: "arm_frost_u", name: "얼음 왕홀", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ① 얼음 여왕", rigVariant: "u", stats: { hp: 500, dps: 580, range: 320, speed: 0 }, look: "끝에 큰 얼음 결정이 박힌 왕홀", skillDesc: "기본 공격 얼음 기둥 (맞힌 적 발밑에서 솟음, 냉기) · 얼음 가시 길: 땅을 따라 얼음 가시가 줄지어 솟음 — 관통, 냉기 3", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_frost_c", name: "빛띠 부채", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ③ 오로라 가희", rigVariant: "c", stats: { hp: 450, dps: 520, range: 245, speed: 0 }, look: "빛띠가 흘러나오는 부채", skillDesc: "빛띠 날리기: 휘어 날아가는 빛띠 3줄 관통", cost: 1150, rigUpgrade: true, attackType: "frost" }, { id: "arm_frost_d", name: "얼음 송곳니 단검", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ④ 서리 늑대 사냥꾼", rigVariant: "d", stats: { hp: 430, dps: 550, range: 245, speed: 0 }, look: "늑대 송곳니 모양 얼음 단검", skillDesc: "덮치기: 앞으로 뛰어들어 2초 기절 + 냉기 3", cost: 1150, rigUpgrade: true, attackType: "frost" }, { id: "arm_frost_v", name: "빙하 지팡이", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ② 빙하 거인 소환사", rigVariant: "v", stats: { hp: 650, dps: 510, range: 245, speed: 0 }, look: "빙하 덩어리가 달린 지팡이", skillDesc: "빙하 낙석: 거대 빙하 덩어리 — 넓은 범위 + 냉기 3", dropOnly: true, rigUpgrade: true, attackType: "frost" }, { id: "arm_frost_w", name: "깃털 칼날 부채", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ③ 밤의 백조", rigVariant: "w", stats: { hp: 470, dps: 690, range: 245, speed: 0 }, look: "깃털 칼날이 달린 부채", skillDesc: "백조 회전: 회전하며 앞으로 미끄러져 지나간 적 베기 + 냉기 2", dropOnly: true, rigUpgrade: true, attackType: "frost" }, { id: "arm_frost_l", name: "눈꽃 왕홀", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ① 영원한 겨울의 여제", rigVariant: "l", stats: { hp: 540, dps: 680, range: 335, speed: 0 }, look: "눈꽃 결정이 도는 왕홀", skillDesc: "기본 공격 눈꽃 결정 (맞은 자리 눈꽃 폭발, 범위 냉기) · 얼음 별: 도는 얼음 별이 날아가 냉기 3 + 끝에서 폭발", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_frost_m", name: "쌍월 검", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ② 달빛 검희", rigVariant: "m", stats: { hp: 530, dps: 780, range: 245, speed: 0 }, look: "초승달 모양 쌍검", skillDesc: "기본 공격 쌍월 베기 (X자 2연, 냉기) · 월광 일섬: 앞으로 베고 지나감 → 1초 뒤 달빛 폭발", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_diver_a", name: "어뢰 발사관", faction: "심연의 길잡이 (심해)", set: "레어 ① 심해 잠수정", rigVariant: "a", stats: { hp: 400, dps: 470, range: 330, speed: 0 }, look: "팔에 달린 3연장 어뢰관", skillDesc: "기본 공격 어뢰 (첫 적에서 작은 폭발) · 어뢰 일제 발사: 어뢰 3발이 서로 다른 적에게", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_diver_b", name: "사슬 앵커", faction: "심연의 길잡이 (심해)", set: "레어 ② 심해 등불지기", rigVariant: "b", stats: { hp: 600, dps: 460, range: 250, speed: 0 }, look: "굵은 사슬에 매단 큰 앵커", skillDesc: "사슬 휘두르기: 앞쪽 반원을 크게 휩쓸어 피해 + 앞으로 끌어옴", cost: 1150, rigUpgrade: true, attackType: "water" }, { id: "arm_diver_u", name: "고래잡이 작살포", faction: "심연의 길잡이 (심해)", set: "유니크 ① 유령선 선장", rigVariant: "u", stats: { hp: 550, dps: 540, range: 330, speed: 0 }, look: "팔에 얹은 큰 작살포, 감긴 밧줄", skillDesc: "기본 공격 작살 (관통) · 연쇄 작살: 작살 하나가 적 5명을 꿰어 한꺼번에 끌어옴", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_diver_c", name: "산호 창", faction: "심연의 길잡이 (심해)", set: "레어 ③ 산호 수호자", rigVariant: "c", stats: { hp: 630, dps: 400, range: 290, speed: 0 }, look: "산호 가시가 돋은 창", skillDesc: "산호 가시 찌르기: 산호 가시 3줄기 — 2초 속박", cost: 1150, rigUpgrade: true, attackType: "water" }, { id: "arm_diver_d", name: "전기 촉수 팔", faction: "심연의 길잡이 (심해)", set: "레어 ④ 해파리 발광체", rigVariant: "d", stats: { hp: 500, dps: 470, range: 290, speed: 0 }, look: "전기가 흐르는 촉수 팔", skillDesc: "촉수 채찍: 3번 넓게 휘둘러 감전 (0.3초 기절)", cost: 1150, rigUpgrade: true, attackType: "water" }, { id: "arm_diver_v", name: "증기 망치 팔", faction: "심연의 길잡이 (심해)", set: "유니크 ② 열수구 탐사대", rigVariant: "v", stats: { hp: 520, dps: 610, range: 290, speed: 0 }, look: "증기 피스톤 망치 팔", skillDesc: "증기 해머: 크게 내려쳐 앞쪽 충격파 + 화상 3초", dropOnly: true, rigUpgrade: true, attackType: "water" }, { id: "arm_diver_w", name: "삼지창", faction: "심연의 길잡이 (심해)", set: "유니크 ③ 고대 해신 기사", rigVariant: "w", stats: { hp: 530, dps: 530, range: 380, speed: 0 }, look: "금빛 삼지창", skillDesc: "삼연 찌르기: 3번 찔러 일직선 관통, 마지막에 물결", dropOnly: true, rigUpgrade: true, attackType: "water" }, { id: "arm_diver_l", name: "이빨 닻", faction: "심연의 길잡이 (심해)", set: "레전더리 ① 리바이어던", rigVariant: "l", stats: { hp: 810, dps: 510, range: 290, speed: 0 }, look: "거대 이빨 모양 닻", skillDesc: "기본 공격 이빨 닻 던지기 (맞은 적 조금 끌어옴) · 소용돌이 닻: 3초간 둘레 적을 끌어모으며 여러 번 피해", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_diver_m", name: "유성 작살총", faction: "심연의 길잡이 (심해)", set: "레전더리 ② 별바다 항해사", rigVariant: "m", stats: { hp: 620, dps: 630, range: 290, speed: 0 }, look: "별빛이 도는 작살총", skillDesc: "기본 공격 유성 작살 (관통, 작은 폭발) · 별똥 작살비: 작살 8개가 앞쪽에 떨어짐", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_saint_a", name: "종 추 철퇴", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ① 종지기 수녀", rigVariant: "a", stats: { hp: 550, dps: 500, range: 180, speed: 0 }, look: "사슬에 매단 종 모양 철퇴", skillDesc: "기본 공격 종 추 내려치기 (3번째마다 짧은 기절) · 종 추 강타: 앞쪽 내려쳐 피해 + 1초 기절", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_saint_b", name: "긴 재봉 바늘", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ② 붉은 실 재봉사", rigVariant: "b", stats: { hp: 400, dps: 500, range: 280, speed: 0 }, look: "창처럼 긴 바늘, 실패 달린 팔", skillDesc: "꿰매기 사슬: 바늘이 적 4명을 차례로 꿰뚫고 실로 묶음 + 2초 속박", cost: 1150, rigUpgrade: true, attackType: "needle" }, { id: "arm_saint_u", name: "빛 바늘 석궁", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ① 천 개의 실 날개", rigVariant: "u", stats: { hp: 500, dps: 560, range: 300, speed: 0 }, look: "팔에 얹은 작은 석궁, 화살 대신 긴 바늘", skillDesc: "기본 공격 바늘 2연사 (봉합 표식) · 천의 바늘: 앞쪽 부채꼴로 바늘 — 맞은 적 1초 속박", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_saint_c", name: "약병 투척 팔", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ③ 약초 치유사", rigVariant: "c", stats: { hp: 520, dps: 480, range: 230, speed: 0 }, look: "허리에 약병을 찬 팔", skillDesc: "약병 투척: 약병 3개 — 터진 자리 3초 장판 (적 피해·나·아군 회복)", cost: 1150, rigUpgrade: true, attackType: "needle" }, { id: "arm_saint_d", name: "대리석 손", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ④ 눈물의 조각상", rigVariant: "d", stats: { hp: 590, dps: 430, range: 230, speed: 0 }, look: "거대한 대리석 손", skillDesc: "돌 손바닥: 앞 적 하나 내려쳐 2초 기절", cost: 1150, rigUpgrade: true, attackType: "needle" }, { id: "arm_saint_v", name: "나비 실 장갑", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ② 나비 실 수녀", rigVariant: "v", stats: { hp: 500, dps: 580, range: 320, speed: 0 }, look: "금 실이 감긴 장갑", skillDesc: "나비 실 화살: 나비 5마리가 실을 끌고 날아가 적 5명을 이어 2초 속박", dropOnly: true, rigUpgrade: true, attackType: "needle" }, { id: "arm_saint_w", name: "바늘 기관포", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ③ 흑철 재봉 기계", rigVariant: "w", stats: { hp: 490, dps: 660, range: 230, speed: 0 }, look: "바늘을 쏘는 기관포 팔", skillDesc: "실 끌어당기기: 앞 적 4명을 내 앞으로 끌어와 2초 속박 + 피해", dropOnly: true, rigUpgrade: true, attackType: "needle" }, { id: "arm_saint_l", name: "황금 대바늘", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ① 운명의 직조자", rigVariant: "l", stats: { hp: 680, dps: 620, range: 230, speed: 0 }, look: "창만 한 황금 대바늘", skillDesc: "기본 공격 황금 대바늘 (관통, 표식) · 천 갈래 실: 실 10가닥이 적에 꽂혀 3초 뒤 당겨지며 피해 + 모음", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_saint_m", name: "가시 채찍", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ② 진홍 장미 성녀", rigVariant: "m", stats: { hp: 770, dps: 550, range: 230, speed: 0 }, look: "가시 넝쿨 채찍", skillDesc: "기본 공격 가시 채찍 (중거리, 가시 독) · 넝쿨 포박: 앞 적 4명 3초 속박 + 매초 피해", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_doll_a", name: "장난감 대포 팔", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ① 태엽 장난감 공방", rigVariant: "a", stats: { hp: 400, dps: 460, range: 300, speed: 0 }, look: "팔에 박힌 알록달록 장난감 대포", skillDesc: "기본 공격 장난감 포탄 (포물선, 작은 폭발) · 깜짝 상자 포탄: 큰 포탄 → 작은 장난감 3개가 흩어져 2차 폭발", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_doll_b", name: "조종 십자틀", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ② 인형극 연출가", rigVariant: "b", stats: { hp: 500, dps: 500, range: 210, speed: 0 }, look: "실이 잔뜩 매달린 조종 막대", skillDesc: "낚아채기: 가장 강한 적 하나(엘리트 먼저)를 4초 꼭두각시로", cost: 1150, rigUpgrade: true, attackType: "scissors" }, { id: "arm_doll_u", name: "실 지휘봉", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ① 영원한 가족", rigVariant: "u", stats: { hp: 600, dps: 560, range: 260, speed: 0 }, look: "끝에 실이 수십 가닥 매달린 지휘봉", skillDesc: "기본 공격 실 채찍 (15% 확률로 보통 적 2초 꼭두각시) · 실 감옥: 적 3명을 3초 매달았다 내리꽂음", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_doll_c", name: "발레리나 인형 팔", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ③ 오르골 소녀", rigVariant: "c", stats: { hp: 500, dps: 460, range: 255, speed: 0 }, look: "손 위의 작은 발레리나 인형", skillDesc: "발레리나 투척: 작은 발레리나 인형이 적 사이를 돌며 벰", cost: 1150, rigUpgrade: true, attackType: "scissors" }, { id: "arm_doll_d", name: "가위 펜 팔", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ④ 종이 인형 마술사", rigVariant: "d", stats: { hp: 410, dps: 480, range: 345, speed: 0 }, look: "가위와 잉크 펜이 달린 팔", skillDesc: "종이 칼날: 휘어 날아가는 종이 칼날 4장 관통", cost: 1150, rigUpgrade: true, attackType: "scissors" }, { id: "arm_doll_v", name: "그림자 손 인형 팔", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ② 그림자 인형극", rigVariant: "v", stats: { hp: 520, dps: 550, range: 255, speed: 0 }, look: "그림자 손 인형을 낀 팔", skillDesc: "그림자 까마귀: 까마귀 5마리가 적을 쪼고 2초 눈가림 (주는 피해 -70%)", dropOnly: true, rigUpgrade: true, attackType: "scissors" }, { id: "arm_doll_w", name: "찻주전자 팔", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ③ 도자기 인형 여왕", rigVariant: "w", stats: { hp: 650, dps: 470, range: 255, speed: 0 }, look: "장미 무늬 도자기 찻주전자를 든 팔", skillDesc: "뜨거운 차: 부채꼴로 뜨거운 차 — 화상 4초", dropOnly: true, rigUpgrade: true, attackType: "scissors" }, { id: "arm_doll_l", name: "황금 조종 홀", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ① 꼭두각시 황제", rigVariant: "l", stats: { hp: 530, dps: 720, range: 255, speed: 0 }, look: "황금 실이 감긴 조종 홀", skillDesc: "기본 공격 황금 실 (같은 적 3번이면 2초 꼭두각시) · 실의 그물: 적 5명을 2초 매달아 모음", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_doll_m", name: "시계바늘 창", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ② 태엽 시계탑의 마녀", rigVariant: "m", stats: { hp: 590, dps: 620, range: 255, speed: 0 }, look: "거대한 시계바늘 창", skillDesc: "기본 공격 시계바늘 찌르기 (관통, 0.2초 멈춤) · 시계바늘 회전: 거대 시계바늘 둘이 앞에서 3초 회전", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect", name: "공압 드릴", faction: "철거의 설계자 (무너진 보금자리)", cost: 500, src: "assets/sprites/rig/architect/armF.png", animType: "pivot", stats: { hp: 400, dps: 450, range: 170, speed: 0 }, skillDesc: "기본 공격 공압 드릴 (3연타·휩쓸기) · 기초 파쇄", attackType: "kit" }, { id: "arm_architect_up", name: "대형 드릴·유압 집게", faction: "철거의 설계자 (무너진 보금자리)", cost: 1100, src: "assets/sprites/rig/architect/armF_up.png", animType: "pivot", stats: { hp: 500, dps: 540, range: 190, speed: 0 }, skillDesc: "큰 드릴 · 기초 파쇄", rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_a", name: "대형 렌치", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ① 현장 반장", rigVariant: "a", stats: { hp: 630, dps: 430, range: 180, speed: 0 }, look: "팔만 한 강철 렌치", skillDesc: "렌치 강타: 앞 적 하나 2초 기절", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_b", name: "기폭 장치 팔", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ② 폭파 기술자", rigVariant: "b", stats: { hp: 450, dps: 580, range: 180, speed: 0 }, look: "기폭 손잡이가 달린 팔", skillDesc: "설치 폭탄: 앞에 폭탄 → 1.2초 뒤 범위 폭발", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_c", name: "크레인 훅 팔", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ③ 크레인 기사", rigVariant: "c", stats: { hp: 460, dps: 500, range: 270, speed: 0 }, look: "쇠사슬 끝에 철구를 단 팔", skillDesc: "철구 스윙: 철구가 앞으로 휩쓸며 밀어냄", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_d", name: "측량 레이저 자", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ④ 측량 설계사", rigVariant: "d", stats: { hp: 480, dps: 530, range: 180, speed: 0 }, look: "레이저를 쏘는 측량 자", skillDesc: "레이저 재단: 일직선 관통 레이저", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_u", name: "삽날 팔", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ① 불도저 장갑", rigVariant: "u", stats: { hp: 720, dps: 490, range: 180, speed: 0 }, look: "팔에 단 불도저 삽날", skillDesc: "기본 공격 삽날 밀기 (크게 밀침) · 흙더미 밀어내기: 앞 적 전부 밀어내고 감속", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_v", name: "지브 팔", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ② 타워크레인 거신", rigVariant: "v", stats: { hp: 530, dps: 580, range: 270, speed: 0 }, look: "크레인 지브 같은 긴 팔", skillDesc: "훅 연쇄: 갈고리가 적 4명을 차례로 걸어 묶음", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_w", name: "대형 집게", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ③ 유압 해체 집게", rigVariant: "w", stats: { hp: 520, dps: 660, range: 180, speed: 0 }, look: "청록 유압 집게 팔", skillDesc: "움켜잡기: 앞 적 하나 끌어와 2초 기절 + 피해", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_l", name: "황금 드릴 홀", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ① 대재건의 건축왕", rigVariant: "l", stats: { hp: 650, dps: 650, range: 180, speed: 0 }, look: "황금 드릴이 달린 홀", skillDesc: "기본 공격 황금 드릴 (관통 셋) · 기초 말뚝: 말뚝 5개가 적 5명 2초 속박", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_architect_m", name: "거대 굴착 드릴", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ② 종말의 해체 거신", rigVariant: "m", stats: { hp: 590, dps: 750, range: 180, speed: 0 }, look: "몸만 한 굴착 드릴", skillDesc: "기본 공격 굴착 드릴 (4연타) · 지반 붕괴: 앞 바닥이 꺼짐 — 범위 피해 + 2초 속박", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster", name: "분홍 소리굽쇠", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 500, src: "assets/sprites/rig/broadcaster/armF.png", animType: "pivot", stats: { hp: 300, dps: 370, range: 280, speed: 0 }, skillDesc: "기본 공격 공명 음파 (앞 적 셋 관통) · 공명 파열", attackType: "kit" }, { id: "arm_broadcaster_up", name: "소리굽쇠 장치·스피커 대포", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 1100, src: "assets/sprites/rig/broadcaster/armF_up.png", animType: "pivot", stats: { hp: 400, dps: 450, range: 310, speed: 0 }, skillDesc: "큰 소리굽쇠 장치 · 공명 파열", rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_a", name: "기타 넥 팔", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ① 거리 버스커", rigVariant: "a", stats: { hp: 500, dps: 490, range: 290, speed: 0 }, look: "기타 넥 모양 팔", skillDesc: "파워 코드: 앞 음파 충격 — 피해 + 밀어냄", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_b", name: "레코드 원반 팔", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ② 해적 방송 DJ", rigVariant: "b", stats: { hp: 410, dps: 600, range: 290, speed: 0 }, look: "레코드판을 쥔 팔", skillDesc: "레코드 투척: 회전 원반이 적 4명 사이를 튐", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_c", name: "지향성 안테나 팔", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ③ 전파 탐지 기사", rigVariant: "c", stats: { hp: 410, dps: 520, range: 380, speed: 0 }, look: "접시 안테나 팔", skillDesc: "지향 전파: 일직선 관통 전파 + 2초 침묵", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_d", name: "확성기 팔", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ④ 확성기 시위대", rigVariant: "d", stats: { hp: 560, dps: 440, range: 290, speed: 0 }, look: "커다란 확성기 팔", skillDesc: "확성 일갈: 앞 적 피해 + 1초 기절", cost: 1150, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_u", name: "진공관 마이크", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ① 심야 라디오의 유령", rigVariant: "u", stats: { hp: 520, dps: 600, range: 290, speed: 0 }, look: "반투명 진공관 마이크", skillDesc: "기본 공격 유령 전파 (적 셋 사이를 튐) · 주파수 공명: 공명 고리 3개가 앞으로 퍼짐", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_v", name: "우퍼 팔", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ② 거대 스피커 탑", rigVariant: "v", stats: { hp: 650, dps: 510, range: 290, speed: 0 }, look: "커다란 우퍼를 단 팔", skillDesc: "우퍼 펀치: 앞 적 크게 밀어냄 + 피해", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_w", name: "해킹 케이블 팔", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ③ 전파 해커", rigVariant: "w", stats: { hp: 480, dps: 600, range: 380, speed: 0 }, look: "케이블이 뻗는 팔", skillDesc: "케이블 연결: 적 5명에 케이블 — 2초 속박 + 피해", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_l", name: "황금 마이크", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ① 최후의 생방송", rigVariant: "l", stats: { hp: 640, dps: 640, range: 290, speed: 0 }, look: "황금 스탠드 마이크", skillDesc: "기본 공격 목소리 파동 (관통 넷) · 절규: 앞 큰 음파 + 1초 기절", dropOnly: true, rigUpgrade: true, attackType: "kit" }, { id: "arm_broadcaster_m", name: "소리 먹는 소리굽쇠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ② 정적의 여제", rigVariant: "m", stats: { hp: 730, dps: 570, range: 290, speed: 0 }, look: "은빛으로 어두운 소리굽쇠", skillDesc: "기본 공격 무음 파동 (맞은 적 1초 침묵) · 소리 삼킴: 앞 적 5명 3초 침묵 + 피해", dropOnly: true, rigUpgrade: true, attackType: "kit" }], leg: [{ id: "none", name: "[파츠제거]", faction: "해제", cost: 0, src: "", rightSrc: "", leftSrc: "", animType: "pivot", stats: { hp: 0, dps: 0, range: 0, speed: 0 } }, { id: "leg_red_robot", name: "기본 다리", faction: "거대로봇 (메카닉)", cost: 0, src: "assets/sprites/parts/robot/red_leg.png", animType: "pivot", stats: { hp: 500, dps: 30, range: 0, speed: 70 }, skillDesc: "충격 흡수 유압 서스펜션: 이동속도 증가 및 진격 기동", live2dStyle: { background: "linear-gradient(180deg, #00ff66, #003311)", borderColor: "#00ff66" }, pixelStyle: { background: "#00ff66", borderColor: "#003311", boxShadow: "inset -4px -4px 0 #00aa44, 0 0 12px rgba(0, 255, 102, 0.8)" } }, { id: "leg_chimera", name: "지진 분쇄 다리", faction: "합성괴인 (키메라)", cost: 0, stats: { hp: 500, dps: 80, range: 0, speed: 70 }, skillDesc: "전진 시 주변 지면에 지속적인 광역 충동 및 지진 이펙트 발동", live2dStyle: { background: "linear-gradient(180deg, #1f1f3a, #080811)", borderColor: "#00ccff" }, pixelStyle: { background: "#112244", borderColor: "#000811", boxShadow: "inset -4px -4px 0 #081122" } }, { id: "leg_mutant", name: "점액질 기동 포자", faction: "거대괴수 (돌연변이)", cost: 350, stats: { hp: 1e3, dps: 30, range: 0, speed: 70 }, skillDesc: "이동 중 지나간 길에 유독성 점액을 남겨 적의 접근 봉쇄", live2dStyle: { background: "linear-gradient(180deg, #1f3a1f, #081108)", borderColor: "#00ff66" }, pixelStyle: { background: "#113311", borderColor: "#051105", boxShadow: "inset -4px -4px 0 #082208" } }, { id: "leg_mech_wheel", name: "대전차 무한궤도 바퀴", faction: "거대로봇 (메카닉)", cost: 600, stats: { hp: 700, dps: 150, range: 0, speed: 70 }, skillDesc: "이동 속도가 기하급수적으로 증가하며 적 바리케이드 충돌 무시 및 돌진 데미지", live2dStyle: { background: "linear-gradient(180deg, #443300, #110800)", borderColor: "#ffcc00" }, pixelStyle: { background: "#554400", borderColor: "#110800", boxShadow: "inset -4px -4px 0 #332200" } }, { id: "leg_hero_hover", name: "반중력 부양 장치", faction: "타락 히어로 (세뇌)", cost: 800, stats: { hp: 600, dps: 100, range: 0, speed: 70 }, skillDesc: "공중에 부양하여 전진함으로써 지상 지뢰 및 덫 기믹 완벽 무시", live2dStyle: { background: "linear-gradient(180deg, #330055, #0a0011)", borderColor: "#9900ff" }, pixelStyle: { background: "#440066", borderColor: "#110022", boxShadow: "inset -4px -4px 0 #220033" } }, { id: "leg_mech_a", name: "앵커 고정 다리", faction: "거대로봇 (메카닉)", set: "A 포격 사령부", rigVariant: "a", cost: 750, stats: { hp: 1e3, dps: 120, range: 0, speed: 112 }, look: "지면에 박는 앵커 발톱", skillDesc: "패시브 포격 고정: 멈춰 공격하는 동안 피해 +20% (걷는 동안 없음)" }, { id: "leg_mech_b", name: "자기장 호버 다리", faction: "거대로봇 (메카닉)", set: "B 돌격 강습대", rigVariant: "b", cost: 750, stats: { hp: 750, dps: 110, range: 0, speed: 112 }, look: "바닥 위로 뜬 자기 부양 패드", skillDesc: "패시브 자기장 방벽: 원거리 공격(마취탄·그물·오물·자석)의 피해·효과 50% 감소" }, { id: "leg_kaiju_a", name: "갑각 다리", faction: "거대괴수 (돌연변이)", set: "A 가시 갑각", rigVariant: "a", cost: 750, stats: { hp: 1300, dps: 40, range: 0, speed: 112 }, look: "껍질로 덮인 굵은 다리", skillDesc: "패시브 단단한 껍질: 받는 피해 15% 감소, 밀려나지 않음" }, { id: "leg_kaiju_b", name: "질주 다리", faction: "거대괴수 (돌연변이)", set: "B 독안개", rigVariant: "b", cost: 750, stats: { hp: 900, dps: 40, range: 0, speed: 112 }, look: "길고 가는 뒷다리", skillDesc: "패시브 질주 본능: 앞에 적이 없을 때 진격 속도 +30%" }, { id: "leg_hero_a", name: "불굴의 군화", faction: "타락 히어로 (세뇌)", set: "A 타락 기사", rigVariant: "a", cost: 750, stats: { hp: 900, dps: 90, range: 0, speed: 112 }, look: "쇠 박힌 무거운 장화", skillDesc: "패시브 불굴: 내구도 30% 아래에서 받는 피해 40% 감소" }, { id: "leg_hero_b", name: "그림자 걸음", faction: "타락 히어로 (세뇌)", set: "B 그림자 마도사", rigVariant: "b", cost: 750, stats: { hp: 600, dps: 100, range: 0, speed: 112 }, look: "발끝이 그림자로 녹아내림", skillDesc: "패시브 그림자 회피: 25% 확률로 받는 피해 무시" }, { id: "leg_chimera_a", name: "강철 발굽", faction: "합성괴인 (키메라)", set: "A 광폭 실험체", rigVariant: "a", cost: 750, stats: { hp: 800, dps: 90, range: 0, speed: 112 }, look: "쇠 발굽", skillDesc: "패시브 짓밟기: 걸음마다 앞쪽 작은 충격파 피해" }, { id: "leg_chimera_b", name: "지휘관 장화", faction: "합성괴인 (키메라)", set: "B 조직 사령관", rigVariant: "b", cost: 750, stats: { hp: 600, dps: 80, range: 0, speed: 112 }, look: "금장 두른 장화", skillDesc: "패시브 졸개 지휘: 졸개 하나마다 주는 피해 +5% (최대 4기)" }, { id: "leg_diver", name: "잠수화", faction: "심연의 길잡이 (심해)", cost: 400, src: "assets/sprites/rig/diver/legF.png", animType: "pivot", stats: { hp: 800, dps: 30, range: 0, speed: 70 }, skillDesc: "잠수화: 밀려남·감속·속박에 강함" }, { id: "leg_diver_up", name: "청록 강화 잠수화", faction: "심연의 길잡이 (심해)", cost: 950, src: "assets/sprites/rig/diver/legF_up.png", animType: "pivot", stats: { hp: 1e3, dps: 50, range: 0, speed: 70 }, rigUpgrade: true, skillDesc: "잠수화 (강화): 더 강하게 버팀" }, { id: "leg_saint", name: "흰 장화", faction: "봉합 성녀 (뒤틀린 구원)", cost: 400, src: "assets/sprites/rig/saint/legF.png", animType: "pivot", stats: { hp: 600, dps: 30, range: 0, speed: 70 }, skillDesc: "자가 봉합: 다칠수록 빨리 회복" }, { id: "leg_saint_up", name: "금속 덧댄 장화", faction: "봉합 성녀 (뒤틀린 구원)", cost: 950, src: "assets/sprites/rig/saint/legF_up.png", animType: "pivot", stats: { hp: 800, dps: 50, range: 0, speed: 70 }, rigUpgrade: true, skillDesc: "자가 봉합 (강화): 더 빨리 회복" }, { id: "leg_frost", name: "흰 하이힐 부츠", faction: "서리의 무희 (얼어붙은 안식)", cost: 400, src: "assets/sprites/rig/frost/legF.png", animType: "pivot", stats: { hp: 550, dps: 40, range: 0, speed: 70 }, skillDesc: "빙판 걸음: 얼어 있는 적에게 피해 증가" }, { id: "leg_frost_up", name: "얼음 결정 부츠", faction: "서리의 무희 (얼어붙은 안식)", cost: 950, src: "assets/sprites/rig/frost/legF_up.png", animType: "pivot", stats: { hp: 750, dps: 60, range: 0, speed: 70 }, rigUpgrade: true, skillDesc: "빙판 걸음 (강화): 더 크게 깨뜨림" }, { id: "leg_doll", name: "나무 관절 다리", faction: "뒤틀린 인형사 (버려진 가족)", cost: 400, src: "assets/sprites/rig/doll/legF.png", animType: "pivot", stats: { hp: 650, dps: 40, range: 0, speed: 70 }, skillDesc: "실 걸음: 토끼 인형이 많을수록 빨라짐" }, { id: "leg_doll_up", name: "실 감은 관절 다리", faction: "뒤틀린 인형사 (버려진 가족)", cost: 950, src: "assets/sprites/rig/doll/legF_up.png", animType: "pivot", stats: { hp: 850, dps: 60, range: 0, speed: 70 }, rigUpgrade: true, skillDesc: "실 걸음 (강화): 더 빨라짐" }, { id: "leg_kaiju_u", name: "거신의 다리", faction: "거대괴수 (돌연변이)", set: "유니크 ① 원시의 군주", rigVariant: "u", stats: { hp: 1300, dps: 60, range: 0, speed: 168 }, look: "굵고 긴 뒷다리, 땅을 쥔 발톱", skillDesc: "포식 성장: 적을 쓰러뜨릴 때마다 최대 체력 +1% (판마다 최대 +30%), 몸이 조금씩 커짐", dropOnly: true }, { id: "leg_kaiju_c", name: "바위 다리", faction: "거대괴수 (돌연변이)", set: "레어 ③ 화산 등딱지", rigVariant: "c", stats: { hp: 990, dps: 50, range: 0, speed: 112 }, look: "현무암 덩어리 같은 다리", skillDesc: "열기 발자국: 걸음마다 불씨가 튀어 앞쪽 적 화상", cost: 750 }, { id: "leg_kaiju_d", name: "물갈퀴 다리", faction: "거대괴수 (돌연변이)", set: "레어 ④ 늪지 포식자", rigVariant: "d", stats: { hp: 1380, dps: 30, range: 0, speed: 112 }, look: "넓은 물갈퀴 발", skillDesc: "늪지 적응: 장판(늪·독 구름·오물) 감속 무시, 장판 위 진격 속도 +20%", cost: 750 }, { id: "leg_kaiju_v", name: "수정 발굽", faction: "거대괴수 (돌연변이)", set: "유니크 ② 수정 거수", rigVariant: "v", stats: { hp: 1270, dps: 50, range: 0, speed: 168 }, look: "수정으로 감싼 발", skillDesc: "공명: 갇히거나 속박된 적에게 피해 +25%", dropOnly: true }, { id: "leg_kaiju_w", name: "꼬리 지느러미 다리", faction: "거대괴수 (돌연변이)", set: "유니크 ③ 폭풍 해룡", rigVariant: "w", stats: { hp: 1160, dps: 50, range: 0, speed: 168 }, look: "다리 뒤로 늘어진 지느러미", skillDesc: "해류 타기: 밀쳐낸 적은 3초간 받는 피해 +15%", dropOnly: true }, { id: "leg_kaiju_l", name: "거신 다리", faction: "거대괴수 (돌연변이)", set: "레전더리 ① 종말의 거신", rigVariant: "l", stats: { hp: 1790, dps: 40, range: 0, speed: 210 }, look: "기둥 같은 다리, 걸음마다 갈라지는 땅", skillDesc: "멸종의 발걸음: 걸음마다 둘레 적 감속, 받는 피해 -10%", dropOnly: true }, { id: "leg_kaiju_m", name: "용왕 다리", faction: "거대괴수 (돌연변이)", set: "레전더리 ② 태고의 용왕", rigVariant: "m", stats: { hp: 1290, dps: 60, range: 0, speed: 210 }, look: "금빛 비늘 다리, 용 발톱", skillDesc: "용의 위엄: 엘리트·보스에게 받는 피해 -25%, 주는 피해 +15%", dropOnly: true }, { id: "leg_chimera_u", name: "키메라 뒷다리", faction: "합성괴인 (키메라)", set: "유니크 ① 완전체 키메라", rigVariant: "u", stats: { hp: 900, dps: 90, range: 0, speed: 168 }, look: "사자 다리 + 독수리 발톱", skillDesc: "적응 진화: 같은 종류 피해(근접·원거리·장판)를 3번 받으면 그 종류 피해 -30%", dropOnly: true }, { id: "leg_chimera_c", name: "거미 다리", faction: "합성괴인 (키메라)", set: "레어 ③ 거미 실험체", rigVariant: "c", stats: { hp: 640, dps: 90, range: 0, speed: 112 }, look: "검붉은 키틴 다리", skillDesc: "벽 타기: 밀려나지 않음, 장판 감속 무시", cost: 750 }, { id: "leg_chimera_d", name: "박쥐 발 다리", faction: "합성괴인 (키메라)", set: "레어 ④ 박쥐 음파 연구체", rigVariant: "d", stats: { hp: 700, dps: 90, range: 0, speed: 112 }, look: "발톱 달린 박쥐 발", skillDesc: "반향 감지: 원거리 공격 적(사수·마법사 등)에게 피해 +25%", cost: 750 }, { id: "leg_chimera_v", name: "도약 다리", faction: "합성괴인 (키메라)", set: "유니크 ② 사마귀 칼날 괴인", rigVariant: "v", stats: { hp: 720, dps: 110, range: 0, speed: 168 }, look: "보라 키틴 다리", skillDesc: "사냥 도약: 스킬을 쓴 뒤 다음 기본 공격 2배", dropOnly: true }, { id: "leg_chimera_w", name: "꼬리 지느러미 다리", faction: "합성괴인 (키메라)", set: "유니크 ③ 심해 상어 괴인", rigVariant: "w", stats: { hp: 760, dps: 100, range: 0, speed: 168 }, look: "지느러미 달린 다리", skillDesc: "사냥 감각: 체력 50% 아래 적에게 피해 +20%", dropOnly: true }, { id: "leg_chimera_l", name: "총수의 군화", faction: "합성괴인 (키메라)", set: "레전더리 ① 키메라 군단 총수", rigVariant: "l", stats: { hp: 1e3, dps: 100, range: 0, speed: 210 }, look: "금빛 정강이 갑옷", skillDesc: "군단 보급: 졸개가 쓰러지면 3초 뒤 새 졸개 (판마다 6번)", dropOnly: true }, { id: "leg_chimera_m", name: "만수 다리", faction: "합성괴인 (키메라)", set: "레전더리 ② 만수의 왕", rigVariant: "m", stats: { hp: 910, dps: 110, range: 0, speed: 210 }, look: "흰 털 깃 달린 짐승 다리", skillDesc: "적응 본능: 해로운 효과 시간 -50%", dropOnly: true }, { id: "leg_mech_u", name: "전자기 레일 다리", faction: "거대로봇 (메카닉)", set: "유니크 ① 천둥 거신", rigVariant: "u", stats: { hp: 900, dps: 80, range: 0, speed: 168 }, look: "발바닥 자기 레일, 청록 불빛", skillDesc: "보행 충전: 10초 걸으면 다음 기본 공격 3배 + 둘레 적에게 번개", dropOnly: true }, { id: "leg_mech_c", name: "무한궤도", faction: "거대로봇 (메카닉)", set: "레어 ③ 공병 중장비", rigVariant: "c", stats: { hp: 1090, dps: 100, range: 0, speed: 112 }, look: "다리 아래 무한궤도", skillDesc: "궤도 차체: 감속 무시, 거점에 주는 피해 +15%", cost: 750 }, { id: "leg_mech_d", name: "지지대 다리", faction: "거대로봇 (메카닉)", set: "레어 ④ 정찰 저격대", rigVariant: "d", stats: { hp: 810, dps: 120, range: 0, speed: 112 }, look: "땅에 박는 지지대가 달린 다리", skillDesc: "원거리 조준: 200px보다 먼 적에게 피해 +15%", cost: 750 }, { id: "leg_mech_v", name: "내열 다리", faction: "거대로봇 (메카닉)", set: "유니크 ② 플라즈마 정화대", rigVariant: "v", stats: { hp: 1010, dps: 130, range: 0, speed: 168 }, look: "붉게 달아오른 냉각핀 다리", skillDesc: "과열 순환: 스킬을 쓰면 3초간 기본 공격에 화상", dropOnly: true }, { id: "leg_mech_w", name: "완충 다리", faction: "거대로봇 (메카닉)", set: "유니크 ③ 방주 수호기", rigVariant: "w", stats: { hp: 1260, dps: 110, range: 0, speed: 168 }, look: "두꺼운 완충 장치 다리", skillDesc: "완충 장갑: 5초마다 받는 공격 하나를 막음", dropOnly: true }, { id: "leg_mech_l", name: "기신의 다리", faction: "거대로봇 (메카닉)", set: "레전더리 ① 기신 아포칼립스", rigVariant: "l", stats: { hp: 1020, dps: 170, range: 0, speed: 210 }, look: "붉은 균열이 빛나는 거대한 검은 다리", skillDesc: "기신 보행: 걸음마다 땅울림 — 앞 적 작은 피해, 10% 확률 0.5초 기절", dropOnly: true }, { id: "leg_mech_m", name: "추진 비행 다리", faction: "거대로봇 (메카닉)", set: "레전더리 ② 성간 방랑자", rigVariant: "m", stats: { hp: 1080, dps: 160, range: 0, speed: 210 }, look: "발에 청록 추진 불꽃", skillDesc: "저중력 비행: 장판·밀림 무시, 진격 속도 +10%", dropOnly: true }, { id: "leg_hero_u", name: "그림자 군화", faction: "타락 히어로 (세뇌)", set: "유니크 ① 어둠의 군주", rigVariant: "u", stats: { hp: 800, dps: 90, range: 0, speed: 168 }, look: "검은 깃털 장식 군화", skillDesc: "군주의 가호: 세뇌·소환 아군이 받는 피해 -50%, 아군 피해 +15%", dropOnly: true }, { id: "leg_hero_c", name: "사냥 장화", faction: "타락 히어로 (세뇌)", set: "레어 ③ 사냥꾼 결사", rigVariant: "c", stats: { hp: 690, dps: 100, range: 0, speed: 112 }, look: "가죽 사냥 장화", skillDesc: "추적자: 감속·속박된 적에게 피해 +20%", cost: 750 }, { id: "leg_hero_d", name: "강철 박차 장화", faction: "타락 히어로 (세뇌)", set: "레어 ④ 몰락한 기사단장", rigVariant: "d", stats: { hp: 940, dps: 80, range: 0, speed: 112 }, look: "박차 달린 강철 장화", skillDesc: "돌격 자세: 걷는 동안 받는 피해 -15%, 멈춘 뒤 첫 공격 2배", cost: 750 }, { id: "leg_hero_v", name: "떠도는 별 신발", faction: "타락 히어로 (세뇌)", set: "유니크 ② 공허의 예언자", rigVariant: "v", stats: { hp: 860, dps: 110, range: 0, speed: 168 }, look: "발밑에 별빛이 맴도는 신발", skillDesc: "별의 인도: 스킬 쿨다운 10% 빨리", dropOnly: true }, { id: "leg_hero_w", name: "그림자 장화", faction: "타락 히어로 (세뇌)", set: "유니크 ③ 심연 소환사", rigVariant: "w", stats: { hp: 780, dps: 130, range: 0, speed: 168 }, look: "그림자가 흘러내리는 장화", skillDesc: "영혼 수확: 적이 쓰러질 때 3% 확률로 그림자 병사 (최대 3)", dropOnly: true }, { id: "leg_hero_l", name: "마왕 군화", faction: "타락 히어로 (세뇌)", set: "레전더리 ① 마왕", rigVariant: "l", stats: { hp: 880, dps: 140, range: 0, speed: 210 }, look: "진홍 장식의 검은 군화", skillDesc: "마왕의 위압: 보통 적 이동 -10%, 아군 피해 +20%", dropOnly: true }, { id: "leg_hero_m", name: "별똥 장화", faction: "타락 히어로 (세뇌)", set: "레전더리 ② 별을 먹는 자", rigVariant: "m", stats: { hp: 900, dps: 120, range: 0, speed: 210 }, look: "별똥 꼬리가 남는 장화", skillDesc: "별의 가호: 필살기 게이지 20% 빨리 참", dropOnly: true }, { id: "leg_frost_a", name: "스케이트 날 부츠", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ① 설원 검무", rigVariant: "a", stats: { hp: 800, dps: 60, range: 0, speed: 112 }, look: "발밑에 얼음 스케이트 날", skillDesc: "빙상 질주: 빙결된 적이 앞에 있으면 진격 속도 +20%", cost: 1e3, rigUpgrade: true }, { id: "leg_frost_b", name: "눈송이 부츠", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ② 눈보라 마녀", rigVariant: "b", stats: { hp: 700, dps: 60, range: 0, speed: 112 }, look: "눈송이 장식 털 부츠", skillDesc: "동상: 빙결이 풀린 적은 3초간 받는 피해 +15%", cost: 1e3, rigUpgrade: true }, { id: "leg_frost_u", name: "서리 유리 구두", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ① 얼음 여왕", rigVariant: "u", stats: { hp: 850, dps: 70, range: 0, speed: 168 }, look: "얼음 유리 구두, 걸음마다 서리꽃", skillDesc: "얼음 왕국: 적이 빙결되면 가장 가까운 적에 냉기 2가 퍼짐", dropOnly: true, rigUpgrade: true }, { id: "leg_frost_c", name: "빛 걸음 신발", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ③ 오로라 가희", rigVariant: "c", stats: { hp: 750, dps: 60, range: 0, speed: 112 }, look: "빛 자국이 남는 신발", skillDesc: "잔광: 스킬을 쓴 뒤 3초간 받는 피해 -25%", cost: 1e3, rigUpgrade: true }, { id: "leg_frost_d", name: "설피 장화", faction: "서리의 무희 (얼어붙은 안식)", set: "레어 ④ 서리 늑대 사냥꾼", rigVariant: "d", stats: { hp: 710, dps: 60, range: 0, speed: 112 }, look: "눈 위를 걷는 설피 장화", skillDesc: "설원 사냥: 빙결된 적이 앞에 있으면 공격 속도 +20%", cost: 1e3, rigUpgrade: true }, { id: "leg_frost_v", name: "빙하 신발", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ② 빙하 거인 소환사", rigVariant: "v", stats: { hp: 1080, dps: 60, range: 0, speed: 168 }, look: "무거운 빙하 신발", skillDesc: "빙하의 무게: 밀려나지 않음, 받는 피해 -10%", dropOnly: true, rigUpgrade: true }, { id: "leg_frost_w", name: "토슈즈", faction: "서리의 무희 (얼어붙은 안식)", set: "유니크 ③ 밤의 백조", rigVariant: "w", stats: { hp: 780, dps: 80, range: 0, speed: 168 }, look: "은빛 리본 토슈즈", skillDesc: "우아한 회피: 근접 피해 20% 피함", dropOnly: true, rigUpgrade: true }, { id: "leg_frost_l", name: "서리 왕좌 구두", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ① 영원한 겨울의 여제", rigVariant: "l", stats: { hp: 900, dps: 80, range: 0, speed: 210 }, look: "왕관 수정 커프·수정 굽 하이힐 부츠", skillDesc: "겨울의 심장: 빙결된 적 하나마다 피해 +3% (최대 +30%)", dropOnly: true, rigUpgrade: true }, { id: "leg_frost_m", name: "월보 구두", faction: "서리의 무희 (얼어붙은 안식)", set: "레전더리 ② 달빛 검희", rigVariant: "m", stats: { hp: 880, dps: 90, range: 0, speed: 210 }, look: "달빛 자국이 남는 구두", skillDesc: "달빛 걸음: 기본 공격 5번째마다 달빛 참격 (관통)", dropOnly: true, rigUpgrade: true }, { id: "leg_diver_a", name: "추진 핀 잠수화", faction: "심연의 길잡이 (심해)", set: "레어 ① 심해 잠수정", rigVariant: "a", stats: { hp: 900, dps: 60, range: 0, speed: 112 }, look: "발뒤꿈치 추진 프로펠러", skillDesc: "부력 추진: 기절·속박이 풀린 뒤 2초간 진격 속도 +30%", cost: 1e3, rigUpgrade: true }, { id: "leg_diver_b", name: "납 추 잠수화", faction: "심연의 길잡이 (심해)", set: "레어 ② 심해 등불지기", rigVariant: "b", stats: { hp: 1100, dps: 50, range: 0, speed: 112 }, look: "납덩이를 단 무거운 장화", skillDesc: "심해 적응: 장판 피해 60% 감소, 장판 위 감속 무시", cost: 1e3, rigUpgrade: true }, { id: "leg_diver_u", name: "닻사슬 장화", faction: "심연의 길잡이 (심해)", set: "유니크 ① 유령선 선장", rigVariant: "u", stats: { hp: 1100, dps: 70, range: 0, speed: 168 }, look: "발목에 감긴 짧은 닻사슬", skillDesc: "조류 지배: 끌어오기·밀어내기 거리 +50%, 끌리거나 밀린 적 1초 기절", dropOnly: true, rigUpgrade: true }, { id: "leg_diver_c", name: "산호 발판 장화", faction: "심연의 길잡이 (심해)", set: "레어 ③ 산호 수호자", rigVariant: "c", stats: { hp: 1250, dps: 50, range: 0, speed: 112 }, look: "산호 발판이 붙은 장화", skillDesc: "군락: 멈춰 있는 동안 받는 피해 -20%", cost: 1e3, rigUpgrade: true }, { id: "leg_diver_d", name: "떠다니는 촉수 다리", faction: "심연의 길잡이 (심해)", set: "레어 ④ 해파리 발광체", rigVariant: "d", stats: { hp: 1e3, dps: 60, range: 0, speed: 112 }, look: "떠다니는 해파리 촉수 다리", skillDesc: "부유: 밀리지 않음, 장판 무시", cost: 1e3, rigUpgrade: true }, { id: "leg_diver_v", name: "열선 장화", faction: "심연의 길잡이 (심해)", set: "유니크 ② 열수구 탐사대", rigVariant: "v", stats: { hp: 1040, dps: 70, range: 0, speed: 168 }, look: "붉은 열선이 감긴 장화", skillDesc: "열수 순환: 화상 입은 적에게 피해 +20%", dropOnly: true, rigUpgrade: true }, { id: "leg_diver_w", name: "고대 장화", faction: "심연의 길잡이 (심해)", set: "유니크 ③ 고대 해신 기사", rigVariant: "w", stats: { hp: 1060, dps: 60, range: 0, speed: 168 }, look: "금빛 고대 장화", skillDesc: "조수의 가호: 체력 50% 아래면 초당 1.5% 회복", dropOnly: true, rigUpgrade: true }, { id: "leg_diver_l", name: "심해 군주 장화", faction: "심연의 길잡이 (심해)", set: "레전더리 ① 리바이어던", rigVariant: "l", stats: { hp: 1630, dps: 60, range: 0, speed: 210 }, look: "검은 비늘 군주 장화", skillDesc: "심연의 주인: 끌려오거나 밀린 적은 2초간 받는 피해 +20%", dropOnly: true, rigUpgrade: true }, { id: "leg_diver_m", name: "무중력 장화", faction: "심연의 길잡이 (심해)", set: "레전더리 ② 별바다 항해사", rigVariant: "m", stats: { hp: 1240, dps: 80, range: 0, speed: 210 }, look: "떠오르는 무중력 장화", skillDesc: "무중력 유영: 밀림·기절 시간 -40%", dropOnly: true, rigUpgrade: true }, { id: "leg_saint_a", name: "순례자 장화", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ① 종지기 수녀", rigVariant: "a", stats: { hp: 850, dps: 50, range: 0, speed: 112 }, look: "끈을 동여맨 낡은 장화", skillDesc: "순례의 행렬: 아군이 있으면 진격 속도 +15%, 받는 피해 -10%", cost: 1e3, rigUpgrade: true }, { id: "leg_saint_b", name: "실 그물 신발", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ② 붉은 실 재봉사", rigVariant: "b", stats: { hp: 750, dps: 60, range: 0, speed: 112 }, look: "발끝에서 실이 풀려 나오는 신발", skillDesc: "실 그물 걸음: 걸음마다 앞쪽 바닥에 실 그물 (4초) — 다가오는 적이 밟으면 느려짐", cost: 1e3, rigUpgrade: true }, { id: "leg_saint_u", name: "떠 있는 실 신발", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ① 천 개의 실 날개", rigVariant: "u", stats: { hp: 900, dps: 70, range: 0, speed: 168 }, look: "땅에서 살짝 뜬 발, 늘어진 실", skillDesc: "떠 있는 성녀: 장판·넉백 무시, 근접 피해 -20%", dropOnly: true, rigUpgrade: true }, { id: "leg_saint_c", name: "약초밭 장화", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ③ 약초 치유사", rigVariant: "c", stats: { hp: 880, dps: 50, range: 0, speed: 112 }, look: "흙 묻은 약초밭 장화", skillDesc: "약효: 회복량 +25%", cost: 1e3, rigUpgrade: true }, { id: "leg_saint_d", name: "석좌 다리", faction: "봉합 성녀 (뒤틀린 구원)", set: "레어 ④ 눈물의 조각상", rigVariant: "d", stats: { hp: 1e3, dps: 50, range: 0, speed: 112 }, look: "석좌 받침 같은 다리", skillDesc: "굳건함: 밀려나지 않음, 기절 시간 -50%", cost: 1e3, rigUpgrade: true }, { id: "leg_saint_v", name: "나비 날개 구두", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ② 나비 실 수녀", rigVariant: "v", stats: { hp: 850, dps: 60, range: 0, speed: 168 }, look: "나비 날개 장식 구두", skillDesc: "나풀 걸음: 원거리 공격 25% 피함", dropOnly: true, rigUpgrade: true }, { id: "leg_saint_w", name: "톱니 장화", faction: "봉합 성녀 (뒤틀린 구원)", set: "유니크 ③ 흑철 재봉 기계", rigVariant: "w", stats: { hp: 830, dps: 70, range: 0, speed: 168 }, look: "톱니바퀴 장화", skillDesc: "기계의 박자: 기본 공격 4번째마다 바늘 3개 더", dropOnly: true, rigUpgrade: true }, { id: "leg_saint_l", name: "직조 신발", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ① 운명의 직조자", rigVariant: "l", stats: { hp: 1140, dps: 70, range: 0, speed: 210 }, look: "금실로 짠 신발", skillDesc: "끝없는 실: 꿰맬 수 있는 아군 +3", dropOnly: true, rigUpgrade: true }, { id: "leg_saint_m", name: "장미 뿌리 신발", faction: "봉합 성녀 (뒤틀린 구원)", set: "레전더리 ② 진홍 장미 성녀", rigVariant: "m", stats: { hp: 1300, dps: 60, range: 0, speed: 210 }, look: "뿌리가 뻗은 신발", skillDesc: "피어나는 생명: 적이 쓰러질 때 체력 1% 회복", dropOnly: true, rigUpgrade: true }, { id: "leg_doll_a", name: "태엽 다리", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ① 태엽 장난감 공방", rigVariant: "a", stats: { hp: 800, dps: 60, range: 0, speed: 112 }, look: "종아리에 작은 태엽", skillDesc: "태엽 가속: 스킬을 쓸 때마다 2초간 진격 속도 +25%", cost: 1e3, rigUpgrade: true }, { id: "leg_doll_b", name: "무대 굽 구두", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ② 인형극 연출가", rigVariant: "b", stats: { hp: 850, dps: 60, range: 0, speed: 112 }, look: "굽 높은 연극 구두", skillDesc: "관객의 갈채: 꼭두각시가 있을 때 적이 쓰러지면 필살기 게이지 +5%", cost: 1e3, rigUpgrade: true }, { id: "leg_doll_u", name: "인형 장식 부츠", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ① 영원한 가족", rigVariant: "u", stats: { hp: 950, dps: 70, range: 0, speed: 168 }, look: "발목에 작은 인형들이 매달린 부츠", skillDesc: "가족 행렬: 내 아군·꼭두각시 하나마다 받는 피해 -4% (최대 -20%)", dropOnly: true, rigUpgrade: true }, { id: "leg_doll_c", name: "오르골 태엽 다리", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ③ 오르골 소녀", rigVariant: "c", stats: { hp: 910, dps: 60, range: 0, speed: 112 }, look: "오르골 태엽 장식 다리", skillDesc: "음악 상자: 꼭두각시·잠든 적에게 피해 +20%", cost: 1e3, rigUpgrade: true }, { id: "leg_doll_d", name: "종이 접기 다리", faction: "뒤틀린 인형사 (버려진 가족)", set: "레어 ④ 종이 인형 마술사", rigVariant: "d", stats: { hp: 760, dps: 60, range: 0, speed: 112 }, look: "종이 접기 다리", skillDesc: "가벼운 종이: 진격 속도 +10%, 근접 피해 15% 피함", cost: 1e3, rigUpgrade: true }, { id: "leg_doll_v", name: "그림자 발 다리", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ② 그림자 인형극", rigVariant: "v", stats: { hp: 950, dps: 70, range: 0, speed: 168 }, look: "그림자가 흐르는 다리", skillDesc: "그림자 걸음: 원거리 공격 30% 피함", dropOnly: true, rigUpgrade: true }, { id: "leg_doll_w", name: "도자기 구두", faction: "뒤틀린 인형사 (버려진 가족)", set: "유니크 ③ 도자기 인형 여왕", rigVariant: "w", stats: { hp: 1190, dps: 60, range: 0, speed: 168 }, look: "흰 도자기 구두", skillDesc: "깨지지 않는 미소: 체력 30% 아래로 떨어지면 판마다 한 번 4초 무적", dropOnly: true, rigUpgrade: true }, { id: "leg_doll_l", name: "황제 구두", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ① 꼭두각시 황제", rigVariant: "l", stats: { hp: 970, dps: 90, range: 0, speed: 210 }, look: "금빛 굽의 검은 구두", skillDesc: "군림: 엘리트·보스에게 피해 +20%, 꼭두각시 시간 +1초", dropOnly: true, rigUpgrade: true }, { id: "leg_doll_m", name: "태엽 구두", faction: "뒤틀린 인형사 (버려진 가족)", set: "레전더리 ② 태엽 시계탑의 마녀", rigVariant: "m", stats: { hp: 1070, dps: 80, range: 0, speed: 210 }, look: "태엽이 달린 구두", skillDesc: "가속 태엽: 10초마다 3초간 진격·공격 속도 +20%", dropOnly: true, rigUpgrade: true }, { id: "leg_architect", name: "작업화", faction: "철거의 설계자 (무너진 보금자리)", cost: 400, src: "assets/sprites/rig/architect/legF.png", animType: "pivot", stats: { hp: 700, dps: 40, range: 0, speed: 70 }, skillDesc: "안전화: 거점·바리케이드에 주는 피해 +25%" }, { id: "leg_architect_up", name: "강철 작업화", faction: "철거의 설계자 (무너진 보금자리)", cost: 950, src: "assets/sprites/rig/architect/legF_up.png", animType: "pivot", stats: { hp: 900, dps: 60, range: 0, speed: 70 }, skillDesc: "안전화 (강화): 거점·바리케이드에 주는 피해 +35%", rigUpgrade: true }, { id: "leg_architect_a", name: "강철 안전화", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ① 현장 반장", rigVariant: "a", stats: { hp: 1090, dps: 50, range: 0, speed: 112 }, look: "강철 코 안전화", skillDesc: "안전 제일: 받는 피해 -10%, 밀려나지 않음", cost: 1e3, rigUpgrade: true }, { id: "leg_architect_b", name: "방폭 부츠", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ② 폭파 기술자", rigVariant: "b", stats: { hp: 790, dps: 70, range: 0, speed: 112 }, look: "두꺼운 방폭 부츠", skillDesc: "방폭복: 장판·지속 피해 -30%, 받는 피해 -5%", cost: 1e3, rigUpgrade: true }, { id: "leg_architect_c", name: "아웃트리거 다리", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ③ 크레인 기사", rigVariant: "c", stats: { hp: 810, dps: 60, range: 0, speed: 112 }, look: "받침대가 펼쳐지는 다리", skillDesc: "고정 받침: 멈춰 있으면 주는 피해 +20%", cost: 1e3, rigUpgrade: true }, { id: "leg_architect_d", name: "측량 롤러 신발", faction: "철거의 설계자 (무너진 보금자리)", set: "레어 ④ 측량 설계사", rigVariant: "d", stats: { hp: 830, dps: 60, range: 0, speed: 112 }, look: "바퀴 달린 측량 신발", skillDesc: "빠른 실측: 진격 속도 +12%, 걷는 동안 받는 피해 -15%", cost: 1e3, rigUpgrade: true }, { id: "leg_architect_u", name: "무한궤도", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ① 불도저 장갑", rigVariant: "u", stats: { hp: 1260, dps: 60, range: 0, speed: 168 }, look: "작은 무한궤도 다리", skillDesc: "무한궤도: 밀려나지 않음, 장판 무시", dropOnly: true, rigUpgrade: true }, { id: "leg_architect_v", name: "크레인 기초 다리", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ② 타워크레인 거신", rigVariant: "v", stats: { hp: 930, dps: 70, range: 0, speed: 168 }, look: "콘크리트 받침 다리", skillDesc: "기초 공사: 멈춰 있으면 받는 피해 -20%", dropOnly: true, rigUpgrade: true }, { id: "leg_architect_w", name: "유압 다리", faction: "철거의 설계자 (무너진 보금자리)", set: "유니크 ③ 유압 해체 집게", rigVariant: "w", stats: { hp: 910, dps: 80, range: 0, speed: 168 }, look: "피스톤 다리", skillDesc: "분쇄 박자: 기본 공격 5번째마다 집게로 쥐어 추가 피해", dropOnly: true, rigUpgrade: true }, { id: "leg_architect_l", name: "기초석 신발", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ① 대재건의 건축왕", rigVariant: "l", stats: { hp: 1140, dps: 80, range: 0, speed: 210 }, look: "주춧돌 같은 신발", skillDesc: "반석: 받는 피해 -15%, 거점·바리케이드 피해 +20%", dropOnly: true, rigUpgrade: true }, { id: "leg_architect_m", name: "거신 궤도", faction: "철거의 설계자 (무너진 보금자리)", set: "레전더리 ② 종말의 해체 거신", rigVariant: "m", stats: { hp: 1020, dps: 90, range: 0, speed: 210 }, look: "거대한 무한궤도 다리", skillDesc: "짓밟는 궤도: 걸음마다 앞쪽 작은 충격파", dropOnly: true, rigUpgrade: true }, { id: "leg_broadcaster", name: "운동화", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 400, src: "assets/sprites/rig/broadcaster/legF.png", animType: "pivot", stats: { hp: 550, dps: 40, range: 0, speed: 70 }, skillDesc: "잡음 차단: 침묵한 적에게 주는 피해 +20%" }, { id: "leg_broadcaster_up", name: "스피커 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", cost: 950, src: "assets/sprites/rig/broadcaster/legF_up.png", animType: "pivot", stats: { hp: 750, dps: 60, range: 0, speed: 70 }, skillDesc: "잡음 차단 (강화): 침묵한 적에게 주는 피해 +30%", rigUpgrade: true }, { id: "leg_broadcaster_a", name: "스텝 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ① 거리 버스커", rigVariant: "a", stats: { hp: 830, dps: 60, range: 0, speed: 112 }, look: "리듬 타는 굽 부츠", skillDesc: "리듬 스텝: 걷는 동안 받는 피해 -15%", cost: 1e3, rigUpgrade: true }, { id: "leg_broadcaster_b", name: "무대 조명 신발", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ② 해적 방송 DJ", rigVariant: "b", stats: { hp: 680, dps: 70, range: 0, speed: 112 }, look: "불빛 나는 신발", skillDesc: "분위기 메이커: 스킬을 쓰면 3초 공격 속도 +20%", cost: 1e3, rigUpgrade: true }, { id: "leg_broadcaster_c", name: "접지 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ③ 전파 탐지 기사", rigVariant: "c", stats: { hp: 690, dps: 60, range: 0, speed: 112 }, look: "접지선이 달린 부츠", skillDesc: "접지: 감속·기절·속박 시간 -40%", cost: 1e3, rigUpgrade: true }, { id: "leg_broadcaster_d", name: "행진 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레어 ④ 확성기 시위대", rigVariant: "d", stats: { hp: 940, dps: 50, range: 0, speed: 112 }, look: "튼튼한 행진 부츠", skillDesc: "꺾이지 않는 행진: 밀려나지 않음, 받는 피해 -10%", cost: 1e3, rigUpgrade: true }, { id: "leg_broadcaster_u", name: "떠 있는 신발", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ① 심야 라디오의 유령", rigVariant: "u", stats: { hp: 860, dps: 70, range: 0, speed: 168 }, look: "땅에서 살짝 뜬 신발", skillDesc: "유령 걸음: 장판·넉백 무시, 원거리 공격 20% 피함", dropOnly: true, rigUpgrade: true }, { id: "leg_broadcaster_v", name: "진동 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ② 거대 스피커 탑", rigVariant: "v", stats: { hp: 1080, dps: 60, range: 0, speed: 168 }, look: "울리는 진동판 부츠", skillDesc: "공명 걸음: 걸음마다 앞쪽 작은 음파", dropOnly: true, rigUpgrade: true }, { id: "leg_broadcaster_w", name: "데이터 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "유니크 ③ 전파 해커", rigVariant: "w", stats: { hp: 790, dps: 70, range: 0, speed: 168 }, look: "데이터 무늬 부츠", skillDesc: "과부하 코드: 기본 공격 4번째마다 맞은 적 1.5초 침묵", dropOnly: true, rigUpgrade: true }, { id: "leg_broadcaster_l", name: "무대 부츠", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ① 최후의 생방송", rigVariant: "l", stats: { hp: 1070, dps: 70, range: 0, speed: 210 }, look: "금빛 무대 부츠", skillDesc: "커튼콜: 필살기 게이지가 25% 빨리 참", dropOnly: true, rigUpgrade: true }, { id: "leg_broadcaster_m", name: "무음 신발", faction: "침묵의 방송자 (빼앗긴 목소리)", set: "레전더리 ② 정적의 여제", rigVariant: "m", stats: { hp: 1220, dps: 70, range: 0, speed: 210 }, look: "발소리가 나지 않는 신발", skillDesc: "고요한 발걸음: 받는 피해 -10%, 침묵한 적에게 피해 +15%", dropOnly: true, rigUpgrade: true }] }, sets: { mech_a: { character: "mech", tier: "rare", no: 1, name: "포격 사령부", bonus: { "4": "충전 레일 사격 충전 1초 → 0.7초" } }, mech_b: { character: "mech", tier: "rare", no: 2, name: "돌격 강습대", bonus: { "4": "로켓 돌진이 끝날 때 충격파 — 둘레 적 0.5초 기절" } }, kaiju_a: { character: "kaiju", tier: "rare", no: 1, name: "가시 갑각", bonus: { "4": "가시 갑옷 동안 진격 속도 +30%, 되돌림 50% → 80%" } }, kaiju_b: { character: "kaiju", tier: "rare", no: 2, name: "독안개", bonus: { "4": "독 구름·산성 웅덩이가 거점에 2배, 산성에 녹던 적이 쓰러지면 옆 적에게 옮음" } }, hero_a: { character: "hero", tier: "rare", no: 1, name: "타락 기사", bonus: { "4": "회전 베기 3 → 4회전, 돌면서 앞으로 나아감" } }, hero_b: { character: "hero", tier: "rare", no: 2, name: "그림자 마도사", bonus: { "4": "그림자 분신 2 → 3명" } }, chimera_a: { character: "chimera", tier: "rare", no: 1, name: "광폭 실험체", bonus: { "4": "아드레날린 주입 동안 밀려나지 않음" } }, chimera_b: { character: "chimera", tier: "rare", no: 2, name: "조직 사령관", bonus: { "4": "졸개가 쓰러질 때 작은 폭발 (주변 적 피해)" } }, kaiju_u: { character: "kaiju", tier: "unique", no: 1, name: "원시의 군주", bonus: { "2": "포식 쿨다운 -3초", "4": "체력 50% 아래에서 판마다 한 번 재생 폭발 — 체력 30% 회복 + 둘레 적 밀쳐냄" } }, kaiju_c: { character: "kaiju", tier: "rare", no: 3, name: "화산 등딱지", bonus: { "4": "화산 분화 용암탄 8 → 12개" } }, kaiju_d: { character: "kaiju", tier: "rare", no: 4, name: "늪지 포식자", bonus: { "4": "늪 위에서 적이 쓰러지면 체력 2% 회복" } }, kaiju_v: { character: "kaiju", tier: "unique", no: 2, name: "수정 거수", bonus: { "2": "수정 감옥 +2명", "4": "반사 수정막이 끝나면 수정 폭발 (둘레 큰 피해)" } }, kaiju_w: { character: "kaiju", tier: "unique", no: 3, name: "폭풍 해룡", bonus: { "2": "해일이 두 번", "4": "폭풍 충전 번개에 맞은 적 0.3초 기절" } }, kaiju_l: { character: "kaiju", tier: "legendary", no: 1, name: "종말의 거신", bonus: { "2": "대지 뒤집기 범위 +40%", "4": "체력 30% 아래에서 판마다 한 번 거신 각성 — 10초 크기 1.3배·피해 +50%·받는 피해 -50%" } }, kaiju_m: { character: "kaiju", tier: "legendary", no: 2, name: "태고의 용왕", bonus: { "2": "날개 돌풍 뒤 3초 진격 속도 +40%", "4": "숨결이 지난 자리에 금빛 불길 장판 4초" } }, chimera_u: { character: "chimera", tier: "unique", no: 1, name: "완전체 키메라", bonus: { "2": "독이 쌓인 적이 쓰러지면 주변 적에게 독이 튐", "4": "체력 40% 아래에서 판마다 한 번 완전체 각성 — 삼두 포효 바로 + 6초 받는 피해 -50%" } }, chimera_c: { character: "chimera", tier: "rare", no: 3, name: "거미 실험체", bonus: { "4": "거미줄에 걸린 적이 쓰러지면 새끼 거미 1기 (최대 4)" } }, chimera_d: { character: "chimera", tier: "rare", no: 4, name: "박쥐 음파 연구체", bonus: { "4": "박쥐 떼 회복 2배" } }, chimera_v: { character: "chimera", tier: "unique", no: 2, name: "사마귀 칼날 괴인", bonus: { "2": "회전 낫 2개", "4": "천 갈래 참격 동안 쓰러진 적마다 필살기 게이지 +4%" } }, chimera_w: { character: "chimera", tier: "unique", no: 3, name: "심해 상어 괴인", bonus: { "2": "급강하하는 동안 체력 9% 회복", "4": "사냥의 광란 +3초" } }, chimera_l: { character: "chimera", tier: "legendary", no: 1, name: "키메라 군단 총수", bonus: { "2": "최종 병기 +6초", "4": "전군 강화 졸개 +2" } }, chimera_m: { character: "chimera", tier: "legendary", no: 2, name: "만수의 왕", bonus: { "2": "진화 순환이 2개 동시", "4": "만수 행진 5 → 7마리" } }, mech_u: { character: "mech", tier: "unique", no: 1, name: "천둥 거신", bonus: { "2": "연쇄 번개가 1명 더 튐", "4": "천둥 폭풍 동안 스킬 쿨다운 2배 빨리" } }, mech_c: { character: "mech", tier: "rare", no: 3, name: "공병 중장비", bonus: { "4": "강철 방벽이 서 있는 동안 공격 속도 +30%" } }, mech_d: { character: "mech", tier: "rare", no: 4, name: "정찰 저격대", bonus: { "4": "관통 저격에 맞은 첫 적 1.5초 기절, 쿨다운 -2초" } }, mech_v: { character: "mech", tier: "unique", no: 2, name: "플라즈마 정화대", bonus: { "2": "플라즈마 고리가 되돌아옴", "4": "융단 장판 위 적은 받는 피해 +25%" } }, mech_w: { character: "mech", tier: "unique", no: 3, name: "방주 수호기", bonus: { "2": "방패 돌진 쿨다운 -2초", "4": "방주 방벽이 끝날 때 막은 피해의 50%를 앞쪽 충격파로" } }, mech_l: { character: "mech", tier: "legendary", no: 1, name: "기신 아포칼립스", bonus: { "2": "가속포 난사 +6발", "4": "종말의 포를 쏜 뒤 팔·몸통 스킬 쿨다운 초기화" } }, mech_m: { character: "mech", tier: "legendary", no: 2, name: "성간 방랑자", bonus: { "2": "차원 도약 쿨다운 -4초", "4": "유성에 쓰러진 적마다 체력 1% 회복" } }, hero_u: { character: "hero", tier: "unique", no: 1, name: "어둠의 군주", bonus: { "2": "어둠 창에 맞은 적 15% 확률로 세뇌", "4": "일식이 끝날 때 검은 해가 떨어져 화면 큰 피해" } }, hero_c: { character: "hero", tier: "rare", no: 3, name: "사냥꾼 결사", bonus: { "4": "덫 3 → 5개" } }, hero_d: { character: "hero", tier: "rare", no: 4, name: "몰락한 기사단장", bonus: { "4": "기사단 돌격 5 → 8기" } }, hero_v: { character: "hero", tier: "unique", no: 2, name: "공허의 예언자", bonus: { "2": "시간 정지 +1초", "4": "시간 정지 동안 기본 공격 2배 빠름" } }, hero_w: { character: "hero", tier: "unique", no: 3, name: "심연 소환사", bonus: { "2": "그림자 군단 +2기", "4": "영혼 흡수 회복 50% → 100%" } }, hero_l: { character: "hero", tier: "legendary", no: 1, name: "마왕", bonus: { "2": "공포의 오라 +2초", "4": "마왕 강림 동안 쓰러뜨린 적의 30%가 세뇌 아군으로" } }, hero_m: { character: "hero", tier: "legendary", no: 2, name: "별을 먹는 자", bonus: { "2": "유성 사슬 +3번", "4": "별자리 심판 별 7 → 10개" } }, frost_a: { character: "frost", tier: "rare", no: 1, name: "설원 검무", bonus: { "4": "얼음 쌍검 2연타 → 3연타" } }, frost_b: { character: "frost", tier: "rare", no: 2, name: "눈보라 마녀", bonus: { "4": "서리 정령 2 → 3기, 지속 +4초" } }, frost_u: { character: "frost", tier: "unique", no: 1, name: "얼음 여왕", bonus: { "2": "빙결 시간 +0.5초", "4": "빙결을 깨뜨릴 때마다 필살기 게이지 +3%" } }, frost_c: { character: "frost", tier: "rare", no: 3, name: "오로라 가희", bonus: { "4": "오로라 동안 진격 속도 +20%" } }, frost_d: { character: "frost", tier: "rare", no: 4, name: "서리 늑대 사냥꾼", bonus: { "4": "늑대 4 → 6마리" } }, frost_v: { character: "frost", tier: "unique", no: 2, name: "빙하 거인 소환사", bonus: { "2": "빙하 거인 +3초", "4": "빙벽이 깨질 때 파편 폭발 + 빙결" } }, frost_w: { character: "frost", tier: "unique", no: 3, name: "밤의 백조", bonus: { "2": "백조 회전 거리 +50%", "4": "마지막 깃털 폭발이 빙결된 적을 깨뜨려 2배" } }, frost_l: { character: "frost", tier: "legendary", no: 1, name: "영원한 겨울의 여제", bonus: { "2": "냉기 파도 3 → 2초마다", "4": "얼음 별이 터질 때 작은 별 4개로" } }, frost_m: { character: "frost", tier: "legendary", no: 2, name: "달빛 검희", bonus: { "2": "월광 일섬 뒤 다음 기본 공격 3배", "4": "달빛 장판에서 쓰러진 적마다 필살기 게이지 +3%" } }, diver_a: { character: "diver", tier: "rare", no: 1, name: "심해 잠수정", bonus: { "4": "어뢰 일제 발사 3 → 5발, 어뢰 폭발 범위 +20%" } }, diver_b: { character: "diver", tier: "rare", no: 2, name: "심해 등불지기", bonus: { "4": "체력 30% 아래로 떨어지면 등불이 켜져 5초간 받는 피해 -40% (판마다 한 번)" } }, diver_u: { character: "diver", tier: "unique", no: 1, name: "유령선 선장", bonus: { "2": "적을 끌어오거나 밀어낼 때마다 필살기 게이지 +2%", "4": "유령선이 되돌아와 한 번 더 지나감" } }, diver_c: { character: "diver", tier: "rare", no: 3, name: "산호 수호자", bonus: { "4": "산호 벽이 무너질 때 파편 폭발" } }, diver_d: { character: "diver", tier: "rare", no: 4, name: "해파리 발광체", bonus: { "4": "해파리 12 → 18마리" } }, diver_v: { character: "diver", tier: "unique", no: 2, name: "열수구 탐사대", bonus: { "2": "증기 기둥 5 → 7곳", "4": "증기 장막 동안 받는 피해 -30%" } }, diver_w: { character: "diver", tier: "unique", no: 3, name: "고대 해신 기사", bonus: { "2": "해신의 삼지창 범위 +30%", "4": "고대 방벽이 끝날 때 최대 체력 10% 회복" } }, diver_l: { character: "diver", tier: "legendary", no: 1, name: "리바이어던", bonus: { "2": "심해 압력장 범위 +40%", "4": "강림 뒤 10초간 받는 피해 -40%" } }, diver_m: { character: "diver", tier: "legendary", no: 2, name: "별바다 항해사", bonus: { "2": "별똥 작살비 +4개", "4": "은하 해류 동안 스킬 쿨다운 2배 빨리" } }, saint_a: { character: "saint", tier: "rare", no: 1, name: "종지기 수녀", bonus: { "4": "기절한 적에게 주는 피해 +20%" } }, saint_b: { character: "saint", tier: "rare", no: 2, name: "붉은 실 재봉사", bonus: { "4": "실로 이어진 적이 쓰러지면 실이 가장 가까운 적에게 옮겨 붙음" } }, saint_u: { character: "saint", tier: "unique", no: 1, name: "천 개의 실 날개", bonus: { "2": "꿰맬 수 있는 아군 수 +2", "4": "꿰맨 아군이 쓰러질 때 실이 터져 주변 적 피해 + 1초 속박" } }, saint_c: { character: "saint", tier: "rare", no: 3, name: "약초 치유사", bonus: { "4": "치유의 비 동안 쓰러진 적 2명이 꿰맨 아군으로" } }, saint_d: { character: "saint", tier: "rare", no: 4, name: "눈물의 조각상", bonus: { "4": "석화 +1.5초" } }, saint_v: { character: "saint", tier: "unique", no: 2, name: "나비 실 수녀", bonus: { "2": "나비 떼 +10", "4": "도취한 적에게 피해 +30%" } }, saint_w: { character: "saint", tier: "unique", no: 3, name: "흑철 재봉 기계", bonus: { "2": "기계 재봉 12 → 18번", "4": "표식 적이 쓰러지면 바로 꿰맨 아군 (최대 4)" } }, saint_l: { character: "saint", tier: "legendary", no: 1, name: "운명의 직조자", bonus: { "2": "운명 재봉 +1초", "4": "생명의 직물이 성녀도 30% 회복" } }, saint_m: { character: "saint", tier: "legendary", no: 2, name: "진홍 장미 성녀", bonus: { "2": "넝쿨 포박 +2명", "4": "장미 정원에서 쓰러진 적이 꿰맨 아군으로" } }, doll_a: { character: "doll", tier: "rare", no: 1, name: "태엽 장난감 공방", bonus: { "4": "깜짝 상자 포탄의 작은 장난감 3 → 5개" } }, doll_b: { character: "doll", tier: "rare", no: 2, name: "인형극 연출가", bonus: { "4": "꼭두각시가 주는 피해 +50%" } }, doll_u: { character: "doll", tier: "unique", no: 1, name: "영원한 가족", bonus: { "2": "꼭두각시 시간 +2초", "4": "아빠 곰과 함께 있을 때 쓰러진 적은 토끼 인형으로 (아빠 곰 한 번에 최대 3)" } }, doll_c: { character: "doll", tier: "rare", no: 3, name: "오르골 소녀", bonus: { "4": "자장가 +2초" } }, doll_d: { character: "doll", tier: "rare", no: 4, name: "종이 인형 마술사", bonus: { "4": "종이 분신이 찢어질 때 종이학 5마리" } }, doll_v: { character: "doll", tier: "unique", no: 2, name: "그림자 인형극", bonus: { "2": "그림자 연극 +3초", "4": "그림자 연극 동안 적이 쓰러지면 가장 가까운 적이 3초 꼭두각시로" } }, doll_w: { character: "doll", tier: "unique", no: 3, name: "도자기 인형 여왕", bonus: { "2": "티 파티 +2명", "4": "깨진 찻잔 폭발 2배" } }, doll_l: { character: "doll", tier: "legendary", no: 1, name: "꼭두각시 황제", bonus: { "2": "황금 실 표식 3 → 2번", "4": "실의 왕좌 +4초" } }, doll_m: { character: "doll", tier: "legendary", no: 2, name: "태엽 시계탑의 마녀", bonus: { "2": "자정의 종 폭발 범위 +50%", "4": "시간 되감기 쿨다운 절반 (16 → 8초)" } }, architect_a: { character: "architect", tier: "rare", no: 1, name: "현장 반장", bonus: { "4": "안전 펜스 +2초" } }, architect_b: { character: "architect", tier: "rare", no: 2, name: "폭파 기술자", bonus: { "4": "설치 폭탄 폭발 범위 +50%" } }, architect_c: { character: "architect", tier: "rare", no: 3, name: "크레인 기사", bonus: { "4": "철골 낙하 +4개" } }, architect_d: { character: "architect", tier: "rare", no: 4, name: "측량 설계사", bonus: { "4": "표식 적을 쓰러뜨리면 필살기 게이지 +3%" } }, architect_u: { character: "architect", tier: "unique", no: 1, name: "불도저 장갑", bonus: { "2": "삽날 방패 +2초", "4": "평탄화 돌진에 지나간 적 1초 기절" } }, architect_v: { character: "architect", tier: "unique", no: 2, name: "타워크레인 거신", bonus: { "2": "철골 폭우 +6개", "4": "평형추 낙하 범위 +50%" } }, architect_w: { character: "architect", tier: "unique", no: 3, name: "유압 해체 집게", bonus: { "2": "해체 분쇄 +1번", "4": "과압 +3초" } }, architect_l: { character: "architect", tier: "legendary", no: 1, name: "대재건의 건축왕", bonus: { "2": "도시 재건 +2초", "4": "도시 재건 성벽이 무너질 때 피해 2배" } }, architect_m: { character: "architect", tier: "legendary", no: 2, name: "종말의 해체 거신", bonus: { "2": "최종 철거 +1번", "4": "지반 붕괴 안의 거점 피해 3배" } }, broadcaster_a: { character: "broadcaster", tier: "rare", no: 1, name: "거리 버스커", bonus: { "4": "앵콜 공연 +3초" } }, broadcaster_b: { character: "broadcaster", tier: "rare", no: 2, name: "해적 방송 DJ", bonus: { "4": "비트 드롭 +2번" } }, broadcaster_c: { character: "broadcaster", tier: "rare", no: 3, name: "전파 탐지 기사", bonus: { "4": "지향 전파 사거리 +150" } }, broadcaster_d: { character: "broadcaster", tier: "rare", no: 4, name: "확성기 시위대", bonus: { "4": "함성 공포 +1.5초" } }, broadcaster_u: { character: "broadcaster", tier: "unique", no: 1, name: "심야 라디오의 유령", bonus: { "2": "유령 주파수 +2초", "4": "침묵한 적을 쓰러뜨리면 필살기 게이지 +4%" } }, broadcaster_v: { character: "broadcaster", tier: "unique", no: 2, name: "거대 스피커 탑", bonus: { "2": "초저음 폭격 간격 2 → 1.5초 (+1번)", "4": "음파 방벽 +2초" } }, broadcaster_w: { character: "broadcaster", tier: "unique", no: 3, name: "전파 해커", bonus: { "2": "방송 탈취 +2명", "4": "케이블로 이은 적 2초 침묵" } }, broadcaster_l: { character: "broadcaster", tier: "legendary", no: 1, name: "최후의 생방송", bonus: { "2": "진실의 방송 +3초", "4": "절규에 2초 침묵" } }, broadcaster_m: { character: "broadcaster", tier: "legendary", no: 2, name: "정적의 여제", bonus: { "2": "절대 정적 +2초", "4": "진공 장막 +3초" } } } };

// ../js/data/parts.js
var PARTS_DB = {
  head: [
    {
      id: "none",
      name: "[파츠제거]",
      faction: "해제",
      cost: 0,
      src: "",
      animType: "pivot",
      stats: { hp: 0, dps: 0, range: 0, speed: 0 }
    },
    {
      id: "head_red_robot",
      name: "기본 머리",
      faction: "거대로봇 (메카닉)",
      cost: 0,
      // 기본 로봇 파츠
      src: "assets/sprites/parts/robot/red_head.png",
      animType: "pivot",
      stats: { hp: 800, dps: 80, range: 40, speed: 10 },
      skillDesc: "다안 레이저 센서: 치명타 확률 20% 및 범위 조준",
      live2dStyle: {
        background: "linear-gradient(135deg, #ff0055, #330011)",
        clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
        boxShadow: "0 0 15px #ff0055"
      },
      pixelStyle: {
        background: "#ff0055",
        borderColor: "#440011",
        boxShadow: "inset -4px -4px 0 #aa0033, 0 0 10px rgba(255, 0, 85, 0.8)"
      }
    },
    {
      id: "head_chimera",
      name: "바이오 키메라 헤드",
      faction: "합성괴인 (키메라)",
      cost: 0,
      // 기본 제공
      stats: { hp: 500, dps: 50, range: 0, speed: 10 },
      skillDesc: "체력 50% 이하 시 자동 거대화 및 실드 전개 기믹 작동",
      live2dStyle: {
        background: "linear-gradient(135deg, #00ffcc, #9900ff)",
        clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
        boxShadow: "0 0 15px #00ffcc"
      },
      pixelStyle: {
        background: "#00ffcc",
        borderColor: "#004433",
        boxShadow: "inset -4px -4px 0 #00aa88, 0 0 10px rgba(0, 255, 204, 0.6)"
      }
    },
    {
      id: "head_mutant",
      name: "돌연변이 포자 뿔",
      faction: "거대괴수 (돌연변이)",
      cost: 300,
      stats: { hp: 900, dps: 30, range: 0, speed: 0 },
      skillDesc: "전투 중 초당 최대 체력의 2%씩 지속 재생",
      live2dStyle: {
        background: "linear-gradient(135deg, #00ff66, #225500)",
        clipPath: "polygon(50% 0%, 90% 20%, 100% 80%, 70% 100%, 30% 100%, 0% 80%, 10% 20%)",
        boxShadow: "0 0 15px #00ff66"
      },
      pixelStyle: {
        background: "#00ff66",
        borderColor: "#003311",
        boxShadow: "inset -4px -4px 0 #008833, 0 0 10px rgba(0, 255, 102, 0.6)"
      }
    },
    {
      id: "head_mech",
      name: "타겟팅 레이저 바이저",
      faction: "거대로봇 (메카닉)",
      cost: 500,
      stats: { hp: 400, dps: 120, range: 50, speed: 5 },
      skillDesc: "적의 대공망 교란 및 치명타 확률 15% 증가",
      live2dStyle: {
        background: "linear-gradient(135deg, #ffcc00, #ff0055)",
        clipPath: "polygon(20% 0%, 80% 0%, 100% 50%, 80% 100%, 20% 100%, 0% 50%)",
        boxShadow: "0 0 15px #ffcc00"
      },
      pixelStyle: {
        background: "#ffcc00",
        borderColor: "#554400",
        boxShadow: "inset -4px -4px 0 #aa8800, 0 0 10px rgba(255, 204, 0, 0.8)"
      }
    },
    {
      id: "head_hero",
      name: "세뇌 스마트 구속구",
      faction: "타락 히어로 (세뇌)",
      cost: 700,
      stats: { hp: 600, dps: 90, range: 30, speed: 15 },
      skillDesc: "적 보병 소멸 시 25% 확률로 즉시 아군 미니언 징집",
      live2dStyle: {
        background: "linear-gradient(135deg, #ff0055, #330011)",
        clipPath: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
        boxShadow: "0 0 15px #ff0055"
      },
      pixelStyle: {
        background: "#ff0055",
        borderColor: "#440011",
        boxShadow: "inset -4px -4px 0 #aa0033, 0 0 10px rgba(255, 0, 85, 0.8)"
      }
    }
  ],
  body: [
    {
      id: "none",
      name: "[파츠제거]",
      faction: "해제",
      cost: 0,
      src: "",
      animType: "pivot",
      stats: { hp: 0, dps: 0, range: 0, speed: 0 }
    },
    {
      id: "body_red_robot",
      name: "기본 가슴",
      faction: "거대로봇 (메카닉)",
      cost: 0,
      src: "assets/sprites/parts/robot/red_body.png",
      animType: "pivot",
      stats: { hp: 1600, dps: 60, range: 0, speed: 5 },
      skillDesc: "중앙 엑시온 코어: 피격 시 에너지 반사 파동 방출 및 방어력 상승",
      live2dStyle: {
        background: "linear-gradient(180deg, #441122, #11050c)",
        borderColor: "#ff0055"
      },
      pixelStyle: {
        background: "#441122",
        borderColor: "#11050c",
        boxShadow: "inset -6px -6px 0 #220811, 4px 4px 0 #ff0055"
      }
    },
    {
      id: "body_chimera",
      name: "강화 생체 코어",
      faction: "합성괴인 (키메라)",
      cost: 0,
      stats: { hp: 1200, dps: 50, range: 0, speed: 10 },
      skillDesc: "기본 데미지 감소 10% 및 출격 시 졸개 미니언 2기 소환",
      live2dStyle: {
        background: "linear-gradient(180deg, #2a2a4e, #111122)",
        borderColor: "#00ffcc"
      },
      pixelStyle: {
        background: "#332255",
        borderColor: "#110022",
        boxShadow: "inset -6px -6px 0 #221133, 4px 4px 0 #00ffcc"
      }
    },
    {
      id: "body_mutant",
      name: "재생 세포 외피",
      faction: "거대괴수 (돌연변이)",
      cost: 400,
      stats: { hp: 2e3, dps: 30, range: 0, speed: -10 },
      skillDesc: "압도적인 최대 체력 보강 및 적 포화 돌파 시 경직 저항",
      live2dStyle: {
        background: "linear-gradient(180deg, #1f3a1f, #081108)",
        borderColor: "#00ff66"
      },
      pixelStyle: {
        background: "#224422",
        borderColor: "#051105",
        boxShadow: "inset -6px -6px 0 #112211, 4px 4px 0 #00ff66"
      }
    },
    {
      id: "body_mech",
      name: "아다만티움 장갑 코어",
      faction: "거대로봇 (메카닉)",
      cost: 600,
      stats: { hp: 1500, dps: 80, range: 0, speed: 0 },
      skillDesc: "물리 방어력 극대화 및 피격 시 에너지 반사 실드 가동",
      live2dStyle: {
        background: "linear-gradient(180deg, #444455, #111122)",
        borderColor: "#ffcc00"
      },
      pixelStyle: {
        background: "#444455",
        borderColor: "#111122",
        boxShadow: "inset -6px -6px 0 #222233, 4px 4px 0 #ffcc00"
      }
    },
    {
      id: "body_hero",
      name: "흑마법 룬 갑옷",
      faction: "타락 히어로 (세뇌)",
      cost: 800,
      stats: { hp: 1300, dps: 120, range: 0, speed: 20 },
      skillDesc: "주변 150px 내 적 전체에게 매초 흑마법 저주 지속 데미지",
      live2dStyle: {
        background: "linear-gradient(180deg, #330022, #110008)",
        borderColor: "#ff0055"
      },
      pixelStyle: {
        background: "#440022",
        borderColor: "#110005",
        boxShadow: "inset -6px -6px 0 #220011, 4px 4px 0 #ff0055"
      }
    }
  ],
  arm: [
    {
      id: "none",
      name: "[파츠제거]",
      faction: "해제",
      cost: 0,
      src: "",
      rightSrc: "",
      leftSrc: "",
      animType: "pivot",
      stats: { hp: 0, dps: 0, range: 0, speed: 0 }
    },
    {
      id: "arm_red_robot",
      name: "기본 팔",
      faction: "거대로봇 (메카닉)",
      cost: 0,
      src: "assets/sprites/parts/robot/red_arm_r.png",
      rightSrc: "assets/sprites/parts/robot/red_arm_l.png",
      leftSrc: "assets/sprites/parts/robot/red_arm_r.png",
      animType: "pivot",
      stats: { hp: 400, dps: 300, range: 200, speed: 10 },
      skillDesc: "양팔 더블 블레이드 고속 연타 참격 및 범위 공격",
      attackType: "melee",
      live2dStyle: {
        background: "linear-gradient(180deg, #ff0055, #330011)",
        borderColor: "#ff0055"
      },
      pixelStyle: {
        background: "#ff0055",
        borderColor: "#550011",
        boxShadow: "inset -4px -4px 0 #aa0033, 0 0 12px rgba(255, 0, 85, 0.8)"
      }
    },
    {
      id: "arm_chimera",
      name: "플라즈마 커터 팔",
      faction: "합성괴인 (키메라)",
      cost: 0,
      stats: { hp: 300, dps: 200, range: 180, speed: 10 },
      skillDesc: "단일 대상 고속 참격 (공격 모션 시 전방 클로 이펙트 생성)",
      attackType: "melee",
      live2dStyle: {
        background: "linear-gradient(180deg, #ff0055, #330011)",
        borderColor: "#ff0055"
      },
      pixelStyle: {
        background: "#ff0055",
        borderColor: "#550011",
        boxShadow: "inset -4px -4px 0 #aa0033, 0 0 12px rgba(255, 0, 85, 0.8)"
      }
    },
    {
      id: "arm_mech_laser",
      name: "레이저 포대",
      faction: "거대로봇 (메카닉)",
      cost: 500,
      src: "assets/sprites/parts/robot/arm_laser_r.png",
      rightSrc: "assets/sprites/parts/robot/arm_laser_r.png",
      leftSrc: "assets/sprites/parts/robot/red_arm_r.png",
      rightPivot: { pivotX: 22, pivotY: 18, offsetX: 13, offsetY: 2, renderWidth: 44, renderHeight: 79 },
      animType: "pivot",
      stats: { hp: 200, dps: 350, range: 350, speed: 0 },
      skillDesc: "단일 보스급 영웅 타겟 방어력 관통 지속 레이저 파동 딜링",
      attackType: "laser",
      live2dStyle: {
        background: "linear-gradient(180deg, #00ccff, #002244)",
        borderColor: "#00ccff"
      },
      pixelStyle: {
        background: "#00ccff",
        borderColor: "#003366",
        boxShadow: "inset -4px -4px 0 #006699, 0 0 15px rgba(0, 204, 255, 0.8)"
      }
    },
    {
      id: "arm_mech_missile",
      name: "미사일 포드 (Missile Pod)",
      faction: "거대로봇 (메카닉)",
      cost: 650,
      stats: { hp: 250, dps: 280, range: 400, speed: -5 },
      skillDesc: "적 쫄몹 웨이브를 지우기 위한 광역 폭발형 유도 미사일 동시 3발 사출",
      attackType: "missile",
      live2dStyle: {
        background: "linear-gradient(180deg, #ffcc00, #332200)",
        borderColor: "#ffcc00"
      },
      pixelStyle: {
        background: "#ffcc00",
        borderColor: "#554400",
        boxShadow: "inset -4px -4px 0 #aa8800, 0 0 15px rgba(255, 204, 0, 0.8)"
      }
    },
    {
      id: "arm_hero_wave",
      name: "세뇌 파동 지팡이",
      faction: "타락 히어로 (세뇌)",
      cost: 850,
      stats: { hp: 400, dps: 300, range: 280, speed: 15 },
      skillDesc: "전방 광역 어둠 파동 방출 및 피격 적군 속도 50% 감속 CC",
      attackType: "wave",
      live2dStyle: {
        background: "linear-gradient(180deg, #9900ff, #220033)",
        borderColor: "#9900ff"
      },
      pixelStyle: {
        background: "#9900ff",
        borderColor: "#330055",
        boxShadow: "inset -4px -4px 0 #6600aa, 0 0 15px rgba(153, 0, 255, 0.8)"
      }
    }
  ],
  leg: [
    {
      id: "none",
      name: "[파츠제거]",
      faction: "해제",
      cost: 0,
      src: "",
      rightSrc: "",
      leftSrc: "",
      animType: "pivot",
      stats: { hp: 0, dps: 0, range: 0, speed: 0 }
    },
    {
      id: "leg_red_robot",
      name: "기본 다리",
      faction: "거대로봇 (메카닉)",
      cost: 0,
      src: "assets/sprites/parts/robot/red_leg.png",
      animType: "pivot",
      stats: { hp: 500, dps: 30, range: 0, speed: 20 },
      skillDesc: "충격 흡수 유압 서스펜션: 이동속도 증가 및 진격 기동",
      live2dStyle: {
        background: "linear-gradient(180deg, #00ff66, #003311)",
        borderColor: "#00ff66"
      },
      pixelStyle: {
        background: "#00ff66",
        borderColor: "#003311",
        boxShadow: "inset -4px -4px 0 #00aa44, 0 0 12px rgba(0, 255, 102, 0.8)"
      }
    },
    {
      id: "leg_chimera",
      name: "지진 분쇄 다리",
      faction: "합성괴인 (키메라)",
      cost: 0,
      stats: { hp: 500, dps: 80, range: 0, speed: 80 },
      skillDesc: "전진 시 주변 지면에 지속적인 광역 충동 및 지진 이펙트 발동",
      live2dStyle: {
        background: "linear-gradient(180deg, #1f1f3a, #080811)",
        borderColor: "#00ccff"
      },
      pixelStyle: {
        background: "#112244",
        borderColor: "#000811",
        boxShadow: "inset -4px -4px 0 #081122"
      }
    },
    {
      id: "leg_mutant",
      name: "점액질 기동 포자",
      faction: "거대괴수 (돌연변이)",
      cost: 350,
      stats: { hp: 1e3, dps: 30, range: 0, speed: 70 },
      skillDesc: "이동 중 지나간 길에 유독성 점액을 남겨 적의 접근 봉쇄",
      live2dStyle: {
        background: "linear-gradient(180deg, #1f3a1f, #081108)",
        borderColor: "#00ff66"
      },
      pixelStyle: {
        background: "#113311",
        borderColor: "#051105",
        boxShadow: "inset -4px -4px 0 #082208"
      }
    },
    {
      id: "leg_mech_wheel",
      name: "대전차 무한궤도 바퀴",
      faction: "거대로봇 (메카닉)",
      cost: 600,
      stats: { hp: 700, dps: 150, range: 0, speed: 150 },
      skillDesc: "이동 속도가 기하급수적으로 증가하며 적 바리케이드 충돌 무시 및 돌진 데미지",
      live2dStyle: {
        background: "linear-gradient(180deg, #443300, #110800)",
        borderColor: "#ffcc00"
      },
      pixelStyle: {
        background: "#554400",
        borderColor: "#110800",
        boxShadow: "inset -4px -4px 0 #332200"
      }
    },
    {
      id: "leg_hero_hover",
      name: "반중력 부양 장치",
      faction: "타락 히어로 (세뇌)",
      cost: 800,
      stats: { hp: 600, dps: 100, range: 0, speed: 130 },
      skillDesc: "공중에 부양하여 전진함으로써 지상 지뢰 및 덫 기믹 완벽 무시",
      live2dStyle: {
        background: "linear-gradient(180deg, #330055, #0a0011)",
        borderColor: "#9900ff"
      },
      pixelStyle: {
        background: "#440066",
        borderColor: "#110022",
        boxShadow: "inset -4px -4px 0 #220033"
      }
    }
  ]
};

// ../js/engine_v2/sets_v2.js
var SET_TIERS = {
  rare: { name: "레어", minGrade: "rare" },
  unique: { name: "유니크", minGrade: "unique" },
  legendary: { name: "레전더리", minGrade: "legendary" }
};
var SETS = {
  // ---- 기존 4종: A·B 세트 = 레어 ①·② (Q-008 S1·S3) ----
  mech_a: { character: "mech", tier: "rare", no: 1, name: "포격 사령부", bonus: { 4: "충전 레일 사격 충전 1초 → 0.7초" } },
  mech_b: { character: "mech", tier: "rare", no: 2, name: "돌격 강습대", bonus: { 4: "로켓 돌진이 끝날 때 충격파 — 둘레 적 0.5초 기절" } },
  kaiju_a: { character: "kaiju", tier: "rare", no: 1, name: "가시 갑각", bonus: { 4: "가시 갑옷 동안 진격 속도 +30%, 되돌림 50% → 80%" } },
  kaiju_b: { character: "kaiju", tier: "rare", no: 2, name: "독안개", bonus: { 4: "독 구름·산성 웅덩이가 거점에 2배, 산성에 녹던 적이 쓰러지면 옆 적에게 옮음" } },
  hero_a: { character: "hero", tier: "rare", no: 1, name: "타락 기사", bonus: { 4: "회전 베기 3 → 4회전, 돌면서 앞으로 나아감" } },
  hero_b: { character: "hero", tier: "rare", no: 2, name: "그림자 마도사", bonus: { 4: "그림자 분신 2 → 3명" } },
  chimera_a: { character: "chimera", tier: "rare", no: 1, name: "광폭 실험체", bonus: { 4: "아드레날린 주입 동안 밀려나지 않음" } },
  chimera_b: { character: "chimera", tier: "rare", no: 2, name: "조직 사령관", bonus: { 4: "졸개가 쓰러질 때 작은 폭발 (주변 적 피해)" } }
  // 유니크 세트(…_u)·새 캐릭터 세트는 그 세트를 만들 때 더함 (단계 3·4)
};
var SET_ID_RE = /^(?:head|body|arm|leg)_([a-z]+)_([abcduvwlm])$/;
function setIdOf(part) {
  const id = typeof part === "string" ? part : part && part.id;
  const m = SET_ID_RE.exec(id || "");
  const sid = m ? `${m[1]}_${m[2]}` : null;
  return sid && SETS[sid] ? sid : null;
}
function setOf(part) {
  const sid = setIdOf(part);
  return sid ? { id: sid, ...SETS[sid] } : null;
}
function minGradeOf(part) {
  const s = setOf(part);
  return s ? SET_TIERS[s.tier].minGrade : "common";
}
function dropGroupOf(part) {
  const s = setOf(part);
  return s ? s.tier : "base";
}
var DROP_ONLY_GROUPS = /* @__PURE__ */ new Set(["unique", "legendary"]);
function isDropOnly(part) {
  return !!part && part.id !== "none" && (!!part.dropOnly || DROP_ONLY_GROUPS.has(dropGroupOf(part)));
}
function setCounts(partsObj) {
  const out = {};
  for (const p of Object.values(partsObj || {})) {
    const sid = setIdOf(p);
    if (sid) out[sid] = (out[sid] || 0) + 1;
  }
  return out;
}
var SET_PERKS = {
  mech_a: { need: 2, supportTime: 3, text: "협력 출격 시간 +3초" },
  chimera_b: { need: 2, supportCd: 5, text: "협력 대기 시간 −5초" },
  hero_b: { need: 2, dispatchLoot: 0.2, text: "이 캐릭터를 파견하면 보상 +20%" }
};
function setPerkOf(partsObj, key) {
  const counts = setCounts(partsObj);
  return Object.entries(SET_PERKS).reduce((sum, [sid, p]) => sum + ((counts[sid] || 0) >= p.need ? p[key] || 0 : 0), 0);
}

// ../js/engine_v2/rules/gameData_v2.js
var appliedHash = null;
function applyGameData(data) {
  if (!data || data.format !== 1) throw new Error("게임 데이터 형식이 다릅니다");
  if (appliedHash === data.hash) return false;
  for (const [slot, list] of Object.entries(data.parts)) {
    const db = PARTS_DB[slot] || (PARTS_DB[slot] = []);
    db.splice(0, db.length, ...list);
  }
  for (const k of Object.keys(SETS)) delete SETS[k];
  Object.assign(SETS, data.sets);
  appliedHash = data.hash;
  return true;
}
var gameDataHash = () => appliedHash;

// src/lib/router.js
var Router = class {
  constructor() {
    this.routes = [];
  }
  add(method, pattern, handler, opts = {}) {
    const keys = [];
    const re = new RegExp("^" + pattern.replace(/\//g, "\\/").replace(/:(\w+)/g, (_, k) => {
      keys.push(k);
      return "([^/]+)";
    }) + "$");
    this.routes.push({ method, re, keys, handler, auth: opts.auth || "none" });
    return this;
  }
  /** @returns {{ route, params } | { allowed: string[] } | null} */
  match(method, path) {
    const allowed = [];
    for (const r of this.routes) {
      const m = r.re.exec(path);
      if (!m) continue;
      if (r.method !== method) {
        allowed.push(r.method);
        continue;
      }
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return { route: r, params };
    }
    return allowed.length ? { allowed } : null;
  }
};

// src/lib/http.js
var ApiError = class extends Error {
  /** @param {number} status HTTP 상태 · @param {string} code 오류 코드(설계_API 1-2) · @param {object} [extra] 응답 error에 더할 값 */
  constructor(status, code, message = code, extra = void 0) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
};
var badInput = (message, extra) => new ApiError(400, "INVALID_INPUT", message, extra);
var ALLOW_HEADERS = "authorization, content-type, x-install-id, x-app-version, x-platform";
var ALLOW_METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";
function corsHeaders(request, env2) {
  const origin = request.headers.get("origin");
  if (!origin) return {};
  const allowed = String(env2.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-headers": ALLOW_HEADERS,
    "access-control-allow-methods": ALLOW_METHODS,
    "access-control-max-age": "7200",
    vary: "origin"
  };
}
function respond(request, env2, status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...corsHeaders(request, env2), ...extraHeaders }
  });
}
function ok(ctx, data, status = 200) {
  return respond(ctx.request, ctx.env, status, { ok: true, data, serverTime: ctx.now });
}
function fail(request, env2, now, err) {
  const error = { code: err.code, message: err.message, ...err.extra || {} };
  const headers = err.status === 429 && err.extra?.retryAfter ? { "retry-after": String(err.extra.retryAfter) } : {};
  return respond(request, env2, err.status, { ok: false, error, serverTime: now }, headers);
}
function preflight(request, env2) {
  return new Response(null, { status: 204, headers: corsHeaders(request, env2) });
}
function fitJson(full, lean, max) {
  const s = JSON.stringify(full);
  return s.length <= max ? s : JSON.stringify(lean);
}
async function readJson(request, maxBytes = 256 * 1024) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > maxBytes) throw new ApiError(413, "INVALID_INPUT", "요청 본문이 너무 큽니다");
  const text2 = await request.text();
  if (text2.length > maxBytes) throw new ApiError(413, "INVALID_INPUT", "요청 본문이 너무 큽니다");
  if (!text2) return {};
  try {
    const v = JSON.parse(text2);
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("object");
    return v;
  } catch (e) {
    throw badInput("JSON 본문이 올바르지 않습니다");
  }
}

// src/lib/login.js
var REFETCH_MS = 6e4;
var KEEP_MS = 36e5;
var ALG = { ES256: [{ name: "ECDSA", namedCurve: "P-256" }, { name: "ECDSA", hash: "SHA-256" }], RS256: [{ name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, { name: "RSASSA-PKCS1-v1_5" }] };
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var cache = { keys: /* @__PURE__ */ new Map(), at: 0 };
var deny = () => new ApiError(401, "UNAUTHORIZED", "로그인이 필요합니다");
var b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
var json = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
async function keyOf(env2, header, now) {
  const id = `${header.alg}:${header.kid}`;
  if (!cache.keys.has(id) && now - cache.at > REFETCH_MS || now - cache.at > KEEP_MS) {
    const r = await fetch(`${env2.SUPABASE_URL}/auth/v1/.well-known/jwks.json`).catch(() => null);
    if (r?.ok) {
      const keys = /* @__PURE__ */ new Map();
      for (const k of (await r.json()).keys || []) {
        const alg = k.alg || (k.kty === "EC" ? "ES256" : "RS256");
        if (ALG[alg]) keys.set(`${alg}:${k.kid}`, await crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e, crv: k.crv, x: k.x, y: k.y }, ALG[alg][0], false, ["verify"]));
      }
      cache = { keys, at: now };
    } else if (!cache.keys.has(id)) throw new ApiError(503, "SERVER_ERROR", "로그인 확인용 키를 받지 못했습니다");
  }
  return cache.keys.get(id);
}
async function verifyLogin(env2, token, now = Date.now()) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3 || token.length > 8192) throw deny();
  let header, claims, sig;
  try {
    header = json(parts[0]);
    claims = json(parts[1]);
    sig = b64(parts[2]);
  } catch (e) {
    throw deny();
  }
  if (!Object.hasOwn(ALG, header?.alg) || typeof header.kid !== "string") throw deny();
  const key = await keyOf(env2, header, now);
  if (!key || !await crypto.subtle.verify(ALG[header.alg][1], key, sig, new TextEncoder().encode(`${parts[0]}.${parts[1]}`))) throw deny();
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== `${env2.SUPABASE_URL}/auth/v1` || !aud.includes("authenticated") || claims.role !== "authenticated" || claims.is_anonymous === true || !UUID.test(claims.sub || "") || !UUID.test(claims.session_id || "")) throw deny();
  if (!Number.isFinite(claims.exp) || claims.exp * 1e3 <= now) throw new ApiError(401, "TOKEN_EXPIRED", "다시 로그인이 필요합니다");
  return { uid: claims.sub, sid: claims.session_id };
}
var bearer = (ctx) => (/^Bearer\s+(.+)$/i.exec(ctx.request.headers.get("authorization") || "") || [])[1] || null;
async function requireGoogle(ctx) {
  const { uid, sid } = await verifyLogin(ctx.env, bearer(ctx), ctx.now);
  const r = await ctx.env.DB.prepare(`SELECT a.email, (SELECT i.provider_id FROM auth.identities i WHERE i.user_id = a.id AND i.provider = 'google' ORDER BY i.created_at LIMIT 1) AS sub
        FROM auth.users a WHERE a.id = ?1 AND EXISTS (SELECT 1 FROM auth.sessions s WHERE s.id = ?2 AND s.user_id = a.id)`).bind(uid, sid).first();
  if (!r) throw deny();
  if (!r.sub) throw new ApiError(403, "FORBIDDEN", "구글 계정으로 로그인해 주세요");
  return { uid, sub: r.sub, email: r.email };
}
function maskEmail(email) {
  if (!email) return null;
  const [id, dom] = String(email).split("@");
  return `${id.slice(0, Math.min(3, id.length))}${"*".repeat(Math.max(2, id.length - 3))}@${dom || ""}`;
}

// ../js/engine_v2/clock_v2.js
var offsetMs = 0;
function gameNow() {
  return Date.now() + offsetMs;
}

// ../js/engine_v2/kstTime_v2.js
var DAY_MS = 24 * 60 * 60 * 1e3;
function kstDayKey(now = gameNow()) {
  return new Date(now + 9 * 60 * 60 * 1e3).toISOString().slice(0, 10);
}
function kstWeekKey(now = gameNow()) {
  const date = new Date(now + 9 * 60 * 60 * 1e3);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}

// src/lib/context.js
var PLATFORMS = { android: "android", app: "android", web: "web", ios: "ios" };
function makeContext(request, env2, execCtx, params, now = Date.now()) {
  const url = new URL(request.url);
  const h = request.headers;
  const platform = PLATFORMS[(h.get("x-platform") || "").toLowerCase()] || null;
  return {
    request,
    env: env2,
    execCtx,
    url,
    params,
    now,
    day: kstDayKey(now),
    week: kstWeekKey(now),
    installId: (h.get("x-install-id") || "").slice(0, 64) || null,
    appVersion: (h.get("x-app-version") || "").slice(0, 20) || null,
    platform,
    user: null
  };
}
function requireInstall(ctx) {
  if (!ctx.installId || !/^[\w-]{8,64}$/.test(ctx.installId)) throw badInput("X-Install-Id 헤더가 필요합니다", { field: "x-install-id" });
}
async function requireUser(ctx) {
  const { uid, sid } = await verifyLogin(ctx.env, bearer(ctx), ctx.now);
  const row2 = await ctx.env.DB.prepare(`SELECT u.user_no, u.id, u.status, u.created_at, u.pass_until, u.has_no_ads, EXISTS (SELECT 1 FROM auth.sessions s WHERE s.id = ?1 AND s.user_id = u.id) AS alive
        FROM users u WHERE u.id = ?2`).bind(sid, uid).first();
  if (!row2 || row2.status === "deleted" || !row2.alive) throw new ApiError(401, "UNAUTHORIZED", "로그인이 필요합니다");
  if (row2.status === "restricted" || row2.status === "banned") throw new ApiError(403, "ACCOUNT_RESTRICTED", "이용이 제한된 계정입니다");
  ctx.user = { id: row2.id, no: row2.user_no, status: row2.status, sid, created_at: row2.created_at, pass_until: row2.pass_until, has_no_ads: row2.has_no_ads };
  return ctx.user;
}

// src/lib/config.js
var checked = null;
function checkConfig(env2) {
  if (checked === env2) return;
  const errors = [];
  if (!env2.DB) errors.push("DB 연결 없음");
  if (!/^https?:\/\//.test(env2.SUPABASE_URL || "")) errors.push("SUPABASE_URL 없음");
  if (env2.ENVIRONMENT === "prod" && env2.DEV_MOCK_IAP === "1") errors.push("운영 환경에서 DEV_MOCK_IAP=1 금지");
  if (!["dev", "prod"].includes(env2.ENVIRONMENT)) errors.push("ENVIRONMENT는 dev 또는 prod");
  if (errors.length) {
    console.error("[config]", errors.join(" · "));
    throw new ApiError(500, "SERVER_ERROR", "서버 설정 오류", env2.ENVIRONMENT === "prod" ? void 0 : { config: errors });
  }
  checked = env2;
}

// src/routes/system.js
var SERVER_VERSION = "0.1.0";
function register(router2) {
  router2.add("GET", "/v1/health", async (ctx) => {
    let db = "ok", tables = 0;
    try {
      tables = (await ctx.env.DB.prepare(`SELECT count(*) AS n FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('users', 'user_state', 'battle_logs', 'asset_ledger')`).first()).n;
      if (tables < 4) db = "no_schema";
    } catch (e) {
      db = "error";
    }
    const hint = db === "no_schema" ? ctx.env.ENVIRONMENT === "dev" ? "테이블이 없습니다 — supabase/migrations를 적용해 주세요" : "테이블이 없습니다" : void 0;
    return ok(ctx, { ok: db === "ok", version: SERVER_VERSION, env: ctx.env.ENVIRONMENT, gameData: gameDataHash(), db, ...hint ? { hint } : {} });
  });
  router2.add("GET", "/v1/time", async (ctx) => ok(ctx, { serverTime: ctx.now, kstDay: ctx.day, kstWeek: ctx.week }));
}

// src/lib/crypto.js
var enc = new TextEncoder();
async function sha256Hex(text2) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(text2));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// src/lib/ids.js
var V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
var REQUEST_KEY_WINDOW_MS = 24 * 60 * 60 * 1e3;
var BATTLE_KEY_PAST_MS = 7 * REQUEST_KEY_WINDOW_MS;
function uuidv7Time(key) {
  return parseInt(key.replace(/-/g, "").slice(0, 12), 16);
}
function checkRequestKey(key, now, pastMs = REQUEST_KEY_WINDOW_MS) {
  if (typeof key !== "string" || !V7.test(key)) throw badInput("requestKey는 UUIDv7이어야 합니다", { field: "requestKey" });
  const t = uuidv7Time(key);
  if (now - t > pastMs || t - now > REQUEST_KEY_WINDOW_MS) throw badInput("requestKey 시각이 서버 시간과 너무 다릅니다", { field: "requestKey", reason: "stale" });
  return key;
}

// ../js/engine_v2/devGate_v2.js
var FLAG = globalThis.madOverlordDevTools;
function devEnvironment(env2 = globalThis) {
  const loc = env2.location || {};
  const appDev = !!env2.Capacitor?.Plugins?.AppUpdate;
  const app = !!env2.madOverlordApp || !!env2.Capacitor?.isNativePlatform?.();
  const local = !app && ["http:", "https:"].includes(loc.protocol) && ["localhost", "127.0.0.1", "[::1]"].includes(loc.hostname);
  return appDev ? "app-dev" : local ? "local" : app ? "app-play" : "public";
}
var ALLOWED = FLAG === false ? false : FLAG === true ? true : ["app-dev", "local"].includes(devEnvironment());
function devToolsAllowed() {
  return ALLOWED;
}
var REVIEW = globalThis.madOverlordReview === true;
function reviewBuild() {
  return REVIEW;
}

// ../js/engine_v2/contentSchedule_v2.js
var RELEASE = { zones: {}, characters: {} };
var RELEASE_GROUPS = [
  { id: "launch2", scale: 1, zones: [5, 6], characters: ["diver", "saint"], date: null },
  { id: 2, zones: [7, 8], characters: ["doll", "frost"], date: null },
  { id: 3, zones: [9, 10], characters: ["architect", "broadcaster"], date: null }
];
var FEATURES = { traitTree: false, nightmare: false };
var features = FEATURES;
function isFeatureOn(name) {
  return revealAll || features[name] === true;
}
var schedule = RELEASE;
var groups = RELEASE_GROUPS;
var revealAll = false;
function dateTime(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const time = Date.parse(`${date}T00:00:00+09:00`);
  return Number.isFinite(time) ? time : null;
}
function releaseTime(kind, key) {
  return dateTime(schedule[kind]?.[key]);
}
function releaseGroupOf(kind, key) {
  return groups.find((g) => kind === "zones" ? g.zones.includes(Number(key)) : g.characters.includes(key)) || null;
}
function groupOfZone(zone) {
  const g = RELEASE_GROUPS.find((x) => x.zones.includes(Number(zone)));
  return g ? g.scale ?? g.id : 1;
}
function localHost() {
  return typeof location !== "undefined" && ["localhost", "127.0.0.1", ""].includes(location.hostname);
}
function allContentOverride() {
  return localHost() && new URLSearchParams(location.search).get("allContent") === "1";
}
if (localHost() && new URLSearchParams(location.search).get("openGroups") === "1") groups = [];
if (localHost()) {
  const on = (new URLSearchParams(location.search).get("features") || "").split(",").filter((k) => k in FEATURES);
  if (on.length) features = { ...FEATURES, ...Object.fromEntries(on.map((k) => [k, true])) };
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
function isZoneReleased(zone, now = gameNow(), opts = null) {
  return isReleased("zones", zone, now, opts);
}
function isCharacterReleased(id, now = gameNow()) {
  return isReleased("characters", id, now);
}
function releaseDateOf(kind, key) {
  const date = releaseTime(kind, key) != null ? schedule[kind][key] : dateTime(releaseGroupOf(kind, key)?.date) != null ? releaseGroupOf(kind, key).date : null;
  if (!date) return null;
  const [, month, day] = date.split("-");
  return `${Number(month)}월 ${Number(day)}일`;
}
function releaseLabelOf(kind, key) {
  const d = releaseDateOf(kind, key);
  return d ? `곧 공개 · ${d}` : "곧 공개";
}

// ../js/engine_v2/stages_v2.js
var MAP11 = [
  [-0.78, 0.6],
  [-0.62, 0.46],
  [-0.46, 0.33],
  [-0.3, 0.2],
  [-0.14, 0.07],
  [0.02, -0.06],
  [0.18, -0.19],
  [0.34, -0.32],
  [0.5, -0.46],
  [0.64, -0.6],
  [0.78, -0.76]
];
var Z1_ALL = { conscript: 3, riot: 1, taser: 1, rocket: 1, empdrone: 1, hound: 2, flamer: 1, exo: 0.25 };
var CHAPTER1 = {
  id: "ch1",
  zone: 1,
  name: "구역 1 · 제14 비밀 벙커: 심연의 출격",
  art: { mid: "st1_fort", final: "st1_base", barricade: "st1_barr" },
  defense: { mid: { range: 420, every: 2.4, dmg: 20, color: "255, 90, 80", label: "🔫 보안 게이트 자동 포탑" } },
  stages: [
    {
      id: "1-1",
      timeLimit: 150,
      starTime: 100,
      name: "박살 난 연구소",
      desc: "토벌군이 기지 문을 폭파하고 들이닥쳤다. 징집 보병부터 몰아낸다.",
      distance: 800,
      midAt: 320,
      finalAt: 700,
      enemy: { hp: 1, dps: 1, spawn: 2.6, max: 5, mix: { conscript: 1 } },
      elite: 0,
      base: { mid: 2400, final: 4600 },
      reward: { kill: 12, mid: 500, final: 1500 }
    },
    {
      id: "1-2",
      timeLimit: 170,
      starTime: 108,
      name: "붉은 복도",
      desc: "비상등이 깜빡이는 좁은 복도. 진압 방패병이 3열로 길을 막는다.",
      distance: 850,
      midAt: 360,
      finalAt: 760,
      enemy: { hp: 1.1, dps: 1.08, spawn: 2.5, max: 6, mix: { conscript: 5, riot: 1 } },
      elite: 0.03,
      base: { mid: 2700, final: 5e3 },
      reward: { kill: 13, mid: 600, final: 1700 }
    },
    {
      id: "1-3",
      timeLimit: 180,
      starTime: 112,
      name: "감전의 위험",
      desc: "바닥에 물이 고인 배관 구역. 테이저 요원의 전기 올가미가 발을 묶는다.",
      distance: 900,
      midAt: 400,
      finalAt: 800,
      enemy: { hp: 1.25, dps: 1.18, spawn: 2.4, max: 6, mix: { conscript: 4, riot: 1, taser: 2 } },
      elite: 0.05,
      base: { mid: 3100, final: 5700 },
      reward: { kill: 14, mid: 700, final: 1950 }
    },
    {
      id: "1-4",
      timeLimit: 190,
      starTime: 116,
      name: "포화 속으로",
      desc: "탁 트인 무기고. 로켓 보병이 후방에서 곡사 지원 사격을 시작한다.",
      distance: 950,
      midAt: 420,
      finalAt: 850,
      enemy: { hp: 1.4, dps: 1.3, spawn: 2.25, max: 7, mix: { conscript: 4, riot: 1, taser: 1, rocket: 2 } },
      elite: 0.07,
      base: { mid: 3600, final: 6500 },
      reward: { kill: 15, mid: 800, final: 2200 }
    },
    {
      id: "1-5",
      timeLimit: 200,
      starTime: 122,
      name: "첫 번째 차단선",
      desc: "보안 게이트를 돌파한다. EMP 드론이 날아다니며 스킬을 방해한다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 1.55, dps: 1.4, spawn: 2.1, max: 7, mix: { conscript: 3, riot: 1, taser: 1, rocket: 1, empdrone: 2 } },
      elite: 0.09,
      base: { mid: 4800, final: 7200 },
      reward: { kill: 16, mid: 1e3, final: 2450 }
    },
    {
      id: "1-6",
      timeLimit: 205,
      starTime: 126,
      name: "사냥개 방반",
      desc: "좁고 어두운 환풍로 근처. 전투 군견이 빠르게 달려들어 물어뜯는다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 1.7, dps: 1.5, spawn: 2, max: 8, mix: { conscript: 3, riot: 1, taser: 1, rocket: 1, empdrone: 1, hound: 3 } },
      elite: 0.1,
      base: { mid: 4500, final: 8e3 },
      reward: { kill: 17, mid: 1050, final: 2650 }
    },
    {
      id: "1-7",
      timeLimit: 215,
      starTime: 132,
      name: "불타는 격납고",
      desc: "네이팜 불길이 바닥을 덮어 진격이 까다로워진다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 1.85, dps: 1.6, spawn: 1.95, max: 8, mix: { conscript: 2, riot: 1, taser: 1, rocket: 1, empdrone: 1, hound: 2, flamer: 2 } },
      elite: 0.11,
      base: { mid: 4900, final: 8600 },
      reward: { kill: 18, mid: 1100, final: 2850 }
    },
    {
      id: "1-8",
      timeLimit: 220,
      starTime: 136,
      name: "도난당한 기술",
      desc: "빅터의 기술을 훔쳐 만든 육중한 외골격, 기계화 강화병이 나타난다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 2, dps: 1.5, spawn: 1.9, max: 8, mix: { conscript: 3, riot: 1, taser: 1, rocket: 1, empdrone: 1, hound: 1, flamer: 1, exo: 0.45 } },
      elite: 0.12,
      base: { mid: 5200, final: 9200 },
      reward: { kill: 19, mid: 1150, final: 3050 }
    },
    {
      id: "1-9",
      timeLimit: 230,
      starTime: 142,
      name: "엘리베이터 입구",
      desc: "승강기를 타기 위한 총력전. 블랙 하운드 전 병력이 몰려온다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 1.99, dps: 1.57, spawn: 1.85, max: 8, mix: { ...Z1_ALL } },
      elite: 0.13,
      base: { mid: 5400, final: 9600 },
      reward: { kill: 20, mid: 1200, final: 3250 }
    },
    {
      id: "1-10",
      timeLimit: 240,
      starTime: 150,
      name: "최후의 저지선",
      desc: "사방에서 끝없이 쏟아지는 물량 웨이브를 뚫어라.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 2.02, dps: 1.6, spawn: 1.8, max: 9, mix: { ...Z1_ALL } },
      elite: 0.15,
      base: { mid: 5600, final: 1e4 },
      reward: { kill: 21, mid: 1250, final: 3500 }
    },
    {
      id: "1-B",
      timeLimit: 240,
      starTime: 155,
      name: "통제 불능",
      desc: '거대 승강기 앞. 도용된 AI 병기 "WMD-알파"와 천장 해치의 궤도 폭격이 기다린다.',
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 2.3, dps: 1.85, spawn: 2, max: 8, mix: { conscript: 3, riot: 1, taser: 1, rocket: 1, empdrone: 1, hound: 2, flamer: 1 } },
      elite: 0.12,
      base: { mid: 5600, final: 12500 },
      reward: { kill: 22, mid: 1300, final: 4500 },
      // 궤도 폭격: every초마다 경보 → warn초 뒤 붉은 원 n곳(하나는 주인공 자리)에 빛기둥 — 원 안의 주인공 최대 내구도 dmg, 적 병사 최대 체력 enemyDmg
      boss: { unit: "wmdalpha", afterBase: true, orbital: { every: 20, warn: 2.2, n: 3, radius: 80, dmg: 0.07, enemyDmg: 0.6 } }
    }
  ]
};
CHAPTER1.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z2_ALL = { merc: 3, dozer: 1, harpoon: 1, sawdrone: 1.5, acidmech: 1, sonictower: 0.7, spiderwalker: 0.8, excavator: 0.25 };
var CHAPTER2 = {
  id: "ch2",
  zone: 2,
  name: "구역 2 · 해안 시추 단지: 끓어오르는 대지",
  art: { mid: "st2_fort", final: "st2_base", barricade: "st2_barr" },
  defense: { mid: { range: 440, every: 2.8, dmg: 26, color: "255, 160, 80", label: "🚀 대함 미사일 포탑" } },
  stages: [
    {
      id: "2-1",
      timeLimit: 212,
      starTime: 130,
      name: "대지의 진동",
      desc: "상륙 직후. 하찮은 용병들을 짓밟으며 진격한다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 2.4, dps: 1.9, spawn: 2.2, max: 6, mix: { merc: 1 } },
      elite: 0.06,
      base: { mid: 6e3, final: 11e3 },
      reward: { kill: 24, mid: 1400, final: 4e3 }
    },
    {
      id: "2-2",
      timeLimit: 217,
      starTime: 132,
      name: "밀어붙이는 강철",
      desc: "불도저 드로이드의 배토판이 물리적 방어선을 친다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 2.5, dps: 1.95, spawn: 2.15, max: 7, mix: { merc: 4, dozer: 1 } },
      elite: 0.07,
      base: { mid: 6300, final: 11500 },
      reward: { kill: 25, mid: 1450, final: 4150 }
    },
    {
      id: "2-3",
      timeLimit: 222,
      starTime: 135,
      name: "짐승 사냥",
      desc: "고압 작살포 트럭이 괴수의 발을 묶기 시작한다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 2.6, dps: 2, spawn: 2.1, max: 7, mix: { merc: 4, dozer: 1, harpoon: 2 } },
      elite: 0.08,
      base: { mid: 6600, final: 12e3 },
      reward: { kill: 26, mid: 1500, final: 4300 }
    },
    {
      id: "2-4",
      timeLimit: 227,
      starTime: 138,
      name: "살을 에는 톱니",
      desc: "공중에서 회전톱 드론이 쏟아진다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 2.7, dps: 2.05, spawn: 2.05, max: 7, mix: { merc: 3, dozer: 1, harpoon: 1, sawdrone: 2 } },
      elite: 0.09,
      base: { mid: 6900, final: 12500 },
      reward: { kill: 27, mid: 1550, final: 4450 }
    },
    {
      id: "2-5",
      timeLimit: 232,
      starTime: 140,
      name: "방파제 붕괴",
      desc: "대함 포탑이 달린 해안 방파제 게이트를 돌파한다. 산성액 메카가 웅덩이를 만든다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 2.8, dps: 2.1, spawn: 2, max: 7, mix: { merc: 3, dozer: 1, harpoon: 1, sawdrone: 1, acidmech: 2 } },
      elite: 0.1,
      base: { mid: 7600, final: 13e3 },
      reward: { kill: 28, mid: 1800, final: 4600 }
    },
    {
      id: "2-6",
      timeLimit: 237,
      starTime: 143,
      name: "귀를 찢는 기계음",
      desc: "음파 차단 탑의 고주파가 스킬 사용을 방해한다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 2.9, dps: 2.15, spawn: 2, max: 8, mix: { merc: 3, dozer: 1, harpoon: 1, sawdrone: 1, acidmech: 1, sonictower: 1 } },
      elite: 0.11,
      base: { mid: 7400, final: 13500 },
      reward: { kill: 29, mid: 1650, final: 4750 }
    },
    {
      id: "2-7",
      timeLimit: 242,
      starTime: 146,
      name: "십자포화",
      desc: "대물 포격 워커가 멀리서 공성 철갑탄을 쏟아붓는다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 3, dps: 2.2, spawn: 1.95, max: 8, mix: { merc: 3, dozer: 1, harpoon: 1, sawdrone: 1, acidmech: 1, sonictower: 0.5, spiderwalker: 1 } },
      elite: 0.12,
      base: { mid: 7700, final: 14e3 },
      reward: { kill: 30, mid: 1700, final: 4900 }
    },
    {
      id: "2-8",
      timeLimit: 247,
      starTime: 150,
      name: "뚫리지 않는 껍질",
      desc: "양팔에 유압 드릴을 단 중장갑 엑스카베이터와의 힘 싸움.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 3.1, dps: 1.98, spawn: 1.95, max: 8, mix: { merc: 3, dozer: 1, harpoon: 1, sawdrone: 1, acidmech: 1, sonictower: 0.5, spiderwalker: 0.8, excavator: 0.45 } },
      elite: 0.12,
      base: { mid: 7900, final: 14400 },
      reward: { kill: 31, mid: 1750, final: 5e3 }
    },
    {
      id: "2-9",
      timeLimit: 252,
      starTime: 153,
      name: "시추 코어 진입로",
      desc: "메인 기지를 지키기 위한 중장비들의 총공세.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.04, dps: 2.02, spawn: 1.9, max: 8, mix: { ...Z2_ALL } },
      elite: 0.13,
      base: { mid: 8e3, final: 14700 },
      reward: { kill: 32, mid: 1800, final: 5150 }
    },
    {
      id: "2-10",
      timeLimit: 257,
      starTime: 158,
      name: "최후의 발악",
      desc: "사방에서 끝없이 쏟아지는 기계 웨이브.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.04, dps: 2.07, spawn: 1.8, max: 9, mix: { ...Z2_ALL } },
      elite: 0.15,
      base: { mid: 8200, final: 15e3 },
      reward: { kill: 33, mid: 1850, final: 5300 }
    },
    {
      id: "2-B",
      timeLimit: 257,
      starTime: 162,
      name: "짓밟힌 오만",
      desc: '메인 시추 코어 앞. 환경 파괴 메카 "기간틱 테라포머"와 크레인의 컨테이너 투하가 기다린다.',
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.4, dps: 2.4, spawn: 2, max: 8, mix: { merc: 3, dozer: 1, harpoon: 1, sawdrone: 1, acidmech: 1, sonictower: 0.5, spiderwalker: 0.8 } },
      elite: 0.12,
      base: { mid: 8e3, final: 15e3 },
      reward: { kill: 34, mid: 2e3, final: 6500 },
      // 컨테이너 투하: every초마다 경보 → warn초 뒤 n곳(하나는 주인공 바로 앞) — 그 자리 주인공은 최대 내구도 dmg + stun초 기절,
      // 컨테이너는 hp(× 적 체력 배율) 바리케이드로 sec초 남음
      boss: { unit: "terraformer", afterBase: true, containers: { every: 20, warn: 2.2, n: 3, radius: 75, dmg: 0.05, stun: 1.2, hp: 500, sec: 8 } }
    }
  ]
};
CHAPTER2.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z3_ALL = { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 1, battlepriest: 0.8, griffon: 1, ballista: 0.6, executioner: 0.25 };
var CHAPTER3 = {
  id: "ch3",
  zone: 3,
  name: "구역 3 · 성왕국 수도: 피로 물든 순례길",
  art: { mid: "st3_fort", final: "st3_base", barricade: "st3_barr" },
  defense: { mid: { range: 420, every: 2.2, dmg: 24, color: "255, 214, 120", label: "🏹 심문소 쇠꼬챙이·화살", hitFx: "arrowHit" } },
  stages: [
    {
      id: "3-1",
      timeLimit: 210,
      starTime: 135,
      name: "처형대의 기억",
      desc: "목이 잘렸던 처형장에서 되살아났다. 광신도 무리를 쓸어 낸다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 2.9, dps: 2.1, spawn: 1.9, max: 8, mix: { zealot: 1 } },
      elite: 0.06,
      base: { mid: 7e3, final: 12500 },
      reward: { kill: 36, mid: 2100, final: 6e3 }
    },
    {
      id: "3-2",
      timeLimit: 215,
      starTime: 138,
      name: "황금빛 방벽",
      desc: "성왕국 정규군과의 첫 충돌. 신성 방패병이 방패 장벽을 친다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3, dps: 2.15, spawn: 1.95, max: 8, mix: { zealot: 4, holyshield: 1 } },
      elite: 0.07,
      base: { mid: 7300, final: 13e3 },
      reward: { kill: 37, mid: 2150, final: 6150 }
    },
    {
      id: "3-3",
      timeLimit: 220,
      starTime: 140,
      name: "피 묻은 채찍",
      desc: "순례길을 가로막는 고문관들. 가시 채찍이 살을 찢고 발을 늦춘다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.1, dps: 2.2, spawn: 1.95, max: 8, mix: { zealot: 4, holyshield: 1, inquisitor: 2 } },
      elite: 0.08,
      base: { mid: 7600, final: 13500 },
      reward: { kill: 38, mid: 2200, final: 6300 }
    },
    {
      id: "3-4",
      timeLimit: 225,
      starTime: 144,
      name: "눈먼 믿음",
      desc: "빛의 마법사들의 화살비가 쏟아지는 광장.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.2, dps: 2.25, spawn: 1.95, max: 8, mix: { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 2 } },
      elite: 0.09,
      base: { mid: 7900, final: 14e3 },
      reward: { kill: 39, mid: 2250, final: 6450 }
    },
    {
      id: "3-5",
      timeLimit: 230,
      starTime: 148,
      name: "심문소 돌파",
      desc: "이단 심문소 철문을 부순다. 쓰러진 적을 치료하는 전투 신관이 나타난다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 3.3, dps: 2.3, spawn: 1.9, max: 9, mix: { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 1, battlepriest: 1.5 } },
      elite: 0.1,
      base: { mid: 9800, final: 14400 },
      reward: { kill: 40, mid: 2600, final: 6600 }
    },
    {
      id: "3-6",
      timeLimit: 235,
      starTime: 152,
      name: "하늘의 감시자",
      desc: "그리폰 기수가 머리 위에서 성수를 뿌려 방어를 무너뜨린다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 3.4, dps: 2.35, spawn: 1.9, max: 9, mix: { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 1, battlepriest: 1, griffon: 1.5 } },
      elite: 0.11,
      base: { mid: 8400, final: 14800 },
      reward: { kill: 41, mid: 2350, final: 6750 }
    },
    {
      id: "3-7",
      timeLimit: 240,
      starTime: 156,
      name: "이단 정화 포대",
      desc: "먼 곳에서 거대한 은제 쐐기가 날아오는 십자포화 구간.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 3.5, dps: 2.4, spawn: 1.88, max: 9, mix: { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 1, battlepriest: 1, griffon: 1, ballista: 1.2 } },
      elite: 0.12,
      base: { mid: 8700, final: 15200 },
      reward: { kill: 42, mid: 2400, final: 6900 }
    },
    {
      id: "3-8",
      timeLimit: 245,
      starTime: 160,
      name: "원수의 얼굴",
      desc: "과거 목을 쳤던 처형인 성기사들과의 복수전.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 3.6, dps: 2.16, spawn: 1.88, max: 9, mix: { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 1, battlepriest: 0.8, griffon: 1, ballista: 0.6, executioner: 0.45 } },
      elite: 0.12,
      base: { mid: 8900, final: 15600 },
      reward: { kill: 43, mid: 2450, final: 7050 }
    },
    {
      id: "3-9",
      timeLimit: 250,
      starTime: 164,
      name: "대성당의 계단",
      desc: "대성당 정문을 지키기 위한 성왕국의 총력전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.52, dps: 2.2, spawn: 1.85, max: 9, mix: { ...Z3_ALL } },
      elite: 0.13,
      base: { mid: 9e3, final: 16e3 },
      reward: { kill: 44, mid: 2500, final: 7200 }
    },
    {
      id: "3-10",
      timeLimit: 255,
      starTime: 168,
      name: "무너지는 성역",
      desc: "사방에서 끝없이 쏟아지는 기사단 웨이브.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.45, dps: 2.24, spawn: 1.8, max: 9, mix: { ...Z3_ALL } },
      elite: 0.15,
      base: { mid: 9200, final: 16400 },
      reward: { kill: 45, mid: 2550, final: 7400 }
    },
    {
      id: "3-B",
      timeLimit: 270,
      starTime: 185,
      name: "위선자의 최후",
      desc: "대성당 정문을 부수면, 빛과 어둠을 섞어 쓰는 대주교 베네딕트가 지옥문을 연다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.8, dps: 2.6, spawn: 2, max: 9, mix: { zealot: 3, holyshield: 1, inquisitor: 1, lightmage: 1, battlepriest: 1, griffon: 1 } },
      elite: 0.12,
      base: { mid: 8800, final: 14e3 },
      reward: { kill: 50, mid: 2800, final: 8500 },
      // 위선의 민낯: 보스가 나온 뒤 every초마다 지옥문 → 악마기사(엘리트) n기
      boss: { unit: "benedict", afterBase: true, gate: "정문", knights: { every: 32, warn: 2, unit: "demonknight", n: 2 } }
    }
  ]
};
CHAPTER3.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z4_ALL = { mutant: 3, boneshield: 1, leechfiend: 1, chimeraslime: 1, sporecaster: 1, parasite: 0.8, eyetower: 0.6, fusionbeast: 0.25 };
var CHAPTER4 = {
  id: "ch4",
  zone: 4,
  name: "구역 4 · 진화의 심연: 살점의 요람",
  art: { mid: "st4_fort", final: "st4_base", barricade: "st4_barr" },
  defense: { mid: { range: 300, every: 3.2, dmg: 16, color: "150, 255, 90", label: "☣ 독액", puddle: { sec: 3, width: 110 }, hitFx: "venomSplash" } },
  stages: [
    {
      id: "4-1",
      timeLimit: 220,
      starTime: 140,
      name: "찢어진 고치",
      desc: "고치를 찢고 깨어나자마자 달려드는 광신도들을 짓밟는다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3.2, dps: 2.3, spawn: 1.9, max: 8, mix: { mutant: 1 } },
      elite: 0.06,
      base: { mid: 7600, final: 13400 },
      reward: { kill: 52, mid: 2900, final: 8e3 }
    },
    {
      id: "4-2",
      timeLimit: 222,
      starTime: 142,
      name: "뼈와 살의 장벽",
      desc: "갑각과 뼈 방패로 길을 틀어막은 괴물들과 충돌한다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3.28, dps: 2.33, spawn: 1.95, max: 8, mix: { mutant: 4, boneshield: 1 } },
      elite: 0.07,
      base: { mid: 7900, final: 13800 },
      reward: { kill: 53, mid: 2950, final: 8150 }
    },
    {
      id: "4-3",
      timeLimit: 226,
      starTime: 145,
      name: "변이의 복도",
      desc: "거머리 촉수를 휘두르는 짐승들과의 근접 혈투.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.36, dps: 2.36, spawn: 1.95, max: 8, mix: { mutant: 4, boneshield: 1, leechfiend: 2 } },
      elite: 0.08,
      base: { mid: 8100, final: 14200 },
      reward: { kill: 54, mid: 3e3, final: 8300 }
    },
    {
      id: "4-4",
      timeLimit: 232,
      starTime: 150,
      name: "끝없는 증식",
      desc: "죽여도 다시 갈라지며 들러붙는 점액질들과의 소모전.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.44, dps: 2.4, spawn: 1.95, max: 9, mix: { mutant: 3, boneshield: 1, leechfiend: 1, chimeraslime: 2 } },
      elite: 0.09,
      base: { mid: 8400, final: 14600 },
      reward: { kill: 55, mid: 3050, final: 8450 }
    },
    {
      id: "4-5",
      timeLimit: 238,
      starTime: 154,
      name: "심장벽 돌파",
      desc: "맹독을 뿜는 고기 벽을 분쇄한다. 포자 술사가 독 포자를 쏘아 올린다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 3.52, dps: 2.44, spawn: 1.9, max: 9, mix: { mutant: 3, boneshield: 1, leechfiend: 1, chimeraslime: 1, sporecaster: 2 } },
      elite: 0.1,
      base: { mid: 10400, final: 15e3 },
      reward: { kill: 56, mid: 3400, final: 8600 }
    },
    {
      id: "4-6",
      timeLimit: 242,
      starTime: 157,
      name: "기생의 늪",
      desc: "적에게 들러붙어 치유하고 광폭하게 만드는 기생충들이 진격을 방해한다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 3.6, dps: 2.48, spawn: 1.9, max: 9, mix: { mutant: 3, boneshield: 1, leechfiend: 1, chimeraslime: 1, sporecaster: 1, parasite: 1.5 } },
      elite: 0.11,
      base: { mid: 8900, final: 15400 },
      reward: { kill: 57, mid: 3150, final: 8750 }
    },
    {
      id: "4-7",
      timeLimit: 246,
      starTime: 160,
      name: "시선이 머무는 곳",
      desc: "끔찍한 안구 기둥에서 보랏빛 안광이 쏟아진다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 3.68, dps: 2.52, spawn: 1.88, max: 9, mix: { mutant: 3, boneshield: 1, leechfiend: 1, chimeraslime: 1, sporecaster: 1, parasite: 1, eyetower: 1.2 } },
      elite: 0.12,
      base: { mid: 9200, final: 15800 },
      reward: { kill: 58, mid: 3200, final: 8900 }
    },
    {
      id: "4-8",
      timeLimit: 250,
      starTime: 163,
      name: "실패작들의 무덤",
      desc: "모든 것이 뒤엉킨 거대한 융합 괴물이 나타난다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 3.74, dps: 2.24, spawn: 1.88, max: 9, mix: { mutant: 3, boneshield: 1, leechfiend: 1, chimeraslime: 1, sporecaster: 1, parasite: 0.8, eyetower: 0.6, fusionbeast: 0.45 } },
      elite: 0.12,
      base: { mid: 9400, final: 16100 },
      reward: { kill: 59, mid: 3250, final: 9050 }
    },
    {
      id: "4-9",
      timeLimit: 255,
      starTime: 166,
      name: "제단의 입구",
      desc: "우주적 고치를 지키려 쏟아져 나오는 생물들의 총공세.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.61, dps: 2.27, spawn: 1.85, max: 9, mix: { ...Z4_ALL } },
      elite: 0.13,
      base: { mid: 9500, final: 16400 },
      reward: { kill: 60, mid: 3300, final: 9200 }
    },
    {
      id: "4-10",
      timeLimit: 260,
      starTime: 170,
      name: "강요된 진화",
      desc: "고치 앞에서 끝없이 몰려오는 기괴한 살점 웨이브.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.54, dps: 2.29, spawn: 1.8, max: 9, mix: { ...Z4_ALL } },
      elite: 0.15,
      base: { mid: 9700, final: 16800 },
      reward: { kill: 62, mid: 3350, final: 9400 }
    },
    {
      id: "4-B",
      timeLimit: 265,
      starTime: 178,
      name: "설계자의 최후",
      desc: "관장자 오큘러스와의 보스전. 체력이 절반이 되면 생체 전기톱의 외눈 괴수로 변이한다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.9, dps: 2.62, spawn: 2, max: 9, mix: { mutant: 3, boneshield: 1, leechfiend: 2, chimeraslime: 1, sporecaster: 1, parasite: 1 } },
      elite: 0.12,
      base: { mid: 9e3, final: 15600 },
      reward: { kill: 66, mid: 3600, final: 11e3 },
      boss: { unit: "oculus", afterBase: true }
    }
  ]
};
CHAPTER4.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z5_ALL = { marine: 3, hatchshield: 1, netgunner: 1, mineman: 1, deckgun: 0.6, sonardrone: 1, toxicdiver: 1, subwalker: 0.25 };
var CHAPTER5 = {
  id: "ch5",
  zone: 5,
  name: "구역 5 · 해상 요새 포세이돈: 가라앉는 오만",
  art: { mid: "st5_fort", final: "st5_base", barricade: "st5_barr" },
  defense: { mid: { range: 440, every: 2.8, dmg: 24, color: "120, 210, 255", label: "⚡ 전기 작살", hitFx: "arrowHit" } },
  stages: [
    {
      id: "5-1",
      timeLimit: 225,
      starTime: 145,
      name: "파도치는 갑판",
      desc: "해상 요새에 기어올랐다. 작살총 해병들과 교전한다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3.6, dps: 2.5, spawn: 1.9, max: 8, mix: { marine: 1 } },
      elite: 0.07,
      base: { mid: 8600, final: 15e3 },
      reward: { kill: 62, mid: 3300, final: 9e3 }
    },
    {
      id: "5-2",
      timeLimit: 228,
      starTime: 147,
      name: "닫힌 해치",
      desc: "잠수함 해치를 뜯어 방패로 든 방패수들이 길을 막는다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3.68, dps: 2.53, spawn: 1.95, max: 8, mix: { marine: 4, hatchshield: 1 } },
      elite: 0.08,
      base: { mid: 8800, final: 15400 },
      reward: { kill: 63, mid: 3350, final: 9150 }
    },
    {
      id: "5-3",
      timeLimit: 232,
      starTime: 150,
      name: "옥죄는 그물",
      desc: "강철 그물이 발을 3초간 묶는다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.76, dps: 2.56, spawn: 1.95, max: 8, mix: { marine: 4, hatchshield: 1, netgunner: 2 } },
      elite: 0.09,
      base: { mid: 9e3, final: 15800 },
      reward: { kill: 64, mid: 3400, final: 9300 }
    },
    {
      id: "5-4",
      timeLimit: 236,
      starTime: 153,
      name: "쏟아지는 기뢰",
      desc: "폭뢰를 던지는 폭파병들과의 난전.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 3.84, dps: 2.6, spawn: 1.92, max: 9, mix: { marine: 3, hatchshield: 1, netgunner: 1, mineman: 2 } },
      elite: 0.1,
      base: { mid: 9200, final: 16200 },
      reward: { kill: 65, mid: 3450, final: 9450 }
    },
    {
      id: "5-5",
      timeLimit: 240,
      starTime: 156,
      name: "수문 돌파",
      desc: "전기 작살을 쏘는 해상 차단 수문을 분쇄한다. 함포 포탑이 일직선 포격을 퍼붓는다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 3.92, dps: 2.64, spawn: 1.9, max: 9, mix: { marine: 3, hatchshield: 1, netgunner: 1, mineman: 1, deckgun: 1.2 } },
      elite: 0.11,
      base: { mid: 11200, final: 16600 },
      reward: { kill: 66, mid: 3800, final: 9600 }
    },
    {
      id: "5-6",
      timeLimit: 244,
      starTime: 159,
      name: "찢어지는 이명",
      desc: "소나 드론의 고주파가 스킬을 봉쇄한다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 4, dps: 2.68, spawn: 1.9, max: 9, mix: { marine: 3, hatchshield: 1, netgunner: 1, mineman: 1, deckgun: 0.6, sonardrone: 1.5 } },
      elite: 0.11,
      base: { mid: 9600, final: 17e3 },
      reward: { kill: 67, mid: 3550, final: 9750 }
    },
    {
      id: "5-7",
      timeLimit: 248,
      starTime: 162,
      name: "끓어오르는 광기",
      desc: "맹독을 뒤집어쓴 자폭 잠수부들이 돌진한다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 4.08, dps: 2.72, spawn: 1.88, max: 9, mix: { marine: 3, hatchshield: 1, netgunner: 1, mineman: 1, deckgun: 0.6, sonardrone: 1, toxicdiver: 1.5 } },
      elite: 0.12,
      base: { mid: 9800, final: 17400 },
      reward: { kill: 68, mid: 3600, final: 9900 }
    },
    {
      id: "5-8",
      timeLimit: 252,
      starTime: 165,
      name: "강철의 심해어",
      desc: "잠수함을 개조한 중장갑 워커와의 힘 싸움.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 4.14, dps: 2.42, spawn: 1.88, max: 9, mix: { marine: 3, hatchshield: 1, netgunner: 1, mineman: 1, deckgun: 0.5, sonardrone: 0.8, toxicdiver: 0.8, subwalker: 0.45 } },
      elite: 0.12,
      base: { mid: 1e4, final: 17700 },
      reward: { kill: 69, mid: 3650, final: 10050 }
    },
    {
      id: "5-9",
      timeLimit: 256,
      starTime: 168,
      name: "폭풍우 속으로",
      desc: "시추선을 지키기 위한 해군의 총공세.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.99, dps: 2.45, spawn: 1.85, max: 9, mix: { ...Z5_ALL } },
      elite: 0.13,
      base: { mid: 10100, final: 18e3 },
      reward: { kill: 70, mid: 3700, final: 10200 }
    },
    {
      id: "5-10",
      timeLimit: 260,
      starTime: 172,
      name: "침몰하는 오만",
      desc: "요새의 마지막 방어선에서 벌어지는 대규모 난전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 3.91, dps: 2.46, spawn: 1.8, max: 9, mix: { ...Z5_ALL } },
      elite: 0.15,
      base: { mid: 10300, final: 18400 },
      reward: { kill: 71, mid: 3750, final: 10400 }
    },
    {
      id: "5-B",
      timeLimit: 265,
      starTime: 180,
      name: "심해의 묘비",
      desc: "중앙 통제 시추선 앞. 사령관 아이언클래드와 끓어오르는 해저 화산이 기다린다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 4.3, dps: 2.82, spawn: 2, max: 9, mix: { marine: 3, hatchshield: 1, netgunner: 1, mineman: 1, sonardrone: 1, toxicdiver: 1 } },
      elite: 0.12,
      base: { mid: 9800, final: 16200 },
      reward: { kill: 76, mid: 4e3, final: 12e3 },
      // 오염된 해저 화산: every초마다 경보 → warn초 뒤 n곳(하나는 주인공 자리)에서 맹독 간헐천 — sec초 동안 위에 있으면 초당 최대 내구도 dps 비율
      boss: { unit: "ironclad", afterBase: true, geysers: { every: 20, warn: 2.2, n: 3, width: 130, sec: 4, dps: 0.012 } }
    }
  ]
};
CHAPTER5.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z6_ALL = { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 1, bloodbagdrone: 0.8, bloated: 1, ambulance: 0.3, surgeon: 0.25 };
var CHAPTER6 = {
  id: "ch6",
  zone: 6,
  name: "구역 6 · 기적의 대병동: 피에 젖은 성역",
  art: { mid: "st6_fort", final: "st6_base", barricade: "st6_barr" },
  defense: { mid: { range: 300, every: 3, dmg: 18, color: "255, 140, 40", label: "🔥 소각로 화염", puddle: { sec: 3, width: 120, fire: 16 }, hitFx: "napalmBurst" } },
  stages: [
    {
      id: "6-1",
      timeLimit: 228,
      starTime: 148,
      name: "깨어진 안식",
      desc: "스테인드글라스를 깨고 VIP 병동에 난입했다. 간병 보병을 쓸어 낸다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3.9, dps: 2.6, spawn: 1.9, max: 8, mix: { orderly: 1 } },
      elite: 0.07,
      base: { mid: 9e3, final: 15800 },
      reward: { kill: 70, mid: 3800, final: 1e4 }
    },
    {
      id: "6-2",
      timeLimit: 231,
      starTime: 150,
      name: "닫힌 병실",
      desc: "고문 기구를 방패로 든 중장갑 기사들이 병실을 막는다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 3.98, dps: 2.63, spawn: 1.95, max: 8, mix: { orderly: 4, maidenshield: 1 } },
      elite: 0.08,
      base: { mid: 9200, final: 16200 },
      reward: { kill: 71, mid: 3850, final: 10150 }
    },
    {
      id: "6-3",
      timeLimit: 235,
      starTime: 153,
      name: "독이 든 성수",
      desc: "바닥에 깔리는 오염된 성수를 피해 진격한다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 4.06, dps: 2.66, spawn: 1.95, max: 8, mix: { orderly: 4, maidenshield: 1, holywater: 2 } },
      elite: 0.09,
      base: { mid: 9400, final: 16600 },
      reward: { kill: 72, mid: 3900, final: 10300 }
    },
    {
      id: "6-4",
      timeLimit: 239,
      starTime: 156,
      name: "수면의 향로",
      desc: "마취 가스 향로가 진격을 2초씩 멈춰 세운다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 4.14, dps: 2.7, spawn: 1.92, max: 9, mix: { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 2 } },
      elite: 0.1,
      base: { mid: 9600, final: 17e3 },
      reward: { kill: 73, mid: 3950, final: 10450 }
    },
    {
      id: "6-5",
      timeLimit: 243,
      starTime: 159,
      name: "소각로 돌파",
      desc: "불을 뿜는 화형의 소각로를 부순다. 수혈 팩 드론이 기사들을 치료한다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 4.22, dps: 2.74, spawn: 1.9, max: 9, mix: { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 1, bloodbagdrone: 1.5 } },
      elite: 0.11,
      base: { mid: 11600, final: 17400 },
      reward: { kill: 74, mid: 4300, final: 10600 }
    },
    {
      id: "6-6",
      timeLimit: 247,
      starTime: 162,
      name: "터져 나가는 희생양",
      desc: "피와 약물로 부풀어 오른 실험체들이 몸을 터뜨린다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 4.3, dps: 2.78, spawn: 1.9, max: 9, mix: { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 1, bloodbagdrone: 1, bloated: 1.5 } },
      elite: 0.11,
      base: { mid: 1e4, final: 17800 },
      reward: { kill: 75, mid: 4050, final: 10750 }
    },
    {
      id: "6-7",
      timeLimit: 251,
      starTime: 165,
      name: "죽음의 구급차",
      desc: "병력을 계속 뱉어 내는 구급 마차부터 부숴야 한다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 4.38, dps: 2.82, spawn: 1.88, max: 9, mix: { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 1, bloodbagdrone: 1, bloated: 1, ambulance: 0.4 } },
      elite: 0.12,
      base: { mid: 10200, final: 18200 },
      reward: { kill: 76, mid: 4100, final: 10900 }
    },
    {
      id: "6-8",
      timeLimit: 255,
      starTime: 168,
      name: "해부학의 달인",
      desc: "전기톱 십자가를 든 처형의 군의관과의 근접전.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 4.44, dps: 2.51, spawn: 1.88, max: 9, mix: { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 1, bloodbagdrone: 0.8, bloated: 0.8, ambulance: 0.3, surgeon: 0.45 } },
      elite: 0.12,
      base: { mid: 10400, final: 18500 },
      reward: { kill: 77, mid: 4150, final: 11050 }
    },
    {
      id: "6-9",
      timeLimit: 259,
      starTime: 171,
      name: "성배를 향하여",
      desc: "최종 기지를 지키려는 기사단의 총력전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 4.27, dps: 2.53, spawn: 1.85, max: 9, mix: { ...Z6_ALL } },
      elite: 0.13,
      base: { mid: 10500, final: 18800 },
      reward: { kill: 78, mid: 4200, final: 11200 }
    },
    {
      id: "6-10",
      timeLimit: 263,
      starTime: 175,
      name: "생명의 저울",
      desc: "사방에서 끝없이 쏟아지는 의료 기사단 웨이브.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 4.19, dps: 2.55, spawn: 1.8, max: 9, mix: { ...Z6_ALL } },
      elite: 0.15,
      base: { mid: 10700, final: 19200 },
      reward: { kill: 79, mid: 4250, final: 11400 }
    },
    {
      // 시간 270 → 300: 보스가 최종 거점 뒤에 나오게 바뀐 뒤(11-05 피드백 17) 성장 끝 레이저도 보스 체력을 남기고 시간 초과 (11-05 측정)
      id: "6-B",
      timeLimit: 300,
      starTime: 185,
      name: "무너진 영생",
      desc: '빈민의 피로 박동하는 "탐욕의 심장". 끌려가는 실험체를 막고 심장을 산산조각 내라.',
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 4.6, dps: 2.92, spawn: 2, max: 9, mix: { orderly: 3, maidenshield: 1, holywater: 1, anesthetist: 1, bloodbagdrone: 1, bloated: 1 } },
      elite: 0.12,
      base: { mid: 1e4, final: 16800 },
      reward: { kill: 86, mid: 4500, final: 13500 },
      // 강제 헌혈: every초마다 경보 → 주인공 앞에 실험체 n명이 나타나 심장 쪽으로 걸어감. 닿으면 보스 최대 체력 heal 회복 + shield(최대 체력 비율) 방어막
      boss: { unit: "grailheart", afterBase: true, donors: { every: 20, warn: 1.6, n: 3, heal: 0.08, shield: 0.06 } }
    }
  ]
};
CHAPTER6.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z7_ALL = { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 1, mgnest: 0.6, officer: 0.7, sapper: 1, steamtank: 0.25 };
var CHAPTER7 = {
  id: "ch7",
  zone: 7,
  name: "구역 7 · 잿빛 전장: 잿빛 인형극",
  art: { mid: "st7_fort", final: "st7_base", barricade: "st7_barr" },
  defense: { mid: { range: 460, every: 1.8, dmg: 14, color: "255, 220, 120", label: "🔫 참호 기관총", hitFx: "arrowHit" } },
  stages: [
    {
      id: "7-1",
      timeLimit: 230,
      starTime: 150,
      name: "부서진 요람",
      desc: "폭격당한 고아원 터. 태엽 인형들과 참호 보병들이 처음 부딪친다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 4.6, dps: 2.95, spawn: 1.9, max: 8, mix: { trench: 1 } },
      elite: 0.07,
      base: { mid: 10400, final: 18e3 },
      reward: { kill: 82, mid: 4400, final: 11800 }
    },
    {
      id: "7-2",
      timeLimit: 233,
      starTime: 152,
      name: "찢어진 곰 인형",
      desc: "철조망을 찢으며 참호선으로 들어간다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 4.68, dps: 2.98, spawn: 1.95, max: 8, mix: { trench: 4, wireshield: 1 } },
      elite: 0.08,
      base: { mid: 10600, final: 18400 },
      reward: { kill: 83, mid: 4450, final: 11950 }
    },
    {
      id: "7-3",
      timeLimit: 237,
      starTime: 155,
      name: "비명과 파편",
      desc: "파편 수류탄이 빗발치는 전장.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 4.76, dps: 3.01, spawn: 1.95, max: 8, mix: { trench: 4, wireshield: 1, grenadier: 2 } },
      elite: 0.09,
      base: { mid: 10800, final: 18800 },
      reward: { kill: 84, mid: 4500, final: 12100 }
    },
    {
      id: "7-4",
      timeLimit: 241,
      starTime: 158,
      name: "노란 안개",
      desc: "겨자 가스가 깔린 독가스 지대를 돌파한다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 4.84, dps: 3.04, spawn: 1.92, max: 9, mix: { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 2 } },
      elite: 0.1,
      base: { mid: 11e3, final: 19200 },
      reward: { kill: 85, mid: 4550, final: 12250 }
    },
    {
      id: "7-5",
      timeLimit: 245,
      starTime: 161,
      name: "벙커 분쇄",
      desc: "쏟아지는 기관총을 뚫고 강철 참호 벙커를 부순다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 4.92, dps: 3.08, spawn: 1.9, max: 9, mix: { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 1, mgnest: 1.2 } },
      elite: 0.11,
      base: { mid: 13200, final: 19600 },
      reward: { kill: 86, mid: 4900, final: 12400 }
    },
    {
      id: "7-6",
      timeLimit: 249,
      starTime: 164,
      name: "죽음의 호루라기",
      desc: "호루라기를 부는 돌격 장교가 참호 속 보병을 쏟아낸다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 5, dps: 3.12, spawn: 1.9, max: 9, mix: { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 1, mgnest: 0.6, officer: 1.2 } },
      elite: 0.11,
      base: { mid: 11400, final: 2e4 },
      reward: { kill: 87, mid: 4650, final: 12550 }
    },
    {
      id: "7-7",
      timeLimit: 253,
      starTime: 167,
      name: "보이지 않는 덫",
      desc: "바닥에 깔리는 대전차 지뢰밭.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 5.08, dps: 3.16, spawn: 1.88, max: 9, mix: { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 1, mgnest: 0.6, officer: 0.7, sapper: 1.5 } },
      elite: 0.12,
      base: { mid: 11600, final: 20400 },
      reward: { kill: 88, mid: 4700, final: 12700 }
    },
    {
      id: "7-8",
      timeLimit: 257,
      starTime: 170,
      name: "쇳덩어리의 돌진",
      desc: "매연을 뿜는 증기기관 전차와의 힘 싸움.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 5.14, dps: 2.81, spawn: 1.88, max: 9, mix: { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 1, mgnest: 0.5, officer: 0.6, sapper: 0.8, steamtank: 0.45 } },
      elite: 0.12,
      base: { mid: 11800, final: 20700 },
      reward: { kill: 89, mid: 4750, final: 12850 }
    },
    {
      id: "7-9",
      timeLimit: 261,
      starTime: 173,
      name: "사령탑 진입로",
      desc: "지휘부를 지키려는 제국군의 총력전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 4.94, dps: 2.83, spawn: 1.85, max: 9, mix: { ...Z7_ALL } },
      elite: 0.13,
      base: { mid: 11900, final: 21e3 },
      reward: { kill: 90, mid: 4800, final: 13e3 }
    },
    {
      id: "7-10",
      timeLimit: 265,
      starTime: 177,
      name: "재와 먼지",
      desc: "잿빛 폭풍 속에서 끝없이 쏟아지는 방어 웨이브.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 4.83, dps: 2.86, spawn: 1.8, max: 9, mix: { ...Z7_ALL } },
      elite: 0.15,
      base: { mid: 12100, final: 21400 },
      reward: { kill: 91, mid: 4850, final: 13200 }
    },
    {
      id: "7-B",
      timeLimit: 270,
      starTime: 188,
      name: "끊어지지 않는 실",
      desc: '전방 사령탑 앞, 고아원을 부순 다족 보행 공성포 "베헤모스". 조명탄이 뜨면 재빨리 부숴라.',
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 5.3, dps: 3.27, spawn: 2, max: 9, mix: { trench: 3, wireshield: 1, grenadier: 1, gassoldier: 1, officer: 0.6, sapper: 1 } },
      elite: 0.12,
      base: { mid: 11600, final: 19e3 },
      reward: { kill: 96, mid: 5100, final: 15e3 },
      // 조명탄: every초마다 보스가 쏘아 올림 → fuse초 안에 부수지 못하면 전장 융단 포격 (최대 내구도 dmg). 조명탄 체력 hp × 적 체력 배율
      boss: { unit: "behemoth", afterBase: true, flares: { every: 20, fuse: 6, hp: 260, dmg: 0.22 } }
    }
  ]
};
CHAPTER7.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z8_ALL = { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 1, heatshaman: 0.6, steambomber: 1, heatturret: 0.6, wolfknight: 0.25 };
var CHAPTER8 = {
  id: "ch8",
  zone: 8,
  name: "구역 8 · 노르딘 왕성: 얼어붙은 안식",
  art: { mid: "st8_fort", final: "st8_base", barricade: "st8_barr" },
  defense: { mid: { range: 320, every: 3, dmg: 20, color: "255, 120, 40", label: "🔥 용광로 불기둥", puddle: { sec: 3, width: 120, fire: 16 }, hitFx: "napalmBurst" } },
  stages: [
    {
      id: "8-1",
      timeLimit: 232,
      starTime: 152,
      name: "얼음 공원",
      desc: "얼어붙은 극단원들 사이에서 횃불 병사들과 처음 부딪친다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 5.3, dps: 3.3, spawn: 1.9, max: 8, mix: { torch: 1 } },
      elite: 0.07,
      base: { mid: 12e3, final: 20600 },
      reward: { kill: 94, mid: 5e3, final: 13600 }
    },
    {
      id: "8-2",
      timeLimit: 235,
      starTime: 154,
      name: "녹아내리는 길",
      desc: "닿으면 화상을 입히는 화로 방패병들이 길을 막는다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 5.38, dps: 3.33, spawn: 1.95, max: 8, mix: { torch: 4, furnaceshield: 1 } },
      elite: 0.08,
      base: { mid: 12200, final: 21e3 },
      reward: { kill: 95, mid: 5050, final: 13750 }
    },
    {
      id: "8-3",
      timeLimit: 239,
      starTime: 157,
      name: "끓는 발자국",
      desc: "끓는 기름병이 쏟아져 진격로가 좁아진다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 5.46, dps: 3.36, spawn: 1.95, max: 8, mix: { torch: 4, furnaceshield: 1, oilthrower: 2 } },
      elite: 0.09,
      base: { mid: 12400, final: 21400 },
      reward: { kill: 96, mid: 5100, final: 13900 }
    },
    {
      id: "8-4",
      timeLimit: 243,
      starTime: 160,
      name: "눈보라 속의 덫",
      desc: "덫과 강철 그물로 발을 묶는 사냥꾼들.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 5.54, dps: 3.4, spawn: 1.92, max: 9, mix: { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 2 } },
      elite: 0.1,
      base: { mid: 12600, final: 21800 },
      reward: { kill: 97, mid: 5150, final: 14050 }
    },
    {
      id: "8-5",
      timeLimit: 247,
      starTime: 163,
      name: "용광로 돌파",
      desc: "불기둥을 뚫고 성문을 부순다. 열기 주술사가 얼어붙은 병사들을 깨운다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 5.62, dps: 3.44, spawn: 1.9, max: 9, mix: { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 1, heatshaman: 1 } },
      elite: 0.11,
      base: { mid: 15e3, final: 22200 },
      reward: { kill: 98, mid: 5500, final: 14200 }
    },
    {
      id: "8-6",
      timeLimit: 251,
      starTime: 166,
      name: "화상과 동상",
      desc: "증기통을 매단 돌파병이 뛰어들어 터진다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 5.7, dps: 3.48, spawn: 1.9, max: 9, mix: { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 1, heatshaman: 0.6, steambomber: 1.5 } },
      elite: 0.11,
      base: { mid: 13e3, final: 22600 },
      reward: { kill: 99, mid: 5250, final: 14350 }
    },
    {
      id: "8-7",
      timeLimit: 255,
      starTime: 169,
      name: "증기 장막",
      desc: "열광선 포탑이 서리 마법을 녹여 스킬을 늦춘다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 5.78, dps: 3.52, spawn: 1.88, max: 9, mix: { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 1, heatshaman: 0.6, steambomber: 1, heatturret: 1.2 } },
      elite: 0.12,
      base: { mid: 13200, final: 23e3 },
      reward: { kill: 100, mid: 5300, final: 14500 }
    },
    {
      id: "8-8",
      timeLimit: 259,
      starTime: 172,
      name: "타오르는 짐승",
      desc: "화염 늑대를 탄 정예 기사와의 돌격전.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 5.84, dps: 3.12, spawn: 1.88, max: 9, mix: { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 1, heatshaman: 0.5, steambomber: 0.8, heatturret: 0.6, wolfknight: 0.45 } },
      elite: 0.12,
      base: { mid: 13400, final: 23300 },
      reward: { kill: 101, mid: 5350, final: 14650 }
    },
    {
      id: "8-9",
      timeLimit: 263,
      starTime: 175,
      name: "왕좌를 향하여",
      desc: "화로석 제단을 지키려는 근위대의 총력전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 5.61, dps: 3.15, spawn: 1.85, max: 9, mix: { ...Z8_ALL } },
      elite: 0.13,
      base: { mid: 13500, final: 23600 },
      reward: { kill: 102, mid: 5400, final: 14800 }
    },
    {
      id: "8-10",
      timeLimit: 267,
      starTime: 179,
      name: "고요한 죽음",
      desc: "사방에서 쏟아지는 불길 속의 난전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 5.47, dps: 3.17, spawn: 1.8, max: 9, mix: { ...Z8_ALL } },
      elite: 0.15,
      base: { mid: 13700, final: 24e3 },
      reward: { kill: 103, mid: 5450, final: 15e3 }
    },
    {
      id: "8-B",
      timeLimit: 272,
      starTime: 190,
      name: "심장이 얼어붙는 온도",
      desc: "메인 제단 앞, 화룡의 갑옷을 입은 블라디미르 국왕. 탐욕의 제단이 솟으면 모두 부숴라.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 6, dps: 3.62, spawn: 2, max: 9, mix: { torch: 3, furnaceshield: 1, oilthrower: 1, hunter: 1, heatshaman: 0.5, steambomber: 1 } },
      elite: 0.12,
      base: { mid: 13200, final: 21600 },
      reward: { kill: 108, mid: 5700, final: 17e3 },
      // 탐욕의 제단: every초마다 제단 n개(체력 hp × 적 체력 배율) — 서 있는 동안 초당 최대 내구도 heat 비율 열파동 + 국왕 공격력 ×rage,
      // 모두 부수면 국왕 stun초 기절
      boss: { unit: "vladimir", afterBase: true, altars: { every: 20, n: 3, hp: 420, heat: 6e-3, rage: 1.4, stun: 3 } }
    }
  ]
};
CHAPTER8.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z9_ALL = { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 1, welderwalker: 0.7, dynamite: 1, safetywarden: 0.7, wreckingcrane: 0.25 };
var CHAPTER9 = {
  id: "ch9",
  zone: 9,
  name: "구역 9 · 제1 재건축 구역: 무너진 보금자리",
  art: { mid: "st9_fort", final: "st9_base", barricade: "st9_barr" },
  defense: { mid: { range: 460, every: 1.9, dmg: 15, color: "255, 220, 120", label: "🔫 톨게이트 기관총", hitFx: "arrowHit" } },
  stages: [
    {
      id: "9-1",
      timeLimit: 234,
      starTime: 154,
      name: "부서진 장벽",
      desc: "철거 현장에 돌입했다. 쇠파이프를 든 용역 깡패들이 몰려온다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 6, dps: 3.65, spawn: 1.9, max: 8, mix: { thug: 1 } },
      elite: 0.07,
      base: { mid: 13600, final: 23200 },
      reward: { kill: 106, mid: 5600, final: 15400 }
    },
    {
      id: "9-2",
      timeLimit: 237,
      starTime: 156,
      name: "시멘트 벽",
      desc: "굳은 시멘트판을 앞세운 방패 드론의 방어선.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 6.08, dps: 3.68, spawn: 1.95, max: 8, mix: { thug: 4, concretedrone: 1 } },
      elite: 0.08,
      base: { mid: 13800, final: 23600 },
      reward: { kill: 107, mid: 5650, final: 15550 }
    },
    {
      id: "9-3",
      timeLimit: 241,
      starTime: 159,
      name: "굳어버린 발걸음",
      desc: "닿으면 굳는 시멘트가 발을 무겁게 한다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 6.16, dps: 3.71, spawn: 1.95, max: 8, mix: { thug: 4, concretedrone: 1, cementsprayer: 2 } },
      elite: 0.09,
      base: { mid: 14e3, final: 24e3 },
      reward: { kill: 108, mid: 5700, final: 15700 }
    },
    {
      id: "9-4",
      timeLimit: 245,
      starTime: 162,
      name: "철근 비",
      desc: "공사 중인 건물 위에서 리벳이 날아온다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 6.24, dps: 3.74, spawn: 1.92, max: 9, mix: { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 2 } },
      elite: 0.1,
      base: { mid: 14200, final: 24400 },
      reward: { kill: 109, mid: 5750, final: 15850 }
    },
    {
      id: "9-5",
      timeLimit: 249,
      starTime: 165,
      name: "톨게이트 돌파",
      desc: "중화기가 거치된 불법 톨게이트를 뚫는다. 용접기 워커가 막아선다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 6.32, dps: 3.78, spawn: 1.9, max: 9, mix: { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 1, welderwalker: 1.2 } },
      elite: 0.11,
      base: { mid: 16800, final: 24800 },
      reward: { kill: 110, mid: 6100, final: 16e3 }
    },
    {
      id: "9-6",
      timeLimit: 253,
      starTime: 168,
      name: "위험한 불꽃",
      desc: "폭약을 짊어진 광부들이 뛰어든다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 6.4, dps: 3.82, spawn: 1.9, max: 9, mix: { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 1, welderwalker: 0.7, dynamite: 1.5 } },
      elite: 0.11,
      base: { mid: 14600, final: 25200 },
      reward: { kill: 111, mid: 5850, final: 16150 }
    },
    {
      id: "9-7",
      timeLimit: 257,
      starTime: 171,
      name: "연속 발파",
      desc: "사이렌을 울리는 안전 감시관이 용역들을 광폭하게 만든다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 6.48, dps: 3.86, spawn: 1.88, max: 9, mix: { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 1, welderwalker: 0.7, dynamite: 1, safetywarden: 1.2 } },
      elite: 0.12,
      base: { mid: 14800, final: 25600 },
      reward: { kill: 112, mid: 5900, final: 16300 }
    },
    {
      id: "9-8",
      timeLimit: 261,
      starTime: 174,
      name: "무너지는 철구",
      desc: "레킹볼 크레인과의 묵직한 힘 싸움.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 6.54, dps: 3.42, spawn: 1.88, max: 9, mix: { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 1, welderwalker: 0.5, dynamite: 0.8, safetywarden: 0.6, wreckingcrane: 0.45 } },
      elite: 0.12,
      base: { mid: 15e3, final: 25900 },
      reward: { kill: 113, mid: 5950, final: 16450 }
    },
    {
      id: "9-9",
      timeLimit: 265,
      starTime: 177,
      name: "타워 하부",
      desc: "크레인 타워를 지키는 용역들의 총공세.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 6.27, dps: 3.45, spawn: 1.85, max: 9, mix: { ...Z9_ALL } },
      elite: 0.13,
      base: { mid: 15100, final: 26200 },
      reward: { kill: 114, mid: 6e3, final: 16600 }
    },
    {
      id: "9-10",
      timeLimit: 269,
      starTime: 181,
      name: "탐욕의 잔해",
      desc: "쏟아지는 중장비 웨이브 속 난전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 6.12, dps: 3.48, spawn: 1.8, max: 9, mix: { ...Z9_ALL } },
      elite: 0.15,
      base: { mid: 15300, final: 26600 },
      reward: { kill: 115, mid: 6050, final: 16800 }
    },
    {
      id: "9-B",
      timeLimit: 274,
      starTime: 192,
      name: "설계 변경",
      desc: '이동식 요새 "탐욕의 파노프티콘". 폐자재 더미가 쌓이면 15초 안에 모두 부숴라.',
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 6.7, dps: 3.97, spawn: 2, max: 9, mix: { thug: 3, concretedrone: 1, cementsprayer: 1, rivetsniper: 1, dynamite: 1, safetywarden: 0.6 } },
      elite: 0.12,
      base: { mid: 14800, final: 24200 },
      reward: { kill: 120, mid: 6300, final: 19e3 },
      // 폐자재 더미: every초마다 n개(체력 hp × 적 체력 배율) — 서 있는 동안 보스 무적, fuse초 안에 모두 못 부수면 폭발 (최대 내구도 dmg)
      boss: { unit: "panopticon", afterBase: true, scrap: { every: 20, n: 3, hp: 460, fuse: 15, dmg: 0.25 } }
    }
  ]
};
CHAPTER9.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var Z10_ALL = { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 1, jammer: 0.6, woofermech: 0.5, thug: 1, enforcer: 0.25 };
var CHAPTER10 = {
  id: "ch10",
  zone: 10,
  name: "구역 10 · 중앙 방송 타워: 거짓된 주파수",
  art: { mid: "st10_fort", final: "st10_base", barricade: "st10_barr" },
  defense: { mid: { range: 480, every: 2.4, dmg: 22, color: "255, 60, 200", label: "🔺 레이저 감지 격벽", hitFx: "arrowHit" } },
  stages: [
    {
      id: "10-1",
      timeLimit: 236,
      starTime: 156,
      name: "거짓의 도시",
      desc: "방송국에 들어서자 세뇌된 폭도들이 기계적으로 달려든다.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 6.7, dps: 4, spawn: 1.9, max: 8, mix: { citizen: 1 } },
      elite: 0.07,
      base: { mid: 15200, final: 25800 },
      reward: { kill: 118, mid: 6200, final: 17200 }
    },
    {
      id: "10-2",
      timeLimit: 239,
      starTime: 158,
      name: "소음 장막",
      desc: "핑크빛 음파 실드를 펼치는 진압 경찰.",
      distance: 1e3,
      midAt: 450,
      finalAt: 900,
      enemy: { hp: 6.78, dps: 4.03, spawn: 1.95, max: 8, mix: { citizen: 4, sonicshield: 1 } },
      elite: 0.08,
      base: { mid: 15400, final: 26200 },
      reward: { kill: 119, mid: 6250, final: 17350 }
    },
    {
      id: "10-3",
      timeLimit: 243,
      starTime: 161,
      name: "귀를 찢는 방송",
      desc: "공중의 스피커 드론이 공격력을 깎는다.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 6.86, dps: 4.06, spawn: 1.95, max: 8, mix: { citizen: 4, sonicshield: 1, speakerdrone: 2 } },
      elite: 0.09,
      base: { mid: 15600, final: 26600 },
      reward: { kill: 120, mid: 6300, final: 17500 }
    },
    {
      id: "10-4",
      timeLimit: 247,
      starTime: 164,
      name: "네온 십자포화",
      desc: "핑크빛 레이저 저격 구간.",
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 6.94, dps: 4.09, spawn: 1.92, max: 9, mix: { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 2 } },
      elite: 0.1,
      base: { mid: 15800, final: 27e3 },
      reward: { kill: 121, mid: 6350, final: 17650 }
    },
    {
      id: "10-5",
      timeLimit: 251,
      starTime: 167,
      name: "보안문 돌파",
      desc: "레이저 감지 격벽을 무너뜨리고 들어간다. 주파수 교란기가 스킬을 마비시킨다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 7.02, dps: 4.13, spawn: 1.9, max: 9, mix: { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 1, jammer: 1.2 } },
      elite: 0.11,
      base: { mid: 18600, final: 27400 },
      reward: { kill: 122, mid: 6700, final: 17800 }
    },
    {
      id: "10-6",
      timeLimit: 255,
      starTime: 170,
      name: "끊어진 전파",
      desc: "음파로 밀어내는 우퍼 메카가 나타난다.",
      distance: 1100,
      midAt: 500,
      finalAt: 1e3,
      enemy: { hp: 7.1, dps: 4.17, spawn: 1.9, max: 9, mix: { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 1, jammer: 0.6, woofermech: 0.8 } },
      elite: 0.11,
      base: { mid: 16200, final: 27800 },
      reward: { kill: 123, mid: 6450, final: 17950 }
    },
    {
      id: "10-7",
      timeLimit: 259,
      starTime: 173,
      name: "진동하는 대지",
      desc: "건설사에서 급파한 용역 깡패들까지 섞여 든다.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 7.18, dps: 4.21, spawn: 1.88, max: 9, mix: { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 1, jammer: 0.6, woofermech: 0.7, thug: 1.5 } },
      elite: 0.12,
      base: { mid: 16400, final: 28200 },
      reward: { kill: 124, mid: 6500, final: 18100 }
    },
    {
      id: "10-8",
      timeLimit: 263,
      starTime: 176,
      name: "강제 진압",
      desc: "전기 진압봉을 든 사이보그 집행관과의 충돌.",
      distance: 1150,
      midAt: 520,
      finalAt: 1050,
      enemy: { hp: 7.24, dps: 3.73, spawn: 1.88, max: 9, mix: { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 1, jammer: 0.5, woofermech: 0.6, thug: 0.8, enforcer: 0.45 } },
      elite: 0.12,
      base: { mid: 16600, final: 28500 },
      reward: { kill: 125, mid: 6550, final: 18250 }
    },
    {
      id: "10-9",
      timeLimit: 267,
      starTime: 179,
      name: "코어 룸 입구",
      desc: "최상층을 지키려는 방송국 병력의 총력전.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 6.93, dps: 3.76, spawn: 1.85, max: 9, mix: { ...Z10_ALL } },
      elite: 0.13,
      base: { mid: 16700, final: 28800 },
      reward: { kill: 126, mid: 6600, final: 18400 }
    },
    {
      id: "10-10",
      timeLimit: 271,
      starTime: 183,
      name: "영원한 침묵을 위하여",
      desc: "끝없이 몰려오는 사이버펑크 웨이브.",
      distance: 1200,
      midAt: 550,
      finalAt: 1100,
      enemy: { hp: 6.76, dps: 3.78, spawn: 1.8, max: 9, mix: { ...Z10_ALL } },
      elite: 0.15,
      base: { mid: 16900, final: 29200 },
      reward: { kill: 127, mid: 6650, final: 18600 }
    },
    {
      id: "10-B",
      timeLimit: 276,
      starTime: 194,
      name: "빼앗긴 목소리",
      desc: '메인 기계 코어 "마더 보이스". 세뇌 증폭 안테나가 솟으면 10초 안에 모두 부숴라.',
      distance: 1050,
      midAt: 470,
      finalAt: 950,
      enemy: { hp: 7.4, dps: 4.32, spawn: 2, max: 9, mix: { citizen: 3, sonicshield: 1, speakerdrone: 1, lasersniper: 1, woofermech: 0.6, thug: 1 } },
      elite: 0.12,
      base: { mid: 16400, final: 26800 },
      reward: { kill: 132, mid: 6900, final: 21e3 },
      // 세뇌 방송국 가동: every초마다 보스 무적 + 안테나 n개(체력 hp × 적 체력 배율) — fuse초 안에 모두 못 부수면 소음 파동 (최대 내구도 dmg)
      boss: { unit: "mothervoice", afterBase: true, antennas: { every: 20, n: 4, hp: 360, fuse: 10, dmg: 0.25 } }
    }
  ]
};
CHAPTER10.stages.forEach((st, i) => {
  st.map = MAP11[i];
});
var CHAPTERS = [CHAPTER1, CHAPTER2, CHAPTER3, CHAPTER4, CHAPTER5, CHAPTER6, CHAPTER7, CHAPTER8, CHAPTER9, CHAPTER10];
CHAPTERS.forEach((ch) => ch.stages.forEach((st) => {
  st.chapter = ch.id;
  st.zone = ch.zone;
  st.art = ch.art;
  st.defense = ch.defense || null;
  st.midHeal = ch.midHeal || 0;
}));
var GROUP_SCALE = {
  2: { hp: 1.61, dps: 1.41, base: 1.44, reward: 1.3 },
  3: { hp: 1.68, dps: 1.45, base: 1.46, reward: 1.35 }
};
var r2 = (v) => Math.round(v * 100) / 100;
var r100 = (v) => Math.round(v / 100) * 100;
CHAPTERS.forEach((ch) => ch.stages.forEach((st) => {
  st.group = groupOfZone(ch.zone);
  const g = GROUP_SCALE[st.group];
  if (!g) return;
  st.enemy = { ...st.enemy, hp: r2(st.enemy.hp * g.hp), dps: r2(st.enemy.dps * g.dps) };
  st.base = { mid: r100(st.base.mid * g.base), final: r100(st.base.final * g.base) };
  st.reward = { kill: Math.round(st.reward.kill * g.reward), mid: Math.round(st.reward.mid * g.reward / 50) * 50, final: Math.round(st.reward.final * g.reward / 50) * 50 };
}));
var STAGES = CHAPTERS.flatMap((ch) => ch.stages);
var GROUP_FINAL = { 1: "4-B", 2: "8-B", 3: "10-B" };
var GROUP_FIRST = { 1: "1-1", 2: "7-1", 3: "9-1" };
var allStagesOpen = false;
function allStagesUnlocked() {
  return allStagesOpen;
}
function isUnlockedNormally(id, progress) {
  const i = STAGES.findIndex((s2) => s2.id === id);
  if (!(i >= 0 && isZoneReleased(STAGES[i].zone) && (i === 0 || progress.stage(STAGES[i - 1].id).cleared))) return false;
  const s = STAGES[i], d = DIFF_ORDER.indexOf(progress.difficulty);
  if (s.group > 1 && GROUP_FIRST[s.group] === id && d > 0) return progress.stage(GROUP_FINAL[s.group], DIFF_ORDER[d - 1]).cleared;
  return true;
}
var DIFF_ORDER = ["normal", "hard", "hell", "nightmare"];

// ../js/engine_v2/growth_v2.js
var LEG = { base: 140, cap: 240 };
var GRADE_TRAIT = { power: 1, atkMax: 1.9 };
var grade = (g) => ({ ...g, get legSpeed() {
  return Math.round(LEG.base * this.legRatio);
} });
var GRADES = [
  grade({
    id: "common",
    name: "커먼",
    color: "170, 176, 190",
    mul: 1,
    options: 0,
    upCost: 1,
    maxLevel: 5,
    startLevel: 1,
    legRatio: 0.5,
    atkSpd: 1,
    pierce: 0,
    rangeBonus: 0,
    knockCut: 0,
    ccCut: 0
  }),
  grade({
    id: "rare",
    name: "레어",
    color: "80, 160, 255",
    mul: 1.1,
    options: 1,
    upCost: 1.3,
    maxLevel: 7,
    startLevel: 3,
    legRatio: 0.8,
    atkSpd: 1.05,
    pierce: 0.15,
    rangeBonus: 20,
    knockCut: 0.25,
    ccCut: 0.1
  }),
  grade({
    id: "unique",
    name: "유니크",
    color: "186, 104, 255",
    mul: 1.2,
    options: 2,
    upCost: 1.7,
    maxLevel: 9,
    startLevel: 5,
    legRatio: 1.2,
    atkSpd: 1.1,
    pierce: 0.3,
    rangeBonus: 40,
    knockCut: 0.5,
    ccCut: 0.2
  }),
  grade({
    id: "legendary",
    name: "레전더리",
    color: "255, 150, 40",
    mul: 1.35,
    options: 2,
    upCost: 2.2,
    maxLevel: 14,
    startLevel: 6,
    legRatio: 1.5,
    atkSpd: 1.15,
    pierce: 0.45,
    rangeBonus: 60,
    knockCut: 0.75,
    ccCut: 0.3
  })
];
var GRADE_BASE = GRADES.map((g) => ({ id: g.id, mul: g.mul, atkSpd: g.atkSpd, pierce: g.pierce, rangeBonus: g.rangeBonus, knockCut: g.knockCut, ccCut: g.ccCut }));
var LEG_BASE = { ...LEG };
var GRADE_TRAIT_BASE = { ...GRADE_TRAIT };
var UP_EXP = 1.6;
var PROMO = {
  rare: { shards: 15, dm: 2e4, stones: 6 },
  unique: { shards: 35, dm: 8e4, stones: 20 },
  legendary: { shards: 80, dm: 2e5, stones: 40 }
};
var gradeOf = (id) => GRADES.find((g) => g.id === id) || GRADES[0];
var TIER_UNLOCK = { rare: { from: "common", need: 3 }, unique: { from: "rare", need: 4 }, legendary: { from: "unique", need: 5 } };
var gradeIndex = (id) => Math.max(0, GRADES.findIndex((g) => g.id === id));
var OPTIONS = {
  elite: { name: "엘리트 사냥꾼", desc: "엘리트에게 주는 피해 +15%", key: "eliteDmg", value: 0.15 },
  shieldBreak: { name: "보호막 파쇄", desc: "보호막에 주는 피해 +60%", key: "shieldDmg", value: 0.6 },
  reflectBlock: { name: "반사 차단", desc: "되돌아오는 피해 -60%", key: "reflectCut", value: 0.6 },
  healBlock: { name: "치유 방해", desc: "맞은 적의 재생·치유 3초 정지", key: "healBlock", value: 3 },
  ccResist: { name: "냉기 저항", desc: "받는 감속·기절·속박 시간 -30%", key: "ccCut", value: 0.3 },
  siege: { name: "공성", desc: "거점·바리케이드 피해 +15%", key: "siegeDmg", value: 0.15 },
  bossHunter: { name: "보스 사냥꾼", desc: "보스 피해 +12%", key: "bossDmg", value: 0.12 },
  swift: { name: "신속 진격", desc: "진격 속도 +8%", key: "speed", value: 0.08 },
  recharge: { name: "재충전", desc: "스킬 쿨다운 -8%", key: "cdr", value: 0.08 }
};
var OPTION_CAPS = { reflectCut: 0.9, ccCut: 0.7, cdr: 0.35, healBlock: 3 };
var DROP = {
  chance: 0.25,
  // 클리어 때 파츠 1개 확률 (회의 20~30%)
  affinityBonus: 0.02,
  // 그 구역 상성 캐릭터로 들어가면 (회의 1~2%)
  bossFirstClear: false,
  // 보스전 첫 클리어 확정 파츠 없음 (Q-029 팀 답 2026-12-13 — 파츠는 공용 조각으로 만들기만. 예전 true = 난이도마다 확정 하나)
  grades: {
    // 난이도별 등급 비율
    normal: { common: 1 },
    hard: { rare: 0.8, unique: 0.2 },
    hell: { unique: 0.8, legendary: 0.2 },
    nightmare: { legendary: 1 }
  },
  // 같거나 높은 등급을 이미 가졌을 때: DM 환급 + 파츠 조각
  refund: { common: { dm: 150, shards: 1 }, rare: { dm: 400, shards: 3 }, unique: { dm: 800, shards: 6 }, legendary: { dm: 1500, shards: 12 } },
  // (등급 올리기 비용은 위 PROMO로 옮김 — D-124. 예전 shardCost: 레어 15 · 유니크 35 · 레전더리 80, 조각만)
  // 드랍 묶음 가중 (Q-008 · 새캐릭터 기획안 3장): 어느 묶음에서 뽑을지 → 그 안에서 같은 확률. 그 캐릭터에 없는 묶음은 빼고 다시 나눔
  //   base = 기본·강화, rare = 레어 세트 ①~④, unique = 유니크 세트 ①~③, legendary = 레전더리 세트 ①·② (sets_v2.js, D-071)
  poolWeights: {
    normal: { base: 1 },
    hard: { base: 0.4, rare: 0.6 },
    hell: { base: 0.2, rare: 0.4, unique: 0.4 },
    nightmare: { base: 0.1, rare: 0.3, unique: 0.4, legendary: 0.2 }
  },
  // 보스전 첫 클리어 확정 드랍은 이 묶음에서 (없으면 다음 묶음): 새 장비를 바로 보게
  firstClearGroups: {
    normal: ["base"],
    hard: ["rare", "base"],
    hell: ["unique", "rare", "base"],
    nightmare: ["legendary", "unique", "rare", "base"]
  },
  // 조각으로 세트 파츠 만들기 (안 가진 부위, 등급 바닥으로 나옴) — 드랍 운이 나빠도 끝이 보이게
  craftCost: { rare: 30, unique: 80, legendary: 200 },
  // 만들기에도 DM (회의 ⑥ · D-154 ④, 2026-11-21): 조각만 보면 등급 올리기(조각 + DM + 승급석, PROMO)보다 훨씬 싸서 '그냥 만들어짐' → 등급 올리기와 같은 DM
  craftDm: { rare: 2e4, unique: 8e4, legendary: 2e5 },
  // 판 클리어 드랍 = 파츠 대신 공용 파츠 조각 (11-05 피드백 23번, Q-029 임시 — 만들기 비용의 약 1/10, 커먼은 2)
  //   확률·등급표는 위 그대로 (chance · grades), 보스전 첫 클리어 확정 드랍만 파츠 그대로
  shardDrop: { common: 2, rare: 3, unique: 8, legendary: 20 },
  // 헬 · 나이트메어 판 클리어 드랍은 조각 대신 (회의 ⑥ · D-154 ③): 상위 등급 파츠는 공용 조각 제작으로만 얻게 했으므로 조각을 더 풀지 않음.
  //   헬 = DM, 나이트메어 = 승급석 (등급 추첨은 위 grades 그대로, 양만 여기 — Claude가 맡아 정한 임시 값, 측정 뒤 조절)
  stageDrop: {
    hell: { kind: "dm", amount: { unique: 6e3, legendary: 15e3 } },
    nightmare: { kind: "stones", amount: { legendary: 1 } }
  }
};
function stageDropOf(difficulty, grade2) {
  const s = DROP.stageDrop[difficulty];
  return s ? { kind: s.kind, amount: s.amount[grade2] ?? 0 } : { kind: "shards", amount: DROP.shardDrop[grade2] ?? 0 };
}
var AFFINITY = { 1: ["mech", "frost"], 2: ["kaiju", "doll"], 3: ["hero", "saint"], 4: ["chimera", "diver"], 5: ["diver"], 6: ["saint"], 7: ["doll"], 8: ["frost"], 9: ["architect"], 10: ["broadcaster"] };
var SKILL_LEVEL = {
  max: 5,
  dmgPer: 0.1,
  // 레벨마다 스킬 피해 +10% (Lv5 +40%)
  cdCut: { 3: 0.1, 4: 0.1, 5: 0.2 },
  // Lv3·4 쿨다운 -10%, Lv5 -20%
  cost: [null, { cores: 5, dm: 500 }, { cores: 10, dm: 1e3 }, { cores: 20, dm: 2e3 }, { cores: 40, dm: 4e3 }]
  // [n] = Lv n → n+1
};
var CORES = { elite: 1, boss: 5 };
var MODULE_SLOTS = { normal: 1, hard: 2, hell: 2, nightmare: 2 };
var MODULE_MAX_LEVEL = 3;
var MODULE_LEVEL_COST = [null, 1500, 3e3];
var MODULES = {
  purify: {
    name: "정화 파동",
    icon: "wave",
    color: "#ffe08a",
    cd: 25,
    stars: 8,
    range: 450,
    sec: 4,
    desc: "앞쪽 적의 엘리트 효과 4초 끄기 (보호막 제거·재생 정지·가속 해제·가시·강철 무효)"
  },
  barrier: {
    name: "방벽 발생기",
    icon: "shield",
    color: "#7fd4ff",
    cd: 30,
    stars: 8,
    sec: 6,
    desc: "6초간 감속·기절·속박 면역"
  },
  repair: {
    name: "긴급 수리",
    icon: "redcross",
    color: "#7dff9a",
    cd: 40,
    stars: 6,
    heal: 0.3,
    desc: "내구도 30% 회복"
  },
  orbital: {
    name: "궤도 지원 사격",
    icon: "orbital",
    color: "#d75aff",
    cd: 45,
    stars: 10,
    dmg: 10,
    range: 800,
    desc: "가장 가까운 거점에 큰 피해 (기본 공격 10타)"
  },
  // 30타는 최종 기지를 한 방에 부숴 너무 셈 (D-064 측정)
  timeWarp: {
    name: "시간 왜곡",
    icon: "slow",
    color: "#9fb4ff",
    cd: 35,
    stars: 10,
    sec: 5,
    desc: "화면 안 모든 적 5초 감속"
  },
  overcharge: {
    name: "과충전",
    icon: "overdrive",
    color: "#ff9628",
    cd: 50,
    stars: 12,
    gauge: 0.35,
    desc: "필살기 게이지 +35%"
  }
};
var DISPATCH = {
  hours: 3,
  slots: { normal: 1, hard: 2, hell: 3, nightmare: 3 },
  // 가장 높은 열린 난이도 기준 (+ 연구)
  // 구역별 보상 — 모두 확정 (D-201). 예전에는 30% 확률로 완성 파츠를 줬는데, 파츠는 공용 조각으로만 만들기로 해서(Q-029) 빼고 조각을 2개 더 줌
  reward: (zone) => ({ dm: 1500 * zone, shards: 4 + zone, cores: 3 + zone })
};
var CHARACTER_ZONE = { kaiju: 2, hero: 3, chimera: 4, diver: 5, saint: 6, doll: 7, frost: 8, architect: 9, broadcaster: 10 };
var LEGACY_CHARACTER_STARS = { kaiju: 6, hero: 6, chimera: 9, diver: 12, saint: 12, frost: 15, doll: 15, architect: 18, broadcaster: 18 };
var RESEARCH = {
  dropRate: { name: "드랍 감지기", desc: "파츠 드랍 확률 +1%p", per: 0.01, max: 3, stars: [5, 8, 12] },
  dmBoost: { name: "다크 매터 정제", desc: "전투 DM +5%", per: 0.05, max: 3, stars: [5, 8, 12] },
  coreBoost: { name: "코어 추출", desc: "스킬 코어 +20%", per: 0.2, max: 3, stars: [5, 8, 12] },
  shardBoost: { name: "조각 회수", desc: "중복 환급 조각 +25%", per: 0.25, max: 2, stars: [6, 10] },
  dispatchTime: { name: "파견 효율", desc: "파견 시간 -10%", per: 0.1, max: 3, stars: [6, 10, 14] },
  dispatchSlot: { name: "파견 확장", desc: "파견 칸 +1", per: 1, max: 1, stars: [15] },
  supportCooldown: { name: "협력 호출 최적화", desc: "협력 첫 충전·재충전 -3초 (40→37→34→31초)", per: 3, max: 3, stars: [5, 8, 10] }
};
var SKIN_STARS = 25;
var SKINS = {
  mech: [{ id: "mech_crimson", name: "진홍 장갑", filter: "hue-rotate(150deg) saturate(1.2)" }, { id: "mech_phantom", name: "팬텀 블랙", filter: "saturate(0.35) brightness(0.8) contrast(1.15)" }],
  kaiju: [{ id: "kaiju_magma", name: "용암 비늘", filter: "hue-rotate(-75deg) saturate(1.3)" }, { id: "kaiju_glacier", name: "빙하 비늘", filter: "hue-rotate(110deg) saturate(0.9) brightness(1.1)" }],
  hero: [{ id: "hero_gilded", name: "황금 타락", filter: "hue-rotate(-120deg) saturate(1.2) brightness(1.08)" }, { id: "hero_ash", name: "잿빛 기사", filter: "grayscale(0.7) brightness(0.95)" }],
  chimera: [{ id: "chimera_toxic", name: "맹독 변이", filter: "hue-rotate(80deg) saturate(1.3)" }, { id: "chimera_void", name: "공허 변이", filter: "hue-rotate(200deg) saturate(1.1)" }],
  diver: [{ id: "diver_abyss", name: "심해 검은 잠수복", filter: "saturate(0.5) brightness(0.75) contrast(1.2)" }, { id: "diver_coral", name: "산호 잠수복", filter: "hue-rotate(160deg) saturate(1.2)" }],
  saint: [{ id: "saint_snow", name: "순백 성의", filter: "saturate(0.3) brightness(1.2)" }, { id: "saint_night", name: "밤의 성녀", filter: "hue-rotate(230deg) saturate(1.1)" }],
  doll: [{ id: "doll_rose", name: "장미 인형극", filter: "hue-rotate(150deg) saturate(1.2)" }, { id: "doll_sepia", name: "빛바랜 인형극", filter: "sepia(0.7) saturate(1.1)" }],
  frost: [{ id: "frost_aurora", name: "오로라", filter: "hue-rotate(90deg) saturate(1.3)" }, { id: "frost_crimson", name: "붉은 서리", filter: "hue-rotate(160deg) saturate(1.2)" }],
  architect: [{ id: "architect_steel", name: "강철 현장", filter: "saturate(0.3) brightness(1.05)" }, { id: "architect_neon", name: "네온 철거", filter: "hue-rotate(190deg) saturate(1.3)" }],
  broadcaster: [{ id: "broadcaster_cyan", name: "청색 주파수", filter: "hue-rotate(160deg) saturate(1.2)" }, { id: "broadcaster_mono", name: "흑백 방송", filter: "grayscale(0.85) contrast(1.1)" }]
};
var skinById = (id) => Object.values(SKINS).flat().find((s) => s.id === id) || null;
var skinCharacterOf = (id) => Object.keys(SKINS).find((c) => SKINS[c].some((s) => s.id === id)) || null;
var MUTATORS = {
  icefloor: { name: "얼음 바닥", desc: "진격 속도 -15%", icon: "snow", moveMul: 0.85, counter: "신속 진격 옵션" },
  bloodmoon: { name: "핏빛 달", desc: "적이 쓰러지면 작은 폭발 (가까우면 내구도 -2%)", icon: "fire", deathBlast: 0.02, counter: "원거리 공격·긴급 수리" },
  ironwall: { name: "철벽", desc: "거점이 받는 피해 -20%", icon: "fort", siegeCut: 0.2, counter: "공성 옵션·궤도 지원 사격" },
  reinforce: { name: "증원", desc: "적 소환 간격 -15%", icon: "minions", spawnMul: 0.85, counter: "시간 왜곡" },
  overload: { name: "과부하", desc: "스킬 쿨다운 +20%", icon: "stun", cdMul: 1.2, counter: "재충전 옵션" },
  venom: { name: "맹독", desc: "엘리트 독 구름이 2배 오래·1.5배 넓게", icon: "acid", toxicMul: 2, toxicWidth: 1.5, counter: "방벽 발생기·신속 진격" }
};
var MUTATOR_ORDER = ["icefloor", "bloodmoon", "ironwall", "reinforce", "overload", "venom"];
function weeklyMutator(now = gameNow()) {
  const week = Math.floor((now - Date.UTC(1970, 0, 5)) / (7 * 24 * 3600 * 1e3));
  return MUTATOR_ORDER[(week % MUTATOR_ORDER.length + MUTATOR_ORDER.length) % MUTATOR_ORDER.length];
}
function pickWeighted(table, rnd = Math.random) {
  const entries = Object.entries(table);
  let r = rnd() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) {
    r -= w;
    if (r <= 0) return k;
  }
  return entries[entries.length - 1][0];
}

// ../js/engine_v2/difficulty_v2.js
var DIFFICULTIES = [
  // 엘리트 (회의 ⑩ · D-154 ⑦, 2026-11-21): affixes = 속성 개수 [최소, 최대] (엘리트마다 그 사이에서 무작위) —
  //   노말 1 · 하드 1 · 헬 2~3 · 나이트메어 3 (예전: 구역 3부터 노말·하드도 2개, 헬 고정 2, 나이트메어 2 → 3).
  //   eliteArmor = 엘리트가 받는 피해 감소(하드 '방어력 상승'), affixPower = 속성 효과 배율(나이트메어 '난이도 상승', enemies_v2.js eliteAffix)
  {
    id: "normal",
    name: "노말",
    en: "NORMAL",
    color: "120, 220, 140",
    enemyHp: 1,
    enemyDps: 1,
    base: 1,
    elite: 0,
    affixes: [1, 1],
    bossHaste: 1,
    time: 1,
    reward: 1,
    maxLevel: 5
  },
  {
    id: "hard",
    name: "하드",
    en: "HARD",
    color: "255, 176, 32",
    enemyHp: 1.4,
    enemyDps: 1.3,
    base: 1.3,
    elite: 0.05,
    affixes: [1, 1],
    eliteArmor: 0.1,
    bossHaste: 1,
    time: 1.05,
    reward: 1.6,
    maxLevel: 7
  },
  {
    id: "hell",
    name: "헬",
    en: "HELL",
    color: "255, 74, 58",
    enemyHp: 1.9,
    enemyDps: 1.6,
    base: 1.65,
    elite: 0.1,
    affixes: [2, 3],
    bossHaste: 1,
    time: 1.1,
    reward: 2.4,
    maxLevel: 9
  },
  {
    id: "nightmare",
    name: "나이트메어",
    en: "NIGHTMARE",
    color: "180, 92, 255",
    enemyHp: 2.5,
    enemyDps: 2,
    base: 2.1,
    elite: 0.15,
    affixes: [3, 3],
    affixPower: 1.25,
    bossHaste: 1.25,
    time: 1.2,
    reward: 3.5,
    maxLevel: 10,
    mutators: true
  }
];
var DEFAULT_DIFFICULTY = "normal";
var FINAL_STAGE_ID = GROUP_FINAL[1];
if (!STAGES.some((s) => s.id === FINAL_STAGE_ID)) throw new Error(`difficulty_v2: FINAL_STAGE_ID '${FINAL_STAGE_ID}' 스테이지가 없음`);
function difficultyOf(id) {
  return DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[0];
}
function difficultyUnlocked(id, progress) {
  const i = DIFFICULTIES.findIndex((d) => d.id === id);
  if (i === 0) return true;
  if (i < 0) return false;
  if (id === "nightmare" && !isFeatureOn("nightmare")) return false;
  if (reviewBuild() && allStagesUnlocked()) return true;
  const played = progress.diffStages && progress.diffStages[id] && Object.keys(progress.diffStages[id]).length > 0;
  return progress.stage(FINAL_STAGE_ID, DIFFICULTIES[i - 1].id).cleared || !!played;
}
var GROUP_DIFF_K = { hard: 0.625, hell: 0.556, nightmare: 0.533 };
var squeeze = (m, k) => 1 + (m - 1) * k;
function highestDifficulty(progress) {
  return [...DIFFICULTIES].reverse().find((d) => difficultyUnlocked(d.id, progress)) || DIFFICULTIES[0];
}
function affixCountFor(zone, d) {
  const [lo, hi] = d.affixes || [1, 1];
  return [lo, Math.max(lo, hi)];
}
var round2 = (v) => Math.round(v * 100) / 100;
var roundTo = (v, step2) => Math.round(v / step2) * step2;
function hasteBoss(boss, haste) {
  if (!boss || typeof boss !== "object" || haste === 1) return boss;
  const out = { ...boss };
  for (const k of ["artillery", "gas", "knights", "orbital", "containers", "geysers", "donors", "flares", "altars", "scrap", "antennas"]) {
    if (boss[k]) out[k] = { ...boss[k], every: round2(boss[k].every / haste) };
  }
  return out;
}
var stageCache = /* @__PURE__ */ new Map();
function stageFor(stage, id = DEFAULT_DIFFICULTY, now = gameNow()) {
  const d = difficultyOf(id);
  if (d.id === DEFAULT_DIFFICULTY || !stage) return stage;
  const mutator = d.mutators ? weeklyMutator(now) : null;
  const key = `${d.id}:${stage.id}:${mutator || ""}`;
  if (stageCache.has(key)) return stageCache.get(key);
  const k = stage.group > 1 ? GROUP_DIFF_K[d.id] || 1 : 1;
  const hpM = squeeze(d.enemyHp, k), dpsM = squeeze(d.enemyDps, k), baseM = squeeze(d.base, k);
  const s = {
    ...stage,
    difficulty: d.id,
    timeLimit: roundTo(stage.timeLimit * d.time, 5),
    starTime: roundTo(stage.starTime * d.time, 5),
    enemy: {
      ...stage.enemy,
      hp: round2(stage.enemy.hp * hpM),
      dps: round2(stage.enemy.dps * dpsM),
      spawn: round2(stage.enemy.spawn * (mutator && MUTATORS[mutator].spawnMul || 1))
    },
    mutator,
    elite: Math.min(0.5, round2((stage.elite || 0) + d.elite)),
    affixCount: affixCountFor(stage.zone, d),
    eliteArmor: d.eliteArmor || 0,
    // 하드: 엘리트가 받는 피해 −10%
    affixPower: d.affixPower || 1,
    // 나이트메어: 엘리트 속성 효과 ×1.25
    bossHaste: d.bossHaste,
    base: { mid: roundTo(stage.base.mid * baseM, 100), final: roundTo(stage.base.final * baseM, 100) },
    reward: {
      kill: Math.round(stage.reward.kill * d.reward),
      mid: roundTo(stage.reward.mid * d.reward, 50),
      final: roundTo(stage.reward.final * d.reward, 50)
    },
    boss: hasteBoss(stage.boss, d.bossHaste)
  };
  stageCache.set(key, s);
  return s;
}

// ../js/engine_v2/pets_v2.js
var PET_MAX_LEVEL = 10;
var PET_DM_CAP = 0.25;
var PETS = {
  scrap_drone: {
    name: "회수 드론 영호",
    zone: 1,
    stage: "1-1",
    effect: "battleDm",
    base: 0.01,
    per: 5e-3,
    condition: "노말 1-1 첫 클리어",
    art: "assets/sprites/pets/scrap_drone.webp",
    color: "#c39aff"
  },
  cinder_larva: {
    name: "화산갑각 유생",
    zone: 2,
    stage: "2-B",
    effect: "attack",
    base: 0.02,
    per: 5e-3,
    condition: "노말 2-B 첫 클리어",
    art: "assets/sprites/pets/cinder_larva.webp",
    color: "#ff984f"
  },
  void_eye: {
    name: "공허 복안체",
    zone: 4,
    stage: "4-B",
    effect: "cdr",
    base: 5e-3,
    per: 25e-4,
    condition: "노말 4-B 첫 클리어",
    art: "assets/sprites/pets/void_eye.webp",
    color: "#b493ff"
  },
  abyss_lantern: {
    name: "심연 등불충",
    zone: 1,
    stars: 30,
    effect: "offlineDm",
    base: 0.02,
    per: 0.01,
    condition: "노말 누적 별 30개 (소비하지 않음)",
    art: "assets/sprites/pets/abyss_lantern.webp",
    color: "#69ead9"
  },
  clockwork_keeper: {
    name: "태엽 묘지기",
    zone: 7,
    stage: "7-B",
    effect: "battleDm",
    base: 0.01,
    per: 5e-3,
    condition: "노말 7-B 첫 클리어 / 주간 패스 7회째 받기 / 상점 직접 구매",
    art: "assets/sprites/pets/clockwork_keeper.webp",
    color: "#f0d58f"
  }
};
var petOf = (id) => Object.hasOwn(PETS, id) ? PETS[id] : null;
var isPetReleased = (id, now = gameNow()) => !!petOf(id) && isZoneReleased(PETS[id].zone, now, { ignoreGroups: true });
var emptyPets = () => ({ owned: [], levels: {}, equipped: null, earned: [] });
function petValue(id, level = 1) {
  const p = petOf(id);
  return p ? Number((p.base + p.per * (Math.max(1, Math.min(PET_MAX_LEVEL, level)) - 1)).toFixed(6)) : 0;
}
function petUpgradeCost(level) {
  return Number.isInteger(level) && level >= 1 && level < PET_MAX_LEVEL ? { dm: 150 * level * (level + 1), shards: Math.floor((level - 1) / 3) } : null;
}

// ../js/engine_v2/traits_v2.js
var TRAIT_TIER_STARS = [4, 8, 12];
var T = (name, desc, fx) => ({ name, desc, fx });
var TRAITS = {
  mech: [
    [T("집중 포격", "보스에게 주는 피해 +12%", { bossDmg: 0.12 }), T("장갑 보강", "받는 피해 −8%", { taken: 0.08 })],
    [T("냉각 회로", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("부스터 다리", "진격 속도 +10%", { speed: 0.1 })],
    [T("과부하 포신", "주는 피해 +10%", { dmg: 0.1 }), T("예비 동력", "최대 내구도 +15%", { hp: 0.15 })]
  ],
  kaiju: [
    [T("두꺼운 가죽", "받는 피해 −10%", { taken: 0.1 }), T("파괴 본능", "거점·바리케이드 피해 +15%", { siegeDmg: 0.15 })],
    [T("포식자", "엘리트에게 주는 피해 +15%", { eliteDmg: 0.15 }), T("거대한 심장", "최대 내구도 +15%", { hp: 0.15 })],
    [T("대지의 분노", "주는 피해 +10%", { dmg: 0.1 }), T("원시의 함성", "필살기 게이지 충전 +20%", { ult: 0.2 })]
  ],
  hero: [
    [T("어둠의 칼날", "주는 피해 +8%", { dmg: 0.08 }), T("저주받은 갑주", "받는 피해 −8%", { taken: 0.08 })],
    [T("흑마법 숙련", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("타락한 용사", "보스에게 주는 피해 +12%", { bossDmg: 0.12 })],
    [T("세뇌의 왕관", "필살기 게이지 충전 +20%", { ult: 0.2 }), T("불사의 맹세", "최대 내구도 +15%", { hp: 0.15 })]
  ],
  chimera: [
    [T("군단 지휘", "주는 피해 +8%", { dmg: 0.08 }), T("합성 근육", "최대 내구도 +12%", { hp: 0.12 })],
    [T("광폭화 유전자", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("돌연변이 비늘", "받는 피해 −8%", { taken: 0.08 })],
    [T("최종 진화", "보스에게 주는 피해 +12%", { bossDmg: 0.12 }), T("파괴 광란", "거점·바리케이드 피해 +15%", { siegeDmg: 0.15 })]
  ],
  diver: [
    [T("심해 압력복", "받는 피해 −10%", { taken: 0.1 }), T("고압 노즐", "주는 피해 +8%", { dmg: 0.08 })],
    [T("예인 기술", "엘리트에게 주는 피해 +15%", { eliteDmg: 0.15 }), T("잠수 호흡", "최대 내구도 +15%", { hp: 0.15 })],
    [T("심연의 부름", "필살기 게이지 충전 +20%", { ult: 0.2 }), T("조수 장악", "스킬 쿨다운 −10%", { cdr: 0.1 })]
  ],
  saint: [
    [T("봉합 숙련", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("수술 갑옷", "받는 피해 −8%", { taken: 0.08 })],
    [T("생명 착취", "최대 내구도 +15%", { hp: 0.15 }), T("정밀 바늘", "엘리트에게 주는 피해 +15%", { eliteDmg: 0.15 })],
    [T("억지 기적", "필살기 게이지 충전 +20%", { ult: 0.2 }), T("붉은 성역", "주는 피해 +10%", { dmg: 0.1 })]
  ],
  doll: [
    [T("날 선 가위", "주는 피해 +8%", { dmg: 0.08 }), T("솜 갑옷", "받는 피해 −8%", { taken: 0.08 })],
    [T("인형극 연출", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("찢어진 무대", "거점·바리케이드 피해 +15%", { siegeDmg: 0.15 })],
    [T("가족의 품", "최대 내구도 +15%", { hp: 0.15 }), T("마지막 공연", "보스에게 주는 피해 +12%", { bossDmg: 0.12 })]
  ],
  frost: [
    [T("서리 칼날", "엘리트에게 주는 피해 +15%", { eliteDmg: 0.15 }), T("얼음 장막", "받는 피해 −8%", { taken: 0.08 })],
    [T("겨울 춤사위", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("빙판 질주", "진격 속도 +10%", { speed: 0.1 })],
    [T("영원한 겨울", "주는 피해 +10%", { dmg: 0.1 }), T("눈의 여왕", "필살기 게이지 충전 +20%", { ult: 0.2 })]
  ],
  architect: [
    [T("철거 계획", "거점·바리케이드 피해 +15%", { siegeDmg: 0.15 }), T("안전모", "받는 피해 −10%", { taken: 0.1 })],
    [T("중장비 면허", "주는 피해 +8%", { dmg: 0.08 }), T("철골 보강", "최대 내구도 +15%", { hp: 0.15 })],
    [T("붕괴 설계", "보스에게 주는 피해 +12%", { bossDmg: 0.12 }), T("야간 작업", "스킬 쿨다운 −10%", { cdr: 0.1 })]
  ],
  broadcaster: [
    [T("증폭기", "주는 피해 +8%", { dmg: 0.08 }), T("방음벽", "받는 피해 −8%", { taken: 0.08 })],
    [T("주파수 튜닝", "스킬 쿨다운 −10%", { cdr: 0.1 }), T("송출 탑", "엘리트에게 주는 피해 +15%", { eliteDmg: 0.15 })],
    [T("긴급 특보", "필살기 게이지 충전 +20%", { ult: 0.2 }), T("침묵의 소리", "보스에게 주는 피해 +12%", { bossDmg: 0.12 })]
  ]
};
var GEAR_KEYS = ["bossDmg", "eliteDmg", "siegeDmg", "cdr", "speed"];

// ../js/engine_v2/special_v2.js
var SPECIAL = {
  unlockStage: "1-B",
  daily: { boss: 3, smash: 3 },
  boss: {
    steps: 30,
    timeLimit: 90,
    starTime: 60,
    grow: 0.08,
    bands: [{ from: 1, diff: "normal" }, { from: 10, diff: "hard" }, { from: 20, diff: "hell" }, { from: 30, diff: "nightmare" }],
    escort: { spawnMul: 1.6, max: 3 },
    // 호위: 소환 간격 ×1.6 · 최대 3마리
    gateHp: 100
    // 보스가 숨어 있는 문 (금방 부서짐)
  },
  smash: {
    sec: 60,
    // 물체: 체력(적 체력 배율 곱하기 전), 점수, 그림(거점 그림 재사용)
    objects: {
      crate: { name: "보급 상자", hp: 380, score: 100, art: "barricade" },
      tower: { name: "감시탑", hp: 1200, score: 400, art: "tower" },
      generator: { name: "발전기", hp: 800, score: 250, art: "bunker" },
      statue: { name: "동상", hp: 2e3, score: 700, art: "tower" }
    },
    // 주마다 바뀌는 배치 (x = 진격 거리 m) — 넓게 흩어진 상자 주 = 빠른 근거리 유리, 멀리 높은 감시탑 주 = 원거리 유리 (13번)
    layouts: [
      { id: "scatter", name: "흩어진 보급품", items: [["crate", 40], ["crate", 90], ["crate", 140], ["generator", 200], ["crate", 260], ["crate", 320], ["statue", 420], ["crate", 480], ["crate", 540], ["generator", 620]] },
      { id: "towers", name: "감시탑 줄", items: [["tower", 60], ["crate", 120], ["tower", 200], ["tower", 300], ["crate", 360], ["tower", 440], ["statue", 560], ["tower", 640]] },
      { id: "plant", name: "발전 시설", items: [["generator", 50], ["generator", 130], ["crate", 180], ["generator", 240], ["statue", 330], ["generator", 420], ["crate", 470], ["generator", 540]] }
    ],
    comboSec: 3,
    comboBonus: 0.2,
    // 3초 안에 다음 물체를 부수면 +20%씩 (최대 +100%)
    grades: [{ id: "S", min: 3e3 }, { id: "A", min: 2e3 }, { id: "B", min: 1e3 }, { id: "C", min: 0 }],
    reward: { S: { shards: 12, dm: 6e3 }, A: { shards: 8, dm: 4e3 }, B: { shards: 5, dm: 2500 }, C: { shards: 3, dm: 1500 } },
    enemy: { spawnMul: 2, max: 3 }
  }
};
function bossReward(step2) {
  return { stones: step2 >= 20 ? 4 : step2 >= 10 ? 3 : 2, dm: 2e3 + 400 * step2, cores: 3 + Math.floor(step2 / 5), shards: step2 % 5 === 0 ? 10 : 0 };
}
function smashGrade(score) {
  return SPECIAL.smash.grades.find((g) => score >= g.min).id;
}

// ../js/engine_v2/stamina_v2.js
var STAMINA = {
  unlockStage: "1-B",
  // 노말 이 판을 처음 깨면 켜짐
  max: 120,
  // Q-049 팀 답(2026-12-13): 80 → 120
  passBonus: 40,
  // 주간 패스 기간 최대치 +40 (방치 상한 12시간과 같은 결)
  regenMs: 6 * 60 * 1e3,
  // 6분에 1 → 하루 240, 0에서 가득까지 12시간
  cap: 999,
  // 넘침 한도
  cost: { normal: 6, hard: 6, hell: 6, nightmare: 6 },
  // Q-049 팀 답(2026-12-13): 모든 난이도 6 (예전 6 · 8 · 10 · 12). 보스 판도 같음
  lossCost: 1,
  // 진 판에서 쓰는 양
  quitGraceMs: 10 * 1e3,
  // 이 안에 포기하면 전부 돌려줌
  ad: { amount: 30, daily: 3 },
  // 하루 횟수는 AD_LIMITS.stamina_ad와 같아야 함
  buy: { amount: 40, daily: 3, hours: [2, 4, 8] },
  // 값 = 지금 방치 보상 시간당 DM × 2·4·8시간
  buyMinDm: 100
};
var uint = (n) => Number.isSafeInteger(n) && n >= 0;
var object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var shape = (v, keys) => object(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
var dayText = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
function validateStamina(s) {
  const fail2 = () => {
    throw new Error("피로도 저장 데이터가 올바르지 않습니다.");
  };
  if (!shape(s, ["on", "v", "at", "seen", "pending", "buy"]) || typeof s.on !== "boolean" || !uint(s.v) || s.v > STAMINA.cap || !uint(s.at) || !uint(s.seen) || s.at > s.seen || !s.on && (s.v !== 0 || s.pending !== null)) fail2();
  const p = s.pending;
  if (p !== null && (!shape(p, ["cost", "stage", "diff", "t"]) || !uint(p.cost) || p.cost < 1 || p.cost > STAMINA.cap || typeof p.stage !== "string" || !p.stage || p.stage.length > 40 || !Object.hasOwn(STAMINA.cost, p.diff) || !uint(p.t) || p.t > s.seen)) fail2();
  const b = s.buy;
  if (!shape(b, ["day", "n"]) || !uint(b.n) || b.n > STAMINA.buy.daily || (b.day === null ? b.n !== 0 : !dayText(b.day) || b.day > kstDayKey(s.seen))) fail2();
  return true;
}
function touch(s, now) {
  if (uint(now)) s.seen = Math.max(s.seen || 0, now);
  return s.seen;
}
function buyLeft(s, now) {
  const day = kstDayKey(touch(s, now));
  return Math.max(0, STAMINA.buy.daily - (s.buy.day === day ? s.buy.n : 0));
}
function buyPrice(s, now, ratePerHour) {
  const left = buyLeft(s, now);
  if (!left) return null;
  const hours = STAMINA.buy.hours[STAMINA.buy.daily - left];
  return Math.max(STAMINA.buyMinDm, Math.ceil(Math.max(0, ratePerHour) * hours / 10) * 10);
}

// ../js/engine/state.js
var GameStateManager = class {
  constructor() {
    this.darkMatter = 2500;
    this.currentScreen = "menu";
    this.equippedParts = {
      head: "head_red_robot",
      body: "body_red_robot",
      arm: "arm_red_robot",
      leg: "leg_red_robot"
    };
    this.cartParts = {
      head: "head_red_robot",
      body: "body_red_robot",
      arm: "arm_red_robot",
      leg: "leg_red_robot"
    };
    this.listeners = [];
  }
  subscribe(listener) {
    this.listeners.push(listener);
  }
  notify() {
    this.listeners.forEach((fn) => fn(this));
  }
  // 파츠 ID로 데이터 조회 Helper
  getPartById(slot, id) {
    const list = PARTS_DB[slot];
    if (!list) return null;
    return list.find((p) => p.id === id) || list[0];
  }
  // 장착된 파츠 데이터 조합 반환
  getEquippedObjects() {
    return {
      head: this.getPartById("head", this.equippedParts.head),
      body: this.getPartById("body", this.equippedParts.body),
      arm: this.getPartById("arm", this.equippedParts.arm),
      leg: this.getPartById("leg", this.equippedParts.leg)
    };
  }
  // 장바구니 파츠 데이터 조합 반환
  getCartObjects() {
    return {
      head: this.getPartById("head", this.cartParts.head),
      body: this.getPartById("body", this.cartParts.body),
      arm: this.getPartById("arm", this.cartParts.arm),
      leg: this.getPartById("leg", this.cartParts.leg)
    };
  }
  // 특정 파츠 셋(Equipped vs Cart)의 스탯 합산 연산 (MVVM)
  calculateStats(partsObj) {
    let totalHp = 0;
    let totalDps = 0;
    let totalRange = 0;
    let totalSpeed = 0;
    let skillDescs = [];
    for (const slot in partsObj) {
      const part = partsObj[slot];
      if (part && part.stats) {
        totalHp += part.stats.hp || 0;
        totalDps += part.stats.dps || 0;
        if (slot === "arm") {
          totalRange = part.stats.range || 100;
        } else {
          totalRange += part.stats.range || 0;
        }
        totalSpeed += part.stats.speed || 0;
        if (part.skillDesc) {
          skillDescs.push(`[${part.name}] ${part.skillDesc}`);
        }
      }
    }
    return {
      hp: totalHp,
      dps: totalDps,
      range: Math.max(80, totalRange),
      // 최소 사거리 80px 보장
      speed: Math.max(30, totalSpeed),
      // 최소 속도 30 보장
      skillDescs
    };
  }
  getEquippedStats() {
    return this.calculateStats(this.getEquippedObjects());
  }
  getCartStats() {
    return this.calculateStats(this.getCartObjects());
  }
  // 장바구니에서 신규 선택한 파츠들의 추가 결제 금액 계산
  getCartTotalCost() {
    let cost = 0;
    for (const slot in this.cartParts) {
      const cartId = this.cartParts[slot];
      const equippedId = this.equippedParts[slot];
      if (cartId !== equippedId) {
        const part = this.getPartById(slot, cartId);
        if (part) cost += part.cost || 0;
      }
    }
    return cost;
  }
  // 키오스크 슬롯 파츠 시뮬레이션 변경
  selectCartPart(slot, partId) {
    this.cartParts[slot] = partId;
    this.notify();
  }
  // 연구소 진입 시 장바구니를 현재 장착 상태로 동기화
  resetCartToEquipped() {
    this.cartParts = { ...this.equippedParts };
    this.notify();
  }
  // 장바구니 파츠 최종 구매 및 장착 확정
  confirmEquip() {
    const cost = this.getCartTotalCost();
    if (this.darkMatter < cost) {
      return { success: false, reason: "다크 매터(Dark Matter) 재화가 부족합니다!" };
    }
    this.darkMatter -= cost;
    this.equippedParts = { ...this.cartParts };
    this.notify();
    return { success: true, cost };
  }
  // 전투 중 다크 매터 약탈/획득
  addDarkMatter(amount) {
    this.darkMatter += amount;
    this.notify();
  }
};
var gameState = new GameStateManager();

// ../js/engine_v2/battle/tuning.js
var ROLE = {
  melee: { move: 1.5, taken: 0.75, dps: 1.2 },
  // 이동 2 → 1.5 (디스코드 QA 11-17 성용 — 진격이 너무 빨라 판마다 속도 차가 극과 극, D-150)
  ranged: { move: 1, taken: 1.1, dps: 0.9 },
  // 이동 0.5 → 1 (Q-052 안 A, D-157) · 받는 피해 1.2 → 1.1 · 공격 0.85 → 0.9 (묶음 B ③, D-158 — 11-10 측정 29 → 61/110판 근거)
  mid: { move: 1, taken: 1, dps: 1 }
};
var MELEE_FEATURE = {
  type: { mech: "building", chimera: "building", kaiju: "monster", hero: "monster" },
  building: 0.25,
  monster: 0.15
};

// ../js/engine_v2/liveTune_v2.js
var KEY = "mo_dev_tune";
var CHARACTERS = ["mech", "kaiju", "hero", "chimera", "diver", "saint", "doll", "frost", "architect", "broadcaster"];
var ROLES = ["melee", "mid", "ranged"];
var ROLE_KEYS = ["dps", "move", "taken"];
var GRADE_IDS = GRADES.map((g) => g.id);
var GRADE_KEYS = ["atkSpd", "mul", "pierce", "rangeBonus", "knockCut", "ccCut"];
var RANGE = { min: 0.1, max: 3, step: 0.05 };
var SPECS = [
  [/^grade\.\w+\.atkSpd$/, { min: 0.5, max: 2, step: 0.01, kind: "mul" }],
  [/^grade\.\w+\.mul$/, { min: 0.5, max: 3, step: 0.05, kind: "mul" }],
  [/^grade\.\w+\.pierce$/, { min: 0, max: 0.9, step: 0.05, kind: "pct" }],
  [/^grade\.\w+\.rangeBonus$/, { min: 0, max: 200, step: 5, kind: "px" }],
  [/^grade\.\w+\.knockCut$/, { min: 0, max: 1, step: 0.05, kind: "pct" }],
  [/^grade\.\w+\.ccCut$/, { min: 0, max: 0.7, step: 0.05, kind: "pct" }],
  [/^leg\.base$/, { min: 50, max: 300, step: 10, kind: "px" }],
  [/^leg\.cap$/, { min: 100, max: 500, step: 10, kind: "px" }],
  [/^trait\.power$/, { min: 0, max: 2, step: 0.1, kind: "mul" }],
  [/^melee\.(building|monster)$/, { min: 0, max: 1, step: 0.05, kind: "pct" }]
];
function specOf(path) {
  const hit = SPECS.find(([re]) => re.test(path));
  return hit ? hit[1] : { ...RANGE, kind: "mul" };
}
var BASE_ROLE = JSON.parse(JSON.stringify(ROLE));
var BASE_MELEE = { building: MELEE_FEATURE.building, monster: MELEE_FEATURE.monster };
var fresh = () => ({
  playerAtk: 1,
  charAtk: Object.fromEntries(CHARACTERS.map((c) => [c, 1])),
  role: JSON.parse(JSON.stringify(BASE_ROLE)),
  enemyHp: 1,
  enemyDps: 1,
  grade: Object.fromEntries(GRADE_BASE.map((g) => [g.id, Object.fromEntries(GRADE_KEYS.map((k) => [k, g[k]]))])),
  leg: { base: LEG_BASE.base, cap: LEG_BASE.cap },
  trait: { power: GRADE_TRAIT_BASE.power },
  melee: { ...BASE_MELEE }
});
var tune = fresh();
var forceGrade = null;
var roundTo2 = (v, step2) => {
  const d = String(step2).split(".")[1]?.length || 0;
  return Number((Math.round(v / step2) * step2).toFixed(d));
};
function clampPath(path, v) {
  const s = specOf(path);
  return roundTo2(Math.min(s.max, Math.max(s.min, Number(v))), s.step);
}
var okFor = (path, v) => Number.isFinite(Number(v)) && Number(v) >= specOf(path).min && (specOf(path).min > 0 || Number(v) >= 0);
function leafPaths(o = fresh(), pre = "") {
  return Object.entries(o).flatMap(([k, v]) => typeof v === "object" ? leafPaths(v, `${pre}${k}.`) : [`${pre}${k}`]);
}
var getAt = (o, path) => path.split(".").reduce((x, k) => x?.[k], o);
function setAt(o, path, v) {
  const parts = path.split(".");
  let x = o;
  for (let i = 0; i < parts.length - 1; i++) x = x?.[parts[i]];
  const last = parts[parts.length - 1];
  if (!x || !(last in x)) return false;
  x[last] = v;
  return true;
}
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}
function push() {
  for (const r of ROLES) for (const k of ROLE_KEYS) ROLE[r][k] = tune.role[r][k];
  for (const g of GRADES) for (const k of GRADE_KEYS) g[k] = tune.grade[g.id][k];
  LEG.base = tune.leg.base;
  LEG.cap = tune.leg.cap;
  GRADE_TRAIT.power = tune.trait.power;
  MELEE_FEATURE.building = tune.melee.building;
  MELEE_FEATURE.monster = tune.melee.monster;
}
function load() {
  tune = fresh();
  forceGrade = null;
  let saved = null;
  try {
    saved = devToolsAllowed() ? JSON.parse(read(KEY) || "null") : null;
  } catch (e) {
    saved = null;
  }
  if (saved && typeof saved === "object") {
    for (const p of leafPaths()) {
      const v = getAt(saved, p);
      if (v != null && okFor(p, v)) setAt(tune, p, clampPath(p, v));
    }
    if (GRADE_IDS.includes(saved.forceGrade)) forceGrade = saved.forceGrade;
  }
  push();
}
load();

// ../js/engine_v2/analytics_v2.js
function readStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) {
    return fallback;
  }
}
var storedLog = readStored("mo_analytics_log", []);
var log = Array.isArray(storedLog) ? storedLog.slice(-200) : [];

// ../js/engine_v2/offlineReward_v2.js
var OFFLINE_MIN_MS = 10 * 60 * 1e3;
var OFFLINE_HOUR_MS = 36e5;
var FACTORS = { normal: 1, hard: 1.2, hell: 1.4, nightmare: 1.6 };
var uint2 = (n) => Number.isSafeInteger(n) && n >= 0;
var identifier = (s) => typeof s === "string" && s.length > 0 && s.length <= 150;
function validateOffline(o) {
  const object2 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const shape2 = (v, keys) => object2(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
  const fail2 = () => {
    throw new Error("방치 보상 저장 데이터가 올바르지 않습니다.");
  };
  if (!shape2(o, ["lastSeenAt", "awayAt", "pool", "lastClaimId", ...Object.hasOwn(o || {}, "adPending") ? ["adPending"] : []]) || !uint2(o.lastSeenAt) || o.adPending !== void 0 && typeof o.adPending !== "boolean" || !(o.awayAt === null || uint2(o.awayAt) && o.awayAt <= o.lastSeenAt) || !(o.lastClaimId === null || identifier(o.lastClaimId))) fail2();
  const p = o.pool;
  if (p !== null && (!shape2(p, [
    "id",
    "stageId",
    "difficulty",
    "ratePerHour",
    "capMs",
    "elapsedMs",
    "readyReported",
    ...Object.hasOwn(p || {}, "dmBonus") ? ["dmBonus"] : []
  ]) || !identifier(p.id) || p.id === o.lastClaimId || !STAGES.some((s) => s.id === p.stageId) || !Object.hasOwn(FACTORS, p.difficulty) || !uint2(p.ratePerHour) || p.ratePerHour <= 0 || ![8, 12].includes(p.capMs / OFFLINE_HOUR_MS) || !uint2(p.elapsedMs) || p.elapsedMs > p.capMs || typeof p.readyReported !== "boolean" || p.readyReported && p.elapsedMs < OFFLINE_MIN_MS || p.dmBonus !== void 0 && (!Number.isFinite(p.dmBonus) || p.dmBonus < 0 || p.dmBonus > 0.25))) fail2();
  return true;
}
function offlineRate(stageId, difficulty = "normal") {
  const s = STAGES.find((v) => v.id === stageId);
  if (!s || !Object.hasOwn(FACTORS, difficulty)) return 0;
  const part = stageId.split("-")[1];
  const p = part === "B" ? 11 : Number(part);
  return Math.floor(s.zone * (100 + 2 * (p - 1)) * FACTORS[difficulty]);
}
function bestOfflineStage(progress) {
  let best = null;
  for (const difficulty of Object.keys(FACTORS)) {
    for (const s of STAGES) {
      if (!progress.stage(s.id, difficulty).cleared) continue;
      const ratePerHour = offlineRate(s.id, difficulty);
      if (!best || ratePerHour > best.ratePerHour) best = { stageId: s.id, difficulty, ratePerHour };
    }
  }
  return best;
}
function offlineDm(pool) {
  if (!pool) return 0;
  const base = Math.floor(pool.ratePerHour * pool.elapsedMs / OFFLINE_HOUR_MS);
  return Math.floor(base * (1 + Math.min(0.25, Math.max(0, pool.dmBonus || 0))));
}

// src/lib/device.js
var RULES = { stamina: validateStamina, offline: validateOffline };
var AHEAD_MS = 10 * 6e4;
function applyDevice(save2, device, now) {
  const out = [];
  if (!device || typeof device !== "object") return out;
  for (const [k, validate] of Object.entries(RULES)) {
    const v = device[k];
    if (v === void 0) continue;
    try {
      validate(v);
      if ((v.seen || v.lastSeenAt || 0) > now + AHEAD_MS) continue;
      save2[k] = JSON.parse(JSON.stringify(v));
      out.push(k);
    } catch (e) {
    }
  }
  return out;
}

// ../js/engine_v2/roster_v2.js
var SLOTS = ["head", "body", "arm", "leg"];
var DEFAULT_CHARACTER = "mech";
var ROSTER = [
  { id: "mech", faction: "거대로봇", tag: "MECHANIC", color: "#3ee6ff", desc: "주먹으로 버티다 레이저·미사일 팔로 멀리서 포격. 반사 실드와 드론 필살기." },
  { id: "kaiju", faction: "거대괴수", tag: "MUTANT", color: "#a0ff32", desc: "두꺼운 체력과 재생. 산성 돌진·산란·대지 포효로 밀고 나간다." },
  { id: "hero", faction: "타락 히어로", tag: "BRAINWASHED", color: "#c86eff", desc: "어둠 파동과 흑마법 폭발. 필살기로 적 보병을 세뇌해 아군으로." },
  { id: "chimera", faction: "합성괴인", tag: "CHIMERA", color: "#ff9628", desc: "졸개를 불러 함께 싸우고 파괴 광란으로 날뛴다. 파츠가 모두 무료." },
  // 새 캐릭터 (D-044~D-049, feature/new-characters에서 합침 2026-10-17) — 부위마다 기본 → 강화(rigUpgrade)
  { id: "diver", faction: "심연의 길잡이", tag: "ABYSS", color: "#3fe0c8", desc: "무거운 탱커. 물줄기로 꿰뚫고 앵커로 먼 적을 끌어와, 심연의 손으로 붙잡는다." },
  { id: "saint", faction: "봉합 성녀", tag: "SUTURE", color: "#ff4d6d", desc: "버티며 쓰러진 적을 꿰매 아군으로. 봉합 주사·생명 봉인·억지 부활." },
  { id: "frost", faction: "서리의 무희", tag: "FROST", color: "#7fd4ff", desc: "냉기를 쌓아 얼리고 깨뜨리는 원거리. 초승달 참격·눈보라 춤·영원한 안식." },
  { id: "doll", faction: "뒤틀린 인형사", tag: "PUPPET", color: "#5ae6f0", desc: "토끼 인형 가족으로 막고 꼭두각시로 교란하는 근접. 가위 X자 참격." },
  // 새 캐릭터 5·6 (D-079, MD/새캐릭터2종_설계안.md) — 탐욕의 도시, 기본·강화 파츠도 부품 스킬(sets2/<id>Sets2.js)
  { id: "architect", faction: "철거의 설계자", tag: "DEMOLISH", color: "#ff9a2e", desc: "드릴로 갈아 버리는 근접 브루저. 철골 바리케이드로 적을 막고 거점을 철거." },
  { id: "broadcaster", faction: "침묵의 방송자", tag: "SILENCE", color: "#ff50aa", desc: "분홍 음파로 넓게 때리는 원거리. 정적의 장막으로 적의 기술을 침묵시킴." }
];
function rosterOf(id) {
  return ROSTER.find((c) => c.id === id) || null;
}
function characterOfPart(part) {
  const f = String(part && part.faction || "");
  const c = ROSTER.find((r) => f.includes(r.faction));
  return c ? c.id : null;
}
function partsOfCharacter(character, slot) {
  return (PARTS_DB[slot] || []).filter((p) => characterOfPart(p) === character);
}

// ../js/engine_v2/rules/partRules_v2.js
var STAR_BONUS_DM = 300;
function partOf(slot, id) {
  return (PARTS_DB[slot] || []).find((p) => p.id === id) || null;
}
function slotOf(id) {
  return SLOTS.find((s) => partOf(s, id));
}
function partById(id) {
  const slot = slotOf(id);
  return slot ? partOf(slot, id) : null;
}
function partPrice(id) {
  const p = partById(id);
  return p ? p.cost || 0 : null;
}
function mergeStageRecord(prev, { stars, cleared, time }) {
  const merged = prev.stars.map((had, i) => had || !!stars[i]);
  const newStars = merged.filter(Boolean).length - prev.stars.filter(Boolean).length;
  const rec = {
    stars: merged,
    cleared: prev.cleared || !!cleared,
    bestTime: cleared ? Math.min(prev.bestTime ?? Infinity, time) : prev.bestTime
  };
  if (!rec.cleared) rec.losses = (prev.losses || 0) + 1;
  return { rec, newStars };
}
function starBonusDm(newStars, diff) {
  return Math.round(newStars * STAR_BONUS_DM * difficultyOf(diff).reward);
}
var PartRuleMethods = {
  /** 그 난이도의 기록 저장소 (노말 = stages) */
  recordsOf(diff = this.difficulty) {
    if (diff === DEFAULT_DIFFICULTY) return this.stages;
    return this.diffStages[diff] ||= {};
  },
  /** 스테이지 기록. diff를 안 주면 지금 고른 난이도 */
  stage(id, diff = this.difficulty) {
    const rec = diff === DEFAULT_DIFFICULTY ? this.stages[id] : this.diffStages[diff] && this.diffStages[diff][id];
    return rec || { stars: [false, false, false], cleared: false, bestTime: null };
  },
  starCount(id, diff = this.difficulty) {
    return this.stage(id, diff).stars.filter(Boolean).length;
  },
  /** 강화 레벨: 저장된 레벨과 그 파츠 등급의 시작 레벨(GRADES startLevel — 레어 3 · 유니크 5 · 레전더리 6, 회의 ⑦) 중 큰 쪽 */
  levelOf(id) {
    const start = id && id !== "none" ? gradeOf(this.gradeOf(id)).startLevel || 1 : 1;
    return Math.max(this.levels[id] || 1, start);
  },
  /** 강화 한도: 열린 난이도 중 가장 높은 난이도의 한도 + 숨김 그룹 첫 판(7-1 · 9-1)이 노말에서 열릴 때마다 +2 (D-119 8번) */
  maxLevel() {
    const groups2 = [2, 3].filter((g) => this.groupReached(g)).length;
    return highestDifficulty(this).maxLevel + 2 * groups2;
  },
  /** 숨김 그룹 첫 판이 노말에서 열렸는지 (고른 난이도와 상관없이) */
  groupReached(group) {
    const diff = this.difficulty;
    this.difficulty = DEFAULT_DIFFICULTY;
    try {
      return isUnlockedNormally(GROUP_FIRST[group], this);
    } finally {
      this.difficulty = diff;
    }
  },
  /** 이 파츠의 강화 한도: 계정 한도와 등급 한도 중 작은 쪽 (D-124) */
  partMaxLevel(id) {
    return Math.min(this.maxLevel(), gradeOf(this.gradeOf(id)).maxLevel);
  },
  /** 다음 레벨 강화 비용 (한도면 null) */
  upgradeCost(id) {
    const lv = this.levelOf(id);
    if (lv >= this.partMaxLevel(id) || id === "none") return null;
    const p = partOf(slotOf(id), id);
    const base = Math.max(p ? p.cost || ({ unique: 1200, legendary: 1600 }[dropGroupOf(p)] || 0) : 0, 200);
    const grade2 = gradeOf(this.gradeOf(id)).upCost;
    return Math.round(base * 0.6 * Math.pow(lv, UP_EXP) * grade2 / 10) * 10;
  },
  /** 등급 단계 잠김 (growth_v2.js TIER_UNLOCK): 안 가진 파츠가 아직 못 여는 등급이면 { tier, from, need, have }, 열렸으면 null */
  tierLock(part) {
    if (!part || part.id === "none" || this.owned.has(part.id)) return null;
    const tierOf = (p) => dropGroupOf(p) === "base" ? "common" : dropGroupOf(p);
    const tier = tierOf(part), rule = TIER_UNLOCK[tier];
    if (!rule) return null;
    const pool = SLOTS.flatMap((slot) => partsOfCharacter(characterOfPart(part), slot)).filter((p) => tierOf(p) === rule.from);
    const need = Math.min(rule.need, pool.length);
    const have = pool.filter((p) => this.owned.has(p.id)).length;
    return have >= need ? null : { tier, from: rule.from, need, have };
  }
};

// ../js/engine_v2/partOptions_v2.js
var THEMES = {
  siege: { name: "거점 공략", head: ["recharge", "healBlock"], body: ["reflectBlock", "shieldBreak"], arm: ["siege", "bossHunter"], leg: ["ccResist", "swift"] },
  rush: { name: "빠른 돌파", head: ["shieldBreak", "recharge"], body: ["healBlock", "reflectBlock"], arm: ["elite", "siege"], leg: ["swift", "ccResist"] },
  boss: { name: "보스 사냥", head: ["healBlock", "recharge"], body: ["ccResist", "reflectBlock"], arm: ["bossHunter", "elite"], leg: ["swift", "shieldBreak"] },
  hunter: { name: "엘리트 사냥", head: ["elite", "shieldBreak"], body: ["reflectBlock", "ccResist"], arm: ["healBlock", "bossHunter"], leg: ["swift", "recharge"] },
  guard: { name: "버티기", head: ["ccResist", "recharge"], body: ["reflectBlock", "healBlock"], arm: ["siege", "shieldBreak"], leg: ["swift", "elite"] },
  caster: { name: "스킬 연사", head: ["recharge", "bossHunter"], body: ["ccResist", "healBlock"], arm: ["shieldBreak", "elite"], leg: ["swift", "reflectBlock"] },
  breaker: { name: "방어 깨기", head: ["recharge", "ccResist"], body: ["healBlock", "reflectBlock"], arm: ["shieldBreak", "bossHunter"], leg: ["siege", "swift"] },
  sniper: { name: "저격", head: ["elite", "healBlock"], body: ["ccResist", "shieldBreak"], arm: ["bossHunter", "recharge"], leg: ["reflectBlock", "swift"] },
  decay: { name: "지속 피해", head: ["healBlock", "bossHunter"], body: ["reflectBlock", "recharge"], arm: ["elite", "shieldBreak"], leg: ["siege", "ccResist"] },
  control: { name: "발 묶기", head: ["ccResist", "siege"], body: ["recharge", "reflectBlock"], arm: ["elite", "shieldBreak"], leg: ["healBlock", "swift"] }
};
var S = (a, b, c, d, u, v, w, l, m) => ({ a, b, c, d, u, v, w, l, m });
var SET_THEME = {
  // 포격 사령부 · 돌격 강습대 · 공병 중장비 · 정찰 저격대 / 천둥 거신 · 플라즈마 정화대 · 방주 수호기 / 기신 아포칼립스 · 성간 방랑자
  mech: S("siege", "rush", "guard", "sniper", "caster", "decay", "control", "boss", "hunter"),
  // 가시 갑각 · 독안개 · 화산 등딱지 · 늪지 포식자 / 원시의 군주 · 수정 거수 · 폭풍 해룡 / 종말의 거신 · 태고의 용왕
  kaiju: S("guard", "decay", "siege", "control", "hunter", "breaker", "caster", "boss", "rush"),
  // 타락 기사 · 그림자 마도사 · 사냥꾼 결사 · 몰락한 기사단장 / 어둠의 군주 · 공허의 예언자 · 심연 소환사 / 마왕 · 별을 먹는 자
  hero: S("rush", "caster", "hunter", "breaker", "boss", "control", "decay", "siege", "sniper"),
  // 광폭 실험체 · 조직 사령관 · 거미 실험체 · 박쥐 음파 연구체 / 완전체 키메라 · 사마귀 칼날 괴인 · 심해 상어 괴인 / 키메라 군단 총수 · 만수의 왕
  chimera: S("rush", "siege", "control", "breaker", "decay", "hunter", "guard", "boss", "caster"),
  // 설원 검무 · 눈보라 마녀 · 오로라 가희 · 서리 늑대 사냥꾼 / 얼음 여왕 · 빙하 거인 소환사 · 밤의 백조 / 영원한 겨울의 여제 · 달빛 검희
  frost: S("rush", "caster", "guard", "hunter", "breaker", "siege", "sniper", "control", "boss"),
  // 심해 잠수정 · 심해 등불지기 · 산호 수호자 · 해파리 발광체 / 유령선 선장 · 열수구 탐사대 · 고대 해신 기사 / 리바이어던 · 별바다 항해사
  diver: S("siege", "guard", "breaker", "decay", "control", "rush", "boss", "hunter", "caster"),
  // 종지기 수녀 · 붉은 실 재봉사 · 약초 치유사 · 눈물의 조각상 / 천 개의 실 날개 · 나비 실 수녀 · 흑철 재봉 기계 / 운명의 직조자 · 진홍 장미 성녀
  saint: S("breaker", "decay", "guard", "control", "hunter", "caster", "siege", "boss", "sniper"),
  // 태엽 장난감 공방 · 인형극 연출가 · 오르골 소녀 · 종이 인형 마술사 / 영원한 가족 · 그림자 인형극 · 도자기 인형 여왕 / 꼭두각시 황제 · 태엽 시계탑의 마녀
  doll: S("siege", "hunter", "control", "rush", "guard", "decay", "breaker", "boss", "caster"),
  // 현장 반장 · 폭파 기술자 · 크레인 기사 · 측량 설계사 / 불도저 장갑 · 타워크레인 거신 · 유압 해체 집게 / 대재건의 건축왕 · 종말의 해체 거신
  architect: S("guard", "siege", "breaker", "sniper", "rush", "control", "hunter", "caster", "boss"),
  // 거리 버스커 · 해적 방송 DJ · 전파 탐지 기사 · 확성기 시위대 / 심야 라디오의 유령 · 거대 스피커 탑 · 전파 해커 / 최후의 생방송 · 정적의 여제
  broadcaster: S("caster", "rush", "sniper", "breaker", "decay", "siege", "control", "boss", "guard")
};
var BASE = { head: ["ccResist", "recharge"], body: ["reflectBlock", "healBlock"], arm: ["elite", "bossHunter"], leg: ["swift", "shieldBreak"] };
var BASE_UP = { head: ["recharge", "shieldBreak"], body: ["ccResist", "reflectBlock"], arm: ["siege", "elite"], leg: ["healBlock", "swift"] };
var four = (plan, head, body, arm, leg) => ({ [head]: plan.head, [body]: plan.body, [arm]: plan.arm, [leg]: plan.leg });
var pair = (c) => ({ ...four(BASE, `head_${c}`, `body_${c}`, `arm_${c}`, `leg_${c}`), ...four(BASE_UP, `head_${c}_up`, `body_${c}_up`, `arm_${c}_up`, `leg_${c}_up`) });
var BASE_PARTS = {
  ...four(BASE_UP, "head_red_robot", "body_red_robot", "arm_red_robot", "leg_red_robot"),
  ...four(BASE, "head_mech", "body_mech", "arm_mech_laser", "leg_mech_wheel"),
  arm_mech_missile: ["siege", "bossHunter"],
  ...four(BASE, "head_mutant", "body_mutant", "arm_mutant", "leg_mutant"),
  ...four(BASE, "head_hero", "body_hero", "arm_hero_wave", "leg_hero_hover"),
  ...four(BASE, "head_chimera", "body_chimera", "arm_chimera", "leg_chimera"),
  head_chimera_dragon: ["recharge", "siege"],
  ...pair("frost"),
  ...pair("diver"),
  ...pair("saint"),
  ...pair("doll"),
  ...pair("architect"),
  ...pair("broadcaster")
};
function optionPlanOf(id) {
  const sid = setIdOf(id);
  if (!sid) return BASE_PARTS[id] || [];
  const cut2 = sid.lastIndexOf("_");
  const theme = THEMES[(SET_THEME[sid.slice(0, cut2)] || {})[sid.slice(cut2 + 1)]];
  return theme && theme[id.slice(0, id.indexOf("_"))] || [];
}
var fixedOptionsOf = (id, count) => optionPlanOf(id).slice(0, count);

// ../js/engine_v2/progressGrowth_v2.js
var partById2 = (id) => SLOTS.map((s) => (PARTS_DB[s] || []).find((p) => p.id === id)).find(Boolean) || null;
function emptyGrowth() {
  return {
    grades: {},
    options: {},
    shards: 0,
    cores: 0,
    skillLevels: {},
    modules: { owned: [], equipped: [], levels: {} },
    research: {},
    spentStars: 0,
    unlockedChars: [],
    dispatch: [],
    pets: emptyPets(),
    skins: { owned: [], equipped: {} },
    charStarRefund: 0,
    stones: 0,
    // 승급석 — 스페셜맵 보스 러시 보상, 5번 파츠 성장의 승급 재료 (D-123)
    traits: {}
    // 특성 트리 (D-125): { 캐릭터 id: [단마다 고른 갈래 0|1] } — 길이 = 연 단 수
  };
}
var GROWTH_KEYS = Object.keys(emptyGrowth());
var GrowthMethods = {
  // ---- 저장 ----
  loadGrowth(data) {
    const g = emptyGrowth();
    for (const k of GROWTH_KEYS) {
      const v = data && data[k];
      if (v == null) continue;
      if (Array.isArray(g[k])) g[k] = Array.isArray(v) ? [...v] : g[k];
      else if (typeof g[k] === "object") g[k] = typeof v === "object" && !Array.isArray(v) ? JSON.parse(JSON.stringify(v)) : g[k];
      else if (Number.isFinite(v)) g[k] = v;
    }
    g.modules = { owned: [], equipped: [], levels: {}, ...g.modules };
    g.skins = {
      owned: Array.isArray(g.skins.owned) ? g.skins.owned.filter((id) => skinById(id)) : [],
      equipped: Object.fromEntries(Object.entries(g.skins.equipped || {}).filter(([c, id]) => skinCharacterOf(id) === c))
    };
    g.traits = Object.fromEntries(Object.entries(g.traits).filter(([c, v]) => TRAITS[c] && Array.isArray(v)).map(([c, v]) => [c, v.slice(0, TRAIT_TIER_STARS.length).map((b) => b === 1 ? 1 : 0)]));
    Object.assign(this, g);
    this.options = {};
    for (const id of this.owned || []) this.ensureGradeOptions(id);
    if (data && !("unlockedChars" in data)) {
      for (const id of Object.keys(CHARACTER_ZONE)) {
        if (SLOTS.some((s) => partsOfCharacter(id, s).some((p) => p.cost && this.owned.has(p.id)))) this.unlockedChars.push(id);
      }
    } else if (data && !("charStarRefund" in data)) {
      const refund = this.unlockedChars.reduce((n, id) => n + (LEGACY_CHARACTER_STARS[id] || 0), 0);
      this.spentStars = Math.max(0, this.spentStars - refund);
    }
    this.charStarRefund = 1;
    this.syncCharacterUnlocks();
    this.syncStarterSets();
  },
  growthData() {
    return Object.fromEntries(GROWTH_KEYS.map((k) => [k, this[k]]));
  },
  // ---- 2-1 파츠 등급·옵션 ----
  /** 파츠 등급 id: 저장된 등급과 세트 등급 바닥 중 높은 것 */
  gradeOf(id) {
    const saved = gradeOf(this.grades[id]).id;
    const floor = minGradeOf(id);
    return gradeIndex(floor) > gradeIndex(saved) ? floor : saved;
  },
  /** 지금 등급의 옵션을 채움 — 파츠마다 정해진 옵션(partOptions_v2.js), 무작위 없음 (D-200) */
  ensureGradeOptions(id) {
    if (!id || id === "none") return;
    const opts = fixedOptionsOf(id, gradeOf(this.gradeOf(id)).options);
    if (opts.length) this.options[id] = opts;
    else delete this.options[id];
  },
  optionsOf(id) {
    return this.options[id] || [];
  },
  /** 연구소 안내: 지금(안 가졌으면 얻을 때)의 옵션 now · 등급을 올리면 옵션이 더 붙는 가장 가까운 등급 next { grade, options } (없으면 null) */
  optionPreview(id) {
    const at = gradeIndex(this.gradeOf(id)), now = fixedOptionsOf(id, GRADES[at].options);
    const g = GRADES.slice(at + 1).find((v) => fixedOptionsOf(id, v.options).length > now.length);
    return { now, next: g ? { grade: g.id, options: fixedOptionsOf(id, g.options).slice(now.length) } : null };
  },
  /**
   * 파츠 하나 받기 (드랍·파견). 없으면 그 등급으로 얻음, 낮은 등급이면 올림, 같거나 높으면 DM·조각 환급
   * @returns {{ type: 'new'|'upgrade'|'refund', id, name, grade, prev?, options, dm?, shards? }}
   */
  grantPart(id, grade2) {
    const part = partById2(id);
    const floor = minGradeOf(id);
    const g = gradeOf(gradeIndex(floor) > gradeIndex(grade2) ? floor : grade2);
    const base = { id, name: part ? part.name : id, grade: g.id };
    if (!this.owned.has(id)) {
      this.owned.add(id);
      if (g.id !== "common") this.grades[id] = g.id;
      this.ensureGradeOptions(id);
      gameState.notify();
      return { ...base, type: "new", options: this.optionsOf(id) };
    }
    const prev = this.gradeOf(id);
    if (gradeIndex(g.id) > gradeIndex(prev)) {
      this.grades[id] = g.id;
      this.ensureGradeOptions(id);
      gameState.notify();
      return { ...base, type: "upgrade", prev, options: this.optionsOf(id) };
    }
    const r = DROP.refund[g.id];
    const shards = Math.round(r.shards * (1 + this.researchBonus("shardBoost")));
    gameState.darkMatter += r.dm;
    this.shards += shards;
    gameState.notify();
    return { ...base, type: "refund", options: this.optionsOf(id), dm: r.dm, shards };
  },
  /** 등급 한 칸 올리기 비용 (가진 파츠만, 레전더리면 null) — 조각 + DM + 승급석, 지금 등급 한도까지 강화해야 (D-124) */
  shardUpgradeCost(id) {
    if (!this.owned.has(id) || id === "none") return null;
    const next = GRADES[gradeIndex(this.gradeOf(id)) + 1];
    if (!next) return null;
    const p = PROMO[next.id];
    return { grade: next.id, shards: p.shards, dm: p.dm, stones: p.stones, needLevel: this.partMaxLevel(id) };
  },
  upgradeGradeWithShards(id) {
    const c = this.shardUpgradeCost(id);
    if (!c) return { success: false, reason: "더 올릴 수 없는 파츠입니다" };
    if (this.levelOf(id) < c.needLevel) return { success: false, reason: `먼저 Lv${c.needLevel}까지 강화하세요 (지금 등급의 한도)` };
    if (this.shards < c.shards) return { success: false, reason: "파츠 조각이 부족합니다" };
    if (gameState.darkMatter < c.dm) return { success: false, reason: "다크 매터(DM)가 부족합니다" };
    if ((this.stones || 0) < c.stones) return { success: false, reason: "승급석이 부족합니다 — 메인 화면 SPECIAL MAP › 보스 러시에서 얻어요" };
    this.shards -= c.shards;
    gameState.darkMatter -= c.dm;
    this.stones -= c.stones;
    this.grades[id] = c.grade;
    this.ensureGradeOptions(id);
    gameState.notify();
    return { success: true, grade: c.grade, options: this.optionsOf(id) };
  },
  /** 장착 파츠 옵션 합계 (전투 battle/growth.js) */
  gearTotals(partsObj) {
    const t = {};
    for (const slot of SLOTS) {
      const p = partsObj && partsObj[slot];
      if (!p || p.id === "none") continue;
      for (const o of this.optionsOf(p.id)) {
        const def = OPTIONS[o];
        if (def) t[def.key] = (t[def.key] || 0) + def.value;
      }
    }
    for (const [k, cap] of Object.entries(OPTION_CAPS)) if (t[k] > cap) t[k] = cap;
    return t;
  },
  // ---- 드랍 (전투 결과) ----
  /** 그 구역 상성 캐릭터인지 */
  isAffinity(character, zone) {
    return (AFFINITY[zone] || []).includes(character);
  },
  /**
   * 클리어 드랍: 확률(25% + 상성 + 연구) → 공용 파츠 조각(등급은 난이도 표, 양은 DROP.shardDrop — 11-05 피드백 23번).
   * 헬은 조각 대신 DM, 나이트메어는 승급석 (DROP.stageDrop — 회의 ⑥ 11-21).
   * 보스전 첫 클리어는 확정으로 출전 캐릭터 파츠 하나(예전 그대로)
   * @returns { type: 'shards', grade, shards } · { type: 'dm', grade, dm } · { type: 'stones', grade, stones } · 받은 파츠 결과(grantPart) · null
   */
  rollBattleDrop({ character, zone, difficulty, boss, firstClear }, rnd = Math.random) {
    const chance = DROP.chance + (this.isAffinity(character, zone) ? DROP.affinityBonus : 0) + this.researchBonus("dropRate");
    const sure = DROP.bossFirstClear && boss && firstClear;
    if (!sure && rnd() >= chance) return null;
    const diff = difficultyOf(difficulty).id;
    if (!sure) {
      const grade3 = pickWeighted(DROP.grades[diff] || DROP.grades.normal, rnd);
      const what = stageDropOf(diff, grade3);
      if (what.kind === "dm") {
        gameState.darkMatter += what.amount;
        return { type: "dm", grade: grade3, dm: what.amount, sure: false };
      }
      if (what.kind === "stones") {
        this.stones = (this.stones || 0) + what.amount;
        return { type: "stones", grade: grade3, stones: what.amount, sure: false };
      }
      const shards = Math.round(what.amount * (1 + this.researchBonus("shardBoost")));
      this.shards += shards;
      return { type: "shards", grade: grade3, shards, sure: false };
    }
    const part = this.pickDropPart(character, diff, { prefer: DROP.firstClearGroups[diff] }, rnd);
    if (!part) return null;
    const grade2 = pickWeighted(DROP.grades[diff] || DROP.grades.normal, rnd);
    return { ...this.grantPart(part.id, grade2), sure };
  },
  /** 캐릭터 파츠를 묶음(기본·강화 / 레어 세트 / 유니크 세트 / 레전더리 세트)으로 나눔 */
  dropGroups(character) {
    const groups2 = { base: [], rare: [], unique: [], legendary: [] };
    for (const p of SLOTS.flatMap((s) => partsOfCharacter(character, s))) {
      if (p.id !== "none") groups2[dropGroupOf(p)].push(p);
    }
    return groups2;
  },
  /**
   * 드랍할 파츠 하나: 난이도의 묶음 가중(DROP.poolWeights)에서 묶음을 뽑고 그 안에서 같은 확률.
   * prefer = 묶음 순서(보스 첫 클리어 — 앞 묶음이 비면 다음)
   */
  pickDropPart(character, diff, { prefer = null } = {}, rnd = Math.random) {
    const groups2 = this.dropGroups(character);
    const usable = (k) => groups2[k] && groups2[k].length;
    let key = prefer ? prefer.find(usable) : null;
    if (!key) {
      const w = Object.fromEntries(Object.entries(DROP.poolWeights[diff] || DROP.poolWeights.normal).filter(([k, v]) => v > 0 && usable(k)));
      key = Object.keys(w).length ? pickWeighted(w, rnd) : ["base", "rare", "unique", "legendary"].find(usable);
    }
    if (!key) return null;
    const list = groups2[key];
    return list[Math.floor(rnd() * list.length)];
  },
  /** 조각으로 만들기 비용 { shards, dm, grade } (안 가진 세트 파츠만, 아니면 null) — DM은 등급 올리기와 같은 값 (회의 ⑥ 11-21) */
  craftCost(id) {
    if (!id || id === "none" || this.owned.has(id)) return null;
    const s = setOf(id);
    return s ? { shards: DROP.craftCost[s.tier], dm: DROP.craftDm[s.tier] || 0, grade: minGradeOf(id) } : null;
  },
  /** 조각 + DM으로 세트 파츠 만들기 → 등급 바닥으로 얻음 */
  craftPart(id) {
    const c = this.craftCost(id);
    if (!c) return { success: false, reason: "만들 수 없는 파츠입니다" };
    const lock = this.tierLock(partById2(id));
    if (lock) return { success: false, reason: this.tierLockText(lock) };
    if (this.shards < c.shards) return { success: false, reason: `파츠 조각이 부족합니다 (${c.shards}개 필요)` };
    if (gameState.darkMatter < c.dm) return { success: false, reason: `DM이 부족합니다 (${c.dm.toLocaleString()} DM 필요)` };
    this.shards -= c.shards;
    gameState.darkMatter -= c.dm;
    const got = this.grantPart(id, c.grade);
    return { success: true, shards: c.shards, dm: c.dm, ...got };
  },
  addCores(n) {
    const got = Math.round(n * (1 + this.researchBonus("coreBoost")));
    this.cores += got;
    return got;
  },
  /** 심사용 묶음의 심사 모드 2단계 (D-176): 키우는 시간 없이 뒤 구역 · 보스까지 볼 수 있게 가진 파츠를 모두 가장 높은 등급 · 레벨로,
   *  스킬은 최고 레벨, 전술 모듈 전부, 재화도 넉넉히. 2단계는 저장을 메모리 사본으로 돌린 뒤라 게임을 다시 켜면 원래대로 (progress_v2.js unlockEverythingTemp) */
  reviewBoost(skillIds = []) {
    const top = GRADES[GRADES.length - 1];
    this.owned.forEach((id) => {
      this.grades[id] = top.id;
      this.levels[id] = top.maxLevel;
      this.ensureGradeOptions(id);
    });
    skillIds.forEach((id) => {
      this.skillLevels[id] = SKILL_LEVEL.max;
    });
    this.modules.owned = Object.keys(MODULES);
    this.modules.owned.forEach((id) => {
      this.modules.levels[id] = MODULE_MAX_LEVEL;
    });
    this.shards = Math.max(this.shards || 0, 999);
    this.cores = Math.max(this.cores || 0, 999);
    this.stones = Math.max(this.stones || 0, 999);
    gameState.darkMatter = Math.max(gameState.darkMatter || 0, 9999999);
    this.save();
    gameState.notify();
  },
  // ---- 2-2 스킬 강화 ----
  skillLevel(skillId) {
    return this.skillLevels[skillId] || 1;
  },
  skillUpgradeCost(skillId) {
    const lv = this.skillLevel(skillId);
    return lv >= SKILL_LEVEL.max ? null : SKILL_LEVEL.cost[lv];
  },
  upgradeSkill(skillId) {
    const c = this.skillUpgradeCost(skillId);
    if (!c) return { success: false, reason: "이미 최대 레벨입니다" };
    if (this.cores < c.cores) return { success: false, reason: "스킬 코어가 부족합니다" };
    if (gameState.darkMatter < c.dm) return { success: false, reason: "다크 매터(DM)가 부족합니다" };
    this.cores -= c.cores;
    gameState.darkMatter -= c.dm;
    this.skillLevels[skillId] = this.skillLevel(skillId) + 1;
    gameState.notify();
    return { success: true, level: this.skillLevels[skillId] };
  },
  // ---- 별 ----
  totalStars() {
    let n = 0;
    for (const d of DIFFICULTIES) for (const s of STAGES) n += this.starCount(s.id, d.id);
    return n;
  },
  availableStars() {
    return Math.max(0, this.totalStars() - this.spentStars);
  },
  spendStars(n) {
    if (this.availableStars() < n) return false;
    this.spentStars += n;
    return true;
  },
  // ---- 2-7 캐릭터 합류 (D-119 10번 — 별 해금을 바꿈) ----
  /** 그 캐릭터의 구역 (거대로봇 = null) */
  characterZone(id) {
    return CHARACTER_ZONE[id] || null;
  },
  /** 구역 n의 첫 판 n-1이 노말에서 열렸는지 (= n-1 구역 보스전 노말을 깸, 구역 공개 포함 — 고른 난이도와 상관없이) */
  characterReached(id) {
    const z = CHARACTER_ZONE[id];
    if (!z) return false;
    const first = STAGES.findIndex((s) => s.id === `${z}-1`);
    return first > 0 && isZoneReleased(z) && this.stage(STAGES[first - 1].id, "normal").cleared;
  },
  /** 기본 캐릭터 · 구역에 도착한 캐릭터 · 예전에 연 캐릭터는 열림 (공개 전 캐릭터는 아님 — 선택창 select_v2.js) */
  isCharacterUnlocked(id) {
    return isCharacterReleased(id) && (id === DEFAULT_CHARACTER || this.unlockedChars.includes(id) || !(id in CHARACTER_ZONE) || this.characterReached(id));
  },
  /** 계정 화면 · 기록 고르기 카드의 요약. 두 카드를 견주어 고르므로 기기(account_v2.js)와 서버(supabase/src/lib/state.js)가 이 셈을 같이 씀.
   *  zone = 지금 도전할 구역(노말에서 아직 안 깬 가장 앞 판) · characters = 쓸 수 있는 캐릭터 수(기본 캐릭터 포함) */
  recordSummary() {
    const open = STAGES.filter((s) => isZoneReleased(s.zone));
    const front = open.find((s) => !this.stage(s.id, "normal").cleared) || open[open.length - 1] || STAGES[0];
    return { zone: front.zone, characters: ROSTER.filter((c) => this.isCharacterUnlocked(c.id)).length, stars: this.totalStars() };
  },
  /** 구역에 도착했는데 아직 기록에 없는 캐릭터를 합류시키고 그 목록을 돌려줌 (판 기록 뒤·불러올 때) */
  syncCharacterUnlocks() {
    const joined = Object.keys(CHARACTER_ZONE).filter((id) => !this.unlockedChars.includes(id) && isCharacterReleased(id) && this.characterReached(id));
    this.unlockedChars.push(...joined);
    return joined;
  },
  /** 캐릭터의 커먼 기본 세트 — 부위마다 첫 커먼 파츠 (연구소 세트 탭의 '커먼 기본 파츠' 줄과 같음) */
  starterSetOf(character) {
    return SLOTS.map((slot) => partsOfCharacter(character, slot).find((p) => p.id !== "none" && !setIdOf(p))).filter(Boolean);
  },
  /** 구역 n의 인트로를 봤거나 n-1을 노말로 깼으면 그 구역 캐릭터의 커먼 기본 세트를 줌 (Q-029 · Q-045 팀 답 2026-12-13).
      이미 가진 파츠는 그대로. 새로 받은 캐릭터 목록을 돌려줌 (판 기록 뒤 · 인트로 뒤 · 불러올 때) */
  syncStarterSets() {
    const got = [];
    for (const [id, z] of Object.entries(CHARACTER_ZONE)) {
      if (!isCharacterReleased(id) || !isZoneReleased(z)) continue;
      if (!(this.hasTip(`intro_z${z}`) || this.stage(`${z}-1`, "normal").cleared)) continue;
      const fresh2 = this.starterSetOf(id).filter((p) => !this.owned.has(p.id));
      if (!fresh2.length) continue;
      fresh2.forEach((p) => {
        this.owned.add(p.id);
        this.ensureGradeOptions(p.id);
      });
      got.push(id);
    }
    if (got.length) gameState.notify();
    return got;
  },
  /** 잠긴 캐릭터 안내 (별로 사는 길은 없음 — 예전 호출 자리 호환) */
  unlockCharacter(id) {
    if (!isCharacterReleased(id)) return { success: false, reason: releaseLabelOf("characters", id) };
    if (this.isCharacterUnlocked(id)) return { success: true };
    const z = CHARACTER_ZONE[id];
    return { success: false, reason: `구역 ${z}에 도착하면 합류합니다 (${z - 1}-B 노말 클리어)` };
  },
  // ---- 특성 트리 (D-119 3번 안 B · D-125, Q-038 임시) — 캐릭터마다 3단 × 2갈래, 단을 별 4 · 8 · 12로 열고 갈래는 언제든 무료로 바꿈 ----
  /** 연 단마다 고른 갈래 [0|1] (길이 = 연 단 수) */
  traitPicks(character) {
    if (!isFeatureOn("traitTree")) return [];
    return this.traits && this.traits[character] || [];
  },
  /** 다음 단을 여는 별 (다 열었거나 없는 캐릭터면 null) */
  traitOpenCost(character) {
    const n = this.traitPicks(character).length;
    return TRAITS[character] && n < TRAIT_TIER_STARS.length ? TRAIT_TIER_STARS[n] : null;
  },
  openTraitTier(character) {
    if (!isFeatureOn("traitTree")) return { success: false, reason: "특성은 다음 업데이트에서 열립니다" };
    if (!TRAITS[character]) return { success: false, reason: "없는 캐릭터입니다" };
    if (!this.isCharacterUnlocked(character)) return { success: false, reason: "합류한 캐릭터만 특성을 열 수 있어요" };
    const cost = this.traitOpenCost(character);
    if (cost == null) return { success: false, reason: "모든 단을 열었어요" };
    if (!this.spendStars(cost)) return { success: false, reason: `별이 부족합니다 (★${cost} 필요)` };
    this.traits[character] = [...this.traitPicks(character), 0];
    gameState.notify();
    return { success: true, tier: this.traits[character].length };
  },
  /** 연 단의 갈래 바꾸기 (무료) */
  pickTrait(character, tier, branch) {
    const picks = this.traitPicks(character);
    if (!(Number.isInteger(tier) && tier >= 0 && tier < picks.length) || ![0, 1].includes(branch)) return false;
    this.traits[character] = picks.map((b, i) => i === tier ? branch : b);
    gameState.notify();
    return true;
  },
  /** 고른 특성 합계: gear(장비 옵션과 같은 키) + mods(dmg · taken · hp · ult) — battle/growth.js setupGrowth */
  traitEffects(character) {
    const out = { gear: {}, mods: { dmg: 0, taken: 0, hp: 0, ult: 0 } };
    const tree = TRAITS[character];
    if (!tree) return out;
    this.traitPicks(character).forEach((b, i) => {
      const t = tree[i] && tree[i][b];
      if (!t) return;
      for (const [k, v] of Object.entries(t.fx)) {
        if (GEAR_KEYS.includes(k)) out.gear[k] = (out.gear[k] || 0) + v;
        else out.mods[k] += v;
      }
    });
    return out;
  },
  /** 특성에 쓴 별 합계 (화면 안내용) */
  traitStarsSpent() {
    return Object.values(this.traits || {}).reduce((n, v) => n + TRAIT_TIER_STARS.slice(0, v.length).reduce((a, c) => a + c, 0), 0);
  },
  // ---- 캐릭터 외형 (D-119 11번) ----
  ownsSkin(id) {
    return this.skins.owned.includes(id);
  },
  buySkin(id) {
    const skin = skinById(id);
    if (!skin) return { success: false, reason: "없는 외형입니다" };
    if (this.ownsSkin(id)) return { success: false, reason: "이미 가진 외형입니다" };
    if (!this.spendStars(SKIN_STARS)) return { success: false, reason: `별이 부족합니다 (★${SKIN_STARS} 필요)` };
    this.skins.owned.push(id);
    this.skins.equipped[skinCharacterOf(id)] = id;
    gameState.notify();
    return { success: true };
  },
  /** 외형 입기 (id = null이면 기본 외형) */
  equipSkin(character, id) {
    if (id && (!this.ownsSkin(id) || skinCharacterOf(id) !== character)) return false;
    if (id) this.skins.equipped[character] = id;
    else delete this.skins.equipped[character];
    gameState.notify();
    return true;
  },
  /** 캐릭터가 입은 외형의 색 필터 (리그 그림 전체 — rigAvatar.js setSkinResolver) */
  skinFilterOf(character) {
    const id = this.skins && this.skins.equipped[character];
    return id && skinById(id)?.filter || null;
  },
  // ---- 2-3 전술 모듈 ----
  moduleSlots() {
    return MODULE_SLOTS[highestDifficulty(this).id] || 1;
  },
  ownsModule(id) {
    return this.modules.owned.includes(id);
  },
  buyModule(id) {
    const m = MODULES[id];
    if (!m) return { success: false, reason: "없는 모듈입니다" };
    if (this.ownsModule(id)) return { success: false, reason: "이미 가진 모듈입니다" };
    if (!this.spendStars(m.stars)) return { success: false, reason: `별이 부족합니다 (★${m.stars} 필요)` };
    this.modules.owned.push(id);
    const free = Array.from({ length: this.moduleSlots() }, (_, i) => i).find((i) => !this.modules.equipped[i]);
    if (free != null) this.modules.equipped[free] = id;
    gameState.notify();
    return { success: true };
  },
  /** 칸에 끼우기 (같은 모듈이 다른 칸에 있으면 빼고), id = null이면 비움 */
  equipModule(slot, id) {
    if (slot < 0 || slot >= this.moduleSlots()) return false;
    if (id && !this.ownsModule(id)) return false;
    const eq = this.modules.equipped;
    if (id) eq.forEach((m, i) => {
      if (m === id) eq[i] = null;
    });
    eq[slot] = id || null;
    gameState.notify();
    return true;
  },
  /** 출격 때 쓰는 모듈 (칸 수까지, 가진 것만) */
  equippedModules() {
    return Array.from({ length: this.moduleSlots() }, (_, i) => this.modules.equipped[i]).filter((id) => id && this.ownsModule(id));
  },
  moduleLevel(id) {
    return this.modules.levels[id] || 1;
  },
  moduleUpgradeCost(id) {
    const lv = this.moduleLevel(id);
    return !this.ownsModule(id) || lv >= MODULE_MAX_LEVEL ? null : MODULE_LEVEL_COST[lv];
  },
  upgradeModule(id) {
    const cost = this.moduleUpgradeCost(id);
    if (cost == null) return { success: false, reason: "강화할 수 없습니다" };
    if (gameState.darkMatter < cost) return { success: false, reason: "다크 매터(DM)가 부족합니다" };
    gameState.darkMatter -= cost;
    this.modules.levels[id] = this.moduleLevel(id) + 1;
    gameState.notify();
    return { success: true, level: this.modules.levels[id] };
  },
  // ---- 2-7 계정 연구 (별) ----
  researchLevel(id) {
    return this.research[id] || 0;
  },
  researchBonus(id) {
    const r = RESEARCH[id];
    return r ? this.researchLevel(id) * r.per : 0;
  },
  researchCost(id) {
    const r = RESEARCH[id];
    const lv = this.researchLevel(id);
    return r && lv < r.max ? r.stars[lv] : null;
  },
  buyResearch(id) {
    const cost = this.researchCost(id);
    if (cost == null) return { success: false, reason: "최대 단계입니다" };
    if (!this.spendStars(cost)) return { success: false, reason: `별이 부족합니다 (★${cost} 필요)` };
    this.research[id] = this.researchLevel(id) + 1;
    gameState.notify();
    return { success: true, level: this.research[id] };
  },
  // ---- 2-6 파견 ----
  dispatchSlots() {
    return (DISPATCH.slots[highestDifficulty(this).id] || 1) + this.researchBonus("dispatchSlot");
  },
  dispatchMs() {
    return Math.round(DISPATCH.hours * 3600 * 1e3 * (1 - this.researchBonus("dispatchTime")));
  },
  /** 파견할 수 있는 구역: 노말에서 보스전까지 깬 구역 */
  dispatchZones() {
    return CHAPTERS.filter((ch) => isZoneReleased(ch.zone) && this.stage(ch.stages[ch.stages.length - 1].id, "normal").cleared).map((ch) => ch.zone);
  },
  isDispatched(character) {
    return this.dispatch.some((d) => d.character === character);
  },
  /** 파견 후보와 실행이 함께 쓰는 조건: 해금·4부위 보유, 주인공·파견 중 제외 */
  dispatchReason(character) {
    if (character === this.character) return "출전 중인 캐릭터는 보낼 수 없습니다";
    if (!this.isCharacterUnlocked(character)) return "잠긴 캐릭터입니다";
    if (this.isDispatched(character)) return "이미 파견 중입니다";
    if (!SLOTS.every((slot) => partsOfCharacter(character, slot).some((p) => this.isOwned(p.id)))) {
      return "파츠 4부위를 보유한 캐릭터만 파견할 수 있습니다";
    }
    return "";
  },
  /** 파견 보내기: 보유 캐릭터, 지금 고른 캐릭터가 아님, 이미 파견 중이 아님, 깬 구역, 빈 칸 */
  startDispatch(character, zone, now = gameNow()) {
    if (!isZoneReleased(zone)) return { success: false, reason: `구역 ${zone} · ${releaseLabelOf("zones", zone)}` };
    if (this.dispatch.length >= this.dispatchSlots()) return { success: false, reason: "파견 칸이 모두 찼습니다" };
    const reason = this.dispatchReason(character);
    if (reason) return { success: false, reason };
    if (!this.dispatchZones().includes(zone)) return { success: false, reason: "아직 깨지 않은 구역입니다" };
    this.dispatch.push({ character, zone, start: now, end: now + this.dispatchMs() });
    const supportCleared = this.supportCharacter === character;
    if (supportCleared) {
      this.supportCharacter = null;
      this.supportRandom = false;
    }
    gameState.notify();
    return { success: true, supportCleared };
  },
  /** 다 끝난 파견 받기: DM·조각·코어 — 모두 확정, 파츠는 주지 않음 (D-201) */
  collectDispatch(index, now = gameNow()) {
    const d = this.dispatch[index];
    if (!d) return { success: false, reason: "없는 파견입니다" };
    if (now < d.end) return { success: false, reason: "아직 진행 중입니다" };
    const loot = setPerkOf(Object.fromEntries(Object.entries(this.loadoutFor(d.character)).map(([slot, id]) => [slot, partById2(id)])), "dispatchLoot");
    const base = DISPATCH.reward(d.zone);
    const r = loot ? { dm: Math.round(base.dm * (1 + loot)), shards: Math.round(base.shards * (1 + loot)), cores: Math.round(base.cores * (1 + loot)) } : base;
    this.dispatch.splice(index, 1);
    gameState.darkMatter += r.dm;
    this.shards += r.shards;
    const cores = this.addCores(r.cores);
    gameState.notify();
    return { success: true, dm: r.dm, shards: r.shards, cores, character: d.character, zone: d.zone, loot };
  }
};

// ../js/engine_v2/rules/rulesState_v2.js
var RulesState = class {
  /**
   * @param {object} s  저장 v3 모양(또는 user_state를 그 모양으로 바꾼 것)
   *   { owned:[], levels:{}, stages:{}, diffStages:{}, difficulty, character, grades, options, skillLevels, modules,
   *     research, traits, skins, unlockedChars, spentStars, shards, cores, stones, dm }
   */
  constructor(s = {}) {
    Object.assign(this, emptyGrowth());
    this.owned = new Set(s.owned || []);
    this.levels = { ...s.levels || {} };
    this.stages = { ...s.stages || {} };
    this.diffStages = JSON.parse(JSON.stringify(s.diffStages || {}));
    this.difficulty = s.difficulty || DEFAULT_DIFFICULTY;
    this.character = s.character || DEFAULT_CHARACTER;
    this.tips = new Set(s.tips || []);
    this.equipped = { ...s.equipped || {} };
    this.loadouts = JSON.parse(JSON.stringify(s.loadouts || {}));
    this.supportCharacter = s.supportCharacter ?? null;
    this.supportRandom = !!s.supportRandom;
    this.loadGrowth(s);
  }
  hasTip(id) {
    return this.tips.has(id);
  }
  isOwned(id) {
    return this.owned.has(id);
  }
  /** 몸통을 끼웠는가 (progress.isReady와 같음 — 서버는 저장된 장착으로) */
  isReady() {
    return !!this.equipped.body && this.equipped.body !== "none";
  }
  /** 고른 캐릭터가 아닌 캐릭터의 장착: 기억해 둔 장착 → 없으면 부위마다 가진 첫 파츠 (progress.loadoutFor와 같은 규칙) */
  loadoutFor(character) {
    if (character === this.character) return { ...this.equipped };
    const saved = this.loadouts[character] || {};
    const out = {};
    for (const slot of SLOTS) {
      const id = saved[slot];
      const keep = id && this.owned.has(id) && characterOfPart(partById(id)) === character;
      out[slot] = keep ? id : (partsOfCharacter(character, slot).find((p) => this.owned.has(p.id)) || { id: "none" }).id;
    }
    return out;
  }
};
Object.assign(RulesState.prototype, PartRuleMethods, GrowthMethods);

// ../js/engine_v2/rules/saveShape_v2.js
var SAVE_VERSION = 3;
var STATE_JSON_COLUMNS = ["stages", "equipment", "growth", "pets", "dispatch", "stamina", "offline", "special", "tutorial", "ui"];
var GROWTH_FIELDS = ["grades", "options", "skillLevels", "modules", "research", "traits", "skins", "unlockedChars", "charStarRefund"];
var UI_FIELDS = ["tips", "supportCharacter", "supportAuto", "supportRandom", "supportHelpSeen"];
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var arr = (v) => Array.isArray(v) ? v : [];
var num = (v) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
function stagesByDifficulty(save2) {
  const out = { [DEFAULT_DIFFICULTY]: { ...obj(save2.stages) } };
  for (const d of DIFFICULTIES) if (d.id !== DEFAULT_DIFFICULTY && save2.diffStages && save2.diffStages[d.id]) out[d.id] = { ...obj(save2.diffStages[d.id]) };
  return out;
}
function countStars(byDiff) {
  let n = 0;
  for (const d of DIFFICULTIES) for (const s of STAGES) {
    const rec = byDiff[d.id] && byDiff[d.id][s.id];
    if (rec && Array.isArray(rec.stars)) n += rec.stars.filter(Boolean).length;
  }
  return n;
}
function progressSummary(byDiff) {
  let best = null;
  DIFFICULTIES.forEach((d, di) => STAGES.forEach((s, si) => {
    const rec = byDiff[d.id] && byDiff[d.id][s.id];
    if (rec && rec.cleared) {
      const rank = (di + 1) * 1e4 + si + 1;
      if (!best || rank > best.rank) best = { rank, label: `${s.id} · ${difficultyOf(d.id).name}` };
    }
  }));
  return best || { rank: 0, label: null };
}
function toServerState(save2) {
  const s = obj(save2);
  const byDiff = stagesByDifficulty(s);
  return {
    save_version: Number.isInteger(s.v) ? s.v : SAVE_VERSION,
    save_id: typeof s.saveId === "string" ? s.saveId.slice(0, 64) : null,
    client_saved_at: Number.isFinite(s.savedAt) ? s.savedAt : null,
    dark_matter: num(s.dm),
    shards: num(s.shards),
    cores: num(s.cores),
    stones: num(s.stones),
    spent_stars: num(s.spentStars),
    star_count: countStars(byDiff),
    character_id: typeof s.character === "string" ? s.character : "mech",
    difficulty: typeof s.difficulty === "string" ? s.difficulty : DEFAULT_DIFFICULTY,
    selected_stage: typeof s.selectedStage === "string" ? s.selectedStage : null,
    stages: byDiff,
    equipment: { equipped: obj(s.equipped), owned: arr(s.owned), levels: obj(s.levels), loadouts: obj(s.loadouts) },
    growth: Object.fromEntries(GROWTH_FIELDS.filter((k) => k in s).map((k) => [k, s[k]])),
    pets: obj(s.pets),
    dispatch: arr(s.dispatch),
    stamina: obj(s.stamina),
    offline: obj(s.offline),
    special: obj(s.special),
    tutorial: obj(s.tutorial),
    ui: Object.fromEntries(UI_FIELDS.filter((k) => k in s).map((k) => [k, s[k]]))
  };
}
function fromServerState(st) {
  const j = (k) => (typeof st[k] === "string" ? JSON.parse(st[k]) : st[k]) || {};
  const byDiff = j("stages"), eq = j("equipment"), growth = j("growth"), ui = j("ui");
  const diffStages = Object.fromEntries(Object.entries(byDiff).filter(([d]) => d !== DEFAULT_DIFFICULTY));
  const save2 = {
    v: SAVE_VERSION,
    savedAt: st.client_saved_at || st.updated_at || Date.now(),
    saveId: st.save_id || null,
    dm: st.dark_matter,
    equipped: eq.equipped || {},
    owned: eq.owned || [],
    levels: eq.levels || {},
    loadouts: eq.loadouts || {},
    stages: byDiff[DEFAULT_DIFFICULTY] || {},
    diffStages,
    difficulty: st.difficulty,
    selectedStage: st.selected_stage,
    character: st.character_id,
    tips: ui.tips || [],
    supportCharacter: ui.supportCharacter ?? null,
    supportAuto: !!ui.supportAuto,
    supportRandom: !!ui.supportRandom,
    supportHelpSeen: !!ui.supportHelpSeen,
    offline: j("offline"),
    tutorial: j("tutorial"),
    special: j("special"),
    stamina: j("stamina"),
    ...growth,
    shards: st.shards,
    cores: st.cores,
    stones: st.stones,
    spentStars: st.spent_stars,
    dispatch: (typeof st.dispatch === "string" ? JSON.parse(st.dispatch) : st.dispatch) || [],
    pets: j("pets")
  };
  return save2;
}

// src/lib/migration.js
var MIGRATION_CAPS_VERSION = 1;
var CAPS = {
  dmBase: 3e4,
  // 튜토리얼 · 방치 · 파견 등 판 밖 수입 여유
  dmReplay: 3,
  // 깬 판 보상 × 다시 하기 여유
  killsPerStage: 60,
  // 판당 처치 수 여유
  shards: [100, 15],
  // 기본 + 깬 판당
  cores: [50, 8],
  stones: [20, 3],
  minClearSec: 10,
  // 이보다 빠른 클리어 기록은 의심 표시
  reviewRatio: 3
  // 상한의 3배 넘게 올라오면 계정을 '검토 중'으로
};
var PART_IDS = () => new Set(Object.values(PARTS_DB).flat().map((p) => p.id));
var partOf2 = (id) => Object.values(PARTS_DB).flat().find((p) => p.id === id) || null;
var obj2 = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : null;
function cleanRecord(r) {
  if (!obj2(r) || !Array.isArray(r.stars) || r.stars.length !== 3) return null;
  const rec = { stars: r.stars.map(Boolean), cleared: !!r.cleared, bestTime: Number.isFinite(r.bestTime) && r.bestTime > 0 ? r.bestTime : null };
  if (!rec.cleared && Number.isInteger(r.losses) && r.losses > 0) rec.losses = Math.min(r.losses, 999);
  if (rec.cleared && rec.bestTime == null) rec.bestTime = 999;
  return rec;
}
function checkGuestSave(raw, now = Date.now(), { paidPets = [] } = {}) {
  if (!obj2(raw) || raw.v !== 3) throw badInput("저장 형식이 올바르지 않습니다 (v3)", { field: "save" });
  if (JSON.stringify(raw).length > 200 * 1024) throw badInput("저장이 너무 큽니다", { field: "save" });
  const save2 = JSON.parse(JSON.stringify(raw));
  const adjusted = [], flags = [];
  let review = false;
  const adjust = (field, sent2, accepted, reason) => adjusted.push({ field, sent: sent2, accepted, reason });
  const known = new Set(STAGES.map((s) => s.id));
  const byDiff = stagesByDifficulty(save2);
  let droppedRecs = 0, fastClears = 0;
  for (const d of DIFFICULTIES) {
    const recs = byDiff[d.id] || {};
    for (const [id, r] of Object.entries(recs)) {
      const st = STAGES.find((s) => s.id === id);
      const rec = known.has(id) && isZoneReleased(st.zone, now) ? cleanRecord(r) : null;
      if (!rec) {
        delete recs[id];
        droppedRecs++;
        continue;
      }
      if (rec.cleared && rec.bestTime < CAPS.minClearSec) fastClears++;
      recs[id] = rec;
    }
  }
  if (droppedRecs) adjust("stages", droppedRecs, 0, "unknown_or_hidden_stage");
  if (fastClears) flags.push({ rule: "stage.clear_time.v1", risk: "medium", reason: "게스트 기록에 너무 빠른 클리어", observed: `${fastClears}판 < ${CAPS.minClearSec}초`, expected: `${CAPS.minClearSec}초 이상`, observedValue: fastClears });
  save2.stages = byDiff.normal || {};
  save2.diffStages = Object.fromEntries(Object.entries(byDiff).filter(([d]) => d !== "normal"));
  const rs = new RulesState(save2);
  let orderBreaks = 0;
  for (const d of DIFFICULTIES) {
    rs.difficulty = d.id;
    for (const s of STAGES) if (rs.stage(s.id, d.id).cleared && !isUnlockedNormally(s.id, rs)) orderBreaks++;
  }
  rs.difficulty = save2.difficulty || "normal";
  if (orderBreaks) flags.push({ rule: "migration.suspicious.v1", risk: "high", reason: "열리지 않은 판을 깬 기록", observed: `${orderBreaks}판`, expected: "앞 판을 깬 뒤에만", observedValue: orderBreaks });
  let earnable = CAPS.dmBase, cleared = 0;
  for (const d of DIFFICULTIES) {
    const mul = difficultyOf(d.id).reward;
    for (const s of STAGES) {
      const rec = rs.stage(s.id, d.id);
      if (!rec.cleared) continue;
      cleared++;
      const r = s.reward || { kill: 0, mid: 0, final: 0 };
      earnable += (r.final + r.mid + r.kill * CAPS.killsPerStage) * mul * CAPS.dmReplay + 300 * 3 * mul;
    }
  }
  const caps = { dm: Math.round(earnable), shards: CAPS.shards[0] + CAPS.shards[1] * cleared, cores: CAPS.cores[0] + CAPS.cores[1] * cleared, stones: CAPS.stones[0] + CAPS.stones[1] * cleared };
  for (const [k, cap] of Object.entries(caps)) {
    const sent2 = Number.isFinite(save2[k]) && save2[k] >= 0 ? Math.floor(save2[k]) : 0;
    if (sent2 > cap) {
      adjust(k, sent2, cap, "over_progress_cap");
      flags.push({ rule: "migration.suspicious.v1", risk: "high", reason: `게스트 저장의 ${k}가 진행도 기준 상한 초과`, observed: `${k} ${sent2.toLocaleString("en-US")}`, expected: `진행도 기준 상한 ${cap.toLocaleString("en-US")}`, observedValue: sent2, thresholdValue: cap });
      if (sent2 > cap * CAPS.reviewRatio) review = true;
      save2[k] = cap;
    } else save2[k] = sent2;
  }
  const stars = countStars(byDiff);
  if ((save2.spentStars || 0) > stars) {
    flags.push({ rule: "migration.suspicious.v1", risk: "high", reason: "얻은 별보다 쓴 별이 많음", observed: `쓴 별 ${save2.spentStars}`, expected: `얻은 별 ${stars} 이하`, observedValue: save2.spentStars, thresholdValue: stars });
    review = true;
  }
  const ids = PART_IDS();
  const owned = (Array.isArray(save2.owned) ? save2.owned : []).filter((id) => typeof id === "string");
  const unknown = owned.filter((id) => !ids.has(id));
  if (unknown.length) adjust("owned", unknown.length, 0, "unknown_part");
  save2.owned = owned.filter((id) => ids.has(id));
  for (const slot of Object.keys(save2.equipped || {})) {
    const id = save2.equipped[slot];
    if (id !== "none" && !ids.has(id)) {
      save2.equipped[slot] = "none";
      adjust(`equipped.${slot}`, id, "none", "unknown_part");
    }
  }
  const grades = obj2(save2.grades) || {};
  for (const [id, g2] of Object.entries(grades)) {
    if (!ids.has(id) || !GRADES.some((x) => x.id === g2)) {
      delete grades[id];
      continue;
    }
    if (gradeIndex(g2) < gradeIndex(minGradeOf(partOf2(id)))) grades[id] = minGradeOf(partOf2(id));
  }
  save2.grades = grades;
  const rsParts = new RulesState(save2);
  const levels = obj2(save2.levels) || {};
  let overLevels = 0;
  for (const [id, lv] of Object.entries(levels)) {
    if (!ids.has(id) || !Number.isInteger(lv) || lv < 1) {
      delete levels[id];
      continue;
    }
    const max = rsParts.partMaxLevel(id);
    if (lv > max) {
      levels[id] = max;
      overLevels++;
      adjust(`levels.${id}`, lv, max, "over_level_limit");
    }
  }
  save2.levels = levels;
  if (overLevels) flags.push({ rule: "migration.suspicious.v1", risk: "high", reason: "강화 한도를 넘은 파츠", observed: `${overLevels}개`, expected: "열린 난이도 한도 이하", observedValue: overLevels });
  save2.options = JSON.parse(JSON.stringify(rsParts.options));
  const pets = obj2(save2.pets);
  if (pets && Array.isArray(pets.owned)) {
    const normalStars = STAGES.reduce((n, s) => n + rs.stage(s.id, "normal").stars.filter(Boolean).length, 0);
    const ok2 = (id) => {
      const p = PETS[id];
      if (!p) return false;
      if (paidPets.includes(id)) return true;
      if (p.stage) return rs.stage(p.stage, "normal").cleared;
      if (p.stars) return normalStars >= p.stars;
      return false;
    };
    const removed = pets.owned.filter((id) => !ok2(id));
    if (removed.length) {
      adjust("pets.owned", removed, [], "condition_not_met");
      flags.push({ rule: "migration.suspicious.v1", risk: "medium", reason: "조건을 채우지 않은 펫", observed: removed.join(", "), expected: "판 클리어 · 별 조건" });
      pets.owned = pets.owned.filter(ok2);
      pets.earned = (pets.earned || []).filter(ok2);
      for (const id of Object.keys(pets.levels || {})) if (!ok2(id)) delete pets.levels[id];
      if (pets.equipped && !ok2(pets.equipped)) pets.equipped = null;
    }
    for (const [id, lv] of Object.entries(obj2(pets.levels) || {})) if (!Number.isInteger(lv) || lv < 1 || lv > PET_MAX_LEVEL) pets.levels[id] = Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(Number(lv) || 1)));
  }
  let over = 0;
  const lvIn = (v, lo, hi) => {
    const n = Math.max(lo, Math.min(hi, Math.floor(Number(v) || lo)));
    if (n !== v) over++;
    return n;
  };
  save2.skillLevels = Object.fromEntries(Object.entries(obj2(save2.skillLevels) || {}).filter(([k]) => k.length <= 60).slice(0, 300).map(([k, v]) => [k, lvIn(v, 1, SKILL_LEVEL.max)]));
  save2.research = Object.fromEntries(Object.entries(obj2(save2.research) || {}).filter(([k]) => Object.hasOwn(RESEARCH, k) || !++over).map(([k, v]) => [k, lvIn(v, 0, RESEARCH[k].max)]));
  const mods = obj2(save2.modules) || {};
  const mOwned = [...new Set(Array.isArray(mods.owned) ? mods.owned : [])].filter((id) => Object.hasOwn(MODULES, id) || !++over);
  save2.modules = {
    owned: mOwned,
    equipped: (Array.isArray(mods.equipped) ? mods.equipped : []).slice(0, 2).map((id) => mOwned.includes(id) ? id : null),
    levels: Object.fromEntries(Object.entries(obj2(mods.levels) || {}).filter(([id]) => mOwned.includes(id)).map(([id, v]) => [id, lvIn(v, 1, MODULE_MAX_LEVEL)]))
  };
  const g = new RulesState(save2);
  save2.traits = g.traits;
  save2.skins = { owned: [...new Set(g.skins.owned)].filter(skinById), equipped: g.skins.equipped };
  for (const [c, id] of Object.entries(save2.skins.equipped)) if (!save2.skins.owned.includes(id)) delete save2.skins.equipped[c];
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const spent = sum(mOwned.map((id) => MODULES[id].stars)) + sum(Object.entries(save2.research).map(([k, lv]) => sum(RESEARCH[k].stars.slice(0, lv)))) + sum(Object.values(save2.traits).map((v) => sum(TRAIT_TIER_STARS.slice(0, v.length)))) + save2.skins.owned.length * SKIN_STARS;
  save2.spentStars = Number.isFinite(save2.spentStars) && save2.spentStars > 0 ? Math.floor(save2.spentStars) : 0;
  if (spent > stars) {
    flags.push({ rule: "migration.suspicious.v1", risk: "high", reason: "얻은 별로 살 수 없는 연구 · 모듈 · 특성 · 외형", observed: `별 ${spent}개어치`, expected: `얻은 별 ${stars} 이하`, observedValue: spent, thresholdValue: stars });
    review = true;
  }
  const spentFixed = Math.max(save2.spentStars, Math.min(spent, stars));
  if (spentFixed !== save2.spentStars) {
    adjust("spentStars", save2.spentStars, spentFixed, "recomputed");
    save2.spentStars = spentFixed;
  }
  if (over) {
    adjust("growth", over, 0, "over_level_limit");
    flags.push({ rule: "migration.suspicious.v1", risk: "high", reason: "한도를 넘거나 없는 스킬 · 연구 · 모듈", observed: `${over}개`, expected: "한도 이하", observedValue: over });
  }
  const zones = g.dispatchZones(), sent = Array.isArray(save2.dispatch) ? save2.dispatch : [], away = /* @__PURE__ */ new Set();
  save2.dispatch = sent.filter((d) => obj2(d) && zones.includes(d.zone) && g.isCharacterUnlocked(d.character) && Number.isFinite(d.start) && Number.isFinite(d.end) && !away.has(d.character) && away.add(d.character)).slice(0, g.dispatchSlots()).map((d) => ({ character: d.character, zone: d.zone, start: d.start, end: d.end }));
  if (save2.dispatch.length < sent.length) {
    adjust("dispatch", sent.length, save2.dispatch.length, "over_slots");
    flags.push({ rule: "migration.suspicious.v1", risk: "medium", reason: "보낼 수 없는 파견", observed: `${sent.length}건`, expected: `${save2.dispatch.length}건`, observedValue: sent.length });
  }
  if (obj2(save2.special) && save2.special.bossBest > SPECIAL.boss.steps) save2.special.bossBest = SPECIAL.boss.steps;
  const device = { stamina: save2.stamina, offline: save2.offline };
  delete save2.stamina;
  delete save2.offline;
  applyDevice(save2, device, now);
  delete save2.commerce;
  return { save: save2, adjusted, flags, review };
}

// src/lib/state.js
var NUM_COLUMNS = [
  "save_version",
  "save_id",
  "client_saved_at",
  "dark_matter",
  "shards",
  "cores",
  "stones",
  "spent_stars",
  "star_count",
  "character_id",
  "difficulty",
  "selected_stage"
];
var STATE_COLUMNS = [...NUM_COLUMNS, ...STATE_JSON_COLUMNS];
var val = (st, c) => STATE_JSON_COLUMNS.includes(c) ? JSON.stringify(st[c] ?? (c === "dispatch" ? [] : {})) : st[c] ?? null;
function insertState(db, userId, st, now, meta = {}) {
  const cols = ["user_id", ...STATE_COLUMNS, "server_meta", "created_at", "updated_at"];
  return db.prepare(`INSERT INTO user_state (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).bind(userId, ...STATE_COLUMNS.map((c) => val(st, c)), JSON.stringify(meta), now, now);
}
function replaceState(db, userId, st, now, expectRevision = null, meta = null) {
  const set = [...STATE_COLUMNS, ...meta ? ["server_meta"] : []].map((c) => `${c} = ?`).join(", ");
  const where = expectRevision == null ? "user_id = ?" : "user_id = ? AND revision = ?";
  return db.prepare(`UPDATE user_state SET ${set}, revision = revision + 1, updated_at = ? WHERE ${where}`).bind(...STATE_COLUMNS.map((c) => val(st, c)), ...meta ? [JSON.stringify(meta)] : [], now, userId, ...expectRevision == null ? [] : [expectRevision]);
}
async function loadState(db, userId) {
  return db.prepare("SELECT * FROM user_state WHERE user_id = ?").bind(userId).first();
}
function walletOf(row2) {
  return { dm: row2.dark_matter, shards: row2.shards, cores: row2.cores, stones: row2.stones, stars: row2.star_count, spentStars: row2.spent_stars };
}
function userView(u) {
  return { no: `MO-${String(u.user_no).padStart(6, "0")}`, nickname: u.nickname, status: u.status, hasNoAds: !!u.has_no_ads, passUntil: u.pass_until };
}
function bootstrapView(userRow, stateRow, commerce) {
  return { user: userView(userRow), revision: stateRow.revision, wallet: walletOf(stateRow), save: fromServerState(stateRow), ...commerce ? { commerce } : {} };
}
function progressOfSave(save2) {
  return progressSummary(stagesByDifficulty(save2));
}
function serverSummary(stateRow) {
  const { zone, characters } = new RulesState(fromServerState(stateRow)).recordSummary();
  return { zone, characters, dm: stateRow.dark_matter, stars: stateRow.star_count, lastPlayed: stateRow.updated_at };
}

// ../js/engine_v2/shopCatalog_v2.js
var PASS_HOURS = 168;
var PASS_DAILY = { dm: 1500, shards: 3 };
var AD_LIMITS = { idle_double: 2, stamina_ad: 3 };
var PRODUCTS = [
  {
    id: "remove_ads_forever",
    name: "영구 광고 제거",
    type: "permanent",
    priceKRW: 9900,
    desc: "보상형 광고 없이 보너스 받기 · 직접 받기와 하루 한도 유지 · 영구 복원",
    grant: {}
  },
  {
    id: "weekly_pass_7d",
    name: "주간 패스",
    type: "pass",
    priceKRW: 5500,
    desc: "168시간 · 매일 1,500 DM·조각 3개, 한국시간 하루 1회·최대 7회·소급 없음. 기간 중 광고 생략·방치 상한 8→12시간·피로도 최대 120→160·긴급 수리 2→4회. 7회째 태엽 묘지기(보유 시 조각 1개). 자동 갱신 없음",
    grant: {}
  },
  {
    id: "supply_small",
    name: "소형 보급",
    type: "consumable",
    priceKRW: 1500,
    desc: "3,000 DM·조각 6개 · 한국시간 월요일 초기화 · 상품별 주 1회",
    grant: { dm: 3e3, shards: 6 }
  },
  {
    id: "supply_medium",
    name: "중형 보급",
    type: "consumable",
    priceKRW: 4400,
    desc: "9,000 DM·조각 18개 · 한국시간 월요일 초기화 · 상품별 주 1회",
    grant: { dm: 9e3, shards: 18 }
  },
  {
    id: "pet_clockwork_keeper",
    name: "태엽 묘지기",
    type: "permanent",
    priceKRW: 4400,
    desc: "펫 1종 · 영구 복원 · 재화 동봉 없음",
    grant: { petId: "clockwork_keeper" }
  }
];
var productOf = (id) => PRODUCTS.find((p) => p.id === id) || null;

// src/lib/shop.js
var PASS_PET = "clockwork_keeper";
var PASS_CLAIMS = 7;
var PASS_ID = "weekly_pass_7d";
var clone = (v) => JSON.parse(JSON.stringify(v ?? null));
var notAvailable = (message, extra) => new ApiError(409, "NOT_AVAILABLE", message, extra);
var mockIapOn = (env2) => env2.DEV_MOCK_IAP === "1" && env2.ENVIRONMENT === "dev";
async function loadPurchases(db, userId) {
  const [p, c] = await db.batch([
    db.prepare(`SELECT id, product_id, order_id, fulfilled_at FROM purchases WHERE user_id = ? AND status = 'fulfilled' ORDER BY fulfilled_at`).bind(userId),
    db.prepare("SELECT purchase_id, count(*) AS n, max(day) AS last FROM pass_claims WHERE user_id = ? GROUP BY purchase_id").bind(userId)
  ]);
  return { purchases: p.results || [], claims: Object.fromEntries((c.results || []).map((r) => [r.purchase_id, r])) };
}
function commerceOf({ purchases, claims }, env2, now) {
  const week = kstWeekKey(now);
  const passes = purchases.filter((p) => p.product_id === PASS_ID);
  const last = passes[passes.length - 1];
  const permanents = [...new Set(purchases.filter((p) => productOf(p.product_id)?.type === "permanent").map((p) => p.product_id))];
  const pets = new Set(permanents.map((id) => productOf(id).grant.petId).filter(Boolean));
  if (passes.some((p) => (claims[p.id]?.n || 0) >= PASS_CLAIMS)) pets.add(PASS_PET);
  return {
    mode: mockIapOn(env2) ? "test" : "off",
    permanents,
    pets: [...pets],
    pass: last ? {
      purchaseId: last.id,
      startsAt: last.fulfilled_at,
      expiresAt: last.fulfilled_at + PASS_HOURS * 36e5,
      claimCount: claims[last.id]?.n || 0,
      lastClaimDay: claims[last.id]?.last || null
    } : null,
    weekly: { week, products: purchases.filter((p) => productOf(p.product_id)?.type === "consumable" && kstWeekKey(p.fulfilled_at) === week).map((p) => p.product_id) }
  };
}
async function loadCommerce(db, userId, env2, now) {
  return commerceOf(await loadPurchases(db, userId), env2, now);
}
var passActive = (c, now) => !!c.pass && now >= c.pass.startsAt && now < c.pass.expiresAt;
function addPet(save2, id) {
  const p = { owned: [], earned: [], levels: {}, equipped: null, ...clone(save2.pets || {}) };
  if (p.owned.includes(id)) return false;
  p.owned.push(id);
  p.levels[id] = 1;
  save2.pets = p;
  return true;
}
var missingPets = (save2, commerce, now) => commerce.pets.filter((id) => isPetReleased(id, now) && !(save2.pets?.owned || []).includes(id));
function assertBuyable(product, commerce, save2, now) {
  if (product.type === "permanent" && commerce.permanents.includes(product.id)) throw notAvailable("이미 보유한 상품입니다");
  if (product.grant.petId && !isPetReleased(product.grant.petId, now)) throw notAvailable("아직 공개되지 않은 상품입니다");
  if (product.grant.petId && (save2.pets?.owned || []).includes(product.grant.petId)) throw notAvailable("이미 보유한 펫입니다");
  if (product.type === "pass" && passActive(commerce, now)) throw notAvailable("이미 이용 중인 패스가 있습니다");
  if (product.type === "consumable" && commerce.weekly.products.includes(product.id)) throw new ApiError(409, "LIMIT_REACHED", "이번 주에 이미 구매했습니다");
}
function grantPurchase(save2, product) {
  const next = clone(save2);
  const dm = product.grant.dm || 0, shards = product.grant.shards || 0;
  next.dm = (next.dm || 0) + dm;
  next.shards = (next.shards || 0) + shards;
  const pet = product.grant.petId && addPet(next, product.grant.petId) ? product.grant.petId : null;
  return {
    save: next,
    granted: { dm, shards, pet },
    delta: { dark_matter: dm, shards },
    items: pet ? [{ type: "pet", id: pet, op: "add" }] : []
  };
}
function claimPass(save2, commerce, now) {
  if (!passActive(commerce, now)) throw notAvailable("이용 중인 패스가 없습니다");
  const day = kstDayKey(now), p = commerce.pass;
  if (p.claimCount >= PASS_CLAIMS) throw notAvailable("패스 보상을 모두 받았습니다");
  if (p.lastClaimDay && day <= p.lastClaimDay) throw notAvailable("오늘 받을 패스 보상이 없습니다");
  const next = clone(save2), claimCount = p.claimCount + 1;
  let shards = PASS_DAILY.shards, pet = null, petState = null;
  if (claimCount === PASS_CLAIMS) {
    if ((next.pets?.owned || []).includes(PASS_PET)) {
      shards += 1;
      petState = "duplicate";
    } else if (isPetReleased(PASS_PET, now)) {
      addPet(next, PASS_PET);
      pet = PASS_PET;
      petState = "new";
    } else petState = "later";
  }
  next.dm = (next.dm || 0) + PASS_DAILY.dm;
  next.shards = (next.shards || 0) + shards;
  return {
    save: next,
    day,
    purchaseId: p.purchaseId,
    granted: { dm: PASS_DAILY.dm, shards, pet },
    claimCount,
    petState,
    delta: { dark_matter: PASS_DAILY.dm, shards },
    items: pet ? [{ type: "pet", id: pet, op: "add" }] : []
  };
}

// src/routes/auth.js
var LINK_REWARD_DM = 5e3;
var CONSENT_KINDS = ["terms", "privacy", "analytics", "marketing"];
var SNAPSHOT_TTL_MS = 90 * 24 * 3600 * 1e3;
async function accountOf(db, uid) {
  return db.prepare(`SELECT id AS user_id, user_no, status FROM users WHERE id = ? AND status <> 'deleted'`).bind(uid).first();
}
function migrationWrites(ctx, userId, check, raw, requestKey, action, extraDetail = {}, prev = null) {
  const db = ctx.env.DB, out = [];
  for (const f of check.flags) {
    out.push(db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'migration', ?, ?, ?)`).bind(
      userId,
      f.rule,
      f.reason,
      f.risk,
      f.observed,
      f.expected,
      f.observedValue ?? null,
      f.thresholdValue ?? null,
      requestKey,
      ctx.now,
      ctx.day
    ));
  }
  if (check.adjusted.length || check.flags.length) {
    out.push(db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'guest_upload', NULL, ?, ?, ?)`).bind(userId, JSON.stringify(raw), ctx.now, ctx.now + SNAPSHOT_TTL_MS));
  }
  const st = toServerState(check.save), delta = {};
  for (const c of ["dark_matter", "shards", "cores", "stones", "spent_stars", "star_count"]) {
    const d = (st[c] || 0) - (prev ? prev[c] || 0 : 0);
    if (d) delta[c] = d;
  }
  out.push(db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, items, detail, platform, app_version, created_at, day)
        VALUES (?, ?, 'MIGRATION', 'migration', ?, '[]', ?, ?, ?, ?, ?)`).bind(
    userId,
    requestKey,
    JSON.stringify(delta),
    JSON.stringify({ action, capCheck: { version: MIGRATION_CAPS_VERSION, adjusted: check.adjusted, flags: check.flags.map((f) => f.rule) }, ...extraDetail }),
    ctx.platform,
    ctx.appVersion,
    ctx.now,
    ctx.day
  ));
  return out;
}
function installLink(ctx, userId) {
  if (!ctx.installId) return [];
  return [ctx.env.DB.prepare(`INSERT INTO installs (install_id, first_seen_at, first_day, platform, last_seen_at, last_version, user_id, linked_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(install_id) DO UPDATE SET user_id = excluded.user_id, linked_at = excluded.linked_at`).bind(ctx.installId, ctx.now, ctx.day, ctx.platform || "web", ctx.now, ctx.appVersion, userId, ctx.now)];
}
async function respondWithState(ctx, userId, extra = {}) {
  const db = ctx.env.DB;
  const [u, st, commerce] = await Promise.all([db.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first(), loadState(db, userId), loadCommerce(db, userId, ctx.env, ctx.now)]);
  return ok(ctx, { ...bootstrapView(u, st, commerce), ...extra });
}
function register2(router2) {
  router2.add("POST", "/v1/auth/check", async (ctx) => {
    const g = await requireGoogle(ctx), ident = await accountOf(ctx.env.DB, g.uid);
    if (ident?.status === "banned") throw new ApiError(403, "ACCOUNT_RESTRICTED", "이용이 제한된 계정입니다");
    const st = ident ? await loadState(ctx.env.DB, ident.user_id) : null;
    return ok(ctx, { email: maskEmail(g.email), hasServerRecord: !!ident, serverSummary: st ? serverSummary(st) : null, userNo: ident ? userView(ident).no : null });
  });
  router2.add("POST", "/v1/auth/link", async (ctx) => {
    const body = await readJson(ctx.request);
    const link = await requireGoogle(ctx);
    const requestKey = checkRequestKey(body.requestKey, ctx.now);
    const db = ctx.env.DB;
    const existing = await accountOf(db, link.uid);
    if (existing) {
      const again = await db.prepare(`SELECT 1 FROM asset_ledger WHERE user_id = ? AND request_key = ? AND action = 'MIGRATION'`).bind(existing.user_id, requestKey).first();
      if (!again) throw new ApiError(409, "ALREADY_LINKED", "이미 서버 기록이 있는 계정입니다 — 기록을 골라 주세요");
      return respondWithState(ctx, existing.user_id, { reward: 0, adjusted: [], retried: true });
    }
    const check = checkGuestSave(body.save, ctx.now);
    const st = toServerState(check.save);
    const userId = link.uid;
    const subHash = await sha256Hex(`google:${link.sub}`);
    const claimed = await db.prepare(`SELECT 1 FROM link_reward_claims WHERE provider = 'google' AND sub_hash = ?`).bind(subHash).first();
    const reward = claimed ? 0 : LINK_REWARD_DM;
    const prog = progressOfSave(check.save);
    const stmts = [
      db.prepare(`INSERT INTO users (id, status, platform, app_version, install_id, progress_rank, progress_label, created_at, last_login_at, last_seen_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        userId,
        check.review ? "review" : "active",
        ctx.platform,
        ctx.appVersion,
        ctx.installId,
        prog.rank,
        prog.label,
        ctx.now,
        ctx.now,
        ctx.now,
        ctx.now
      ),
      // 게스트 때 쌓아 둔 방치 시간도 연동 뒤 받을 수 있게 그만큼 앞에서부터 셈 (최대 8시간, D-184)
      insertState(db, userId, st, ctx.now, { offlineClaimAt: ctx.now - Math.min(8 * 36e5, check.save.offline?.pool?.elapsedMs || 0) }),
      ...migrationWrites(ctx, userId, check, body.save, requestKey, "link"),
      ...installLink(ctx, userId)
    ];
    if (reward) {
      stmts.push(
        db.prepare(`INSERT INTO link_reward_claims (provider, sub_hash, claimed_at, amount_dm) VALUES ('google', ?, ?, ?)`).bind(subHash, ctx.now, reward),
        db.prepare(`UPDATE user_state SET dark_matter = dark_matter + ?, revision = revision + 1 WHERE user_id = ?`).bind(reward, userId),
        db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, balances_after, platform, app_version, created_at, day)
                    VALUES (?, ?, 'LINK_REWARD', 'server', ?, ?, ?, ?, ?, ?)`).bind(
          userId,
          `${requestKey}:reward`,
          JSON.stringify({ dark_matter: reward }),
          JSON.stringify({ dark_matter: st.dark_matter + reward }),
          ctx.platform,
          ctx.appVersion,
          ctx.now,
          ctx.day
        )
      );
    }
    for (const c of Array.isArray(body.consent) ? body.consent.slice(0, 8) : []) {
      if (CONSENT_KINDS.includes(c?.kind) && typeof c.version === "string") {
        stmts.push(db.prepare(`INSERT INTO consent_logs (install_id, user_id, kind, version, agreed, created_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(ctx.installId, userId, c.kind, c.version.slice(0, 20), c.agreed === false ? 0 : 1, ctx.now));
      }
    }
    try {
      await db.batch(stmts);
    } catch (e) {
      if (/UNIQUE|PRIMARY KEY/i.test(String(e.message))) throw new ApiError(409, "ALREADY_LINKED", "이미 서버 기록이 있는 계정입니다 — 기록을 골라 주세요");
      throw e;
    }
    return respondWithState(ctx, userId, { reward, adjusted: check.adjusted });
  });
  router2.add("POST", "/v1/auth/choose", async (ctx) => {
    const body = await readJson(ctx.request);
    const link = await requireGoogle(ctx);
    const requestKey = checkRequestKey(body.requestKey, ctx.now);
    if (!["server", "device"].includes(body.side)) throw badInput("side는 server 또는 device", { field: "side" });
    const db = ctx.env.DB;
    const ident = await accountOf(db, link.uid);
    if (!ident) throw new ApiError(404, "NOT_FOUND", "서버 기록이 없습니다 — 연동을 진행해 주세요");
    if (ident.status === "banned" || ident.status === "restricted") throw new ApiError(403, "ACCOUNT_RESTRICTED", "이용이 제한된 계정입니다");
    const userId = ident.user_id;
    const stmts = [
      ...installLink(ctx, userId),
      db.prepare("UPDATE users SET last_login_at = ?, last_seen_at = ?, platform = ?, app_version = ?, updated_at = ? WHERE id = ?").bind(ctx.now, ctx.now, ctx.platform, ctx.appVersion, ctx.now, userId)
    ];
    let adjusted = [];
    if (body.side === "server") {
      const dropped = body.save && typeof body.save === "object" ? JSON.stringify(body.save) : null;
      if (dropped && dropped.length <= 200 * 1024) {
        stmts.push(db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'choose_record', NULL, ?, ?, ?)`).bind(userId, dropped, ctx.now, ctx.now + SNAPSHOT_TTL_MS));
      }
    } else {
      const already = await db.prepare(`SELECT 1 FROM asset_ledger WHERE user_id = ? AND request_key = ?`).bind(userId, requestKey).first();
      if (!already) {
        const { pets } = await loadCommerce(db, userId, ctx.env, ctx.now);
        const check = checkGuestSave(body.save, ctx.now, { paidPets: pets });
        adjusted = check.adjusted;
        const cur = await loadState(db, userId);
        const prog = progressOfSave(check.save);
        stmts.push(
          db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'choose_record', ?, ?, ?, ?)`).bind(userId, cur.revision, JSON.stringify(fromServerState(cur)), ctx.now, ctx.now + SNAPSHOT_TTL_MS),
          replaceState(db, userId, toServerState(check.save), ctx.now),
          ...migrationWrites(ctx, userId, check, body.save, requestKey, "choose_device", { replacedRevision: cur.revision }, cur),
          db.prepare("UPDATE users SET progress_rank = ?, progress_label = ?, status = CASE WHEN ? = 1 AND status = 'active' THEN 'review' ELSE status END WHERE id = ?").bind(prog.rank, prog.label, check.review ? 1 : 0, userId)
        );
      }
    }
    await db.batch(stmts);
    return respondWithState(ctx, userId, { adjusted });
  });
}

// src/routes/account.js
var LAST_SEEN_EVERY_MS = 3600 * 1e3;
function register3(router2) {
  router2.add("GET", "/v1/bootstrap", async (ctx) => {
    const db = ctx.env.DB;
    const read2 = () => Promise.all([db.prepare("SELECT * FROM users WHERE id = ?").bind(ctx.user.id).first(), loadState(db, ctx.user.id), loadCommerce(db, ctx.user.id, ctx.env, ctx.now)]);
    let [u, st, commerce] = await read2();
    const save2 = fromServerState(st), pets = missingPets(save2, commerce, ctx.now);
    if (pets.length) {
      pets.forEach((id) => addPet(save2, id));
      await db.batch([
        replaceState(db, u.id, toServerState(save2), ctx.now, st.revision),
        db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, is_paid, items, platform, app_version, created_at, day)
                    SELECT ?, ?, 'PET_GRANT', 'store', 1, ?, ?, ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(
          u.id,
          `pet:${st.revision + 1}`,
          JSON.stringify(pets.map((id) => ({ type: "pet", id, op: "add" }))),
          ctx.platform,
          ctx.appVersion,
          ctx.now,
          ctx.day,
          u.id,
          st.revision + 1
        )
      ], { guard: true });
      [u, st, commerce] = await read2();
    }
    if (ctx.now - u.last_seen_at > LAST_SEEN_EVERY_MS) {
      ctx.execCtx.waitUntil(db.prepare("UPDATE users SET last_seen_at = ?, platform = coalesce(?, platform), app_version = coalesce(?, app_version) WHERE id = ?").bind(ctx.now, ctx.platform, ctx.appVersion, u.id).run());
    }
    return ok(ctx, bootstrapView(u, st, commerce));
  }, { auth: "user" });
  router2.add("DELETE", "/v1/account", async (ctx) => {
    const body = await readJson(ctx.request);
    checkRequestKey(body.requestKey, ctx.now);
    const db = ctx.env.DB, id = ctx.user.id;
    const st = await loadState(db, id);
    await db.batch([
      ...st ? [db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'pre_delete', ?, ?, ?, ?)`).bind(id, st.revision, JSON.stringify(fromServerState(st)), ctx.now, ctx.now + 30 * 24 * 3600 * 1e3)] : [],
      db.prepare("DELETE FROM user_state WHERE user_id = ?").bind(id),
      db.prepare("UPDATE installs SET user_id = NULL WHERE user_id = ?").bind(id),
      db.prepare(`UPDATE users SET status = 'deleted', nickname = NULL, install_id = NULL, deleted_at = ?, updated_at = ? WHERE id = ?`).bind(ctx.now, ctx.now, id),
      db.prepare("DELETE FROM auth.users WHERE id = ?").bind(id)
      // 이메일 · 로그인 수단 · 세션이 같이 지워짐 (Supabase Auth)
    ]);
    return ok(ctx, {});
  }, { auth: "user" });
}

// ../js/engine_v2/rules/saveCheck_v2.js
var SAVE_BUNDLES = ["equipment", "growth", "pets", "tutorial", "ui", "character", "difficulty", "selectedStage"];
var CURRENCIES = ["dark_matter", "shards", "cores", "stones", "stars"];
var obj3 = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var arr2 = (v) => Array.isArray(v) ? v : [];
var clone2 = (v) => JSON.parse(JSON.stringify(v ?? null));
var ints = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
function mergeBundles(prev, b) {
  const s = clone2(prev);
  const eq = obj3(b.equipment);
  s.equipped = obj3(eq.equipped);
  s.owned = arr2(eq.owned);
  s.levels = obj3(eq.levels);
  s.loadouts = obj3(eq.loadouts);
  for (const k of GROWTH_FIELDS) if (k in obj3(b.growth)) s[k] = clone2(b.growth[k]);
  if ("pets" in b) s.pets = clone2(b.pets);
  if ("tutorial" in b) s.tutorial = clone2(b.tutorial);
  for (const k of UI_FIELDS) if (k in obj3(b.ui)) s[k] = clone2(b.ui[k]);
  if ("character" in b) s.character = b.character;
  if ("difficulty" in b) s.difficulty = b.difficulty;
  if ("selectedStage" in b) s.selectedStage = b.selectedStage ?? null;
  return s;
}
function spendTotals(list) {
  const t = {};
  for (const s of arr2(list)) {
    if (!s || typeof s.reason !== "string" || !CURRENCIES.includes(s.currency) || !Number.isFinite(s.amount)) continue;
    const k = `${s.reason}:${s.currency}`;
    t[k] = (t[k] || 0) + s.amount;
  }
  for (const k of Object.keys(t)) if (!t[k]) delete t[k];
  return t;
}
function sameTotals(a, b) {
  const keys = /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((k) => (a[k] || 0) === (b[k] || 0));
}
function petConditionMet(rules, id) {
  const p = petOf(id);
  if (!p || !isPetReleased(id)) return false;
  if (p.stars) return STAGES.filter((s) => isZoneReleased(s.zone)).reduce((n, s) => n + rules.starCount(s.id, "normal"), 0) >= p.stars;
  return !!p.stage && rules.stage(p.stage, "normal").cleared;
}
function checkSave(prev, next) {
  const violations = [], spends2 = [], changes = [];
  const bad = (field, reason, extra = {}) => {
    if (violations.length < 40) violations.push({ field, reason, ...extra });
  };
  const pay2 = (reason, currency, amount, ref2) => {
    if (amount > 0) spends2.push({ reason, currency, amount, ref: ref2 });
  };
  let rules;
  try {
    rules = new RulesState(prev);
  } catch (e) {
    return { ok: false, violations: [{ field: "prev", reason: "shape" }], spends: spends2, totals: {}, wallet: {}, result: null, assignedOptions: {}, changes };
  }
  const prevOwnedRaw = new Set(arr2(prev.owned));
  try {
    const nextChars = arr2(next.unlockedChars);
    for (const id of arr2(prev.unlockedChars)) if (!nextChars.includes(id)) bad("growth.unlockedChars", "removed", { ref: id });
    for (const id of nextChars) {
      if (rules.unlockedChars.includes(id)) continue;
      const ok2 = rosterOf(id) && isCharacterReleased(id) && (id === DEFAULT_CHARACTER || !(id in CHARACTER_ZONE) || rules.characterReached(id));
      if (!ok2) bad("growth.unlockedChars", "not_reached", { ref: id });
      else {
        rules.unlockedChars.push(id);
        changes.push({ type: "character", id, op: "add" });
      }
    }
    rules.tips = new Set(arr2(next.tips).filter((t) => typeof t === "string"));
    rules.syncStarterSets();
    const nextOwned = [...new Set(arr2(next.owned))];
    for (const id of prevOwnedRaw) if (!nextOwned.includes(id)) bad("equipment.owned", "removed", { ref: id });
    const added = nextOwned.filter((id) => !rules.owned.has(id)).sort((a, b) => gradeIndex(rules.gradeOf(a)) - gradeIndex(rules.gradeOf(b)));
    for (const id of added) {
      const p = partById(id);
      if (!p || id === "none") {
        bad("equipment.owned", "unknown_part", { ref: id });
        continue;
      }
      const lock = rules.tierLock(p);
      if (lock) {
        bad("equipment.owned", "tier_locked", { ref: id });
        continue;
      }
      if (isDropOnly(p)) {
        const c = rules.craftCost(id);
        if (!c) {
          bad("equipment.owned", "not_craftable", { ref: id });
          continue;
        }
        pay2("CRAFT", "shards", c.shards, id);
        pay2("CRAFT", "dark_matter", c.dm, id);
      } else {
        pay2("PART_BUY", "dark_matter", partPrice(id) || 0, id);
      }
      rules.owned.add(id);
      rules.ensureGradeOptions(id);
      changes.push({ type: "part", id, op: "add", grade: rules.gradeOf(id) });
    }
    const ownedOk = (id) => id === "none" || rules.owned.has(id);
    for (const [slot, id] of Object.entries(obj3(next.equipped))) {
      if (!SLOTS.includes(slot) || typeof id !== "string" || !ownedOk(id) || id !== "none" && !partById(id)) bad("equipment.equipped", "not_owned", { ref: `${slot}:${id}` });
    }
    for (const [ch, lo] of Object.entries(obj3(next.loadouts))) {
      for (const [slot, id] of Object.entries(obj3(lo))) {
        if (!SLOTS.includes(slot) || typeof id !== "string" || !ownedOk(id) || id !== "none" && characterOfPart(partById(id)) !== ch) {
          bad("equipment.loadouts", "not_owned", { ref: `${ch}.${slot}:${id}` });
        }
      }
    }
    const nextLevels = obj3(next.levels), nextGrades = obj3(next.grades);
    const touched = /* @__PURE__ */ new Set([...Object.keys(nextLevels), ...Object.keys(nextGrades), ...Object.keys(obj3(prev.levels)), ...Object.keys(obj3(prev.grades))]);
    for (const id of touched) {
      const lvRaw = nextLevels[id], grRaw = nextGrades[id];
      if (lvRaw !== void 0 && !ints(lvRaw, 1, 30)) {
        bad("equipment.levels", "shape", { ref: id });
        continue;
      }
      if (grRaw !== void 0 && !GRADES.some((g) => g.id === grRaw)) {
        bad("growth.grades", "shape", { ref: id });
        continue;
      }
      const floor = gradeIndex(minGradeOf(id) || GRADES[0].id);
      const tIdx = Math.max(gradeIndex(gradeOf(grRaw).id), floor);
      const tLevel = Math.max(lvRaw || 1, gradeOf(GRADES[tIdx].id).startLevel || 1);
      const cIdx0 = gradeIndex(rules.gradeOf(id)), cLevel0 = rules.levelOf(id);
      if (tIdx === cIdx0 && tLevel === cLevel0) continue;
      if (!rules.owned.has(id)) {
        bad("equipment.levels", "not_owned", { ref: id });
        continue;
      }
      if (tIdx < cIdx0) {
        bad("growth.grades", "grade_down", { ref: id });
        continue;
      }
      if (tLevel < cLevel0) {
        bad("equipment.levels", "level_down", { ref: id });
        continue;
      }
      for (let guard = 0; guard < 80; guard++) {
        const cur = rules.levelOf(id), g = gradeIndex(rules.gradeOf(id));
        if (cur < tLevel && cur < rules.partMaxLevel(id)) {
          const cost = rules.upgradeCost(id);
          if (cost == null) {
            bad("equipment.levels", "over_max", { ref: id });
            break;
          }
          pay2("PART_UPGRADE", "dark_matter", cost, id);
          rules.levels[id] = cur + 1;
          continue;
        }
        if (g < tIdx) {
          const c = rules.shardUpgradeCost(id);
          if (!c || cur < c.needLevel) {
            bad("growth.grades", "need_level", { ref: id });
            break;
          }
          pay2("GRADE_UP", "shards", c.shards, id);
          pay2("GRADE_UP", "dark_matter", c.dm, id);
          pay2("GRADE_UP", "stones", c.stones, id);
          rules.grades[id] = c.grade;
          rules.ensureGradeOptions(id);
          continue;
        }
        if (cur < tLevel) bad("equipment.levels", "over_max", { ref: id });
        break;
      }
      changes.push({ type: "part", id, op: "level", from: cLevel0, to: tLevel, grade: rules.gradeOf(id) });
    }
    for (const [sk, lv] of Object.entries(obj3(next.skillLevels))) {
      if (!ints(lv, 1, 30)) {
        bad("growth.skillLevels", "shape", { ref: sk });
        continue;
      }
      const from = rules.skillLevel(sk);
      if (lv < from) {
        bad("growth.skillLevels", "level_down", { ref: sk });
        continue;
      }
      while (rules.skillLevel(sk) < lv) {
        const c = rules.skillUpgradeCost(sk);
        if (!c) {
          bad("growth.skillLevels", "over_max", { ref: sk });
          break;
        }
        pay2("SKILL_UP", "cores", c.cores, sk);
        pay2("SKILL_UP", "dark_matter", c.dm, sk);
        rules.skillLevels[sk] = rules.skillLevel(sk) + 1;
      }
    }
    for (const sk of Object.keys(obj3(prev.skillLevels))) if (!(sk in obj3(next.skillLevels))) bad("growth.skillLevels", "removed", { ref: sk });
    const nm = obj3(next.modules), pmOwned = arr2(obj3(prev.modules).owned);
    for (const id of pmOwned) if (!arr2(nm.owned).includes(id)) bad("growth.modules", "removed", { ref: id });
    for (const id of [...new Set(arr2(nm.owned))]) {
      if (rules.ownsModule(id)) continue;
      if (!MODULES[id]) {
        bad("growth.modules", "unknown", { ref: id });
        continue;
      }
      pay2("MODULE_BUY", "stars", MODULES[id].stars, id);
      rules.modules.owned.push(id);
    }
    for (const [id, lv] of Object.entries(obj3(nm.levels))) {
      if (!ints(lv, 1, 30)) {
        bad("growth.modules", "shape", { ref: id });
        continue;
      }
      if (lv < rules.moduleLevel(id)) {
        bad("growth.modules", "level_down", { ref: id });
        continue;
      }
      while (rules.moduleLevel(id) < lv) {
        const c = rules.moduleUpgradeCost(id);
        if (c == null) {
          bad("growth.modules", "over_max", { ref: id });
          break;
        }
        pay2("MODULE_UP", "dark_matter", c, id);
        rules.modules.levels[id] = rules.moduleLevel(id) + 1;
      }
    }
    const eqm = arr2(nm.equipped);
    const used = eqm.filter(Boolean);
    if (eqm.length > Math.max(rules.moduleSlots(), arr2(obj3(prev.modules).equipped).length) || new Set(used).size !== used.length || used.some((id) => !rules.ownsModule(id))) bad("growth.modules", "equip", {});
    for (const [id, lv] of Object.entries(obj3(next.research))) {
      if (!RESEARCH[id] || !ints(lv, 0, 50)) {
        bad("growth.research", "shape", { ref: id });
        continue;
      }
      if (lv < rules.researchLevel(id)) {
        bad("growth.research", "level_down", { ref: id });
        continue;
      }
      while (rules.researchLevel(id) < lv) {
        const c = rules.researchCost(id);
        if (c == null) {
          bad("growth.research", "over_max", { ref: id });
          break;
        }
        pay2("RESEARCH", "stars", c, id);
        rules.research[id] = rules.researchLevel(id) + 1;
      }
    }
    const pt = obj3(prev.traits), nt = obj3(next.traits);
    for (const ch of Object.keys(pt)) if (arr2(nt[ch]).length < arr2(pt[ch]).length) bad("growth.traits", "removed", { ref: ch });
    for (const [ch, picks] of Object.entries(nt)) {
      if (!Array.isArray(picks) || picks.some((b) => b !== 0 && b !== 1)) {
        bad("growth.traits", "shape", { ref: ch });
        continue;
      }
      const from = arr2(pt[ch]).length;
      if (picks.length <= from) continue;
      if (!isFeatureOn("traitTree") || !TRAITS[ch] || !rules.isCharacterUnlocked(ch)) {
        bad("growth.traits", "locked", { ref: ch });
        continue;
      }
      for (let i = from; i < picks.length; i++) {
        if (TRAIT_TIER_STARS[i] == null) {
          bad("growth.traits", "over_max", { ref: ch });
          break;
        }
        pay2("TRAIT", "stars", TRAIT_TIER_STARS[i], `${ch}:${i + 1}`);
      }
    }
    const ns = obj3(next.skins), ps = obj3(prev.skins);
    for (const id of arr2(ps.owned)) if (!arr2(ns.owned).includes(id)) bad("growth.skins", "removed", { ref: id });
    for (const id of [...new Set(arr2(ns.owned))]) {
      if (arr2(ps.owned).includes(id)) continue;
      if (!skinById(id)) {
        bad("growth.skins", "unknown", { ref: id });
        continue;
      }
      pay2("SKIN", "stars", SKIN_STARS, id);
    }
    for (const [ch, id] of Object.entries(obj3(ns.equipped))) {
      if (!arr2(ns.owned).includes(id) || skinCharacterOf(id) !== ch) bad("growth.skins", "equip", { ref: `${ch}:${id}` });
    }
    const pp = obj3(prev.pets), np = obj3(next.pets);
    const pOwned = arr2(pp.owned), nOwned = arr2(np.owned);
    if (!Array.isArray(np.owned) || !Array.isArray(np.earned) || typeof np.levels !== "object" || np.levels === null) bad("pets", "shape", {});
    for (const id of pOwned) if (!nOwned.includes(id)) bad("pets.owned", "removed", { ref: id });
    for (const id of arr2(pp.earned)) if (!arr2(np.earned).includes(id)) bad("pets.earned", "removed", { ref: id });
    for (const id of [...new Set(nOwned)]) {
      if (pOwned.includes(id)) continue;
      if (!PETS[id] || !petConditionMet(rules, id)) bad("pets.owned", "not_earned", { ref: id });
      else changes.push({ type: "pet", id, op: "add" });
    }
    for (const id of arr2(np.earned)) if (!nOwned.includes(id)) bad("pets.earned", "not_owned", { ref: id });
    for (const [id, lv] of Object.entries(obj3(np.levels))) {
      if (!nOwned.includes(id) || !ints(lv, 1, PET_MAX_LEVEL)) {
        bad("pets.levels", "shape", { ref: id });
        continue;
      }
      const from = obj3(pp.levels)[id] || 1;
      if (lv < from) {
        bad("pets.levels", "level_down", { ref: id });
        continue;
      }
      for (let l = from; l < lv; l++) {
        const c = petUpgradeCost(l);
        if (!c) {
          bad("pets.levels", "over_max", { ref: id });
          break;
        }
        pay2("PET_UP", "dark_matter", c.dm, id);
        pay2("PET_UP", "shards", c.shards, id);
      }
    }
    if (np.equipped != null && !nOwned.includes(np.equipped)) bad("pets.equipped", "not_owned", { ref: np.equipped });
    const tp = obj3(prev.tutorial), tn = next.tutorial;
    if (!tn || typeof tn !== "object" || Array.isArray(tn)) bad("tutorial", "shape", {});
    else if (Object.keys(tp).length) {
      if (arr2(tp.done).some((d) => !arr2(tn.done).includes(d))) bad("tutorial.done", "removed", {});
      if (!!tn.rewardClaimed !== !!tp.rewardClaimed) bad("tutorial.rewardClaimed", "reward_via_api", {});
    }
    if (!Array.isArray(next.tips) || next.tips.length > 500 || next.tips.some((t) => typeof t !== "string" || t.length > 60)) bad("ui.tips", "shape", {});
    if (next.supportCharacter != null && !rosterOf(next.supportCharacter)) bad("ui.supportCharacter", "shape", {});
    if (!rosterOf(next.character) || !rules.isCharacterUnlocked(next.character)) bad("character", "locked", { ref: next.character });
    if (typeof next.difficulty !== "string" || !difficultyUnlocked(next.difficulty, rules)) bad("difficulty", "locked", { ref: next.difficulty });
    if (next.selectedStage != null && (typeof next.selectedStage !== "string" || next.selectedStage.length > 24)) bad("selectedStage", "shape", {});
  } catch (e) {
    bad("save", "shape", { detail: String(e && e.message).slice(0, 120) });
  }
  const wallet2 = { dark_matter: 0, shards: 0, cores: 0, stones: 0, stars: 0 };
  for (const s of spends2) wallet2[s.currency] += s.amount;
  const have = {
    dark_matter: prev.dm || 0,
    shards: prev.shards || 0,
    cores: prev.cores || 0,
    stones: prev.stones || 0,
    stars: Math.max(0, (rules ? rules.totalStars() : 0) - (prev.spentStars || 0))
  };
  for (const c of CURRENCIES) if (wallet2[c] > have[c]) bad("wallet", "insufficient", { ref: c, expected: wallet2[c], sent: have[c] });
  const options = rules ? clone2(rules.options) : {};
  const assignedOptions = {};
  for (const [id, list] of Object.entries(options)) {
    if (JSON.stringify(list) !== JSON.stringify(arr2(obj3(next.options)[id]))) assignedOptions[id] = list;
  }
  const result = rules ? { owned: [...rules.owned], options, unlockedChars: [...rules.unlockedChars], charStarRefund: 1 } : null;
  return { ok: violations.length === 0, violations, spends: spends2, totals: spendTotals(spends2), wallet: wallet2, result, assignedOptions, changes };
}

// src/routes/save.js
var MAX_SPENDS = 500;
var COLUMN = { dark_matter: "dark_matter", shards: "shards", cores: "cores", stones: "stones" };
async function acceptedRules(db) {
  const row2 = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'rules.save_check'`).first();
  try {
    return JSON.parse(row2?.value || "{}").acceptClientRules || [1];
  } catch (e) {
    return [1];
  }
}
function checkShape(body) {
  const gd = body.gameData;
  if (!gd || typeof gd !== "object" || Array.isArray(gd)) throw badInput("gameData가 필요합니다", { field: "gameData" });
  const extra = Object.keys(gd).filter((k) => !SAVE_BUNDLES.includes(k));
  if (extra.length) throw badInput("저장으로 바꿀 수 없는 묶음입니다 (재화 · 판 기록 · 파견 · 방치 · 스페셜 · 피로도 · 상점은 각 API로)", { fields: extra });
  const growthExtra = Object.keys(gd.growth || {}).filter((k) => !GROWTH_FIELDS.includes(k));
  const uiExtra = Object.keys(gd.ui || {}).filter((k) => !UI_FIELDS.includes(k));
  if (growthExtra.length || uiExtra.length) throw badInput("묶음 안에 받지 않는 값이 있습니다", { fields: [...growthExtra.map((k) => `growth.${k}`), ...uiExtra.map((k) => `ui.${k}`)] });
  if (!Number.isInteger(body.revision)) throw badInput("revision이 필요합니다", { field: "revision" });
  if (body.spends !== void 0 && (!Array.isArray(body.spends) || body.spends.length > MAX_SPENDS)) throw badInput("spends 모양이 올바르지 않습니다", { field: "spends" });
}
function respondState(ctx, st, extra = {}) {
  return ok(ctx, { revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...extra });
}
function register4(router2) {
  router2.add("PUT", "/v1/save", async (ctx) => {
    const body = await readJson(ctx.request);
    const requestKey = checkRequestKey(body.requestKey, ctx.now);
    checkShape(body);
    const db = ctx.env.DB, uid = ctx.user.id;
    const accept = await acceptedRules(db);
    if (!accept.includes(body.rulesVersion)) throw new ApiError(426, "UPDATE_REQUIRED", "앱을 업데이트해 주세요", { accept });
    const st = await loadState(db, uid);
    if (!st) throw new ApiError(404, "NOT_FOUND", "서버 기록이 없습니다");
    if (body.revision !== st.revision) {
      const done = await db.prepare("SELECT 1 FROM asset_ledger WHERE user_id = ? AND request_key = ?").bind(uid, requestKey).first();
      if (done) return respondState(ctx, st, { assigned: { options: {} }, retried: true });
      throw new ApiError(409, "REVISION_CONFLICT", "다른 곳에서 저장된 기록이 있습니다", { revision: st.revision });
    }
    const prev = fromServerState(st);
    const next = mergeBundles(prev, body.gameData);
    const r = checkSave(prev, next);
    const sent = spendTotals(body.spends);
    if (!sameTotals(sent, r.totals)) r.violations.push({ field: "spends", reason: "spends_mismatch", expected: r.totals, sent });
    if (r.violations.length) {
      const onlyAmount = r.violations.every((v) => v.reason === "spends_mismatch");
      const flag = db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, ref_type, ref_id, created_at, day)
                VALUES (?, 'save.unexplained_change.v1', ?, ?, ?, ?, 'save', ?, ?, ?)`).bind(
        uid,
        onlyAmount ? "신고한 소모와 계산한 비용이 다름" : "비용 · 조건으로 설명되지 않는 저장 변화",
        onlyAmount ? "low" : "high",
        JSON.stringify(r.violations.slice(0, 10)).slice(0, 2e3),
        JSON.stringify(r.totals).slice(0, 1e3),
        requestKey,
        ctx.now,
        ctx.day
      );
      const keep = db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at)
                SELECT ?, 'sync_conflict', ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM save_snapshots WHERE user_id = ? AND reason = 'sync_conflict' AND created_at > ?)`).bind(uid, st.revision, JSON.stringify(body.gameData), ctx.now, ctx.now + 30 * 864e5, uid, ctx.now - 864e5);
      await db.batch([flag, keep]);
      throw new ApiError(409, "SAVE_REJECTED", "저장 변화가 비용과 맞지 않습니다", { violations: r.violations.slice(0, 20), revision: st.revision });
    }
    const eq = { equipped: next.equipped, owned: r.result.owned, levels: next.levels, loadouts: next.loadouts };
    const growth = Object.fromEntries(GROWTH_FIELDS.map((k) => [k, next[k]]).filter(([, v]) => v !== void 0));
    Object.assign(growth, { options: r.result.options, unlockedChars: r.result.unlockedChars, charStarRefund: r.result.charStarRefund });
    const ui = Object.fromEntries(UI_FIELDS.map((k) => [k, next[k]]).filter(([, v]) => v !== void 0));
    const w = r.wallet;
    const kept = {}, keys = applyDevice(kept, body.device, ctx.now);
    const stmts = [db.prepare(`UPDATE user_state SET equipment = ?, growth = ?, pets = ?, tutorial = ?, ui = ?, character_id = ?, difficulty = ?, selected_stage = ?,
                dark_matter = dark_matter - ?, shards = shards - ?, cores = cores - ?, stones = stones - ?, spent_stars = spent_stars + ?,
                ${keys.map((k) => `${k} = ?, `).join("")}revision = revision + 1, client_saved_at = ?, updated_at = ? WHERE user_id = ? AND revision = ?`).bind(
      JSON.stringify(eq),
      JSON.stringify(growth),
      JSON.stringify(next.pets || {}),
      JSON.stringify(next.tutorial || {}),
      JSON.stringify(ui),
      next.character,
      next.difficulty,
      next.selectedStage ?? null,
      w.dark_matter,
      w.shards,
      w.cores,
      w.stones,
      w.stars,
      ...keys.map((k) => JSON.stringify(kept[k])),
      ctx.now,
      ctx.now,
      uid,
      st.revision
    )];
    if (r.spends.length) {
      const delta = Object.fromEntries(Object.entries(COLUMN).filter(([c]) => w[c]).map(([c, col]) => [col, -w[c]]));
      if (w.stars) delta.spent_stars = w.stars;
      const items2 = r.changes.filter((c) => c.type === "part" || c.type === "pet").slice(0, 60);
      stmts.push(db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, items, detail, platform, app_version, created_at, day)
                SELECT ?, ?, 'SAVE_SYNC', 'save_sync', ?, ?, ?, ?, ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(
        uid,
        requestKey,
        JSON.stringify(delta),
        JSON.stringify(items2),
        fitJson({ spends: r.spends.slice(0, 200), totals: r.totals, assigned: Object.keys(r.assignedOptions) }, { totals: r.totals }, 6e4),
        ctx.platform,
        ctx.appVersion,
        ctx.now,
        ctx.day,
        uid,
        st.revision + 1
      ));
    }
    let res;
    try {
      res = await db.batch(stmts, { guard: true });
    } catch (e) {
      if (/CHECK constraint.*(dark_matter|shards|cores|stones)/i.test(String(e.message))) throw new ApiError(409, "INSUFFICIENT_FUNDS", "잔고가 부족합니다");
      throw e;
    }
    if (!res[0].meta || res[0].meta.changes !== 1) throw new ApiError(409, "REVISION_CONFLICT", "다른 곳에서 저장된 기록이 있습니다");
    const after2 = await loadState(db, uid);
    return respondState(ctx, after2, { assigned: { options: r.assignedOptions }, spent: r.totals });
  }, { auth: "user" });
}

// src/lib/battle.js
var DM_CAP = { perKill: 6, bossAllowance: 300, margin: 1.2, killsPerSec: 3, killsExtra: 50 };
var RESULTS = ["win", "lose", "timeout", "quit"];
var int = (v, lo, hi) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo;
var clone3 = (v) => JSON.parse(JSON.stringify(v));
function dmCapOf(stage, kills) {
  const r = stage.reward;
  return Math.round((r.mid + r.final + r.kill * (kills * DM_CAP.perKill + DM_CAP.bossAllowance)) * (1 + PET_DM_CAP) * DM_CAP.margin);
}
function readReport(b) {
  const base = STAGES.find((s) => s.id === b.stageId);
  if (!base || base.special) throw badInput("없는 판입니다", { field: "stageId" });
  if (!DIFFICULTIES.some((d) => d.id === b.difficulty)) throw badInput("난이도가 올바르지 않습니다", { field: "difficulty" });
  if (!RESULTS.includes(b.result)) throw badInput("result는 win · lose · timeout · quit", { field: "result" });
  if (!Number.isFinite(b.clearTimeMs) || b.clearTimeMs < 0 || b.clearTimeMs > 3600 * 1e3) throw badInput("clearTimeMs가 올바르지 않습니다", { field: "clearTimeMs" });
  if (!Array.isArray(b.stars) || b.stars.length !== 3) throw badInput("stars는 [요새, 기지, 시간] 3개", { field: "stars" });
  if (typeof b.character !== "string" || !rosterOf(b.character)) throw badInput("캐릭터가 올바르지 않습니다", { field: "character" });
  const ck = b.coreKills && typeof b.coreKills === "object" ? b.coreKills : {};
  return {
    base,
    diff: b.difficulty,
    result: b.result,
    win: b.result === "win",
    timeMs: Math.floor(b.clearTimeMs),
    stars: b.stars.map(Boolean),
    character: b.character,
    kills: int(b.kills, 0, 1e5),
    claimedDm: int(b.claimedDm, 0, 1e9),
    elites: int(ck.elite, 0, 1e4),
    bosses: int(ck.boss, 0, 100)
  };
}
function settleStage(save2, rep, { rnd = Math.random } = {}) {
  const rules = new RulesState(save2);
  rules.difficulty = rep.diff;
  if (!difficultyUnlocked(rep.diff, rules) || !isUnlockedNormally(rep.base.id, rules)) throw new ApiError(409, "NOT_AVAILABLE", "아직 열리지 않은 판입니다", { stageId: rep.base.id, difficulty: rep.diff });
  if (!rules.isCharacterUnlocked(rep.character)) throw new ApiError(409, "NOT_AVAILABLE", "아직 합류하지 않은 캐릭터입니다", { character: rep.character });
  const stage = stageFor(rep.base, rep.diff);
  const flags = [];
  const sec = rep.timeMs / 1e3;
  if (sec > stage.timeLimit + 30) flags.push({ rule: "stage.clear_time.v1", risk: "low", observed: `${sec}s`, expected: `<= ${stage.timeLimit}s` });
  const stars = [...rep.stars];
  if (stars[2] && !(rep.win && sec <= stage.starTime + 0.5)) {
    stars[2] = false;
    flags.push({ rule: "stage.star_time.v1", risk: "low", observed: `${sec}s`, expected: `<= ${stage.starTime}s` });
  }
  const quit = rep.result === "quit";
  const prev = rules.stage(rep.base.id, rep.diff);
  const firstClear = rep.win && !prev.cleared;
  const { rec, newStars } = quit ? { rec: null, newStars: 0 } : mergeStageRecord(prev, { stars, cleared: rep.win, time: sec });
  if (rec) rules.recordsOf(rep.diff)[rep.base.id] = rec;
  const starBonus = starBonusDm(newStars, rep.diff);
  const kills = Math.min(rep.kills, Math.ceil(sec * DM_CAP.killsPerSec) + DM_CAP.killsExtra);
  const cap = dmCapOf(stage, kills);
  const dm = Math.min(rep.claimedDm, cap);
  if (rep.claimedDm > cap) flags.push({ rule: "battle.dm_cap.v1", risk: rep.claimedDm > cap * 2 ? "high" : "medium", observed: String(rep.claimedDm), expected: `<= ${cap}`, observedValue: rep.claimedDm, thresholdValue: cap });
  const elites = Math.min(rep.elites, kills), bosses = Math.min(rep.bosses, 3);
  const v = quit ? 0 : (elites * CORES.elite + bosses * CORES.boss) * difficultyOf(rep.diff).reward;
  const coresRaw = Math.floor(v) + (rnd() < v % 1 ? 1 : 0);
  const cores = coresRaw ? rules.addCores(coresRaw) : 0;
  const before = { shards: rules.shards || 0, stones: rules.stones || 0 };
  const drop = rep.win ? rules.rollBattleDrop({ character: rep.character, zone: rep.base.zone, difficulty: rep.diff, boss: !!rep.base.boss, firstClear }, rnd) : null;
  const dropDm = drop && drop.dm ? drop.dm : 0;
  const granted = {
    dm,
    starBonus,
    dropDm,
    totalDm: dm + starBonus + dropDm,
    cores,
    shards: (rules.shards || 0) - before.shards,
    stones: (rules.stones || 0) - before.stones,
    drop: drop ? { ...drop } : null
  };
  const next = clone3(save2);
  if (!rec) {
  } else if (rep.diff === "normal") next.stages = { ...next.stages, [rep.base.id]: rec };
  else next.diffStages = { ...next.diffStages || {}, [rep.diff]: { ...(next.diffStages || {})[rep.diff] || {}, [rep.base.id]: rec } };
  next.dm = (next.dm || 0) + granted.totalDm;
  next.cores = rules.cores;
  next.shards = rules.shards;
  next.stones = rules.stones || 0;
  next.owned = [...rules.owned];
  next.grades = clone3(rules.grades);
  next.options = clone3(rules.options);
  const log2 = { stage, kills, cap, stars, sec };
  return { save: next, granted, record: rec, newStars, firstClear, flags, log: log2 };
}

// src/lib/pace.js
var PACE = {
  maxSpeed: 2,
  // 전투 배속 최대 (gameTime.speed)
  minMs: { win: 5e3, other: 1e3 },
  burstMs: 10 * 6e4,
  // 여유: 기기 시계 · 두 기기 동시 플레이
  bankMs: 12 * 36e5,
  // 쉰 시간은 최대 이만큼만 쌓임
  minWinSec: 10,
  // 이보다 빨리 이기면 감사 (migration.js CAPS.minClearSec와 같음, Q-053 임시)
  winsPerDay: 200
  // 하루 이긴 판이 이 수가 되면 감사 (피로도로 나올 수 있는 최대는 100판 안팎)
};
function paceOf(meta, { win, timeMs }, now, linkedAt, day) {
  const from = Math.max(meta.playAt || 0, meta.playAt ? 0 : linkedAt || 0, now - PACE.bankMs);
  const playAt = from + Math.max(timeMs / PACE.maxSpeed, win ? PACE.minMs.win : PACE.minMs.other);
  if (playAt > now + PACE.burstMs) {
    throw new ApiError(429, "RATE_LIMITED", "판 보고가 너무 빠릅니다. 잠시 뒤 다시 보내 주세요", { retryAfter: Math.ceil((playAt - now - PACE.burstMs) / 1e3) });
  }
  const flags = [], next = { ...meta, playAt: Math.round(playAt) };
  if (win) {
    next.winN = (meta.winDay === day ? meta.winN || 0 : 0) + 1;
    next.winDay = day;
    if (timeMs < PACE.minWinSec * 1e3) flags.push({ rule: "stage.clear_time.v1", risk: "medium", observed: `${timeMs / 1e3}s`, expected: `>= ${PACE.minWinSec}s`, observedValue: timeMs / 1e3, thresholdValue: PACE.minWinSec });
    if (next.winN === PACE.winsPerDay) flags.push({ rule: "battle.daily_wins.v1", risk: "high", observed: `${next.winN}판`, expected: `< ${PACE.winsPerDay}판`, observedValue: next.winN, thresholdValue: PACE.winsPerDay });
  }
  return { meta: next, flags };
}
var metaOf = (st) => {
  try {
    return JSON.parse(st.server_meta || "{}") || {};
  } catch (e) {
    return {};
  }
};

// src/routes/battle.js
var MASK = (stars) => stars.reduce((m, s, i) => m | (s ? 1 << i : 0), 0);
function view(ctx, st, extra) {
  return ok(ctx, { revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...extra });
}
async function previous(db, uid, requestKey) {
  return db.prepare("SELECT detail FROM battle_logs WHERE user_id = ? AND request_key = ?").bind(uid, requestKey).first();
}
function register5(router2) {
  router2.add("POST", "/v1/battle/settle", async (ctx) => {
    const body = await readJson(ctx.request, 64 * 1024);
    const requestKey = checkRequestKey(body.requestKey, ctx.now, BATTLE_KEY_PAST_MS);
    const rep = readReport(body);
    const db = ctx.env.DB, uid = ctx.user.id;
    for (let attempt = 0; attempt < 2; attempt++) {
      const done = await previous(db, uid, requestKey);
      const st = await loadState(db, uid);
      if (!st) throw new ApiError(404, "NOT_FOUND", "서버 기록이 없습니다");
      if (done) {
        const d = JSON.parse(done.detail || "{}");
        return view(ctx, st, { granted: d.granted, stage: d.stage, flags: d.flags || [], retried: true });
      }
      const pace = paceOf(metaOf(st), rep, ctx.now, ctx.user.created_at, ctx.day);
      const r = settleStage(fromServerState(st), rep);
      r.flags.push(...pace.flags);
      applyDevice(r.save, body.device, ctx.now);
      const stageView = { id: rep.base.id, difficulty: rep.diff, record: r.record, newStars: r.newStars, firstClear: r.firstClear };
      const flagRules = r.flags.map((f) => f.rule);
      const g = r.granted;
      const delta = Object.fromEntries(Object.entries({ dark_matter: g.totalDm, cores: g.cores, shards: g.shards, stones: g.stones, star_count: r.newStars }).filter(([, v]) => v));
      const items2 = g.drop && g.drop.id ? [{ type: "part", id: g.drop.id, grade: g.drop.grade, op: g.drop.type === "refund" ? "refund" : "add" }] : [];
      const detail = { granted: g, stage: stageView, flags: flagRules, cap: r.log.cap };
      const ns = toServerState(r.save);
      const prog = progressOfSave(r.save);
      const stmts = [
        replaceState(db, uid, ns, ctx.now, st.revision, pace.meta),
        // 기록은 상태가 실제로 바뀌었을 때만 (위 UPDATE가 revision을 올렸는지로)
        db.prepare(`INSERT INTO battle_logs (user_id, request_key, mode, stage_id, difficulty, character_id, result, clear_time_ms, kill_count, stars_mask, new_stars,
                        detail, claimed_dm, granted_dm, currency_delta, items, balances_after, suspicious, platform, app_version, created_at, day)
                    SELECT ?, ?, 'stage', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(
          uid,
          requestKey,
          rep.base.id,
          rep.diff,
          rep.character,
          rep.result,
          rep.timeMs,
          r.log.kills,
          MASK(r.log.stars),
          r.newStars,
          fitJson({ ...detail, report: body.detail && typeof body.detail === "object" ? body.detail : void 0 }, detail, 8e3),
          rep.claimedDm,
          g.dm,
          JSON.stringify(delta),
          JSON.stringify(items2),
          JSON.stringify({ dark_matter: ns.dark_matter, cores: ns.cores, shards: ns.shards, stones: ns.stones }),
          r.flags.some((f) => f.risk !== "low") ? 1 : 0,
          ctx.platform,
          ctx.appVersion,
          ctx.now,
          ctx.day,
          uid,
          st.revision + 1
        ),
        db.prepare("UPDATE users SET progress_rank = ?, progress_label = ?, updated_at = ? WHERE id = ? AND progress_rank < ?").bind(prog.rank, prog.label, ctx.now, uid, prog.rank),
        ...r.flags.map((f) => db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
                    SELECT ?, ?, ?, ?, ?, ?, ?, ?, 'battle', ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(
          uid,
          f.rule,
          f.rule === "battle.dm_cap.v1" ? "판 최대 DM을 넘는 보고" : "판 기록 조건과 다른 보고",
          f.risk,
          f.observed,
          f.expected,
          f.observedValue ?? null,
          f.thresholdValue ?? null,
          requestKey,
          ctx.now,
          ctx.day,
          uid,
          st.revision + 1
        ))
      ];
      let res;
      try {
        res = await db.batch(stmts, { guard: true });
      } catch (e) {
        if (/UNIQUE/i.test(String(e.message))) continue;
        throw e;
      }
      if (res[0].meta && res[0].meta.changes === 1) {
        const after2 = await loadState(db, uid);
        return view(ctx, after2, { granted: g, stage: stageView, flags: flagRules });
      }
    }
    throw new ApiError(409, "REVISION_CONFLICT", "잠시 뒤 다시 시도해 주세요");
  }, { auth: "user" });
}

// ../js/engine_v2/tower_v2.js
var TOWER = {
  unlockStage: "1-B",
  grow: 0.06,
  growLate: 0.03,
  lateFrom: 50,
  mutatorEvery: 5,
  bossEvery: 10,
  ref: { floor: "1-5", boss: "1-B" },
  eliteUp: 4e-3,
  eliteMax: 0.4
  // 층마다 엘리트 비율 +0.4%p (최대 40%)
};
var isBossFloor = (floor) => floor % TOWER.bossEvery === 0;
function towerReward(floor) {
  return {
    dm: 800 + 120 * floor,
    cores: floor % 5 === 0 ? 2 + Math.floor(floor / 10) : 0,
    shards: isBossFloor(floor) ? 8 : 0,
    stones: isBossFloor(floor) ? 2 + Math.floor(floor / 30) : 0
  };
}

// src/lib/rewards.js
var SPECIAL_KILL_MAX = Math.max(...STAGES.map((s) => s.reward.kill)) * Math.max(...DIFFICULTIES.map((d) => d.reward));
var clone4 = (v) => JSON.parse(JSON.stringify(v ?? null));
var int2 = (v, lo, hi) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo;
var notAvailable2 = (message, extra) => new ApiError(409, "NOT_AVAILABLE", message, extra);
function writeBack(next, rules, dmDelta = 0) {
  next.dm = (next.dm || 0) + dmDelta;
  next.cores = rules.cores;
  next.shards = rules.shards;
  next.stones = rules.stones || 0;
  next.owned = [...rules.owned];
  next.grades = clone4(rules.grades);
  next.options = clone4(rules.options);
  next.dispatch = clone4(rules.dispatch);
  return next;
}
function dispatchStart(save2, body, now) {
  const rules = new RulesState(save2);
  if (typeof body.character !== "string" || !Number.isInteger(body.zone)) throw badInput("character · zone이 필요합니다");
  const r = rules.startDispatch(body.character, body.zone, now);
  if (!r.success) throw notAvailable2(r.reason);
  const next = writeBack(clone4(save2), rules);
  if (r.supportCleared) {
    next.supportCharacter = null;
    next.supportRandom = false;
  }
  return { save: next, result: { dispatch: next.dispatch, supportCleared: !!r.supportCleared }, delta: {}, items: [] };
}
function dispatchCollect(save2, body, now) {
  const rules = new RulesState(save2);
  if (!Number.isInteger(body.index)) throw badInput("index가 필요합니다");
  const before = { cores: rules.cores, shards: rules.shards };
  const r = rules.collectDispatch(body.index, now);
  if (!r.success) throw notAvailable2(r.reason);
  const next = writeBack(clone4(save2), rules, r.dm);
  const granted = {
    dm: r.dm,
    shards: rules.shards - before.shards,
    cores: rules.cores - before.cores,
    character: r.character,
    zone: r.zone,
    loot: r.loot || 0
  };
  return {
    save: next,
    result: { granted, dispatch: next.dispatch },
    delta: { dark_matter: granted.dm, shards: granted.shards, cores: granted.cores },
    items: []
  };
}
function petOfflineBonus(save2) {
  const pets = save2.pets || {};
  const id = pets.equipped;
  const p = id && petOf(id);
  if (!p || p.effect !== "offlineDm" || !isPetReleased(id) || !(pets.earned || []).includes(id)) return 0;
  return Math.min(0.25, petValue(id, (pets.levels || {})[id] || 1));
}
function offlineClaim(save2, body, now, meta, { linkedAt = 0, passUntil = 0, adFree = false, allowUnverifiedAd = false } = {}) {
  const pool = body.pool && typeof body.pool === "object" ? body.pool : null;
  if (!pool) throw badInput("pool이 필요합니다", { field: "pool" });
  const rules = new RulesState(save2);
  if (!rules.stage("1-1", "normal").cleared) throw notAvailable2("방치 보상이 아직 열리지 않았습니다");
  const flags = [];
  const best = bestOfflineStage(rules);
  const claimedRate = offlineRate(pool.stageId, pool.difficulty);
  const rate = rules.stage(pool.stageId, pool.difficulty).cleared ? Math.min(claimedRate, best ? best.ratePerHour : 0) : best ? best.ratePerHour : 0;
  const capMs = (passUntil > now ? 12 : 8) * OFFLINE_HOUR_MS;
  const since = Math.max(0, now - (meta.offlineClaimAt || linkedAt || 0));
  const reported = int2(pool.elapsedMs, 0, 24 * OFFLINE_HOUR_MS);
  const elapsedMs = Math.min(reported, since, capMs);
  if (reported > since + 6e4) flags.push({ rule: "offline.elapsed.v1", risk: reported > since * 2 + OFFLINE_HOUR_MS ? "medium" : "low", observed: `${reported}ms`, expected: `<= ${since}ms` });
  if (elapsedMs < OFFLINE_MIN_MS) throw notAvailable2("받을 방치 보상이 없습니다 (10분 미만)", { elapsedMs, since });
  const dmBonus = Math.min(Number(pool.dmBonus) || 0, petOfflineBonus(save2));
  const base = offlineDm({ ratePerHour: rate, elapsedMs, dmBonus });
  const day = kstDayKey(now);
  const adCount = meta.adDay === day ? meta.adCount || 0 : 0;
  if (body.double && !adFree && !allowUnverifiedAd) throw notAvailable2("광고 준비 중입니다");
  const double = !!body.double && adCount < AD_LIMITS.idle_double;
  if (body.double && !double) throw new ApiError(409, "LIMIT_REACHED", "오늘 광고 2배 횟수를 다 썼어요");
  const dm = base * (double ? 2 : 1);
  const next = clone4(save2);
  next.dm = (next.dm || 0) + dm;
  const nextMeta = { ...meta, offlineClaimAt: now, ...double ? { adDay: day, adCount: adCount + 1 } : {} };
  return {
    save: next,
    meta: nextMeta,
    flags,
    result: { granted: { dm, base, multiplier: double ? 2 : 1, elapsedMs, ratePerHour: rate, capMs, ad: double ? adFree ? "entitlement" : "unverified" : null } },
    delta: { dark_matter: dm },
    items: []
  };
}
var TUTORIAL_REWARD_DM = 200;
function tutorialReward(save2) {
  const t = save2.tutorial || {};
  if (t.status !== "complete") throw notAvailable2("첫 성장 안내를 끝내야 받을 수 있습니다");
  if (t.rewardClaimed) throw notAvailable2("이미 받은 보상입니다");
  const next = clone4(save2);
  next.tutorial = { ...t, rewardClaimed: true };
  next.dm = (next.dm || 0) + TUTORIAL_REWARD_DM;
  return { save: next, result: { granted: { dm: TUTORIAL_REWARD_DM } }, delta: { dark_matter: TUTORIAL_REWARD_DM }, items: [] };
}
var SPECIAL_MODES = ["boss", "tower", "smash"];
function readSpecialReport(b) {
  if (!SPECIAL_MODES.includes(b.mode)) throw badInput("mode는 boss · tower · smash", { field: "mode" });
  if (!["win", "lose", "timeout", "quit"].includes(b.result)) throw badInput("result가 올바르지 않습니다", { field: "result" });
  return {
    mode: b.mode,
    step: int2(b.step, 0, 1e3),
    score: int2(b.score, 0, 1e9),
    win: b.result === "win",
    result: b.result,
    timeMs: int2(b.clearTimeMs, 0, 3600 * 1e3),
    kills: int2(b.kills, 0, 1e5),
    claimedDm: int2(b.claimedDm, 0, 1e9),
    character: b.character
  };
}
function specialSettle(save2, rep, now, at = now) {
  const rules = new RulesState(save2);
  const sp = {
    dayKey: null,
    used: { boss: 0, smash: 0 },
    bossBest: 0,
    smashBest: { week: null, score: 0 },
    lastSeenAt: 0,
    tower: { best: 0, week: null, weekBest: 0 },
    ...clone4(save2.special || {})
  };
  sp.used = { boss: 0, smash: 0, ...sp.used || {} };
  sp.tower = { best: 0, week: null, weekBest: 0, ...sp.tower || {} };
  sp.smashBest = { week: null, score: 0, ...sp.smashBest || {} };
  if (!isCharacterReleased(rules.character) || !rules.isReady()) throw notAvailable2("출격할 수 없는 캐릭터입니다");
  const when2 = kstDayKey(at) >= (sp.dayKey || "") ? at : now;
  const flags = [];
  let granted = { dm: 0, cores: 0, shards: 0, stones: 0 }, special;
  if (rep.mode === "tower") {
    if (!rules.stage(TOWER.unlockStage, "normal").cleared) throw notAvailable2(`노말 ${TOWER.unlockStage}를 깨면 열립니다`);
    const floor = sp.tower.best + 1;
    if (rep.step !== floor) throw notAvailable2(`지금 도전할 층은 ${floor}층입니다`, { floor });
    if (rep.win) {
      const week = [kstWeekKey(when2), sp.tower.week || ""].sort()[1];
      if (sp.tower.week !== week) {
        sp.tower.week = week;
        sp.tower.weekBest = 0;
      }
      sp.tower.weekBest = Math.max(sp.tower.weekBest, floor);
      const r = towerReward(floor);
      sp.tower.best = floor;
      granted = { dm: r.dm, cores: r.cores, shards: r.shards, stones: r.stones };
    }
    special = { mode: "tower", floor, victory: rep.win, first: rep.win, best: sp.tower.best, weekBest: sp.tower.weekBest };
  } else {
    if (!rules.stage(SPECIAL.unlockStage, "normal").cleared) throw notAvailable2(`노말 ${SPECIAL.unlockStage}를 깨면 열립니다`);
    const day = kstDayKey(when2);
    if (sp.dayKey !== day) {
      sp.dayKey = day;
      sp.used = { boss: 0, smash: 0 };
    }
    if ((sp.used[rep.mode] || 0) >= SPECIAL.daily[rep.mode]) throw new ApiError(409, "LIMIT_REACHED", "오늘 횟수를 다 썼어요 (한국 시간 0시에 다시 채워짐)");
    sp.used[rep.mode] = (sp.used[rep.mode] || 0) + 1;
    if (rep.mode === "boss") {
      const step2 = Math.min(SPECIAL.boss.steps, (sp.bossBest || 0) + 1);
      if (rep.step !== step2) throw notAvailable2(`지금 도전할 단계는 ${step2}단계입니다`, { step: step2 });
      if (rep.win) {
        const r = bossReward(step2);
        const first = step2 > (sp.bossBest || 0);
        sp.bossBest = Math.max(sp.bossBest || 0, step2);
        granted = { dm: r.dm, cores: r.cores, shards: first ? r.shards : 0, stones: r.stones };
      }
      special = { mode: "boss", step: step2, victory: rep.win };
    } else {
      const quit = rep.result === "quit";
      const grade2 = quit ? null : smashGrade(rep.score);
      const r = quit ? { dm: 0, shards: 0 } : SPECIAL.smash.reward[grade2];
      const week = [kstWeekKey(when2), sp.smashBest.week || ""].sort()[1];
      const best = sp.smashBest.week === week ? sp.smashBest.score : 0;
      if (!quit && rep.score > best) sp.smashBest = { week, score: rep.score };
      granted = { dm: r.dm, cores: 0, shards: r.shards, stones: 0 };
      special = { mode: "smash", score: rep.score, grade: grade2, newBest: !quit && rep.score > best };
    }
  }
  sp.lastSeenAt = Math.max(sp.lastSeenAt || 0, now);
  const battleDm = Math.min(rep.claimedDm, dmCapOf({ reward: { kill: SPECIAL_KILL_MAX, mid: 0, final: 0 } }, Math.min(rep.kills, Math.ceil(rep.timeMs / 1e3) * 3 + 50)));
  if (rep.claimedDm > battleDm) flags.push({ rule: "battle.dm_cap.v1", risk: "medium", observed: String(rep.claimedDm), expected: `<= ${battleDm}`, observedValue: rep.claimedDm, thresholdValue: battleDm });
  const next = clone4(save2);
  next.special = sp;
  next.dm = (next.dm || 0) + granted.dm + battleDm;
  next.cores = (next.cores || 0) + granted.cores;
  next.shards = (next.shards || 0) + granted.shards;
  next.stones = (next.stones || 0) + granted.stones;
  const total = { ...granted, battleDm, totalDm: granted.dm + battleDm };
  return {
    save: next,
    flags,
    special,
    granted: total,
    delta: { dark_matter: total.totalDm, cores: granted.cores, shards: granted.shards, stones: granted.stones }
  };
}
function staminaBuy(save2, body, now, meta) {
  const rules = new RulesState(save2);
  if (!rules.stage(STAMINA.unlockStage, "normal").cleared) throw notAvailable2("아직 피로도가 없습니다");
  const day = kstDayKey(now);
  const n = meta.stamDay === day ? meta.stamCount || 0 : 0;
  const best = bestOfflineStage(rules);
  const price = buyPrice({ seen: now, buy: { day, n } }, now, best ? best.ratePerHour : offlineRate("1-1", "normal"));
  if (price === null) throw new ApiError(409, "LIMIT_REACHED", "오늘 DM 충전을 다 썼어요 (한국 시간 0시에 다시 채워짐)", { buy: { day, n } });
  if (body.price !== price) throw notAvailable2("충전 값이 바뀌었어요. 다시 확인해 주세요", { buy: { day, n }, price });
  if ((save2.dm || 0) < price) throw new ApiError(409, "INSUFFICIENT_FUNDS", "DM이 모자랍니다", { price });
  const next = clone4(save2);
  next.dm -= price;
  return { save: next, meta: { ...meta, stamDay: day, stamCount: n + 1 }, result: { price, buy: { day, n: n + 1 } }, delta: { dark_matter: -price }, items: [] };
}

// src/routes/rewards.js
var after = (uid, rev) => [uid, rev];
var WHEN = "WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?";
function auditStmts(db, ctx, uid, rev, requestKey, refType, flags) {
  return flags.map((f) => db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
        SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${WHEN}`).bind(
    uid,
    f.rule,
    "보고 값이 서버 계산을 넘음",
    f.risk,
    f.observed,
    f.expected,
    f.observedValue ?? null,
    f.thresholdValue ?? null,
    refType,
    requestKey,
    ctx.now,
    ctx.day,
    ...after(uid, rev)
  ));
}
async function run(ctx, { action, requestKey, compute, log: log2 = "ledger", previous: previous2, load: load2, view: view2 }) {
  const db = ctx.env.DB, uid = ctx.user.id;
  for (let attempt = 0; attempt < 2; attempt++) {
    const done = previous2 ? await previous2(db, uid, requestKey) : await db.prepare("SELECT detail FROM asset_ledger WHERE user_id = ? AND request_key = ?").bind(uid, requestKey).first();
    const st = await loadState(db, uid);
    if (!st) throw new ApiError(404, "NOT_FOUND", "서버 기록이 없습니다");
    if (done) return ok(ctx, { ...JSON.parse(done.detail || "{}").result || {}, retried: true, revision: st.revision, wallet: walletOf(st), save: fromServerState(st), ...view2 ? await view2() : {} });
    const r = compute(fromServerState(st), metaOf(st), st, ctx.user, load2 ? await load2() : null);
    const ns = toServerState(r.save);
    const rev = st.revision + 1;
    const detail = JSON.stringify({ result: r.result, flags: (r.flags || []).map((f) => f.rule) });
    const stmts = [replaceState(db, uid, ns, ctx.now, st.revision, r.meta || null)];
    if (log2 === "ledger") {
      stmts.push(db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, is_paid, ref_type, ref_id, currency_delta, items, detail, balances_after, platform, app_version, created_at, day)
                SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${WHEN}`).bind(
        uid,
        requestKey,
        action,
        r.ledger?.source || "server",
        r.ledger?.isPaid || 0,
        r.ledger?.refType || null,
        r.ledger?.refId || null,
        JSON.stringify(Object.fromEntries(Object.entries(r.delta || {}).filter(([, v]) => v))),
        JSON.stringify(r.items || []),
        detail,
        JSON.stringify({ dark_matter: ns.dark_matter, shards: ns.shards, cores: ns.cores, stones: ns.stones }),
        ctx.platform,
        ctx.appVersion,
        ctx.now,
        ctx.day,
        ...after(uid, rev)
      ));
    } else {
      stmts.push(log2(db, uid, rev, r, detail, ns, ctx, requestKey));
    }
    if (r.extra) stmts.push(...r.extra(rev));
    stmts.push(...auditStmts(db, ctx, uid, rev, requestKey, action.toLowerCase(), r.flags || []));
    let res;
    try {
      res = await db.batch(stmts, { guard: true });
    } catch (e) {
      if (/UNIQUE/i.test(String(e.message))) continue;
      throw e;
    }
    if (res[0].meta && res[0].meta.changes === 1) {
      const now = await loadState(db, uid);
      return ok(ctx, { ...r.result, revision: now.revision, wallet: walletOf(now), save: fromServerState(now), ...view2 ? await view2() : {} });
    }
  }
  throw new ApiError(409, "REVISION_CONFLICT", "잠시 뒤 다시 시도해 주세요");
}
function register6(router2) {
  const post = (path, action, compute, opts = {}, pastMs = void 0) => router2.add("POST", path, async (ctx) => {
    const body = await readJson(ctx.request, 16 * 1024);
    const requestKey = checkRequestKey(body.requestKey, ctx.now, pastMs);
    return run(ctx, { action, requestKey, compute: (save2, meta, st, user) => compute(save2, body, ctx, meta, user), ...opts(body, ctx) });
  }, { auth: "user" });
  const none = () => ({});
  post("/v1/dispatch/start", "DISPATCH_START", (save2, body, ctx) => dispatchStart(save2, body, ctx.now), none);
  post("/v1/dispatch/collect", "DISPATCH_COLLECT", (save2, body, ctx) => dispatchCollect(save2, body, ctx.now), none);
  post("/v1/offline/claim", "OFFLINE", (save2, body, ctx, meta, user) => offlineClaim(save2, body, ctx.now, meta, {
    linkedAt: user.created_at || 0,
    passUntil: user.pass_until || 0,
    adFree: !!user.has_no_ads || (user.pass_until || 0) > ctx.now,
    allowUnverifiedAd: ctx.env.ENVIRONMENT === "dev"
  }), none);
  post("/v1/stamina/buy", "STAMINA_BUY", (save2, body, ctx, meta) => staminaBuy(save2, body, ctx.now, meta), none);
  post("/v1/tutorial/reward", "TUTORIAL", (save2) => tutorialReward(save2), none);
  post("/v1/special/settle", "BATTLE_SPECIAL", (save2, body, ctx, meta, user) => {
    const rep = readSpecialReport(body);
    const pace = paceOf(meta, rep, ctx.now, user.created_at, ctx.day);
    const r = specialSettle(save2, rep, ctx.now, Math.min(ctx.now, uuidv7Time(body.requestKey)));
    applyDevice(r.save, body.device, ctx.now);
    return { save: r.save, meta: pace.meta, flags: [...r.flags, ...pace.flags], result: { granted: r.granted, special: r.special }, delta: r.delta, items: [], rep };
  }, () => ({
    previous: (db, uid, key) => db.prepare("SELECT detail FROM battle_logs WHERE user_id = ? AND request_key = ?").bind(uid, key).first(),
    log: (db, uid, rev, r, detail, ns, ctx, requestKey) => db.prepare(`INSERT INTO battle_logs (user_id, request_key, mode, step, score, character_id, result, clear_time_ms, kill_count,
                detail, claimed_dm, granted_dm, currency_delta, balances_after, suspicious, platform, app_version, created_at, day)
            SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${WHEN}`).bind(
      uid,
      requestKey,
      r.rep.mode,
      r.result.special.step ?? r.result.special.floor ?? null,
      r.rep.mode === "smash" ? r.rep.score : null,
      ns.character_id,
      r.rep.result,
      r.rep.timeMs,
      r.rep.kills,
      detail,
      r.rep.claimedDm,
      r.result.granted.battleDm,
      JSON.stringify(Object.fromEntries(Object.entries(r.delta).filter(([, v]) => v))),
      JSON.stringify({ dark_matter: ns.dark_matter, shards: ns.shards, cores: ns.cores, stones: ns.stones }),
      (r.flags || []).length ? 1 : 0,
      ctx.platform,
      ctx.appVersion,
      ctx.now,
      ctx.day,
      ...after(uid, rev)
    )
  }), BATTLE_KEY_PAST_MS);
}

// src/routes/shop.js
var ORDER = /^mock-[\w-]{8,64}$/;
function register7(router2) {
  router2.add("GET", "/v1/shop/products", async (ctx) => {
    const { results } = await ctx.env.DB.prepare('SELECT id, name, type, price_krw AS "priceKRW" FROM products WHERE is_active = 1 ORDER BY sort_order').all();
    return ok(ctx, { products: results, commerce: await loadCommerce(ctx.env.DB, ctx.user.id, ctx.env, ctx.now) });
  }, { auth: "user" });
  router2.add("GET", "/v1/iap/restore", async (ctx) => ok(ctx, { commerce: await loadCommerce(ctx.env.DB, ctx.user.id, ctx.env, ctx.now) }), { auth: "user" });
  router2.add("POST", "/v1/iap/play/verify", async () => {
    throw new ApiError(409, "NOT_AVAILABLE", "결제 준비 중입니다");
  }, { auth: "user" });
  router2.add("POST", "/v1/iap/mock/verify", async (ctx) => {
    if (!mockIapOn(ctx.env)) throw new ApiError(409, "NOT_AVAILABLE", "결제 준비 중입니다");
    const body = await readJson(ctx.request, 4096);
    const requestKey = checkRequestKey(body.requestKey, ctx.now);
    const product = productOf(body.productId);
    if (!product) throw badInput("없는 상품입니다", { field: "productId" });
    if (typeof body.orderId !== "string" || !ORDER.test(body.orderId)) throw badInput("orderId가 올바르지 않습니다", { field: "orderId" });
    const db = ctx.env.DB, uid = ctx.user.id;
    const view2 = async () => ({ commerce: await loadCommerce(db, uid, ctx.env, ctx.now) });
    const had = await db.prepare(`SELECT user_id, product_id, status FROM purchases WHERE store = 'mock' AND order_id = ?`).bind(body.orderId).first();
    if (had) {
      if (had.user_id !== uid || had.product_id !== product.id) throw new ApiError(422, "PURCHASE_INVALID", "주문이 일치하지 않습니다");
      const st = await loadState(db, uid);
      return ok(ctx, {
        purchase: { productId: product.id, orderId: body.orderId, status: had.status },
        granted: { dm: 0, shards: 0, pet: null },
        retried: true,
        revision: st.revision,
        wallet: walletOf(st),
        save: fromServerState(st),
        ...await view2()
      });
    }
    const row2 = await db.prepare("SELECT price_krw, is_active FROM products WHERE id = ?").bind(product.id).first();
    if (!row2 || !row2.is_active) throw new ApiError(409, "NOT_AVAILABLE", "지금은 판매하지 않는 상품입니다");
    return run(ctx, {
      action: "IAP_GRANT",
      requestKey,
      view: view2,
      load: () => loadPurchases(db, uid),
      compute: (save2, meta, st, user, owned) => {
        assertBuyable(product, commerceOf(owned, ctx.env, ctx.now), save2, ctx.now);
        const g = grantPurchase(save2, product);
        return {
          ...g,
          ledger: { source: "store", isPaid: 1, refType: "purchase", refId: body.orderId },
          result: { purchase: { productId: product.id, orderId: body.orderId, status: "fulfilled" }, granted: g.granted },
          extra: (rev) => [
            db.prepare(`INSERT INTO purchases (user_id, platform, store, product_id, order_id, amount_krw, status, is_test, request_key, verified_at, fulfilled_at, fulfill_attempts, created_at, updated_at, day)
                            SELECT ?, ?, 'mock', ?, ?, ?, 'fulfilled', 1, ?, ?, ?, 1, ?, ?, ? ${WHEN}`).bind(
              uid,
              ctx.platform || "web",
              product.id,
              body.orderId,
              row2.price_krw,
              requestKey,
              ctx.now,
              ctx.now,
              ctx.now,
              ctx.now,
              ctx.day,
              uid,
              rev
            ),
            // 시험 결제는 매출 합계(paid_total_krw · purchase_count)에 넣지 않음 — 권한 칸만
            ...product.id === "remove_ads_forever" || product.type === "pass" ? [
              db.prepare(`UPDATE users SET has_no_ads = greatest(has_no_ads, ?), pass_until = coalesce(?, pass_until), updated_at = ? WHERE id = ? AND (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(product.id === "remove_ads_forever" ? 1 : 0, product.type === "pass" ? ctx.now + PASS_HOURS * 36e5 : null, ctx.now, uid, uid, rev)
            ] : []
          ]
        };
      }
    });
  }, { auth: "user" });
  router2.add("POST", "/v1/pass/claim", async (ctx) => {
    const body = await readJson(ctx.request, 4096);
    const requestKey = checkRequestKey(body.requestKey, ctx.now);
    const db = ctx.env.DB, uid = ctx.user.id;
    return run(ctx, {
      action: "PASS_DAILY",
      requestKey,
      view: async () => ({ commerce: await loadCommerce(db, uid, ctx.env, ctx.now) }),
      load: () => loadPurchases(db, uid),
      compute: (save2, meta, st, user, owned) => {
        const r = claimPass(save2, commerceOf(owned, ctx.env, ctx.now), ctx.now);
        return {
          save: r.save,
          delta: r.delta,
          items: r.items,
          ledger: { source: "server", isPaid: 1, refType: "pass", refId: String(r.purchaseId) },
          result: { granted: r.granted, claimCount: r.claimCount, petState: r.petState },
          extra: (rev) => [db.prepare(`INSERT INTO pass_claims (user_id, day, purchase_id, claimed_at) SELECT ?, ?, ?, ? ${WHEN}`).bind(uid, r.day, r.purchaseId, ctx.now, uid, rev)]
        };
      }
    });
  }, { auth: "user" });
}

// src/lib/logs.js
var SAMPLES_PER_DAY = 5;
var cut = (v, n) => v == null ? null : String(v).slice(0, n);
var normal = (s) => String(s || "").replace(/https?:\/\/\S+/g, "<url>").replace(/[0-9a-f]{8}-[0-9a-f-]{20,}/gi, "<id>").replace(/\d+/g, "#").slice(0, 200);
var place = (s) => (/([\w.-]+\.m?js)/.exec(String(s || "")) || [])[1] || "";
var fingerprintOf = (e) => sha256Hex([e.source, e.code, normal(e.message), place(e.at) || place(e.stack)].join("|")).then((h) => h.slice(0, 32));
function cleanError(e, source = "client") {
  if (!e || typeof e !== "object") return null;
  const message = cut(e.message, 300);
  if (!message) return null;
  return {
    source,
    code: /^[A-Z][A-Z0-9_]{1,39}$/.test(e.code || "") ? e.code : e.fatal ? "CLIENT_FATAL" : "CLIENT_ERROR",
    message,
    stack: cut(e.stack, 1500),
    at: cut(e.at, 200),
    fatal: !!e.fatal,
    count: Math.max(1, Math.min(1e3, Math.floor(Number(e.count)) || 1)),
    screen: cut(e.screen, 40),
    where: cut(e.where, 40),
    endpoint: cut(e.endpoint, 80),
    requestId: cut(e.requestId, 80)
  };
}
async function errorStmts(db, ctx, e, who) {
  const fp = e.fp || await fingerprintOf(e);
  const inst = who.installId || "server";
  return [
    // 처음 보는 기기면 영향 수 +1 (아래에서 기기를 넣기 전에 셈). 해결로 표시한 묶음이 다시 나면 '확인 필요'로
    db.prepare(`INSERT INTO error_groups (fingerprint, source, code, title, severity, is_fatal, event_count, affected_count, last_platform, last_version, first_seen_at, last_seen_at)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1, ?8, ?9, ?10, ?10)
            ON CONFLICT(fingerprint) DO UPDATE SET event_count = error_groups.event_count + excluded.event_count,
                affected_count = error_groups.affected_count + CASE WHEN EXISTS (SELECT 1 FROM error_group_installs i WHERE i.group_id = error_groups.id AND i.install_id = ?11) THEN 0 ELSE 1 END,
                is_fatal = greatest(error_groups.is_fatal, excluded.is_fatal), severity = CASE WHEN excluded.is_fatal = 1 AND error_groups.is_fatal = 0 THEN 'high' ELSE error_groups.severity END,
                status = CASE WHEN error_groups.status = 'resolved' THEN 'new' ELSE error_groups.status END,
                last_platform = coalesce(excluded.last_platform, error_groups.last_platform), last_version = coalesce(excluded.last_version, error_groups.last_version), last_seen_at = excluded.last_seen_at`).bind(fp, e.source, e.code, cut(e.message, 120), e.fatal ? "high" : "medium", e.fatal ? 1 : 0, e.count, ctx.platform, ctx.appVersion, ctx.now, inst),
    db.prepare("INSERT INTO error_group_installs (group_id, install_id, first_at) SELECT id, ?, ? FROM error_groups WHERE fingerprint = ? ON CONFLICT DO NOTHING").bind(inst, ctx.now, fp),
    db.prepare(`INSERT INTO error_events (group_id, install_id, user_id, session_id, platform, app_version, device, request_id, endpoint, message, stack, context, created_at, day)
            SELECT g.id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM error_groups g
             WHERE g.fingerprint = ? AND (SELECT count(*) FROM error_events x WHERE x.group_id = g.id AND x.day = ?) < ${SAMPLES_PER_DAY}`).bind(
      who.installId,
      who.userId || null,
      cut(who.sessionId, 64),
      ctx.platform,
      ctx.appVersion,
      cut(who.device, 160),
      e.requestId,
      e.endpoint,
      e.message,
      e.stack,
      JSON.stringify({ at: e.at, screen: e.screen, where: e.where, count: e.count }),
      ctx.now,
      ctx.day,
      fp,
      ctx.day
    )
  ];
}
function activityStmt(db, ctx, { userId = null, sessions = 0, playSec = 0, fatal = 0, errors = 0 }) {
  const hour = 1 << Math.floor((ctx.now + 9 * 36e5) % 864e5 / 36e5);
  return db.prepare(`INSERT INTO daily_activity AS t (day, install_id, user_id, platform, app_version, sessions, play_sec, hours_mask, fatal_sessions, error_count, first_at, last_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
        ON CONFLICT(day, install_id) DO UPDATE SET user_id = coalesce(excluded.user_id, t.user_id), app_version = coalesce(excluded.app_version, t.app_version),
            sessions = least(1000, t.sessions + excluded.sessions), play_sec = least(86400, t.play_sec + excluded.play_sec), hours_mask = t.hours_mask | excluded.hours_mask,
            fatal_sessions = least(1000, t.fatal_sessions + excluded.fatal_sessions), error_count = least(100000, t.error_count + excluded.error_count), last_at = excluded.last_at`).bind(ctx.day, ctx.installId, userId, ctx.platform || "web", ctx.appVersion, sessions, playSec, hour, fatal, errors, ctx.now);
}
var seen = /* @__PURE__ */ new Map();
async function recordServerError(ctx, err) {
  try {
    const e = { ...cleanError({ message: err?.message || String(err), stack: err?.stack, code: "SERVER_ERROR", endpoint: `${ctx.request?.method || "CRON"} ${ctx.endpoint}` }, "server") };
    e.fp = await fingerprintOf({ ...e, at: ctx.endpoint });
    const last = seen.get(e.fp);
    if (last && ctx.now - last.at < 6e4) {
      last.n++;
      return;
    }
    e.count = 1 + (last?.n || 0);
    if (seen.size > 200) seen.clear();
    seen.set(e.fp, { at: ctx.now, n: 0 });
    await ctx.env.DB.batch(await errorStmts(ctx.env.DB, ctx, e, { installId: ctx.installId, userId: ctx.user?.id }));
  } catch (x) {
    console.error("[errorlog]", x && x.message);
  }
}

// src/routes/logs.js
var MAX_GROUPS = 10;
var BUGS_PER_DAY = 5;
var FREQ = ["always", "often", "sometimes", "once"];
var text = (v, max) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "";
async function whoOf(ctx) {
  const t = bearer(ctx);
  if (!t) return null;
  try {
    return (await verifyLogin(ctx.env, t, ctx.now)).uid;
  } catch (e) {
    return null;
  }
}
async function limit(ctx, what) {
  if (!ctx.env.LIMITER) return;
  const ip = ctx.request.headers.get("cf-connecting-ip") || (ctx.request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || ctx.installId;
  const { success } = await ctx.env.LIMITER.limit({ key: `${what}:${ip}` });
  if (!success) throw new ApiError(429, "RATE_LIMITED", "요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요", { retryAfter: 60 });
}
function cleanAttribution(a) {
  if (!a || typeof a !== "object" || Array.isArray(a)) return null;
  const out = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer"]) if (typeof a[k] === "string" && a[k]) out[k] = a[k].slice(0, 100);
  return Object.keys(out).length ? JSON.stringify(out) : null;
}
function register8(router2) {
  router2.add("POST", "/v1/events", async (ctx) => {
    requireInstall(ctx);
    await limit(ctx, "log");
    const body = await readJson(ctx.request, 16 * 1024);
    if (!["start", "end"].includes(body.kind)) throw badInput("kind는 start 또는 end", { field: "kind" });
    const userId = await whoOf(ctx), db = ctx.env.DB, start = body.kind === "start";
    const playSec = start ? 0 : Math.max(0, Math.min(6 * 3600, Math.floor(Number(body.playSec)) || 0));
    const stmts = [activityStmt(db, ctx, { userId, sessions: start ? 1 : 0, playSec })];
    if (start) {
      stmts.push(db.prepare(`INSERT INTO installs AS t (install_id, first_seen_at, first_day, platform, first_version, last_seen_at, last_version, attribution)
                VALUES (?1, ?2, ?3, ?4, ?5, ?2, ?5, ?6)
                ON CONFLICT(install_id) DO UPDATE SET last_seen_at = excluded.last_seen_at, last_version = excluded.last_version, first_version = coalesce(t.first_version, excluded.first_version),
                    attribution = coalesce(t.attribution, excluded.attribution) WHERE t.last_seen_at < ?7 OR t.first_version IS NULL`).bind(ctx.installId, ctx.now, ctx.day, ctx.platform || "web", ctx.appVersion, cleanAttribution(body.attribution), Date.parse(`${ctx.day}T00:00:00+09:00`)));
    }
    await db.batch(stmts);
    if (ctx.env.EVENTS) {
      const c = body.counts && typeof body.counts === "object" ? body.counts : {}, n = (k) => Math.max(0, Math.min(1e6, Number(c[k]) || 0));
      ctx.env.EVENTS.writeDataPoint({
        indexes: [ctx.installId],
        blobs: [body.kind, ctx.platform || "web", ctx.appVersion || "", userId ? "linked" : "guest"],
        doubles: [playSec, n("stage_start"), n("stage_end"), n("part_purchase"), n("shop_open"), n("screen_view")]
      });
    }
    return ok(ctx, {});
  });
  router2.add("POST", "/v1/errors", async (ctx) => {
    requireInstall(ctx);
    await limit(ctx, "log");
    const body = await readJson(ctx.request, 64 * 1024);
    if (!Array.isArray(body.errors)) throw badInput("errors가 필요합니다", { field: "errors" });
    const groups2 = /* @__PURE__ */ new Map();
    for (const raw of body.errors.slice(0, 50)) {
      const e = cleanError(raw);
      if (!e) continue;
      const fp = await fingerprintOf(e);
      const had = groups2.get(fp);
      if (had) {
        had.count = Math.min(1e3, had.count + e.count);
        had.fatal ||= e.fatal;
      } else if (groups2.size < MAX_GROUPS) groups2.set(fp, { ...e, fp });
    }
    if (!groups2.size) return ok(ctx, { accepted: 0 });
    const userId = await whoOf(ctx), db = ctx.env.DB, list = [...groups2.values()].sort((a, b) => a.fp < b.fp ? -1 : 1), total = list.reduce((n, e) => n + e.count, 0);
    const who = { installId: ctx.installId, userId, sessionId: body.sessionId, device: body.device };
    const stmts = (await Promise.all(list.map((e) => errorStmts(db, ctx, e, who)))).flat();
    stmts.push(activityStmt(db, ctx, { userId, errors: total, fatal: body.fatalSession ? 1 : 0 }));
    await db.batch(stmts);
    return ok(ctx, { accepted: list.length });
  });
  router2.add("POST", "/v1/reports/bug", async (ctx) => {
    requireInstall(ctx);
    await limit(ctx, "bug");
    const body = await readJson(ctx.request, 32 * 1024);
    const title = text(body.title, 80), description = text(body.description, 2e3);
    if (title.length < 2) throw badInput("제목을 두 글자 이상 적어 주세요", { field: "title" });
    if (description.length < 5) throw badInput("어떤 문제인지 조금 더 적어 주세요", { field: "description" });
    const steps = (Array.isArray(body.steps) ? body.steps : []).map((s) => text(s, 200)).filter(Boolean).slice(0, 10);
    const db = ctx.env.DB, userId = await whoOf(ctx);
    const day0 = ctx.now - 864e5;
    const recent = (await db.prepare("SELECT id, title, description, created_at FROM bug_reports WHERE install_id = ? AND created_at > ? ORDER BY id DESC").bind(ctx.installId, day0).all()).results;
    const view2 = (id) => ({ id: `BUG-${String(id).padStart(4, "0")}` });
    const twice = recent.find((r3) => r3.title === title && r3.description === description);
    if (twice) return ok(ctx, { ...view2(twice.id), retried: true });
    if (recent.length >= BUGS_PER_DAY) throw new ApiError(429, "LIMIT_REACHED", "하루에 다섯 건까지 보낼 수 있어요. 내일 다시 보내 주세요");
    const last = cleanError(body.lastError);
    const r = await db.prepare(`INSERT INTO bug_reports (user_id, install_id, title, description, steps, expected, actual, frequency, platform, device, app_version, related_error_id, created_at, updated_at)
            VALUES ((SELECT id FROM users WHERE id = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT id FROM error_groups WHERE fingerprint = ?), ?, ?) RETURNING id`).bind(
      userId,
      ctx.installId,
      title,
      description,
      JSON.stringify(steps),
      text(body.expected, 500) || null,
      text(body.actual, 500) || null,
      FREQ.includes(body.frequency) ? body.frequency : null,
      ctx.platform,
      text(body.device, 160) || null,
      ctx.appVersion,
      last ? await fingerprintOf(last) : null,
      ctx.now,
      ctx.now
    ).run();
    return ok(ctx, view2(r.results[0].id));
  });
}

// src/routes/support.js
var REASONS = ["not_received", "duplicate", "cancel", "mistake", "other"];
var OPEN = `('received', 'reviewing', 'store_processing')`;
var MAX_PER_PURCHASE = 3;
var pay = (id) => `PAY-${String(id).padStart(6, "0")}`;
var ref = (id) => `REF-${String(id).padStart(4, "0")}`;
function register9(router2) {
  router2.add("GET", "/v1/purchases", async (ctx) => {
    const { results } = await ctx.env.DB.prepare(`SELECT p.id, p.product_id, d.name, p.amount_krw, p.status, p.is_test, p.store, p.created_at, p.refunded_at,
                (SELECT r.id || '|' || r.status FROM refund_requests r WHERE r.purchase_id = p.id ORDER BY r.id DESC LIMIT 1) AS refund,
                (SELECT count(*) FROM refund_requests r WHERE r.purchase_id = p.id) AS asked
            FROM purchases p JOIN products d ON d.id = p.product_id WHERE p.user_id = ? ORDER BY p.created_at DESC, p.id DESC LIMIT 50`).bind(ctx.user.id).all();
    return ok(ctx, { items: results.map((r) => {
      const [rid, rstatus] = r.refund ? r.refund.split("|") : [];
      const open = ["received", "reviewing", "store_processing"].includes(rstatus);
      return {
        id: pay(r.id),
        productId: r.product_id,
        name: r.name,
        amountKRW: r.amount_krw,
        status: r.status,
        isTest: !!r.is_test,
        store: r.store,
        at: r.created_at,
        refundedAt: r.refunded_at,
        refund: rid ? { id: ref(rid), status: rstatus } : null,
        canRequestRefund: ["verified", "fulfilled"].includes(r.status) && !open && r.asked < MAX_PER_PURCHASE
      };
    }) });
  }, { auth: "user" });
  router2.add("POST", "/v1/refund-requests", async (ctx) => {
    const body = await readJson(ctx.request, 8 * 1024);
    checkRequestKey(body.requestKey, ctx.now);
    const id = Number((/^PAY-(\d{1,12})$/.exec(body.purchaseId || "") || [])[1]);
    if (!id) throw badInput("purchaseId가 올바르지 않습니다", { field: "purchaseId" });
    if (!REASONS.includes(body.reason)) throw badInput("환불 사유를 골라 주세요", { field: "reason" });
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 1e3) : "";
    if (body.reason === "other" && message.length < 5) throw badInput("기타 사유는 내용을 적어 주세요", { field: "message" });
    const db = ctx.env.DB, uid = ctx.user.id;
    const p = await db.prepare(`SELECT id, order_id, status FROM purchases WHERE id = ? AND user_id = ?`).bind(id, uid).first();
    if (!p) throw new ApiError(404, "NOT_FOUND", "구매 내역을 찾지 못했습니다");
    if (!["verified", "fulfilled"].includes(p.status)) throw new ApiError(409, "NOT_AVAILABLE", p.status === "refunded" ? "이미 환불된 구매입니다" : "환불을 요청할 수 없는 구매입니다");
    const r = await db.prepare(`INSERT INTO refund_requests (purchase_id, user_id, reason, message, usage_state, created_at, updated_at)
            SELECT ?1, ?2, ?3, ?4, CASE WHEN EXISTS (SELECT 1 FROM asset_ledger l WHERE l.user_id = ?2 AND l.action = 'IAP_GRANT' AND l.ref_id = ?5) THEN 'checking' ELSE 'none_granted' END, ?6, ?6
             WHERE NOT EXISTS (SELECT 1 FROM refund_requests x WHERE x.purchase_id = ?1 AND x.status IN ${OPEN})
               AND (SELECT count(*) FROM refund_requests x WHERE x.purchase_id = ?1) < ${MAX_PER_PURCHASE}
            ON CONFLICT DO NOTHING RETURNING id`).bind(id, uid, body.reason, message || null, p.order_id, ctx.now).run();
    if (r.meta.changes !== 1) {
      const cur = await db.prepare(`SELECT id, status FROM refund_requests WHERE purchase_id = ? AND status IN ${OPEN} ORDER BY id DESC LIMIT 1`).bind(id).first();
      if (cur) return ok(ctx, { id: ref(cur.id), status: cur.status, retried: true });
      throw new ApiError(409, "LIMIT_REACHED", "이 구매는 환불을 더 요청할 수 없습니다. 고객센터로 문의해 주세요");
    }
    return ok(ctx, { id: ref(r.results[0].id), status: "received" });
  }, { auth: "user" });
}

// sql/balance_verify.sql
var balance_verify_default = "-- 잔고 검사 (D-164) — 매일 00:30 KST 하루 Cron. 어제 상태가 바뀐 유저만:\r\n--   마지막 스냅샷 잔고 + 그 뒤 판 보상·원장 증감 합 = 지금 잔고 인지 확인하고, 다른 것만 돌려줌 → Worker가 audit_flags(economy.balance_mismatch.v1)\r\n-- 바인딩: ?1 = 검사 시작 시각(ms) — 이 뒤에 상태가 바뀐 유저만\r\nWITH active AS (\r\n    SELECT user_id FROM user_state WHERE updated_at >= ?1\r\n), cp AS (\r\n    SELECT c.user_id, c.week, c.balances, c.battle_cursor, c.ledger_cursor\r\n      FROM balance_checkpoints c JOIN active a ON a.user_id = c.user_id\r\n     WHERE c.week = (SELECT max(c2.week) FROM balance_checkpoints c2 WHERE c2.user_id = c.user_id)\r\n), deltas AS (\r\n    SELECT b.user_id, b.currency_delta AS d FROM battle_logs b JOIN cp ON cp.user_id = b.user_id AND b.id > cp.battle_cursor\r\n    UNION ALL\r\n    SELECT l.user_id, l.currency_delta FROM asset_ledger l JOIN cp ON cp.user_id = l.user_id AND l.id > cp.ledger_cursor\r\n), sums AS (\r\n    SELECT x.user_id, j.key AS currency, sum(j.value::bigint) AS amount\r\n      FROM deltas x, jsonb_each_text(x.d) j GROUP BY x.user_id, j.key\r\n), k(currency) AS (\r\n    VALUES ('dark_matter'), ('shards'), ('cores'), ('stones'), ('spent_stars'), ('star_count')\r\n), cmp AS (\r\n    SELECT cp.user_id, cp.week, k.currency,\r\n           coalesce((cp.balances ->> k.currency)::bigint, 0) + coalesce(u.amount, 0) AS expected,\r\n           CASE k.currency WHEN 'dark_matter' THEN s.dark_matter WHEN 'shards' THEN s.shards WHEN 'cores' THEN s.cores\r\n                           WHEN 'stones' THEN s.stones WHEN 'spent_stars' THEN s.spent_stars ELSE s.star_count END AS actual\r\n      FROM cp CROSS JOIN k JOIN user_state s ON s.user_id = cp.user_id\r\n      LEFT JOIN sums u ON u.user_id = cp.user_id AND u.currency = k.currency\r\n)\r\nSELECT user_id, week, currency, expected, actual, actual - expected AS diff\r\n  FROM cmp WHERE actual <> expected\r\n ORDER BY user_id, currency;\r\n";

// sql/balance_checkpoint.sql
var balance_checkpoint_default = "-- 주간 잔고 스냅샷 (D-164) — 매주 월요일 00:30 KST, 하루 Cron에서. 지난 7일 안에 상태가 바뀐 유저만.\r\n-- 바인딩: ?1 = 이번 주 월요일 'YYYY-MM-DD', ?2 = 지금(ms), ?3 = 7일 전(ms)\r\nINSERT INTO balance_checkpoints (user_id, week, balances, battle_cursor, ledger_cursor, created_at)\r\nSELECT s.user_id, ?1,\r\n       jsonb_build_object('dark_matter', s.dark_matter, 'shards', s.shards, 'cores', s.cores, 'stones', s.stones,\r\n                   'spent_stars', s.spent_stars, 'star_count', s.star_count),\r\n       (SELECT coalesce(max(id), 0) FROM battle_logs),\r\n       (SELECT coalesce(max(id), 0) FROM asset_ledger),\r\n       ?2\r\n  FROM user_state s\r\n WHERE s.updated_at >= ?3\r\nON CONFLICT DO NOTHING;\r\n";

// src/archive.js
var CHUNK = 1e4;
var DAY = 864e5;
var HOUR = 36e5;
var MB = 1048576;
var OVERLAP = 2e4;
var ROW_BYTES = { battle: 850, ledger: 650 };
var LIMITS = { battleDays: 60, suspiciousDays: 180, ledgerDays: 90, minDays: 14, maxMb: 350 };
var CUR = { dark_matter: "DM", shards: "조각", cores: "코어", stones: "승급석", spent_stars: "별(사용)", star_count: "별(획득)" };
var MODE = { stage: "스테이지", boss: "보스 러시", tower: "무한의 탑", smash: "파괴 작전" };
var DIFF = { normal: "노말", hard: "하드", hell: "헬", nightmare: "나이트메어" };
var RESULT = { win: "클리어", lose: "패배", quit: "포기", timeout: "시간 초과" };
var ACTION = { OFFLINE: "방치 보상", DISPATCH_START: "파견 보냄", DISPATCH_COLLECT: "파견 보상", PASS_DAILY: "패스 보상", IAP_GRANT: "구매 지급", TUTORIAL: "튜토리얼 보상", LINK_REWARD: "연동 보상", MIGRATION: "기록 연동", SAVE_SYNC: "강화 · 구매", STAMINA_BUY: "피로도 충전", PET_GRANT: "펫 지급", ADMIN_RESTORE: "백업 되살리기" };
var SPEND = { PART_BUY: "파츠 구매", PART_UPGRADE: "파츠 강화", GRADE_UP: "등급 올리기", CRAFT: "제작", SKILL_UP: "스킬 강화", MODULE_BUY: "모듈 구매", MODULE_UP: "모듈 강화", RESEARCH: "연구", CHAR_UNLOCK: "캐릭터 해금", TRAIT: "특성", SKIN: "외형", PET_UP: "펫 강화" };
var obj4 = (s) => {
  try {
    return JSON.parse(s) || {};
  } catch (e) {
    return {};
  }
};
var flow = (s) => Object.entries(obj4(s)).filter(([, v]) => v).map(([k, v]) => `${CUR[k] || k} ${v > 0 ? "+" : ""}${v}`).join(" / ");
var wallet = (s) => Object.entries(obj4(s)).map(([k, v]) => `${CUR[k] || k} ${v}`).join(" / ");
var items = (s) => {
  const a = obj4(s);
  return Array.isArray(a) ? a.map((i) => `${i.id}${i.grade ? `(${i.grade})` : ""}${i.op && i.op !== "add" ? ` ${i.op}` : ""}`).join(" / ") : "";
};
var spends = (s) => Object.entries(obj4(s).totals || {}).map(([k, v]) => {
  const [a, c] = k.split(":");
  return `${SPEND[a] || a} ${CUR[c === "stars" ? "spent_stars" : c] || c} -${v}`;
}).join(" / ");
var when = (ms) => new Date(ms + 9 * HOUR).toISOString().slice(0, 19).replace("T", " ");
var no = (n) => `MO-${String(n).padStart(6, "0")}`;
var KINDS = {
  battle: {
    table: "battle_logs",
    cols: "t.*",
    head: ["번호", "유저", "시각(한국)", "종류", "스테이지", "단계", "난이도", "캐릭터", "결과", "시간(초)", "처치 수", "별(요새)", "별(기지)", "별(체력)", "새로 얻은 별", "점수", "기기가 보고한 DM", "서버가 준 DM", "재화 변화", "받은 아이템", "판 뒤 잔고", "의심", "플랫폼", "앱 버전", "요청 키", "유저 번호(UUID)", "상세(JSON)"],
    row: (r) => [
      r.id,
      no(r.user_no),
      when(r.created_at),
      MODE[r.mode] || r.mode,
      r.stage_id,
      r.step,
      DIFF[r.difficulty] || r.difficulty,
      r.character_id,
      RESULT[r.result] || r.result,
      Math.round(r.clear_time_ms / 100) / 10,
      r.kill_count,
      r.stars_mask & 1 ? "O" : "",
      r.stars_mask & 2 ? "O" : "",
      r.stars_mask & 4 ? "O" : "",
      r.new_stars,
      r.score,
      r.claimed_dm,
      r.granted_dm,
      flow(r.currency_delta),
      items(r.items),
      wallet(r.balances_after),
      r.suspicious ? "의심" : "",
      r.platform,
      r.app_version,
      r.request_key,
      r.user_id,
      r.detail
    ],
    summary: `count(*) AS n, count(DISTINCT user_id) AS users, count(*) FILTER (WHERE result = 'win') AS wins, coalesce(sum(granted_dm), 0) AS dm, count(*) FILTER (WHERE suspicious = 1) AS suspicious`
  },
  ledger: {
    table: "asset_ledger",
    cols: "t.*",
    head: ["번호", "유저", "시각(한국)", "행동", "유료", "재화 변화", "소모 내역", "아이템", "뒤 잔고", "출처", "연결 종류", "연결 번호", "플랫폼", "앱 버전", "요청 키", "유저 번호(UUID)", "상세(JSON)"],
    row: (r) => [r.id, no(r.user_no), when(r.created_at), ACTION[r.action] || r.action, r.is_paid ? "유료" : "", flow(r.currency_delta), r.action === "SAVE_SYNC" ? spends(r.detail) : "", items(r.items), wallet(r.balances_after), r.source, r.ref_type, r.ref_id, r.platform, r.app_version, r.request_key, r.user_id, r.detail],
    summary: `count(*) AS n, count(DISTINCT user_id) AS users, count(*) FILTER (WHERE action = 'SAVE_SYNC') AS upgrades, count(*) FILTER (WHERE is_paid = 1) AS paid`
  }
};
var cell = (v) => {
  const s = String(v ?? "").replace(/[\r\n]+/g, " ");
  return `"${(typeof v !== "number" && /^[=+\-@\t]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
var line = (a) => `${a.map(cell).join(",")}\r
`;
var gzip = async (text2) => new Uint8Array(await new Response(new Blob([text2]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
var hex = async (bytes) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
var addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
async function nextWeek(db, kind, now) {
  const { table } = KINDS[kind];
  const open = await db.prepare(`SELECT week, tries FROM archive_weeks WHERE kind = ? AND status = 'open' ORDER BY week LIMIT 1`).bind(kind).first();
  if (open) return open;
  const last = await db.prepare(`SELECT max(week) AS w FROM archive_weeks WHERE kind = ?`).bind(kind).first();
  let week = last?.w ? addDays(last.w, 7) : null;
  if (!week) {
    const first = await db.prepare(`SELECT min(day) AS d FROM (SELECT day FROM ${table} ORDER BY id LIMIT 1000) x`).first();
    if (!first?.d) return null;
    week = kstWeekKey(Date.parse(`${first.d}T12:00:00+09:00`));
  }
  if (now < Date.parse(`${addDays(week, 7)}T00:00:00+09:00`) + HOUR) return null;
  await db.prepare(`INSERT INTO archive_weeks (kind, week) VALUES (?, ?) ON CONFLICT DO NOTHING`).bind(kind, week).run();
  return { week, tries: 0 };
}
async function step(env2, kind, now) {
  const db = env2.DB, K = KINDS[kind], w = await nextWeek(db, kind, now);
  if (!w) return null;
  const end = addDays(w.week, 6);
  const pos = await db.prepare(`SELECT (SELECT coalesce(max(to_id), 0) FROM archive_files WHERE kind = ?1 AND week = ?2) AS here, (SELECT coalesce(max(to_id), 0) FROM archive_files WHERE kind = ?1 AND week < ?2) AS before,
        (SELECT coalesce(max(part), 0) FROM archive_files WHERE kind = ?1 AND week = ?2) AS part`).bind(kind, w.week).first();
  const from = Math.max(0, pos.before - OVERLAP);
  const { results } = await db.prepare(`SELECT ${K.cols}, u.user_no FROM ${K.table} t JOIN users u ON u.id = t.user_id WHERE t.id > ? AND t.day BETWEEN ? AND ? ORDER BY t.id LIMIT ${env2.ARCHIVE_CHUNK || CHUNK}`).bind(Math.max(from, pos.here), w.week, end).all();
  if (results.length) {
    const part = pos.part + 1, path = `${kind}/${w.week}/part-${String(part).padStart(3, "0")}.csv.gz`;
    let text2 = part === 1 ? `\uFEFF${line(K.head)}` : "";
    for (const r of results) text2 += line(K.row(r));
    const bytes = await gzip(text2), sum = await hex(bytes);
    await env2.STORAGE.put(path, bytes);
    if (await hex(await env2.STORAGE.get(path)) !== sum) throw new Error(`보관 파일이 올린 것과 다름: ${path}`);
    await db.prepare(`INSERT INTO archive_files (kind, week, part, path, rows, bytes, sha256, to_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(kind, w.week, part, path, results.length, bytes.length, sum, results.at(-1).id, now).run();
    if (results.length === (env2.ARCHIVE_CHUNK || CHUNK)) return { kind, week: w.week, part, rows: results.length, done: false };
  }
  const s = await db.prepare(`SELECT ${K.summary}, (SELECT coalesce(sum(rows), 0) FROM archive_files WHERE kind = ?1 AND week = ?2) AS saved FROM ${K.table} WHERE id > ?3 AND day BETWEEN ?2 AND ?4`).bind(kind, w.week, from, end).first();
  if (s.n !== s.saved) {
    const failed = w.tries >= 2;
    await db.batch([db.prepare(`DELETE FROM archive_files WHERE kind = ? AND week = ?`).bind(kind, w.week), db.prepare(`UPDATE archive_weeks SET tries = tries + 1, status = ? WHERE kind = ? AND week = ?`).bind(failed ? "failed" : "open", kind, w.week)]);
    throw new Error(`보관 건수가 다름 (${kind} ${w.week}): 파일 ${s.saved} · DB ${s.n}${failed ? " — 세 번 실패해서 멈춤, 이 주의 기록은 지우지 않음" : ""}`);
  }
  const { n, saved, ...summary } = s;
  await db.prepare(`UPDATE archive_weeks SET status = 'done', rows = ?, summary = ?, done_at = ? WHERE kind = ? AND week = ?`).bind(n, JSON.stringify(summary), now, kind, w.week).run();
  return { kind, week: w.week, rows: n, done: true };
}
async function archiveStep(env2, now) {
  if (!env2.STORAGE) return null;
  const out = [];
  let bad = null;
  for (const kind of Object.keys(KINDS)) {
    try {
      const r = await step(env2, kind, now);
      if (r) out.push(r);
    } catch (e) {
      bad ||= e;
    }
  }
  if (bad) throw bad;
  return out.length ? { saved: out } : null;
}
async function usage(db) {
  const r = await db.prepare(`SELECT pg_database_size(current_database()) AS db, pg_total_relation_size('battle_logs') AS b, pg_total_relation_size('asset_ledger') AS l,
        (SELECT n_live_tup FROM pg_stat_user_tables WHERE relid = 'battle_logs'::regclass) AS bn, (SELECT n_live_tup FROM pg_stat_user_tables WHERE relid = 'asset_ledger'::regclass) AS ln, (SELECT coalesce(sum(bytes), 0) FROM archive_files) + (SELECT coalesce(sum(bytes), 0) FROM backup_files) AS files`).first();
  return { dbMb: r.db / MB, liveMb: (r.db - r.b - r.l + Math.min(r.b, r.bn * ROW_BYTES.battle) + Math.min(r.l, r.ln * ROW_BYTES.ledger)) / MB, fileMb: r.files / MB };
}
async function limitsOf(db) {
  const r = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'cleanup.limits'`).first();
  try {
    return { ...LIMITS, ...JSON.parse(r.value) };
  } catch (e) {
    return LIMITS;
  }
}
async function prune(db, now) {
  const lim = await limitsOf(db), day = (n2) => kstDayKey(now - Math.max(n2, lim.minDays, 14) * DAY);
  const del = async (kind, where, args, max) => {
    let n2 = 0;
    while (n2 < max) {
      const size = Math.min(2e4, max - n2);
      const r = await db.prepare(`DELETE FROM ${KINDS[kind].table} WHERE id IN (SELECT t.id FROM ${KINDS[kind].table} t JOIN archive_weeks a ON a.kind = '${kind}' AND a.status = 'done' AND t.day BETWEEN a.week AND a.week + 6 AND t.created_at < a.done_at
                WHERE ${where} ORDER BY t.id LIMIT ${size})`).bind(...args).run();
      n2 += r.meta.changes;
      if (r.meta.changes < size) break;
    }
    return n2;
  };
  let n = await del("battle", "t.day < ? AND (t.suspicious = 0 OR t.day < ?)", [day(lim.battleDays), day(lim.suspiciousDays)], 2e5) + await del("ledger", "t.day < ?", [day(lim.ledgerDays)], 2e5);
  const u = await usage(db), over = (u.liveMb - n * 750 / MB - lim.maxMb) * MB;
  if (over > 0) {
    const want = over + 20 * MB, b = await del("battle", "t.day < ? AND t.suspicious = 0", [day(lim.minDays)], Math.ceil(want / ROW_BYTES.battle));
    const rest = want - b * ROW_BYTES.battle;
    n += b + (rest > 0 ? await del("ledger", "t.day < ?", [day(lim.minDays)], Math.ceil(rest / ROW_BYTES.ledger)) : 0);
  }
  return n;
}

// src/backup.js
var DAY2 = 864e5;
var HOUR2 = 36e5;
var CHUNK2 = 1e3;
var PER_RUN = 3;
var START_HOUR = 3;
var KEEP_MIN = 3;
var POLICY = { daily: 7, weekly: 4, startHour: START_HOUR };
var SECRET = ["encrypted_password", "confirmation_token", "recovery_token", "email_change_token_new", "email_change_token_current", "phone_change_token", "reauthentication_token", "confirmed_at"];
var MINE = ["user_state", "purchases", "refund_requests", "pass_claims", "ad_rewards", "consent_logs", "installs", "audit_flags", "bug_reports"];
var row = (t, from, where, json2 = "row_to_json(x)::text") => `SELECT '${t}' AS t, ${json2} AS r FROM ${from} x WHERE ${where}`;
var USERS_SQL = `WITH u AS MATERIALIZED (SELECT user_no, id FROM users WHERE user_no > ? ORDER BY user_no LIMIT ?)
    ${[
  row("users", "users", "x.id IN (SELECT id FROM u)"),
  row("auth_users", "auth.users", "x.id IN (SELECT id FROM u)", `(to_jsonb(x)${SECRET.map((c) => ` - '${c}'`).join("")})::text`),
  row("auth_identities", "auth.identities", "x.user_id IN (SELECT id FROM u)", `(to_jsonb(x) - 'email')::text`),
  ...MINE.map((t) => row(t, t, "x.user_id IN (SELECT id FROM u)"))
].join("\n    UNION ALL ")}`;
var COMMON_SQL = [
  row("products", "products", "true"),
  row("link_reward_claims", "link_reward_claims", "true"),
  row("admin_actions", "admin_actions", "true"),
  row("stats_daily", "stats_daily", "true"),
  row("stats_economy_daily", "stats_economy_daily", "true"),
  row("stats_retention", "stats_retention", "true"),
  row("archive_weeks", "archive_weeks", "true"),
  row("archive_files", "archive_files", "true"),
  row("admin_settings", "admin_settings", `x.key ~ '^(alert|cleanup|rules|migration)[.]'`),
  ...["purchases", "refund_requests", "consent_logs", "bug_reports"].map((t) => row(t, t, "x.user_id IS NULL"))
].join("\n    UNION ALL ");
var gunzip = async (bytes) => new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
var pathOf = (day, part) => `backup/${day}/part-${String(part).padStart(3, "0")}.jsonl.gz`;
var add = (a, b) => {
  const o = { ...a };
  for (const [k, v] of Object.entries(b)) o[k] = (o[k] || 0) + v;
  return o;
};
var countLines = (text2) => {
  const n = {};
  for (const m of text2.matchAll(/^\{"t":"(\w+)"/gm)) n[m[1]] = (n[m[1]] || 0) + 1;
  delete n._backup;
  delete n._end;
  return n;
};
var parse = (s) => typeof s === "string" ? JSON.parse(s) : s || {};
var same = (a, b) => Object.keys({ ...a, ...b }).every((k) => (a[k] || 0) === (b[k] || 0));
async function save(env2, day, part, results, from, to, end = null) {
  const rows = {};
  let text2 = `{"t":"_backup","r":${JSON.stringify({ version: 1, day, part, from, to })}}
`;
  for (const x of results) {
    rows[x.t] = (rows[x.t] || 0) + 1;
    text2 += `{"t":"${x.t}","r":${x.r.replace(/[\r\n]+/g, " ")}}
`;
  }
  if (end) text2 += `{"t":"_end","r":${JSON.stringify(end)}}
`;
  const bytes = await gzip(text2), sum = await hex(bytes), path = pathOf(day, part);
  await env2.STORAGE.put(path, bytes);
  const back = await env2.STORAGE.get(path);
  if (await hex(back) !== sum || !same(countLines(await gunzip(back)), rows)) throw new Error(`백업 파일이 올린 것과 다름: ${path}`);
  return { path, rows, bytes: bytes.length, sum };
}
async function backupStep(env2, now) {
  if (!env2.STORAGE) return null;
  const db = env2.DB, day = kstDayKey(now);
  if (now < Date.parse(`${day}T00:00:00+09:00`) + START_HOUR * HOUR2) return null;
  let b = await db.prepare("SELECT * FROM backups WHERE day = ?").bind(day).first();
  if (b && b.status !== "open") return null;
  if (!b) {
    await db.batch([db.prepare(`UPDATE backups SET status = 'failed' WHERE status = 'open' AND day < ?`).bind(day), db.prepare("INSERT INTO backups (day, started_at) VALUES (?, ?) ON CONFLICT DO NOTHING").bind(day, now)]);
    b = { last_no: 0, rows: "{}", bytes: 0, tries: 0 };
  }
  let at = b.last_no, rows = parse(b.rows), bytes = b.bytes;
  const size = env2.BACKUP_CHUNK || CHUNK2, put = async (part2, results, from, to, end) => {
    const f = await save(env2, day, part2, results, from, to, end);
    rows = add(rows, f.rows);
    bytes += f.bytes;
    at = to ?? at;
    await db.batch([db.prepare(`INSERT INTO backup_files (day, part, path, from_no, to_no, rows, bytes, sha256) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT (day, part) DO UPDATE SET from_no = ?4, to_no = ?5, rows = ?6, bytes = ?7, sha256 = ?8`).bind(day, part2, f.path, from, to, JSON.stringify(f.rows), f.bytes, f.sum), db.prepare("UPDATE backups SET last_no = ?, rows = ?, bytes = ? WHERE day = ?").bind(at, JSON.stringify(rows), bytes, day)]);
  };
  const { n: parts } = await db.prepare("SELECT count(*) AS n FROM backup_files WHERE day = ?").bind(day).first();
  let part = parts;
  if (part === 0) {
    await put(0, (await db.prepare(COMMON_SQL).all()).results, null, null);
    part = 1;
  }
  for (let i = 0; i < PER_RUN; i++) {
    const next = await db.prepare("SELECT max(user_no) AS last, count(*) AS n FROM (SELECT user_no FROM users WHERE user_no > ? ORDER BY user_no LIMIT ?) x").bind(at, size).first();
    if (!next.n) return finish(env2, day, now, at, rows, b.tries, () => put(part, [], at, at, rows));
    const { results } = await db.prepare(USERS_SQL).bind(at, size).all();
    await put(part++, results, at, next.last);
  }
  return { day, done: false, users: rows.users || 0 };
}
async function finish(env2, day, now, at, rows, tries, close) {
  const db = env2.DB, n = await db.prepare(`SELECT (SELECT count(*) FROM users WHERE user_no <= ?1) AS users, (SELECT coalesce(sum((rows ->> 'users')::bigint), 0) FROM backup_files WHERE day = ?2) AS saved`).bind(at, day).first();
  if (n.users !== n.saved) {
    const failed = tries >= 2;
    await db.batch([db.prepare("DELETE FROM backup_files WHERE day = ?").bind(day), db.prepare(`UPDATE backups SET tries = tries + 1, status = ?, last_no = 0, rows = '{}', bytes = 0 WHERE day = ?`).bind(failed ? "failed" : "open", day)]);
    throw new Error(`백업 유저 수가 다름 (${day}): 파일 ${n.saved} · DB ${n.users}${failed ? " — 세 번 실패해서 오늘은 멈춤" : ""}`);
  }
  await close();
  await db.prepare(`UPDATE backups SET status = 'done', done_at = ? WHERE day = ?`).bind(now, day).run();
  return { day, done: true, users: rows.users || 0, removed: await expire(env2, day) };
}
async function expire(env2, today) {
  const db = env2.DB, age = (d) => Math.round((Date.parse(today) - Date.parse(d)) / DAY2), { results } = await db.prepare("SELECT day, status FROM backups ORDER BY day DESC").all();
  const keep = (d) => age(d) < POLICY.daily || (/* @__PURE__ */ new Date(`${d}T00:00:00Z`)).getUTCDay() === 1 && age(d) < POLICY.weekly * 7 + 7, out = [];
  let good = 0;
  for (const b of results) {
    if (keep(b.day) || b.status === "done" && good < KEEP_MIN) {
      if (b.status === "done") good++;
      continue;
    }
    for (let i = 0; ; i++) {
      const left = await env2.STORAGE.list(`backup/${b.day}`);
      if (!left.length) break;
      if (i === 5) throw new Error(`기간이 지난 백업 파일이 지워지지 않음: ${b.day}`);
      for (const path of left) await env2.STORAGE.del(path);
    }
    await db.batch([db.prepare("DELETE FROM backup_files WHERE day = ?").bind(b.day), db.prepare("DELETE FROM backups WHERE day = ?").bind(b.day)]);
    out.push(b.day);
  }
  return out;
}

// src/cron.js
var MIN = 6e4;
var HOUR3 = 36e5;
var DAY3 = 864e5;
var CHUNK3 = 2e4;
var dayStart = (day) => Date.parse(`${day}T00:00:00+09:00`);
async function setting(db, key, fallback) {
  const r = await db.prepare("SELECT value FROM admin_settings WHERE key = ?").bind(key).first();
  try {
    return { ...fallback, ...JSON.parse(r.value) };
  } catch (e) {
    return { ...fallback };
  }
}
var saveStmt = (db, key, value, now) => db.prepare(`INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES (?1, ?2, 'system', ?3)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = 'system', updated_at = excluded.updated_at WHERE admin_settings.value <> excluded.value`).bind(key, JSON.stringify(value), now);
var quiet = (db) => [db.prepare(`SET LOCAL lock_timeout = '3s'`), db.prepare("LOCK TABLE battle_logs, asset_ledger IN SHARE MODE")];
async function alerts(db, now) {
  const [spike, pay2, audit] = await Promise.all([setting(db, "alert.error_spike", { on: true, minAffected: 20 }), setting(db, "alert.unfulfilled", { on: true, afterMinutes: 5 }), setting(db, "alert.audit_high", { on: true })]);
  const [u, a, e] = await db.batch([
    db.prepare(`SELECT count(*) AS n FROM purchases WHERE status = 'verified' AND is_test = 0 AND verified_at < ?`).bind(now - pay2.afterMinutes * MIN),
    db.prepare(`SELECT count(*) AS n FROM audit_flags WHERE status = 'open' AND risk = 'high'`),
    // 최근 1시간에 새로 걸린 기기가 기준 이상이고 그 앞 1시간의 2배가 넘는 묶음
    db.prepare(`SELECT g.id, g.title, count(*) FILTER (WHERE i.first_at >= ?1) AS now_n, count(*) FILTER (WHERE i.first_at < ?1) AS prev_n FROM error_groups g JOIN error_group_installs i ON i.group_id = g.id
            WHERE g.last_seen_at >= ?1 AND g.status IN ('new', 'investigating') AND i.first_at >= ?2 GROUP BY g.id HAVING count(*) FILTER (WHERE i.first_at >= ?1) >= ?3 AND count(*) FILTER (WHERE i.first_at >= ?1) > count(*) FILTER (WHERE i.first_at < ?1) * 2 ORDER BY now_n DESC LIMIT 5`).bind(now - HOUR3, now - 2 * HOUR3, spike.minAffected)
  ]);
  const value = { unfulfilled: pay2.on ? u.results[0].n : 0, auditHigh: audit.on ? a.results[0].n : 0, errorSpikes: spike.on ? e.results.map((r) => ({ id: r.id, title: r.title, affected: r.now_n })) : [] };
  await saveStmt(db, "state.alerts", value, now).run();
  return value;
}
async function economy(db, now) {
  const cur = await setting(db, "cron.cursor", { battle_logs: 0, asset_ledger: 0 });
  const max = (await db.batch([...quiet(db), db.prepare("SELECT (SELECT coalesce(max(id), 0) FROM battle_logs) AS b, (SELECT coalesce(max(id), 0) FROM asset_ledger) AS l")])).at(-1).results[0];
  const next = { battle_logs: Math.min(max.b, cur.battle_logs + CHUNK3), asset_ledger: Math.min(max.l, cur.asset_ledger + CHUNK3) };
  if (next.battle_logs === cur.battle_logs && next.asset_ledger === cur.asset_ledger) return { rows: 0, more: false };
  const add2 = `ON CONFLICT(day, platform, currency, direction, reason, is_paid) DO UPDATE SET amount = s.amount + excluded.amount, tx_count = s.tx_count + excluded.tx_count, updated_at = excluded.updated_at`;
  const into = "INSERT INTO stats_economy_daily AS s (day, platform, currency, direction, reason, is_paid, amount, tx_count, updated_at)";
  const flow2 = `CASE WHEN j.value::bigint > 0 THEN 'earn' ELSE 'spend' END`;
  await db.batch([
    db.prepare(`${into} SELECT t.day, coalesce(t.platform, 'web'), j.key, ${flow2}, 'BATTLE_' || upper(t.mode), 0, sum(abs(j.value::bigint)), count(*), ?1
            FROM battle_logs t, jsonb_each_text(t.currency_delta) j WHERE t.id > ?2 AND t.id <= ?3 AND j.value::bigint <> 0 AND j.key <> 'star_count' GROUP BY 1, 2, 3, 4, 5 ${add2}`).bind(now, cur.battle_logs, next.battle_logs),
    db.prepare(`${into} SELECT t.day, coalesce(t.platform, 'web'), j.key, ${flow2}, t.action, t.is_paid, sum(abs(j.value::bigint)), count(*), ?1
            FROM asset_ledger t, jsonb_each_text(t.currency_delta) j WHERE t.id > ?2 AND t.id <= ?3 AND t.action NOT IN ('SAVE_SYNC', 'MIGRATION', 'ADMIN_RESTORE') AND j.value::bigint <> 0 AND j.key <> 'star_count' GROUP BY 1, 2, 3, 4, 5, 6 ${add2}`).bind(now, cur.asset_ledger, next.asset_ledger),
    // 저장 올리기: 소모 경로마다 나눠서 (detail.totals = { '경로:재화': 양 }, 별은 spent_stars)
    db.prepare(`${into} SELECT t.day, coalesce(t.platform, 'web'), CASE split_part(j.key, ':', 2) WHEN 'stars' THEN 'spent_stars' ELSE split_part(j.key, ':', 2) END,
                'spend', split_part(j.key, ':', 1), 0, sum(j.value::bigint), count(*), ?1
            FROM asset_ledger t, json_each_text(t.detail -> 'totals') j WHERE t.id > ?2 AND t.id <= ?3 AND t.action = 'SAVE_SYNC' AND j.value::bigint > 0 GROUP BY 1, 2, 3, 5 ${add2}`).bind(now, cur.asset_ledger, next.asset_ledger),
    saveStmt(db, "cron.cursor", next, now)
  ]);
  return { rows: next.battle_logs - cur.battle_logs + next.asset_ledger - cur.asset_ledger, more: next.battle_logs < max.b || next.asset_ledger < max.l };
}
async function daily(db, now, day) {
  const put = `ON CONFLICT(day, platform, metric) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at WHERE stats_daily.value <> excluded.value`;
  const metrics = (src, names) => {
    const vals = names.map((n, i) => `(${i}, '${n}')`).join(", "), pick = names.map((n, i) => `WHEN ${i} THEN ${n}`).join(" ");
    return `INSERT INTO stats_daily (day, platform, metric, value, updated_at)
            WITH s AS (${src}), r AS (SELECT * FROM s UNION ALL SELECT 'all', ${names.map((n) => `coalesce(sum(${n}), 0)`).join(", ")} FROM s), k(i, name) AS (VALUES ${vals})
            SELECT ?1, r.platform, k.name, coalesce(CASE k.i ${pick} END, 0), ?2 FROM r, k WHERE true ${put}`;
  };
  const t0 = dayStart(day), t1 = t0 + DAY3;
  await db.batch([
    db.prepare(metrics(`SELECT platform, count(*) AS dau, count(*) FILTER (WHERE user_id IS NOT NULL) AS dau_linked, sum(sessions) AS sessions, sum(play_sec) AS play_sec, sum(fatal_sessions) AS fatal_sessions,
            sum(error_count) AS error_events, count(*) FILTER (WHERE error_count > 0) AS error_users FROM daily_activity WHERE day = ?1 GROUP BY platform`, ["dau", "dau_linked", "sessions", "play_sec", "fatal_sessions", "error_events", "error_users"])).bind(day, now),
    db.prepare(metrics("SELECT platform, count(*) AS new_users FROM installs WHERE first_day = ?1 GROUP BY platform", ["new_users"])).bind(day, now),
    db.prepare(metrics(`SELECT coalesce(platform, 'web') AS platform, count(*) AS new_accounts FROM users WHERE created_at >= ?3 AND created_at < ?4 GROUP BY 1`, ["new_accounts"])).bind(day, now, t0, t1),
    db.prepare(metrics(`SELECT platform, sum(amount_krw) AS revenue_krw, count(DISTINCT user_id) AS payers, count(*) AS purchases FROM purchases
            WHERE day = ?1 AND is_test = 0 AND status IN ('verified', 'fulfilled', 'refunded') GROUP BY platform`, ["revenue_krw", "payers", "purchases"])).bind(day, now),
    db.prepare(metrics(`SELECT platform, sum(refund_amount_krw) AS refund_krw FROM purchases WHERE status = 'refunded' AND is_test = 0 AND refunded_at >= ?3 AND refunded_at < ?4 GROUP BY platform`, ["refund_krw"])).bind(day, now, t0, t1)
  ]);
}
async function retention(db, now) {
  const today = kstDayKey(now), from = kstDayKey(now - 31 * DAY3);
  const rate = (n) => `CASE WHEN c.first_day + ${n} < ?1::date THEN round(1.0 * count(*) FILTER (WHERE EXISTS (SELECT 1 FROM daily_activity a WHERE a.day = c.first_day + ${n} AND a.install_id = c.install_id)) / count(*), 4) END`;
  await db.prepare(`INSERT INTO stats_retention AS t (cohort_day, platform, cohort_size, d1, d7, d30, updated_at)
        WITH c AS (SELECT first_day, install_id, platform FROM installs WHERE first_day >= ?2 AND first_day < ?1 UNION ALL SELECT first_day, install_id, 'all' FROM installs WHERE first_day >= ?2 AND first_day < ?1)
        SELECT first_day, platform, count(*), ${rate(1)}, ${rate(7)}, ${rate(30)}, ?3 FROM c GROUP BY first_day, platform
        ON CONFLICT(cohort_day, platform) DO UPDATE SET cohort_size = excluded.cohort_size, d1 = excluded.d1, d7 = excluded.d7, d30 = excluded.d30, updated_at = excluded.updated_at
            WHERE (t.cohort_size, t.d1, t.d7, t.d30) IS DISTINCT FROM (excluded.cohort_size, excluded.d1, excluded.d7, excluded.d30)`).bind(today, from, now).run();
}
async function balances(db, now) {
  const { results } = await db.prepare(balance_verify_default).bind(now - 25 * HOUR3).all();
  const bad = results.slice(0, 30);
  if (bad.length) {
    await db.batch(bad.map((r) => db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
            SELECT ?1, 'economy.balance_mismatch.v1', '스냅샷과 기록을 더한 값이 지금 잔고와 다름', 'high', ?2, ?3, ?4, ?5, 'balance', ?6, ?7, ?8
             WHERE NOT EXISTS (SELECT 1 FROM audit_flags WHERE user_id = ?1 AND rule = 'economy.balance_mismatch.v1' AND ref_id = ?6)`).bind(r.user_id, `지금 ${r.actual} ${r.currency}`, `계산 ${r.expected}`, r.actual, r.expected, `${r.week}:${r.currency}`, now, kstDayKey(now))));
  }
  const week = kstWeekKey(now), cp = await setting(db, "cron.checkpoint", { lastWeek: null });
  if (cp.lastWeek !== week) {
    await db.batch([...quiet(db), db.prepare(balance_checkpoint_default).bind(week, now, now - 7 * DAY3), saveStmt(db, "cron.checkpoint", { lastWeek: week }, now)]);
    return { mismatched: results.length, checkpoint: week };
  }
  return { mismatched: results.length };
}
async function cleanup(db, now) {
  const old = (n) => now - n * DAY3, LIMIT = 2e3;
  const byId = (table, where) => `DELETE FROM ${table} WHERE id IN (SELECT id FROM ${table} WHERE ${where} LIMIT ${LIMIT})`;
  const stmts = [
    db.prepare(byId("error_events", "created_at < ?")).bind(old(30)),
    db.prepare(byId("save_snapshots", "expires_at < ?")).bind(now),
    db.prepare(`DELETE FROM daily_activity WHERE day < ?`).bind(kstDayKey(old(400))),
    db.prepare(`DELETE FROM balance_checkpoints WHERE week < ?`).bind(kstWeekKey(old(56))),
    db.prepare(`DELETE FROM rate_limits WHERE minute < ?`).bind(Math.floor(now / MIN) - 60),
    db.prepare(`DELETE FROM idempotency_keys WHERE created_at < ?`).bind(old(7))
  ];
  const res = await db.batch(stmts);
  return res.reduce((n, r) => n + (r.meta?.changes || 0), 0) + await prune(db, now);
}
async function runCron(env2, now = Date.now(), force = null) {
  const db = env2.DB, day = kstDayKey(now), st = await setting(db, "cron.state", { hourlyAt: 0, day: null, step: 0 });
  const done = [];
  const step2 = async (name, fn) => {
    try {
      const r = await fn();
      done.push({ name, ...r && typeof r === "object" ? r : r == null ? {} : { n: r } });
      return true;
    } catch (e) {
      console.error("[cron]", name, e && e.stack || e);
      done.push({ name, error: String(e && e.message).slice(0, 200) });
      await recordServerError({ env: env2, now, day, endpoint: `cron/${name}`, platform: null, appVersion: null, installId: null, user: null }, e);
      return false;
    }
  };
  const next = { ...st };
  if (force === "daily" || !force && st.day !== day && now >= dayStart(day) + 30 * MIN) {
    const jobs = [["daily", () => daily(db, now, kstDayKey(now - DAY3))], ["retention", () => retention(db, now)], ["balances", () => balances(db, now)], ["cleanup", () => cleanup(db, now)]];
    for (const [i, [name, fn]] of jobs.entries()) {
      if (!force && i !== st.step) continue;
      await step2(name, fn);
    }
    next.step = force ? 0 : st.step + 1;
    if (force || next.step >= jobs.length) {
      next.step = 0;
      next.day = day;
      await db.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, memo, created_at) VALUES ('system', 'cron.daily', 'day', ?, '하루 집계 완료', ?)`).bind(day, now).run();
    }
  } else if (force === "hourly" || !force && now - st.hourlyAt >= HOUR3 - MIN) {
    const eco = await step2("economy", () => economy(db, now));
    await step2("daily", () => daily(db, now, day));
    if (eco && !done[0].more) next.hourlyAt = now;
  } else {
    let busy = null;
    await step2("archive", async () => busy = await archiveStep(env2, now));
    if (!busy) await step2("backup", () => backupStep(env2, now));
  }
  await step2("alerts", () => alerts(db, now));
  if (JSON.stringify(next) !== JSON.stringify(st)) await saveStmt(db, "cron.state", next, now).run();
  return done;
}

// src/index.js
applyGameData(game_data_default);
var router = new Router();
register(router);
register2(router);
register3(router);
register4(router);
register5(router);
register6(router);
register7(router);
register8(router);
register9(router);
var index_default = {
  async fetch(request, env2, execCtx) {
    const now = Date.now();
    if (request.method === "OPTIONS") return preflight(request, env2);
    let ctx = null;
    try {
      checkConfig(env2);
      const url = new URL(request.url);
      const found = router.match(request.method, url.pathname);
      if (!found) throw new ApiError(404, "NOT_FOUND", "없는 API입니다");
      if (found.allowed) throw new ApiError(405, "METHOD_NOT_ALLOWED", "허용되지 않는 방법입니다", { allowed: found.allowed });
      ctx = makeContext(request, env2, execCtx, found.params, now);
      if (found.route.auth === "user") await requireUser(ctx);
      return await found.route.handler(ctx);
    } catch (err) {
      if (err instanceof ApiError) return fail(request, env2, now, err);
      console.error("[unhandled]", err && err.stack || err);
      if (ctx) execCtx.waitUntil(recordServerError({ ...ctx, endpoint: ctx.url.pathname }, err));
      const detail = env2.ENVIRONMENT === "dev" ? { detail: String(err && err.message || err).slice(0, 300) } : void 0;
      return fail(request, env2, now, new ApiError(500, "SERVER_ERROR", "서버 오류", detail));
    }
  },
  // 10분마다 (cron.js) — 할 일은 그때 고름
  async scheduled(event, env2, execCtx) {
    checkConfig(env2);
    const done = await runCron(env2, event.scheduledTime || Date.now());
    if (done.some((d) => d.error)) console.error("[cron]", JSON.stringify(done));
  }
};

// src/lib/db.js
import pg from "npm:pg@8.16.3";
var PARSE = { 20: Number, 1700: Number, 1082: String, 114: String, 3802: String };
var types = { getTypeParser: (oid, format) => PARSE[oid] || pg.types.getTypeParser(oid, format) };
var RETRY = /* @__PURE__ */ new Set(["40P01", "40001"]);
var cache2 = /* @__PURE__ */ new Map();
function toPg(sql) {
  let out = cache2.get(sql);
  if (out) return out;
  let n = 0;
  out = sql.replace(/'(?:[^']|'')*'|\?(\d*)/g, (m, d) => m[0] === "'" ? m : `$${d || ++n}`);
  if (cache2.size > 500) cache2.clear();
  cache2.set(sql, out);
  return out;
}
var clean = (v) => v === void 0 ? null : typeof v === "string" && v.includes("\0") ? v.replaceAll("\0", "") : v;
var Stmt = class _Stmt {
  constructor(db, sql, args = [], cond = false) {
    this.db = db;
    this.sql = sql;
    this.args = args;
    this.cond = cond;
  }
  bind(...args) {
    return new _Stmt(this.db, this.sql, args.map(clean), this.cond);
  }
  ifChanged() {
    return new _Stmt(this.db, this.sql, this.args, true);
  }
  async on(client) {
    const r = await client.query({ text: toPg(this.sql), values: this.args, types });
    return { results: r.rows || [], meta: { changes: r.command === "SELECT" ? 0 : r.rowCount || 0 } };
  }
  all() {
    return this.on(this.db.pool);
  }
  run() {
    return this.on(this.db.pool);
  }
  async first() {
    return (await this.on(this.db.pool)).results[0] ?? null;
  }
};
function makeDb(pool) {
  const db = {
    pool,
    prepare: (sql) => new Stmt(db, sql),
    async batch(stmts, { guard = false } = {}) {
      for (let attempt = 0; ; attempt++) {
        const client = await pool.connect();
        let broken = null;
        try {
          await client.query("BEGIN");
          const out = [];
          for (const [i, s] of stmts.entries()) {
            if (s.cond && !(out[i - 1]?.meta.changes > 0)) {
              out.push({ results: [], meta: { changes: 0 } });
              continue;
            }
            out.push(await s.on(client));
            if (guard && i === 0 && out[0].meta.changes < 1) {
              await client.query("ROLLBACK");
              return stmts.map(() => ({ results: [], meta: { changes: 0 } }));
            }
          }
          await client.query("COMMIT");
          return out;
        } catch (e) {
          await client.query("ROLLBACK").catch((x) => {
            broken = x;
          });
          if (attempt < 2 && RETRY.has(e.code)) continue;
          throw e;
        } finally {
          client.release(broken || void 0);
        }
      }
    }
  };
  return db;
}
function openDb(connectionString, { max = 3, ssl } = {}) {
  const pool = new pg.Pool({ connectionString, max, idleTimeoutMillis: 2e4, connectionTimeoutMillis: 8e3, ...ssl === void 0 ? {} : { ssl } });
  pool.on("error", (e) => console.error("[db] 쉬는 연결이 끊김", e.message));
  return makeDb(pool);
}
var makeLimiter = (db, max) => ({
  async limit({ key }) {
    const minute = Math.floor(Date.now() / 6e4);
    const r = await db.prepare(`INSERT INTO rate_limits (key, minute, n) VALUES (?1, ?2, 1)
            ON CONFLICT (key) DO UPDATE SET n = CASE WHEN rate_limits.minute = ?2 THEN rate_limits.n + 1 ELSE 1 END, minute = ?2 RETURNING n`).bind(String(key).slice(0, 100), minute).first();
    return { success: r.n <= max };
  }
});

// src/lib/storage.js
var BUCKET = "archives";
function makeStorage(url, key) {
  const call = async (method, path, body, type = "application/gzip") => {
    const r = await fetch(`${url}/storage/v1/object/${path}`, {
      method,
      body,
      signal: AbortSignal.timeout(25e3),
      headers: { apikey: key, authorization: `Bearer ${key}`, ...body ? { "content-type": type, "x-upsert": "true" } : {} }
    });
    if (!r.ok) throw new Error(`파일 저장소 ${method} ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r;
  };
  return {
    put: async (path, bytes) => {
      await (await call("POST", `${BUCKET}/${path}`, bytes)).text();
    },
    /** 폴더 하나에 있는 파일 주소 (1,000개까지) */
    list: async (folder) => (await (await call("POST", `list/${BUCKET}`, JSON.stringify({ prefix: `${folder}/`, limit: 1e3 }), "application/json")).json()).filter((f) => f.id).map((f) => `${folder}/${f.name}`),
    del: async (path) => {
      try {
        await (await call("DELETE", `${BUCKET}/${path}`)).text();
      } catch (e) {
        if (!/ (?:404|400): .*not.?found/i.test(e.message)) throw e;
      }
    },
    // 이미 없으면 지운 것으로 침
    get: async (path) => new Uint8Array(await (await call("GET", `${BUCKET}/${path}`)).arrayBuffer())
  };
}

// src/projects.js
var GAME_DEV = "http://localhost:8099,http://127.0.0.1:8099,https://localhost,http://localhost,http://127.0.0.1,https://madoverlord-dev.pages.dev";
var PROJECTS = {
  zbprmbooxbymihwdhijn: { ENVIRONMENT: "dev", DEV_MOCK_IAP: "1", ALLOWED_ORIGINS: GAME_DEV }
  // 'Mad Overlord' = 개발용 (D-189)
};
var PROD = { ENVIRONMENT: "prod", DEV_MOCK_IAP: "", ALLOWED_ORIGINS: "https://localhost" };
function settingsOf(supabaseUrl) {
  const ref2 = (/^https:\/\/([a-z0-9]+)\.supabase\.co$/.exec(supabaseUrl || "") || [])[1];
  return Object.hasOwn(PROJECTS, ref2 || "") ? PROJECTS[ref2] : PROD;
}

// src/entry_edge.js
var get = (k) => Deno.env.get(k) || "";
var port = Number(get("LOCAL_PORT"));
var DB = openDb(port ? get("DB_URL") : get("SUPABASE_DB_URL"), { max: 2 });
var SUPABASE_URL = get("SUPABASE_URL");
var env = {
  DB,
  LIMITER: makeLimiter(DB, 30),
  SUPABASE_URL,
  STORAGE: makeStorage(SUPABASE_URL, get("SUPABASE_SERVICE_ROLE_KEY")),
  ARCHIVE_CHUNK: port ? Number(get("ARCHIVE_CHUNK")) || 0 : 0,
  BACKUP_CHUNK: port ? Number(get("BACKUP_CHUNK")) || 0 : 0,
  ...port ? { ENVIRONMENT: get("ENVIRONMENT"), ALLOWED_ORIGINS: get("ALLOWED_ORIGINS"), DEV_MOCK_IAP: get("DEV_MOCK_IAP") } : settingsOf(SUPABASE_URL)
};
var cronSecret = port ? get("CRON_SECRET") : null;
async function secretOfCron() {
  cronSecret ||= (await DB.prepare(`SELECT decrypted_secret AS s FROM vault.decrypted_secrets WHERE name = 'mo_cron_secret'`).first())?.s || null;
  return cronSecret || "";
}
var waitUntil = (p) => {
  const q = Promise.resolve(p).catch((e) => console.error("[waitUntil]", e?.message));
  globalThis.EdgeRuntime?.waitUntil?.(q);
};
function same2(a, b) {
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return d === 0;
}
async function handle(request) {
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/^(?:\/functions\/v1)?\/api(?=\/|$)/, "") || "/";
  url.searchParams.delete("forceFunctionRegion");
  if (url.pathname === "/internal/cron") {
    const sent = request.headers.get("x-cron-secret") || "", secret = request.method === "POST" && sent ? await secretOfCron() : "";
    if (secret.length < 32 || !same2(sent, secret)) return new Response("not found", { status: 404 });
    const at = env.ENVIRONMENT === "dev" ? Number(url.searchParams.get("time")) || Date.now() : Date.now();
    await index_default.scheduled({ scheduledTime: at }, env, { waitUntil });
    return new Response("ok");
  }
  return index_default.fetch(new Request(url, request), env, { waitUntil });
}
Deno.serve(port ? { port, hostname: "127.0.0.1", onListen() {
} } : {}, handle);
export {
  handle
};
