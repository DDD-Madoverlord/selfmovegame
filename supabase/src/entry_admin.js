/* Supabase 서버 함수 'admin'의 시작점 (D-191 · D-195)
   대시보드(별도 git game-admin-dashboard, Cloudflare)가 전달한 요청만 받음. 형식: 그 git의 docs/게임_연결_형식.md
     x-mo-proxy = 대시보드만 아는 무작위 값. 틀리면 404 (있는지도 알려 주지 않음). 맞는지는 admin_settings['admin.proxy'].hash(SHA-256)로 — 원문은 Cloudflare에만 있음
     x-mo-admin = 누가 · 이 게임에서 어떤 권한인지 (x-mo-proxy가 맞을 때만 믿음 — admin/auth.js)
   받아들인 요청의 답에는 x-mo-ready: 1 을 붙임 → 대시보드가 '비밀 값이 안 맞음'(404)과 '없는 번호'(404)를 구분 */
import app from './admin.js';
import { openDb } from './lib/db.js';
import { makeStorage } from './lib/storage.js';
import { settingsOf } from './projects.js';
import { sha256Hex } from './lib/crypto.js';

const get = k => Deno.env.get(k) || '';
const port = Number(get('LOCAL_PORT'));   // 이 컴퓨터에서 검사할 때만
const DB = openDb(port ? get('DB_URL') : get('SUPABASE_DB_URL'), { max: 2 });
const env = { DB, STORAGE: makeStorage(get('SUPABASE_URL'), get('SUPABASE_SERVICE_ROLE_KEY')), ENVIRONMENT: port ? get('ENVIRONMENT') : settingsOf(get('SUPABASE_URL')).ENVIRONMENT };
const waitUntil = p => { const q = Promise.resolve(p).catch(e => console.error('[waitUntil]', e?.message)); globalThis.EdgeRuntime?.waitUntil?.(q); };
function same(a, b) {
    let d = a.length ^ b.length;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
    return d === 0;
}
let proxy = { hash: '', at: 0 };
/** 웹서버가 보낸 값인지. 배포 때 값이 바뀌므로 다르면 DB에서 다시 읽음 (5초에 한 번만 — 엉터리 요청으로 DB를 바쁘게 하지 못하게) */
async function fromProxy(sent) {
    if (sent.length < 32 || sent.length > 200) return false;
    const h = await sha256Hex(sent);
    if (proxy.hash && same(h, proxy.hash)) return true;
    if (Date.now() - proxy.at < 5000) return false;
    const r = await DB.prepare(`SELECT value ->> 'hash' AS h FROM admin_settings WHERE key = 'admin.proxy'`).first();
    proxy = { hash: /^[0-9a-f]{64}$/.test(r?.h || '') ? r.h : '', at: Date.now() };
    return !!proxy.hash && same(h, proxy.hash);
}
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

Deno.serve(port ? { port, hostname: '127.0.0.1', onListen() {} } : {}, async request => {
    const url = new URL(request.url);
    try {
        if (!await fromProxy(request.headers.get('x-mo-proxy') || '')) return json(404, { ok: false, error: { code: 'NOT_FOUND', message: 'not found' } });
    } catch (e) {
        console.error('[admin] DB', e?.message);
        return json(503, { ok: false, error: { code: 'NOT_READY', message: 'DB에 연결하지 못했습니다' } });
    }
    url.pathname = url.pathname.replace(/^(?:\/functions\/v1)?\/admin(?=\/|$)/, '') || '/';
    url.searchParams.delete('forceFunctionRegion');
    const res = await app.fetch(new Request(url, request), env, { waitUntil });
    res.headers.set('x-mo-ready', '1');
    return res;
});
