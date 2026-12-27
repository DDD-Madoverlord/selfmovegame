/* user_state 한 행 읽기 · 쓰기 + 응답용 모양 (설계_테이블_D1 2장, D-166) */
import { STATE_JSON_COLUMNS, fromServerState, stagesByDifficulty, progressSummary } from '../../../js/engine_v2/rules/saveShape_v2.js';

const NUM_COLUMNS = ['save_version', 'save_id', 'client_saved_at', 'dark_matter', 'shards', 'cores', 'stones', 'spent_stars', 'star_count',
    'character_id', 'difficulty', 'selected_stage'];
export const STATE_COLUMNS = [...NUM_COLUMNS, ...STATE_JSON_COLUMNS];

const val = (st, c) => (STATE_JSON_COLUMNS.includes(c) ? JSON.stringify(st[c] ?? (c === 'dispatch' ? [] : {})) : st[c] ?? null);

export function insertState(db, userId, st, now, meta = {}) {
    const cols = ['user_id', ...STATE_COLUMNS, 'server_meta', 'created_at', 'updated_at'];
    return db.prepare(`INSERT INTO user_state (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
        .bind(userId, ...STATE_COLUMNS.map(c => val(st, c)), JSON.stringify(meta), now, now);
}

/** 상태 전체 덮어쓰기 (revision + 1). expectRevision을 주면 그 revision일 때만 (0행이면 충돌). meta = server_meta(서버만 아는 값) — 같은 행이라 같이 씀 */
export function replaceState(db, userId, st, now, expectRevision = null, meta = null) {
    const set = [...STATE_COLUMNS, ...(meta ? ['server_meta'] : [])].map(c => `${c} = ?`).join(', ');
    const where = expectRevision == null ? 'user_id = ?' : 'user_id = ? AND revision = ?';
    return db.prepare(`UPDATE user_state SET ${set}, revision = revision + 1, updated_at = ? WHERE ${where}`)
        .bind(...STATE_COLUMNS.map(c => val(st, c)), ...(meta ? [JSON.stringify(meta)] : []), now, userId, ...(expectRevision == null ? [] : [expectRevision]));
}

export async function loadState(db, userId) {
    return db.prepare('SELECT * FROM user_state WHERE user_id = ?').bind(userId).first();
}

export function walletOf(row) {
    return { dm: row.dark_matter, shards: row.shards, cores: row.cores, stones: row.stones, stars: row.star_count, spentStars: row.spent_stars };
}

export function userView(u) {
    return { no: `MO-${String(u.user_no).padStart(6, '0')}`, nickname: u.nickname, status: u.status, hasNoAds: !!u.has_no_ads, passUntil: u.pass_until };
}

/** 접속 · 연동 응답 공통 (설계_API 2-2 bootstrap) */
export function bootstrapView(userRow, stateRow, commerce) {
    return { user: userView(userRow), revision: stateRow.revision, wallet: walletOf(stateRow), save: fromServerState(stateRow), ...(commerce ? { commerce } : {}) };
}

/** 대시보드 요약 (users.progress_*) — 저장 v3에서 */
export function progressOfSave(save) {
    return progressSummary(stagesByDifficulty(save));
}

/** 기록 고르기 화면용 서버 기록 요약 (auth_v2: { zone, characters, dm, stars, lastPlayed }) */
export function serverSummary(stateRow) {
    const byDiff = JSON.parse(stateRow.stages || '{}');
    const normal = byDiff.normal || {};
    const zone = Object.entries(normal).filter(([, r]) => r && r.cleared).reduce((z, [id]) => Math.max(z, parseInt(id, 10) || 0), 0);
    const growth = JSON.parse(stateRow.growth || '{}');
    return { zone, characters: (growth.unlockedChars || []).length, dm: stateRow.dark_matter, stars: stateRow.star_count, lastPlayed: stateRow.updated_at };
}
