/* 서버 함수 묶기: src/entry_edge.js → functions/api/index.js (게임 규칙 js/engine_v2/rules까지 한 파일로) · src/entry_admin.js → functions/admin/index.js
   node tools/build.mjs */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join, isAbsolute } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const plugin = {
    name: 'mo', setup(b) {
        b.onResolve({ filter: /^pg$/ }, () => ({ path: 'npm:pg@8.16.3', external: true }));
    }
};
export const bundle = (entry, outfile) => build({ entryPoints: [join(ROOT, entry)], outfile: isAbsolute(outfile) ? outfile : join(ROOT, outfile), bundle: true, format: 'esm', platform: 'neutral', target: 'es2022', charset: 'utf8',
    loader: { '.sql': 'text', '.json': 'json' }, plugins: [plugin], legalComments: 'none', logLevel: 'error', banner: { js: '// 자동으로 만든 파일 — supabase/src를 고친 뒤 node tools/build.mjs (직접 고치지 않음)' } });
if (process.argv[1]?.endsWith('build.mjs')) { for (const [a, b] of [['src/entry_edge.js', 'functions/api/index.js'], ['src/entry_admin.js', 'functions/admin/index.js']]) { await bundle(a, b); console.log(b); } }
