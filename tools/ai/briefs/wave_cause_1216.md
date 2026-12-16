[작업 — 읽기 전용 조사] 타락 히어로 커먼 조합(`head_hero`, `body_hero`, `arm_hero_wave`, `leg_hero_hover`, 강화 Lv5)이 구역 3 노말에서 3-7 · 3-8 · 3-9 · 3-10 네 판을 **항상 시간 초과**로 지는 까닭을 찾는다. 파일은 고치지 않는다.

이미 잰 것 (자동 전투 `tools/tests/balance_sim.py`, 배속 3, 스킬 자동)
- 지금 값: 구역 3 노말 2/11 (3-1 · 3-4만 승).
- 팔(`js/data/parts.js` 의 `arm_hero_wave` `stats.dps` 300)만 660으로: 7/11. 3-1~3-6 · 3-B 승, 3-7~3-10 은 제한 시간(240~255초)까지 가서 ★1로 짐.
- 팔만 840으로: 똑같이 7/11. 앞 판들은 더 빨라지는데(100~138초) 3-7~3-10 은 여전히 제한 시간 끝까지 감.
- 캐릭터 전체 공격 배율(`liveTune` `charAtk.hero`) ×1.4: 7/11 (같은 네 판 시간 초과), ×1.6: 10/11 (3-10만 시간 초과).
- 결과 파일 예: `tools/tests/_out/balance_1214_wave/hero_arm660_normal.json`, `hero_arm840_normal.json` (판마다 time · limit · stars · dist · kills · over).

알고 싶은 것
1. 3-7~3-10 이 3-1~3-6 과 무엇이 다른가 (`js/engine_v2/stages_v2.js` 구역 3: 적 구성 · 거점 · 바리케이드 · 기믹 · 제한 시간 · 거리). 이 조합이 거기서 시간을 어디에 쓰는가 — 거점/바리케이드를 못 부숨? 특정 적(방패 · 치유 · 숨는 적 · 뒤에 머무는 적)을 못 잡음? 밀려나거나 기절해서 못 나아감? 사거리 문제?
2. 팔 `stats.dps` 를 올리는 것과 `charAtk.hero` 를 올리는 것이 실제 피해에 어떻게 다르게 들어가는가 (`js/engine_v2/progress_v2.js` `statsFor`, `battle_v2.js` 의 `playerDps` · `unit()`, 기본 공격 · 스킬 `tripleWave` · 다른 부위 스킬 · 거점 피해 계산). 팔을 2.8배로 해도 안 되고 전체 1.6배는 되는 까닭.
3. 가장 작은 고침 후보 2~3개 (예: 어둠 파동의 거점/바리케이드 피해, 특정 스킬 계수, 사거리, 관통). 각 후보가 다른 조합(타락 기사 세트 `hero_a` — `tools/tests/balance_sim.py` BUILDS 참고)에 미치는 영향도 적는다.
필요하면 `node` 로 모듈을 불러 숫자를 직접 계산해도 된다(브라우저 측정은 하지 않아도 됨). 근거는 file:line. 추측은 추측이라고 적는다.
