/* 기록 보관 (D-192): 끝난 주(월 ~ 일)의 판 기록 · 습득 내역을 엑셀에서 열리는 CSV로 만들어 압축 저장 → 확인 → 오래된 것만 DB에서 삭제
     archiveStep  10분마다. 아직 저장 안 한 주를 한 번에 CHUNK건씩. 저장한 파일을 다시 받아 값이 같은지 보고,
                  마지막에 '파일 건수 합 = DB 건수'일 때만 done (다르면 처음부터 다시, 세 번 실패하면 멈추고 오류로 남김)
     prune        하루 한 번. done인 주의 기록만 지움 — 저장 안 된 기록은 어떤 경우에도 지우지 않음
   파일: <종류>/<월요일>/part-001.csv.gz (첫 파일에만 제목 줄). 유저는 MO 번호와 유저 번호(UUID)로만 — 이메일 · 닉네임은 넣지 않음 */
import { kstDayKey, kstWeekKey } from '../../js/engine_v2/kstTime_v2.js';

export const CHUNK = 10000;
const DAY = 86400000, HOUR = 3600000, MB = 1048576, OVERLAP = 20000;   // 주가 바뀌는 순간에는 번호 순서와 날짜 순서가 조금 엇갈릴 수 있음
const ROW_BYTES = { battle: 850, ledger: 650 };                          // DB에서 한 줄이 차지하는 대략의 크기 (색인 포함)
export const LIMITS = { battleDays: 60, suspiciousDays: 180, ledgerDays: 90, minDays: 14, maxMb: 350 };

const CUR = { dark_matter: 'DM', shards: '조각', cores: '코어', stones: '승급석', spent_stars: '별(사용)', star_count: '별(획득)' };
const MODE = { stage: '스테이지', boss: '보스 러시', tower: '무한의 탑', smash: '파괴 작전' }, DIFF = { normal: '노말', hard: '하드', hell: '헬', nightmare: '나이트메어' }, RESULT = { win: '클리어', lose: '패배', quit: '포기', timeout: '시간 초과' };
const ACTION = { OFFLINE: '방치 보상', DISPATCH_START: '파견 보냄', DISPATCH_COLLECT: '파견 보상', PASS_DAILY: '패스 보상', IAP_GRANT: '구매 지급', TUTORIAL: '튜토리얼 보상', LINK_REWARD: '연동 보상', MIGRATION: '기록 연동', SAVE_SYNC: '강화 · 구매', STAMINA_BUY: '피로도 충전', PET_GRANT: '펫 지급', ADMIN_RESTORE: '백업 되살리기' };
const SPEND = { PART_BUY: '파츠 구매', PART_UPGRADE: '파츠 강화', GRADE_UP: '등급 올리기', CRAFT: '제작', SKILL_UP: '스킬 강화', MODULE_BUY: '모듈 구매', MODULE_UP: '모듈 강화', RESEARCH: '연구', CHAR_UNLOCK: '캐릭터 해금', TRAIT: '특성', SKIN: '외형', PET_UP: '펫 강화' };
const obj = s => { try { return JSON.parse(s) || {}; } catch (e) { return {}; } };
const flow = s => Object.entries(obj(s)).filter(([, v]) => v).map(([k, v]) => `${CUR[k] || k} ${v > 0 ? '+' : ''}${v}`).join(' / ');
const wallet = s => Object.entries(obj(s)).map(([k, v]) => `${CUR[k] || k} ${v}`).join(' / ');
const items = s => { const a = obj(s); return Array.isArray(a) ? a.map(i => `${i.id}${i.grade ? `(${i.grade})` : ''}${i.op && i.op !== 'add' ? ` ${i.op}` : ''}`).join(' / ') : ''; };
const spends = s => Object.entries(obj(s).totals || {}).map(([k, v]) => { const [a, c] = k.split(':'); return `${SPEND[a] || a} ${CUR[c === 'stars' ? 'spent_stars' : c] || c} -${v}`; }).join(' / ');
const when = ms => new Date(ms + 9 * HOUR).toISOString().slice(0, 19).replace('T', ' ');
const no = n => `MO-${String(n).padStart(6, '0')}`;

const KINDS = {
    battle: {
        table: 'battle_logs', cols: 't.*',
        head: ['번호', '유저', '시각(한국)', '종류', '스테이지', '단계', '난이도', '캐릭터', '결과', '시간(초)', '처치 수', '별(요새)', '별(기지)', '별(체력)', '새로 얻은 별', '점수', '기기가 보고한 DM', '서버가 준 DM', '재화 변화', '받은 아이템', '판 뒤 잔고', '의심', '플랫폼', '앱 버전', '요청 키', '유저 번호(UUID)', '상세(JSON)'],
        row: r => [r.id, no(r.user_no), when(r.created_at), MODE[r.mode] || r.mode, r.stage_id, r.step, DIFF[r.difficulty] || r.difficulty, r.character_id, RESULT[r.result] || r.result, Math.round(r.clear_time_ms / 100) / 10, r.kill_count,
            r.stars_mask & 1 ? 'O' : '', r.stars_mask & 2 ? 'O' : '', r.stars_mask & 4 ? 'O' : '', r.new_stars, r.score, r.claimed_dm, r.granted_dm, flow(r.currency_delta), items(r.items), wallet(r.balances_after), r.suspicious ? '의심' : '', r.platform, r.app_version, r.request_key, r.user_id, r.detail],
        summary: `count(*) AS n, count(DISTINCT user_id) AS users, count(*) FILTER (WHERE result = 'win') AS wins, coalesce(sum(granted_dm), 0) AS dm, count(*) FILTER (WHERE suspicious = 1) AS suspicious`
    },
    ledger: {
        table: 'asset_ledger', cols: 't.*',
        head: ['번호', '유저', '시각(한국)', '행동', '유료', '재화 변화', '소모 내역', '아이템', '뒤 잔고', '출처', '연결 종류', '연결 번호', '플랫폼', '앱 버전', '요청 키', '유저 번호(UUID)', '상세(JSON)'],
        row: r => [r.id, no(r.user_no), when(r.created_at), ACTION[r.action] || r.action, r.is_paid ? '유료' : '', flow(r.currency_delta), r.action === 'SAVE_SYNC' ? spends(r.detail) : '', items(r.items), wallet(r.balances_after), r.source, r.ref_type, r.ref_id, r.platform, r.app_version, r.request_key, r.user_id, r.detail],
        summary: `count(*) AS n, count(DISTINCT user_id) AS users, count(*) FILTER (WHERE action = 'SAVE_SYNC') AS upgrades, count(*) FILTER (WHERE is_paid = 1) AS paid`
    }
};
export const kindOf = k => (Object.hasOwn(KINDS, k) ? KINDS[k] : null);

/** 모든 칸을 따옴표로. 엑셀이 계산식으로 읽지 않게 = + - @ 로 시작하는 글 앞에 ' */
const cell = v => { const s = String(v ?? '').replace(/[\r\n]+/g, ' '); return `"${(typeof v !== 'number' && /^[=+\-@\t]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
const line = a => `${a.map(cell).join(',')}\r\n`;
export const gzip = async text => new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
export const hex = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** 다음에 저장할 주 (없으면 null) */
async function nextWeek(db, kind, now) {
    const { table } = KINDS[kind];
    const open = await db.prepare(`SELECT week, tries FROM archive_weeks WHERE kind = ? AND status = 'open' ORDER BY week LIMIT 1`).bind(kind).first();
    if (open) return open;
    const last = await db.prepare(`SELECT max(week) AS w FROM archive_weeks WHERE kind = ?`).bind(kind).first();
    let week = last?.w ? addDays(last.w, 7) : null;
    if (!week) {
        const first = await db.prepare(`SELECT min(day) AS d FROM (SELECT day FROM ${table} ORDER BY id LIMIT 1000) x`).first();
        if (!first?.d) return null;
        week = kstWeekKey(Date.parse(`${first.d}T12:00:00+09:00`));
    }
    // 그 주 일요일이 끝나고 한 시간 뒤부터 (자정 무렵 처리 중이던 기록까지 들어오게)
    if (now < Date.parse(`${addDays(week, 7)}T00:00:00+09:00`) + HOUR) return null;
    await db.prepare(`INSERT INTO archive_weeks (kind, week) VALUES (?, ?) ON CONFLICT DO NOTHING`).bind(kind, week).run();
    return { week, tries: 0 };
}

async function step(env, kind, now) {
    const db = env.DB, K = KINDS[kind], w = await nextWeek(db, kind, now);
    if (!w) return null;
    const end = addDays(w.week, 6);
    const pos = await db.prepare(`SELECT (SELECT coalesce(max(to_id), 0) FROM archive_files WHERE kind = ?1 AND week = ?2) AS here, (SELECT coalesce(max(to_id), 0) FROM archive_files WHERE kind = ?1 AND week < ?2) AS before,
        (SELECT coalesce(max(part), 0) FROM archive_files WHERE kind = ?1 AND week = ?2) AS part`).bind(kind, w.week).first();
    const from = Math.max(0, pos.before - OVERLAP);   // 이 주의 기록이 있을 수 있는 가장 앞 번호
    const { results } = await db.prepare(`SELECT ${K.cols}, u.user_no FROM ${K.table} t JOIN users u ON u.id = t.user_id WHERE t.id > ? AND t.day BETWEEN ? AND ? ORDER BY t.id LIMIT ${env.ARCHIVE_CHUNK || CHUNK}`)
        .bind(Math.max(from, pos.here), w.week, end).all();
    if (results.length) {
        const part = pos.part + 1, path = `${kind}/${w.week}/part-${String(part).padStart(3, '0')}.csv.gz`;
        let text = part === 1 ? `\ufeff${line(K.head)}` : '';
        for (const r of results) text += line(K.row(r));
        const bytes = await gzip(text), sum = await hex(bytes);
        await env.STORAGE.put(path, bytes);
        if (await hex(await env.STORAGE.get(path)) !== sum) throw new Error(`보관 파일이 올린 것과 다름: ${path}`);
        await db.prepare(`INSERT INTO archive_files (kind, week, part, path, rows, bytes, sha256, to_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(kind, w.week, part, path, results.length, bytes.length, sum, results.at(-1).id, now).run();
        if (results.length === (env.ARCHIVE_CHUNK || CHUNK)) return { kind, week: w.week, part, rows: results.length, done: false };
    }
    // 끝: 파일에 담은 건수 = DB에 있는 건수
    const s = await db.prepare(`SELECT ${K.summary}, (SELECT coalesce(sum(rows), 0) FROM archive_files WHERE kind = ?1 AND week = ?2) AS saved FROM ${K.table} WHERE id > ?3 AND day BETWEEN ?2 AND ?4`).bind(kind, w.week, from, end).first();
    if (s.n !== s.saved) {
        const failed = w.tries >= 2;
        await db.batch([db.prepare(`DELETE FROM archive_files WHERE kind = ? AND week = ?`).bind(kind, w.week), db.prepare(`UPDATE archive_weeks SET tries = tries + 1, status = ? WHERE kind = ? AND week = ?`).bind(failed ? 'failed' : 'open', kind, w.week)]);
        throw new Error(`보관 건수가 다름 (${kind} ${w.week}): 파일 ${s.saved} · DB ${s.n}${failed ? ' — 세 번 실패해서 멈춤, 이 주의 기록은 지우지 않음' : ''}`);
    }
    const { n, saved, ...summary } = s;
    await db.prepare(`UPDATE archive_weeks SET status = 'done', rows = ?, summary = ?, done_at = ? WHERE kind = ? AND week = ?`).bind(n, JSON.stringify(summary), now, kind, w.week).run();
    return { kind, week: w.week, rows: n, done: true };
}

/** 저장할 것이 있으면 종류마다 한 번씩 */
export async function archiveStep(env, now) {
    if (!env.STORAGE) return null;
    const out = [];
    let bad = null;
    for (const kind of Object.keys(KINDS)) {   // 한 종류가 막혀도 다른 종류는 저장
        try { const r = await step(env, kind, now); if (r) out.push(r); } catch (e) { bad ||= e; }
    }
    if (bad) throw bad;
    return out.length ? { saved: out } : null;
}

/** 지금 쓰는 양. 지운 자리는 DB 크기에 바로 반영되지 않아 살아 있는 줄 수로 어림 */
export async function usage(db) {
    const r = await db.prepare(`SELECT pg_database_size(current_database()) AS db, pg_total_relation_size('battle_logs') AS b, pg_total_relation_size('asset_ledger') AS l,
        (SELECT n_live_tup FROM pg_stat_user_tables WHERE relid = 'battle_logs'::regclass) AS bn, (SELECT n_live_tup FROM pg_stat_user_tables WHERE relid = 'asset_ledger'::regclass) AS ln, (SELECT coalesce(sum(bytes), 0) FROM archive_files) + (SELECT coalesce(sum(bytes), 0) FROM backup_files) AS files`).first();
    return { dbMb: r.db / MB, liveMb: (r.db - r.b - r.l + Math.min(r.b, r.bn * ROW_BYTES.battle) + Math.min(r.l, r.ln * ROW_BYTES.ledger)) / MB, fileMb: r.files / MB };
}
export async function limitsOf(db) {
    const r = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'cleanup.limits'`).first();
    try { return { ...LIMITS, ...JSON.parse(r.value) }; } catch (e) { return LIMITS; }
}

/** 파일로 저장이 끝난 주의 오래된 기록 삭제 → 지운 줄 수 */
export async function prune(db, now) {
    const lim = await limitsOf(db), day = n => kstDayKey(now - Math.max(n, lim.minDays, 14) * DAY);   // 최근 14일은 어떤 설정에서도 남김 (늦게 온 판 보고 · 잔고 검사에 필요)
    const del = async (kind, where, args, max) => {
        let n = 0;
        while (n < max) {
            const size = Math.min(20000, max - n);
            const r = await db.prepare(`DELETE FROM ${KINDS[kind].table} WHERE id IN (SELECT t.id FROM ${KINDS[kind].table} t JOIN archive_weeks a ON a.kind = '${kind}' AND a.status = 'done' AND t.day BETWEEN a.week AND a.week + 6 AND t.created_at < a.done_at
                WHERE ${where} ORDER BY t.id LIMIT ${size})`).bind(...args).run();
            n += r.meta.changes;
            if (r.meta.changes < size) break;
        }
        return n;
    };
    let n = await del('battle', 't.day < ? AND (t.suspicious = 0 OR t.day < ?)', [day(lim.battleDays), day(lim.suspiciousDays)], 200000) + await del('ledger', 't.day < ?', [day(lim.ledgerDays)], 200000);
    // DB가 커지면 저장된 것 중 오래된 것부터 더 지움 (판 기록 먼저)
    const u = await usage(db), over = (u.liveMb - n * 750 / MB - lim.maxMb) * MB;
    if (over > 0) {
        const want = over + 20 * MB, b = await del('battle', 't.day < ? AND t.suspicious = 0', [day(lim.minDays)], Math.ceil(want / ROW_BYTES.battle));
        const rest = want - b * ROW_BYTES.battle;
        n += b + (rest > 0 ? await del('ledger', 't.day < ?', [day(lim.minDays)], Math.ceil(rest / ROW_BYTES.ledger)) : 0);
    }
    return n;
}
