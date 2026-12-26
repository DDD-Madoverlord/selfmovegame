/* DB 연결 (D-188): Supabase Postgres를 prepare · bind · first · all · run · batch 모양으로 — 서버 함수(Deno) · 대시보드(Cloudflare) · 검사(Node)가 같이 씀
   - 물음표 자리(?, ?1)를 $1로 바꿈. 값은 항상 따로 보내므로 글이 SQL로 읽히지 않음
   - batch = 트랜잭션 하나 (중간에 실패하면 모두 되돌림). 교착(서로 기다림)으로 취소되면 처음부터 한 번 더
   - batch(stmts, { guard: true }) = 첫 문장이 한 줄도 못 바꾸면 나머지를 하지 않고 모두 되돌림
     → '저장이 실제로 바뀌었을 때만 기록 · 보상을 남김'. 동시에 두 요청이 와도 하나만 적용됨
   - stmt.ifChanged() = 같은 batch의 바로 앞 문장이 무언가 바꿨을 때만 실행 (관리자 작업 이력) */
import pg from 'pg';

// bigint(20) · numeric(1700)은 숫자로 (시각 ms · 번호 · 합계 모두 2^53 안), 날짜(1082) · JSON(114 · 3802)은 글 그대로 (코드가 직접 JSON.parse)
const PARSE = { 20: Number, 1700: Number, 1082: String, 114: String, 3802: String };
const types = { getTypeParser: (oid, format) => PARSE[oid] || pg.types.getTypeParser(oid, format) };
const RETRY = new Set(['40P01', '40001']);

const cache = new Map();
/** ? · ?3 → $n (작은따옴표 안은 그대로) */
export function toPg(sql) {
    let out = cache.get(sql);
    if (out) return out;
    let n = 0;
    out = sql.replace(/'(?:[^']|'')*'|\?(\d*)/g, (m, d) => (m[0] === "'" ? m : `$${d || ++n}`));
    if (cache.size > 500) cache.clear();
    cache.set(sql, out);
    return out;
}
/** Postgres는 글 속 NUL 글자를 받지 않음 */
const clean = v => (v === undefined ? null : typeof v === 'string' && v.includes('\0') ? v.replaceAll('\0', '') : v);

class Stmt {
    constructor(db, sql, args = [], cond = false) { this.db = db; this.sql = sql; this.args = args; this.cond = cond; }
    bind(...args) { return new Stmt(this.db, this.sql, args.map(clean), this.cond); }
    ifChanged() { return new Stmt(this.db, this.sql, this.args, true); }
    async on(client) {
        const r = await client.query({ text: toPg(this.sql), values: this.args, types });
        return { results: r.rows || [], meta: { changes: r.command === 'SELECT' ? 0 : r.rowCount || 0 } };
    }
    all() { return this.on(this.db.pool); }
    run() { return this.on(this.db.pool); }
    async first() { return (await this.on(this.db.pool)).results[0] ?? null; }
}

export function makeDb(pool) {
    const db = {
        pool,
        prepare: sql => new Stmt(db, sql),
        async batch(stmts, { guard = false } = {}) {
            for (let attempt = 0; ; attempt++) {
                const client = await pool.connect();
                let broken = null;
                try {
                    await client.query('BEGIN');
                    const out = [];
                    for (const [i, s] of stmts.entries()) {
                        if (s.cond && !(out[i - 1]?.meta.changes > 0)) { out.push({ results: [], meta: { changes: 0 } }); continue; }
                        out.push(await s.on(client));
                        if (guard && i === 0 && out[0].meta.changes < 1) {
                            await client.query('ROLLBACK');
                            return stmts.map(() => ({ results: [], meta: { changes: 0 } }));
                        }
                    }
                    await client.query('COMMIT');
                    return out;
                } catch (e) {
                    await client.query('ROLLBACK').catch(x => { broken = x; });
                    if (attempt < 2 && RETRY.has(e.code)) continue;
                    throw e;
                } finally {
                    client.release(broken || undefined);
                }
            }
        }
    };
    return db;
}

/** 연결 묶음. 서버 함수는 실행 공간마다 적게 (무료 DB의 동시 연결이 적음) */
export function openDb(connectionString, { max = 3, ssl } = {}) {
    const pool = new pg.Pool({ connectionString, max, idleTimeoutMillis: 20000, connectionTimeoutMillis: 8000, ...(ssl === undefined ? {} : { ssl }) });
    pool.on('error', e => console.error('[db] 쉬는 연결이 끊김', e.message));
    return makeDb(pool);
}

/** 1분 제한 (Cloudflare LIMITER와 같은 모양): limit({ key }) → { success } */
export const makeLimiter = (db, max) => ({
    async limit({ key }) {
        const minute = Math.floor(Date.now() / 60000);
        const r = await db.prepare(`INSERT INTO rate_limits (key, minute, n) VALUES (?1, ?2, 1)
            ON CONFLICT (key) DO UPDATE SET n = CASE WHEN rate_limits.minute = ?2 THEN rate_limits.n + 1 ELSE 1 END, minute = ?2 RETURNING n`).bind(String(key).slice(0, 100), minute).first();
        return { success: r.n <= max };
    }
});
