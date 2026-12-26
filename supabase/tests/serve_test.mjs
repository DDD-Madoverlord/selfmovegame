// 브라우저 검사용 서버 (시험 Supabase + 서버 함수): node tests/serve_test.mjs <게임 주소> → 첫 줄에 { url, db }
import { startWorker } from './worker/harness.mjs';
const w = await startWorker({ origins: process.argv[2], port: 9100 + Math.floor(Math.random() * 500) });
console.log(JSON.stringify({ url: w.fake.url, db: w.state }));
process.stdin.resume();
process.stdin.on('end', async () => { await w.stop(); process.exit(0); });
