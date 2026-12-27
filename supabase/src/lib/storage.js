/* 비공개 파일 저장소 (Supabase Storage, 바구니 'archives') — 서버 함수만 쓰는 서버 키로 */
const BUCKET = 'archives';

export function makeStorage(url, key) {
    const call = async (method, path, body, type = 'application/gzip') => {
        const r = await fetch(`${url}/storage/v1/object/${path}`, { method, body, signal: AbortSignal.timeout(25000),
            headers: { apikey: key, authorization: `Bearer ${key}`, ...(body ? { 'content-type': type, 'x-upsert': 'true' } : {}) } });
        if (!r.ok) throw new Error(`파일 저장소 ${method} ${r.status}: ${(await r.text()).slice(0, 200)}`);
        return r;
    };
    return {
        put: async (path, bytes) => { await (await call('POST', `${BUCKET}/${path}`, bytes)).text(); },
        /** 폴더 하나에 있는 파일 주소 (1,000개까지) */
        list: async folder => (await (await call('POST', `list/${BUCKET}`, JSON.stringify({ prefix: `${folder}/`, limit: 1000 }), 'application/json')).json()).filter(f => f.id).map(f => `${folder}/${f.name}`),
        del: async path => { try { await (await call('DELETE', `${BUCKET}/${path}`)).text(); } catch (e) { if (!/ (?:404|400): .*not.?found/i.test(e.message)) throw e; } },   // 이미 없으면 지운 것으로 침
        get: async path => new Uint8Array(await (await call('GET', `${BUCKET}/${path}`)).arrayBuffer())
    };
}
