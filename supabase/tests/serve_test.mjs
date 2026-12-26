// 브라우저 검사용 서버 (시험 Supabase + 서버 함수): node tests/serve_test.mjs <게임 주소> → 첫 줄에 { url, db }
import { startWorker } from './worker/harness.mjs';
const [kind, state, supabaseUrl] = process.argv.slice(2);   // 'admin' <DB> = 대시보드
const w = kind === 'admin' ? await startWorker({ config: 'admin', sharedState: state, ready: '/admin/v1/me', supabaseUrl, port: 9700 + Math.floor(Math.random() * 200) }) : await startWorker({ origins: kind, port: 9100 + Math.floor(Math.random() * 500) });
console.log(JSON.stringify({ url: kind === 'admin' ? w.base : w.fake.url, db: w.state }));
process.stdin.resume();
process.stdin.on('end', async () => { await w.stop(); process.exit(0); });
