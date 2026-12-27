// 기록 보관 검사 (D-192): 주별 파일 · 확인 · 정리 · 내려받기
//   node tests/worker/test_archive.mjs   (supabase 폴더에서)
import { gunzipSync } from 'node:zlib';
import { startWorker, makeChecker } from './harness.mjs';

const { check, done } = makeChecker();
const w = await startWorker({ chunk: 40 });
let admin = null, code = 1;
const one = q => w.sql(q)[0], H = 3600000, D = 86400000;
const kst = s => Date.parse(`${s}+09:00`);
const setting = (k, v) => w.sql(`INSERT INTO admin_settings (key, value, updated_at) VALUES ('${k}', '${JSON.stringify(v)}', 0) ON CONFLICT (key) DO UPDATE SET value = excluded.value`);
/** 다른 큰 일(하루 · 1시간)이 끝난 상태로 예약을 실행 → 보관만 */
const tick = async at => { setting('cron.state', { hourlyAt: at, day: new Date(at + 9 * H).toISOString().slice(0, 10), step: 0 }); return (await w.cron(at)).status; };
/** 하루 일의 마지막(정리)만 */
const clean = async at => { setting('cron.state', { hourlyAt: at, day: 'x', step: 3 }); return (await w.cron(at)).status; };
const U = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const battles = (n, day, x = {}) => w.sql(`INSERT INTO battle_logs (user_id, request_key, mode, stage_id, difficulty, character_id, result, clear_time_ms, kill_count, stars_mask, detail, claimed_dm, granted_dm, currency_delta, balances_after, suspicious, platform, created_at, day)
    SELECT ('00000000-0000-4000-8000-' || lpad((1 + i % 2)::text, 12, '0'))::uuid, gen_random_uuid(), 'stage', '2-3', 'hard', 'mech', CASE WHEN i % 4 = 0 THEN 'lose' ELSE 'win' END, 61500, 30, 5, '{"memo":"=위험, \\"따옴표\\""}', 100, 100, '{"dark_matter":100}', '{"dark_matter":900}', ${x.suspicious || 0}, 'web', ${kst(`${day}T12:00:00`)} + i, '${day}' FROM generate_series(1, ${n}) i`);
const ledger = (n, day) => w.sql(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, detail, created_at, day) SELECT '${U(1)}', gen_random_uuid()::text, 'SAVE_SYNC', 'save_sync', '{"dark_matter":-120}', '{"totals":{"PART_UPGRADE:dark_matter":120}}', ${kst(`${day}T12:00:00`)} + i, '${day}' FROM generate_series(1, ${n}) i`);
const week = (kind, d) => one(`SELECT * FROM archive_weeks WHERE kind = '${kind}' AND week = '${d}'`), count = t => one(`SELECT count(*) AS n FROM ${t}`).n;
try {
    for (const n of [1, 2]) w.sql(`INSERT INTO users (user_no, id, nickname, created_at, last_login_at, last_seen_at, updated_at) VALUES (${n}, '${U(n)}', '별명${n}', 0, 0, 0, 0)`);
    // 2026-12-07(월) ~ 13(일) 주: 판 100건 · 원장 3건, 다음 주: 판 5건
    battles(60, '2026-12-08'); battles(3, '2026-12-14'); battles(40, '2026-12-13'); battles(2, '2026-12-20'); ledger(3, '2026-12-13');   // 날짜와 번호 순서가 조금 엇갈리게

    console.log('[1] 주별 저장');
    await tick(kst('2026-12-13T23:50:00')); await tick(kst('2026-12-14T00:30:00'));
    check(count('archive_weeks') === 0, '그 주가 끝나고 한 시간이 지나기 전에는 저장하지 않음');
    await tick(kst('2026-12-14T01:10:00'));
    check(week('battle', '2026-12-07').status === 'open' && week('ledger', '2026-12-07').status === 'done', '큰 주는 나눠서 저장 (한 번에 40건으로 시험)');
    await tick(kst('2026-12-14T01:20:00')); await tick(kst('2026-12-14T01:30:00'));
    const b = week('battle', '2026-12-07'), s = JSON.parse(b.summary), parts = w.sql(`SELECT * FROM archive_files WHERE kind = 'battle' ORDER BY part`);
    check(b.status === 'done' && b.rows === 100 && parts.map(p => p.rows).join() === '40,40,20' && s.users === 2 && s.wins === 75 && s.dm === 10000, '판 100건 = 파일 세 개(40 · 40 · 20) · 요약(유저 2 · 클리어 75)', { b, parts: parts.map(p => p.rows) });
    const text = parts.map(p => gunzipSync(w.fake.files.get(`/storage/v1/object/archives/${p.path}`)).toString()).join(''), lines = text.trimEnd().split('\r\n');
    check(lines.length === 101 && lines[0].startsWith('\ufeff"번호","유저","시각(한국)"') && lines[1].includes('"MO-000002","2026-12-08 12:00:00","스테이지","2-3","","하드","mech","클리어","61.5","30","O","","O"') && lines[1].includes('"DM +100"'), '이어 붙이면 제목 한 줄 + 100줄, 한국 시각 · 한글', lines[1]);
    check(!text.includes('별명') && lines[1].endsWith('"{""memo"":""=위험, \\""따옴표\\""""}"'), '닉네임은 없음 · 상세(JSON)의 따옴표가 깨지지 않음', lines[1].slice(-60));
    const led = gunzipSync(w.fake.files.get('/storage/v1/object/archives/ledger/2026-12-07/part-001.csv.gz')).toString();
    check(led.includes('"강화 · 구매","","DM -120","파츠 강화 DM -120"'), '습득 내역: 무엇에 썼는지 한글로', led.split('\r\n')[1]);
    await tick(kst('2026-12-15T01:30:00'));
    check(count('archive_weeks') === 2, '이번 주가 끝나기 전에는 더 만들지 않음');
    await tick(kst('2026-12-21T01:10:00'));
    check(week('battle', '2026-12-14').rows === 5 && week('ledger', '2026-12-14').rows === 0 && week('ledger', '2026-12-14').status === 'done', '다음 주: 앞 주와 번호가 엇갈린 기록도 빠지지 않음 (5건) · 기록이 없는 주는 0건으로 끝');

    console.log('[2] 저장이 잘못되면 지우지 않음');
    battles(10, '2026-12-22');
    w.fake.down.corrupt = true;
    await tick(kst('2026-12-28T01:10:00'));
    check(week('battle', '2026-12-21').status === 'open' && !one(`SELECT 1 AS x FROM archive_files WHERE week = '2026-12-21'`), '저장소에 깨져 들어가면 저장한 것으로 치지 않음');
    w.fake.down.corrupt = false; w.fake.down.storage = true;
    await tick(kst('2026-12-28T01:20:00'));
    check(week('battle', '2026-12-21').status === 'open' && one(`SELECT count(*) AS n FROM error_groups WHERE title LIKE '%파일 저장소%' OR title LIKE '%보관 파일%'`).n === 2, '저장소가 안 되면 다음에 다시 · 오류 모니터링에 남음', w.sql('SELECT title FROM error_groups'));
    w.fake.down.storage = false;
    const far = kst('2027-12-01T01:10:00');
    await clean(far);
    check(one(`SELECT count(*) AS n FROM battle_logs WHERE day = '2026-12-22'`).n === 10 && one(`SELECT count(*) AS n FROM battle_logs WHERE day < '2026-12-21'`).n === 0 && count('asset_ledger') === 0, '1년이 지나도 저장 안 된 주(10건)는 그대로, 저장된 주만 정리', [count('battle_logs'), count('asset_ledger')]);
    w.sql(`UPDATE archive_weeks SET tries = 2 WHERE week = '2026-12-21' AND kind = 'battle'`);
    w.sql(`INSERT INTO archive_files (kind, week, part, path, rows, bytes, sha256, to_id, created_at) VALUES ('battle', '2026-12-21', 1, 'x', 7, 1, 'x', 999999, 0)`);
    await tick(kst('2026-12-28T01:30:00'));
    check(week('battle', '2026-12-21').status === 'failed', '건수가 세 번 다르면 멈추고 실패로 표시');
    await clean(far);
    check(one(`SELECT count(*) AS n FROM battle_logs WHERE day = '2026-12-22'`).n === 10, '실패한 주도 지우지 않음');
    // DB가 한도를 넘어도: 아직 저장 전인 주(끝난 지 오래됨 · 이번 주) + 저장이 실패한 주
    battles(30, '2026-12-29'); battles(20, '2027-01-05'); setting('cleanup.limits', { battleDays: 0, minDays: 0, maxMb: 0 });
    const before = count('battle_logs');
    await clean(far); await clean(kst('2027-01-06T12:00:00'));
    check(before === 60 && count('battle_logs') === before, 'DB가 꽉 차도 파일로 저장되지 않은 기록은 한 건도 지우지 않음', [before, count('battle_logs')]);
    w.sql("DELETE FROM battle_logs WHERE day >= '2026-12-29'"); w.sql("DELETE FROM admin_settings WHERE key = 'cleanup.limits'");

    console.log('[3] 보관 기간');
    w.sql('DELETE FROM archive_files'); w.sql('DELETE FROM archive_weeks'); w.sql('DELETE FROM battle_logs');
    battles(20, '2026-10-06'); battles(4, '2026-10-06', { suspicious: 1 }); battles(20, '2026-11-24'); battles(20, '2026-12-15'); battles(20, '2026-12-23');
    for (let i = 0; i < 40; i++) await tick(kst('2026-12-28T02:00:00') + i * 600000);
    check(one(`SELECT count(*) AS n FROM archive_weeks WHERE kind = 'battle' AND status = 'done'`).n === 12 && one(`SELECT sum(rows) AS n FROM archive_files WHERE kind = 'battle'`).n === 84, '밀린 12주를 차례로 저장 (84건)', one(`SELECT count(*) AS n, sum(rows) AS r FROM archive_weeks WHERE kind = 'battle'`));
    const at = kst('2026-12-28T12:00:00');
    await clean(at);
    check(count('battle_logs') === 64 && one('SELECT count(*) AS n FROM battle_logs WHERE suspicious = 1').n === 4, '60일 지난 판만 삭제 · 의심 기록은 180일까지', count('battle_logs'));
    setting('cleanup.limits', { maxMb: 1 });
    await clean(at);
    const left = w.sql('SELECT day, count(*) AS n FROM battle_logs GROUP BY day ORDER BY day');
    check(left.map(x => `${x.day}:${x.n}`).join() === '2026-10-06:4,2026-12-15:20,2026-12-23:20', 'DB가 한도를 넘으면 저장된 오래된 것부터 더 지움 · 최근 14일은 남김', left);
    setting('cleanup.limits', { battleDays: 0, minDays: 0, maxMb: 1 });
    await clean(at);
    check(one(`SELECT count(*) AS n FROM battle_logs WHERE day = '2026-12-15'`).n === 20, '설정을 잘못 넣어도 최근 14일은 지우지 않음');

    console.log('[4] 대시보드');
    admin = await startWorker({ config: 'admin', sharedState: w.state, ready: '/admin/v1/me', supabaseUrl: w.fake.url, port: 9400 + Math.floor(Math.random() * 300) });
    const op = 'operator', vw = 'viewer', get = (p, role) => fetch(`${admin.base}/admin/v1${p}`, { headers: role ? { 'test-role': role } : {} });
    const list = (await (await get('/archives', vw)).json()).data;
    check(list.items.length >= 12 && list.items.filter(x => x.kind === 'battle').length === 12, `목록 ${list.items.length}줄`);
    check(list.usage.dbMb > 5 && list.limits.minDays === 0 && list.items[0].week === '2026-12-21' && list.items[0].end === '2026-12-27', '쓰는 양 · 기간 · 최신 주부터', list.usage);
    check(list.items.filter(x => x.rows).every(x => /^유저 [\d,]+명 · /.test(x.note) && !/NaN|undefined/.test(x.note)), '주마다 요약 글', list.items.map(x => x.note).slice(0, 4));
    let r = await get('/archives/file?kind=battle&week=2026-10-05&part=1', op);
    const got = Buffer.from(await r.arrayBuffer());
    check(r.status === 200 && r.headers.get('content-type') === 'application/gzip' && gunzipSync(got).toString().trimEnd().split('\r\n').length === 25, 'DB에서 지운 주의 파일을 받을 수 있음 (24건 + 제목)');
    check((await get('/archives/file?kind=battle&week=2026-10-05&part=1', vw)).status === 403 && (await get('/archives/file?kind=battle&week=2026-10-05&part=1')).status === 401, '보기만 권한 · 누구인지 없는 요청은 파일을 못 받음');
    check((await get('/archives/file?kind=battle&week=2026-10-05&part=9', op)).status === 404 && (await get('/archives/file?kind=../x&week=2026-10-05&part=1', op)).status === 400 && (await get("/archives/file?kind=battle&week=2026-10-05'&part=1", op)).status === 400, '없는 파일 · 이상한 주소 거부');
    check(one(`SELECT target_id FROM admin_actions WHERE action = 'archive.download'`)?.target_id === 'battle 2026-10-05', '누가 받았는지 작업 이력에 남음');
    code = done();
} catch (e) { console.log('  FAIL 예외:', e); console.log(w.log().slice(-1500)); } finally { await admin?.stop(); await w.stop(); }
process.exit(code ? 1 : 0);
