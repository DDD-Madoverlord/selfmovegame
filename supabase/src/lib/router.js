/* 아주 작은 라우터: method + 경로('/v1/users/:no') → handler(ctx). 옵션 auth: 'none' | 'user' | 'admin' */
export class Router {
    constructor() { this.routes = []; }

    add(method, pattern, handler, opts = {}) {
        const keys = [];
        const re = new RegExp('^' + pattern.replace(/\//g, '\\/').replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
        this.routes.push({ method, re, keys, handler, auth: opts.auth || 'none' });
        return this;
    }

    /** @returns {{ route, params } | { allowed: string[] } | null} */
    match(method, path) {
        const allowed = [];
        for (const r of this.routes) {
            const m = r.re.exec(path);
            if (!m) continue;
            if (r.method !== method) { allowed.push(r.method); continue; }
            const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
            return { route: r, params };
        }
        return allowed.length ? { allowed } : null;
    }
}
