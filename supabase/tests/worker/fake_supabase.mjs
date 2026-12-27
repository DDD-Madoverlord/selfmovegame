// 검사용 Supabase: Auth(구글 로그인 흉내 · 재발급 · 로그아웃 · 공개키) + 서버 함수로 넘겨주기 — 실제와 같은 주소 모양
//   구글 ID 토큰 자리에 'dev:<이름>:<이메일>'을 받음 (이 파일은 검사에서만 쓰고 배포되지 않음)
import { createServer } from 'node:http';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';

const b64 = v => Buffer.from(typeof v === 'string' || v instanceof Uint8Array ? v : JSON.stringify(v)).toString('base64url');
export async function startFake(dbUrl, fnPort, port = 0) {
    const pool = new pg.Pool({ connectionString: dbUrl, max: 4 }), pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    pool.on('error', () => {});
    const jwk = { ...await crypto.subtle.exportKey('jwk', pair.publicKey), alg: 'ES256', kid: 'test-key', use: 'sig' };
    const refresh = new Map(), codes = new Map(), files = new Map(), down = { auth: false };
    let url;
    const sign = async (claims, head = {}, key = pair.privateKey) => {
        const t = `${b64({ alg: 'ES256', typ: 'JWT', kid: 'test-key', ...head })}.${b64(claims)}`;
        return `${t}.${b64(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(t))))}`;
    };
    const claimsOf = (uid, sid, ttl = 3600) => ({ iss: `${url}/auth/v1`, sub: uid, aud: 'authenticated', role: 'authenticated', session_id: sid, is_anonymous: false, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + ttl });
    const issue = async (uid, sid) => { const rt = randomBytes(12).toString('base64url'); refresh.set(rt, { uid, sid, used: 0, next: null }); return { access_token: await sign(claimsOf(uid, sid)), refresh_token: rt, token_type: 'bearer', expires_in: 3600 }; };
    const login = async (idToken, provider = 'google') => {
        const [kind, name, email] = String(idToken).split(':');
        if (kind !== 'dev' || !name) return null;
        const c = await pool.connect();
        try {
            await c.query('BEGIN');
            await c.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [name]);
            let uid = (await c.query('SELECT user_id FROM auth.identities WHERE provider = $2 AND provider_id = $1', [`dev-${name}`, provider])).rows[0]?.user_id;
            if (!uid) {
                uid = (await c.query('INSERT INTO auth.users (email) VALUES ($1) RETURNING id', [email || `${name}@example.com`])).rows[0].id;
                await c.query('INSERT INTO auth.identities (provider_id, user_id, provider) VALUES ($1, $2, $3)', [`dev-${name}`, uid, provider]);
            }
            const sid = (await c.query('INSERT INTO auth.sessions (user_id) VALUES ($1) RETURNING id', [uid])).rows[0].id;
            await c.query('COMMIT');
            return issue(uid, sid);
        } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    };
    const token = async (grant, b) => {
        if (grant === 'id_token') return login(b.id_token);
        if (grant === 'pkce') { const c = codes.get(b.auth_code); codes.delete(b.auth_code); return c && createHash('sha256').update(b.code_verifier || '').digest('base64url') === c.challenge ? login(c.id) : null; }
        const r = refresh.get(b.refresh_token);
        if (!r || !(await pool.query('SELECT 1 FROM auth.sessions WHERE id = $1', [r.sid])).rowCount) return null;
        if (r.used) return Date.now() - r.used < 10000 ? r.next : null;   // 실제처럼 10초 안에는 같은 답
        r.used = Date.now();
        return (r.next = await issue(r.uid, r.sid));
    };
    const srv = createServer(async (req, res) => {
        const u = new URL(req.url, url), chunks = [];
        for await (const c of req) chunks.push(c);
        const body = Buffer.concat(chunks);
        const send = (status, j, h = {}) => { res.writeHead(status, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', ...h }); res.end(j === undefined ? '' : JSON.stringify(j)); };
        try {
            if (u.pathname.startsWith('/functions/v1/')) {
                const h = { ...req.headers, 'x-forwarded-for': req.headers['x-test-ip'] || '127.0.0.1' };
                delete h.host; delete h.connection; delete h['content-length']; delete h['transfer-encoding'];
                const r = await fetch(`http://127.0.0.1:${fnPort}${u.pathname.replace('/functions/v1', '')}${u.search}`, { method: req.method, headers: h, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body });
                res.writeHead(r.status, Object.fromEntries([...r.headers].filter(([k]) => !['content-encoding', 'transfer-encoding', 'content-length'].includes(k))));
                return res.end(Buffer.from(await r.arrayBuffer()));
            }
            if (u.pathname === '/__who') { down.who = u.searchParams.get('name'); return send(200, {}); }   // 다음에 로그인할 사람 (브라우저 검사)
            if (u.pathname === '/storage/v1/object/list/archives') {
                if (req.headers.authorization !== 'Bearer test-service-key' || down.storage) return send(down.storage ? 500 : 400, { message: 'denied' });
                const { prefix, limit } = JSON.parse(body.toString()), at = `/storage/v1/object/archives/${prefix}`;
                return send(200, [...files.keys()].filter(k => k.startsWith(at) && !k.slice(at.length).includes('/')).slice(0, limit).map(k => ({ name: k.slice(at.length), id: 'x' })));
            }
            if (u.pathname.startsWith('/storage/v1/object/archives/')) {   // 비공개 파일 저장소
                if (req.headers.authorization !== 'Bearer test-service-key' || down.storage) return send(down.storage ? 500 : 400, { message: 'denied' });
                if (req.method === 'POST') { files.set(u.pathname, down.corrupt ? body.subarray(1) : body); return send(200, { Key: u.pathname }); }
                if (req.method === 'DELETE') return files.delete(u.pathname) ? send(200, { message: 'Successfully deleted' }) : send(400, { statusCode: '404', error: 'not_found', message: 'Object not found' });
                const f = files.get(u.pathname);
                if (!f) return send(404, { message: 'Object not found' });
                res.writeHead(200, { 'content-type': 'application/gzip' });
                return res.end(f);
            }
            if (req.method === 'OPTIONS') return send(204);
            if (down.auth) return send(503, { msg: 'down' });
            if (u.pathname === '/auth/v1/.well-known/jwks.json') return send(200, { keys: [jwk] });
            if (u.pathname === '/auth/v1/authorize') {
                const code = randomUUID(), to = new URL(u.searchParams.get('redirect_to')), who = down.who || 'redirect', back = q => { for (const [k, v] of Object.entries(q)) to.searchParams.set(k, v); return to.href; };
                if (who === 'cancel') return send(302, undefined, { location: back({ error: 'access_denied', error_description: 'x' }) });
                codes.set(code, { id: `dev:${who}:${who}@example.com`, challenge: u.searchParams.get('code_challenge') });
                return send(302, undefined, { location: back({ code }) });
            }
            if (u.pathname === '/auth/v1/token') { const r = await token(u.searchParams.get('grant_type'), JSON.parse(body.toString() || '{}')); return r ? send(200, r) : send(400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid' }); }
            if (u.pathname === '/auth/v1/logout') {
                const c = JSON.parse(Buffer.from((req.headers.authorization || '').split('.')[1] || 'e30', 'base64url').toString());
                await pool.query('DELETE FROM auth.sessions WHERE id = $1', [c.session_id || null]);
                return send(204);
            }
            send(404, { msg: 'not found' });
        } catch (e) { send(502, { msg: String(e.message) }); }
    });
    await new Promise(r => srv.listen(port, '127.0.0.1', r));
    url = `http://127.0.0.1:${srv.address().port}`;
    return { url, files, sign, claimsOf, down, login: async (name, provider) => { const r = await login(`dev:${name}:${name}@example.com`, provider); return { accessToken: r.access_token, refreshToken: r.refresh_token, expiresIn: 3600 }; },
        logout: t => fetch(`${url}/auth/v1/logout?scope=local`, { method: 'POST', headers: { authorization: `Bearer ${t}` } }),
        async stop() { srv.closeAllConnections?.(); srv.close(); await pool.end().catch(() => {}); } };
}
