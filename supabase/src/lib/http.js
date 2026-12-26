/* 공통 응답 · 오류 · CORS · 본문 읽기 (설계_API.md 1장) */

export class ApiError extends Error {
    /** @param {number} status HTTP 상태 · @param {string} code 오류 코드(설계_API 1-2) · @param {object} [extra] 응답 error에 더할 값 */
    constructor(status, code, message = code, extra = undefined) {
        super(message);
        this.status = status;
        this.code = code;
        this.extra = extra;
    }
}

export const badInput = (message, extra) => new ApiError(400, 'INVALID_INPUT', message, extra);

const ALLOW_HEADERS = 'authorization, content-type, x-install-id, x-app-version, x-platform';
const ALLOW_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';

function corsHeaders(request, env) {
    const origin = request.headers.get('origin');
    if (!origin) return {};
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!allowed.includes(origin)) return {};
    return {
        'access-control-allow-origin': origin,
        'access-control-allow-headers': ALLOW_HEADERS,
        'access-control-allow-methods': ALLOW_METHODS,
        'access-control-max-age': '7200'   /* 미리 묻는 요청(OPTIONS)도 함수 호출로 세므로 길게 (브라우저 최대 2시간) */,
        vary: 'origin'
    };
}

function respond(request, env, status, body, extraHeaders = {}) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...corsHeaders(request, env), ...extraHeaders }
    });
}

export function ok(ctx, data, status = 200) {
    return respond(ctx.request, ctx.env, status, { ok: true, data, serverTime: ctx.now });
}

export function fail(request, env, now, err) {
    const error = { code: err.code, message: err.message, ...(err.extra || {}) };
    const headers = err.status === 429 && err.extra?.retryAfter ? { 'retry-after': String(err.extra.retryAfter) } : {};
    return respond(request, env, err.status, { ok: false, error, serverTime: now }, headers);
}

export function preflight(request, env) {
    return new Response(null, { status: 204, headers: corsHeaders(request, env) });
}

/** 기록용 JSON: 너무 길면 자르지 않고(깨진 JSON은 DB가 거부해 요청 전체가 실패) 짧은 쪽으로 */
export function fitJson(full, lean, max) {
    const s = JSON.stringify(full);
    return s.length <= max ? s : JSON.stringify(lean);
}

/** JSON 본문 읽기 (기본 최대 256KB — 후반 저장도 수십 KB) */
export async function readJson(request, maxBytes = 256 * 1024) {
    const len = Number(request.headers.get('content-length') || 0);
    if (len > maxBytes) throw new ApiError(413, 'INVALID_INPUT', '요청 본문이 너무 큽니다');
    const text = await request.text();
    if (text.length > maxBytes) throw new ApiError(413, 'INVALID_INPUT', '요청 본문이 너무 큽니다');
    if (!text) return {};
    try {
        const v = JSON.parse(text);
        if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('object');
        return v;
    } catch (e) {
        throw badInput('JSON 본문이 올바르지 않습니다');
    }
}
