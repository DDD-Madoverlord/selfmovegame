/* 관리자 권한 확인 · 작업 이력. 로그인 · 관리자 계정은 대시보드(별도 git, Cloudflare D1)가 맡음 (D-195)
   대시보드가 전달할 때 x-mo-admin에 누구인지 · 이 게임에서의 권한을 붙여 줌 → entry_admin.js가 전달 확인을 마친 요청만 여기로 옴 */
import { ApiError } from '../lib/http.js';

const RANK = { viewer: 1, operator: 2, owner: 3 };

/** 대시보드가 알려 준 관리자 { email, name, role } (모양이 틀리면 null) */
export function adminFrom(request) {
    try {
        const bin = atob((request.headers.get('x-mo-admin') || '').replace(/-/g, '+').replace(/_/g, '/')), a = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
        return typeof a.email === 'string' && /^[^\s@'"<>]+@[^\s@'"<>]+$/.test(a.email) && a.email.length <= 200 && Object.hasOwn(RANK, a.role) ? { email: a.email, name: String(a.name || '').slice(0, 40), role: a.role } : null;
    } catch (e) { return null; }
}

export function needRole(ctx, role) {
    if ((RANK[ctx.admin?.role] || 0) < RANK[role]) throw new ApiError(403, 'FORBIDDEN', role === 'owner' ? '전체 권한(owner)이 필요합니다' : '처리 권한(operator)이 필요합니다');
}

/** 작업 이력 한 줄 — 같은 batch에서 바꾸는 문장 바로 뒤에 둘 것 (그 문장이 실제로 바꿨을 때만 남음) */
export const logStmt = (ctx, action, type, id, before, after, memo = null) => ctx.env.DB.prepare(
    'INSERT INTO admin_actions (actor, action, target_type, target_id, before_json, after_json, memo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').ifChanged()
    .bind(ctx.admin.email, action, type, String(id), JSON.stringify(before ?? null), JSON.stringify(after ?? null), memo ? String(memo).slice(0, 500) : null, ctx.now);
