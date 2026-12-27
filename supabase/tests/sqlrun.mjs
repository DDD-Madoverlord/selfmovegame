// 검사에서 DB를 바로 읽고 쓰는 도구 (표준입력 SQL → JSON 행)
import { readFileSync } from 'node:fs';
import { makeDb } from '../src/lib/db.js';
import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DB_URL, max: 1 }), sql = readFileSync(0, 'utf8');
try { console.log(JSON.stringify(process.argv[2] === 'file' ? (await pool.query(sql), []) : (await makeDb(pool).prepare(sql).all()).results)); } catch (e) { console.error(e.message, '\n', sql.slice(0, 600)); process.exitCode = 1; }
await pool.end();
