/* Supabase 서버 함수 'api'의 시작점 (D-188) — 주소 …/functions/v1/api/v1/* 를 index.js(게임 API)로 넘김
   POST /internal/cron : 10분마다 DB 예약(pg_cron)이 부름, x-cron-secret 확인 */
import app from './index.js';
import { openDb, makeLimiter } from './lib/db.js';
import { makeStorage } from './lib/storage.js';
import { settingsOf } from './projects.js';

const get = k => Deno.env.get(k) || '';
const port = Number(get('LOCAL_PORT'));   // 이 컴퓨터에서 검사할 때만
const DB = openDb(port ? get('DB_URL') : get('SUPABASE_DB_URL'), { max: 2 });
const SUPABASE_URL = get('SUPABASE_URL');
const env = { DB, LIMITER: makeLimiter(DB, 30), SUPABASE_URL, STORAGE: makeStorage(SUPABASE_URL, get('SUPABASE_SERVICE_ROLE_KEY')), ARCHIVE_CHUNK: port ? Number(get('ARCHIVE_CHUNK')) || 0 : 0, BACKUP_CHUNK: port ? Number(get('BACKUP_CHUNK')) || 0 : 0,
    ...(port ? { ENVIRONMENT: get('ENVIRONMENT'), ALLOWED_ORIGINS: get('ALLOWED_ORIGINS'), DEV_MOCK_IAP: get('DEV_MOCK_IAP') } : settingsOf(SUPABASE_URL)) };
/** 예약 호출 확인 값: DB의 금고(vault)에만 있음 — DB 예약과 서버 함수가 같은 곳에서 읽으므로 따로 넣을 비밀 값이 없음 */
let cronSecret = port ? get('CRON_SECRET') : null;
async function secretOfCron() {
    cronSecret ||= (await DB.prepare(`SELECT decrypted_secret AS s FROM vault.decrypted_secrets WHERE name = 'mo_cron_secret'`).first())?.s || null;
    return cronSecret || '';
}
const waitUntil = p => { const q = Promise.resolve(p).catch(e => console.error('[waitUntil]', e?.message)); globalThis.EdgeRuntime?.waitUntil?.(q); };
function same(a, b) {
    let d = a.length ^ b.length;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
    return d === 0;
}

export async function handle(request) {
    const url = new URL(request.url);
    url.pathname = url.pathname.replace(/^(?:\/functions\/v1)?\/api(?=\/|$)/, '') || '/';
    url.searchParams.delete('forceFunctionRegion');   // 실행 지역 지정 (Supabase가 씀)
    if (url.pathname === '/internal/cron') {
        const sent = request.headers.get('x-cron-secret') || '', secret = request.method === 'POST' && sent ? await secretOfCron() : '';
        if (secret.length < 32 || !same(sent, secret)) return new Response('not found', { status: 404 });
        const at = env.ENVIRONMENT === 'dev' ? Number(url.searchParams.get('time')) || Date.now() : Date.now();   // 개발 서버만 시각을 바꿔 시험
        await app.scheduled({ scheduledTime: at }, env, { waitUntil });
        return new Response('ok');
    }
    return app.fetch(new Request(url, request), env, { waitUntil });
}

Deno.serve(port ? { port, hostname: '127.0.0.1', onListen() {} } : {}, handle);
