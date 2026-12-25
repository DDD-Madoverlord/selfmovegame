/* 관리자 API 공통: 기간 · 플랫폼 · 검색 · 번호 (설계_API 3-1) */
import { badInput } from '../lib/http.js';
import { kstDayKey } from '../../../js/engine_v2/kstTime_v2.js';

export const DAY = 86400000;
export const PAID = `('verified', 'fulfilled', 'refunded')`;
export const dayStart = day => Date.parse(`${day}T00:00:00+09:00`);
export const pad = (p, id, n) => `${p}-${String(id).padStart(n, '0')}`;
export const NO = { user: id => pad('MO', id, 6), pay: id => pad('PAY', id, 6), ref: id => pad('REF', id, 4), bug: id => pad('BUG', id, 4), err: id => pad('ERR', id, 4), aud: id => pad('AUD', id, 4) };

/** 'PAY-000012' → 12 (모양이 다르면 400) */
export function idOf(prefix, v) {
    const m = new RegExp(`^${prefix}-(\\d{1,12})$`).exec(v || '');
    if (!m) throw badInput('번호가 올바르지 않습니다', { field: 'id' });
    return Number(m[1]);
}

/** 기간(한국 날짜) + 바로 앞 같은 길이. t0 · t1 = 시각(ms) */
export function rangeOf(ctx) {
    const p = ctx.url.searchParams.get('period') || '7';
    const n = { today: 1, 7: 7, 30: 30 }[p];
    if (!n) throw badInput('period는 today · 7 · 30', { field: 'period' });
    const at = i => kstDayKey(ctx.now - i * DAY);
    return { period: p, n, from: at(n - 1), to: at(0), prevFrom: at(2 * n - 1), prevTo: at(n), t0: dayStart(at(n - 1)), t1: dayStart(at(0)) + DAY,
        days: Array.from({ length: n }, (_, i) => at(n - 1 - i)), prevDays: Array.from({ length: n }, (_, i) => at(2 * n - 1 - i)) };
}
export const rangeView = r => ({ from: r.from, to: r.to, prevFrom: r.prevFrom, prevTo: r.prevTo });

export function platformOf(ctx) {
    const p = ctx.url.searchParams.get('platform') || 'all';
    if (!['all', 'android', 'ios', 'web'].includes(p)) throw badInput('platform이 올바르지 않습니다', { field: 'platform' });
    return p;
}
export function paging(ctx) {
    const int = (k, d, max) => { const v = Number(ctx.url.searchParams.get(k) ?? d); return Number.isInteger(v) && v >= 0 ? Math.min(v, max) : d; };
    return { limit: Math.max(1, int('limit', 50, 1000)), offset: int('offset', 0, 100000) };
}
/** 검색어 → LIKE 글 (%, _ 는 글자 그대로) + 번호 검색 */
export function searchOf(ctx) {
    const q = (ctx.url.searchParams.get('q') || '').trim().slice(0, 60);
    const no = /^(?:MO|PAY|REF|AUD|BUG|ERR)?-?0*(\d{1,12})$/i.exec(q);
    return { q, like: `%${q.replace(/[\\%_]/g, c => '\\' + c)}%`, no: no ? Number(no[1]) : -1 };
}
/** 상태 필터: 정해진 값만 */
export function statusOf(ctx, allowed) {
    const s = ctx.url.searchParams.get('status') || 'all';
    if (s !== 'all' && !allowed.includes(s)) throw badInput('status가 올바르지 않습니다', { field: 'status' });
    return s;
}
export const deltaPct = (cur, prev) => (prev > 0 ? Math.round((cur - prev) / prev * 1000) / 10 : null);
export const userRef = r => (r.user_no ? { no: NO.user(r.user_no), nickname: r.nickname || null } : null);
export const page = (rows, { limit, offset }) => ({ items: rows.slice(0, limit), hasMore: rows.length > limit, nextOffset: offset + limit });
export const oneOf = (v, allowed, field) => { if (!allowed.includes(v)) throw badInput(`${field} 값이 올바르지 않습니다`, { field }); return v; };
export const note = (v, max = 1000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const parse = (s, d) => { try { return JSON.parse(s) ?? d; } catch (e) { return d; } };
