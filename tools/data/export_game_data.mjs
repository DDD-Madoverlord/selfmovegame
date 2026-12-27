// 서버용 게임 데이터 내보내기 (D-165): 게임이 시작할 때 등록하는 파츠 · 세트 표(registerAllSets2 · registerV2Parts)를
// 끝까지 등록한 뒤, 경제 규칙에 쓰는 데이터만 JSON으로 → supabase/src/generated/game_data.json
// 서버는 이 JSON으로 같은 표를 채우고(rules/gameData_v2.js) 게임과 같은 규칙 코드로 계산한다.
// 사용: node tools/data/export_game_data.mjs   (파츠 · 세트를 바꾸면 다시 실행)
//       node tools/data/export_game_data.mjs --check   (파일이 최신인지만 확인, 다르면 종료 코드 1)
import '../tests/node/shim.mjs';
import { createHash } from 'node:crypto';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { registerAllSets2 } = await import('../../js/engine_v2/sets2/index.js');
const { registerV2Parts } = await import('../../js/engine_v2/partsExtra_v2.js');
registerAllSets2(); registerV2Parts();
const { PARTS_DB } = await import('../../js/data/parts.js');
const { SETS } = await import('../../js/engine_v2/sets_v2.js');
const { VERSION, BUILD } = await import('../../js/version_v2.js');

// 전투 전용(스킬 동작 kit · kitAttack)과 함수는 뺌 — 경제 규칙에 안 씀
const strip = v => JSON.parse(JSON.stringify(v, (k, x) => (k === 'kit' || k === 'kitAttack' || typeof x === 'function' ? undefined : x)));
const body = { parts: strip(PARTS_DB), sets: strip(SETS) };
const hash = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16);
const out = { format: 1, hash, appVersion: VERSION, appBuild: BUILD, ...body };
const file = resolve(here, '../../supabase/src/generated/game_data.json');
if (process.argv.includes('--check')) {
    const cur = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).hash : null;
    console.log(cur === hash ? `game_data.json 최신 (hash ${hash})` : `game_data.json 낡음: 파일 ${cur} ≠ 지금 ${hash} — node tools/data/export_game_data.mjs 다시 실행`);
    process.exit(cur === hash ? 0 : 1);
}
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(out));
const count = Object.values(body.parts).reduce((n, l) => n + l.length, 0);
console.log(`game_data.json: 파츠 ${count}개 · 세트 ${Object.keys(body.sets).length}개 · hash ${hash} · ${JSON.stringify(out).length} bytes`);
