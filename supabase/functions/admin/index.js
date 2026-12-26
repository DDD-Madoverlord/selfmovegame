// 자동으로 만든 파일 — supabase/src를 고친 뒤 node tools/build.mjs (직접 고치지 않음)
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/lib/router.js
var Router = class {
  constructor() {
    this.routes = [];
  }
  add(method, pattern, handler, opts = {}) {
    const keys = [];
    const re = new RegExp("^" + pattern.replace(/\//g, "\\/").replace(/:(\w+)/g, (_, k) => {
      keys.push(k);
      return "([^/]+)";
    }) + "$");
    this.routes.push({ method, re, keys, handler, auth: opts.auth || "none" });
    return this;
  }
  /** @returns {{ route, params } | { allowed: string[] } | null} */
  match(method, path) {
    const allowed = [];
    for (const r of this.routes) {
      const m = r.re.exec(path);
      if (!m) continue;
      if (r.method !== method) {
        allowed.push(r.method);
        continue;
      }
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return { route: r, params };
    }
    return allowed.length ? { allowed } : null;
  }
};

// src/lib/http.js
var ApiError = class extends Error {
  /** @param {number} status HTTP 상태 · @param {string} code 오류 코드(설계_API 1-2) · @param {object} [extra] 응답 error에 더할 값 */
  constructor(status, code, message = code, extra = void 0) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
};
var badInput = (message, extra) => new ApiError(400, "INVALID_INPUT", message, extra);
var ALLOW_HEADERS = "authorization, content-type, x-install-id, x-app-version, x-platform";
var ALLOW_METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";
function corsHeaders(request, env2) {
  const origin = request.headers.get("origin");
  if (!origin) return {};
  const allowed = String(env2.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-headers": ALLOW_HEADERS,
    "access-control-allow-methods": ALLOW_METHODS,
    "access-control-max-age": "7200",
    vary: "origin"
  };
}
function respond(request, env2, status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...corsHeaders(request, env2), ...extraHeaders }
  });
}
function ok(ctx, data, status = 200) {
  return respond(ctx.request, ctx.env, status, { ok: true, data, serverTime: ctx.now });
}
function fail(request, env2, now, err) {
  const error = { code: err.code, message: err.message, ...err.extra || {} };
  const headers = err.status === 429 && err.extra?.retryAfter ? { "retry-after": String(err.extra.retryAfter) } : {};
  return respond(request, env2, err.status, { ok: false, error, serverTime: now }, headers);
}
async function readJson(request, maxBytes = 256 * 1024) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > maxBytes) throw new ApiError(413, "INVALID_INPUT", "요청 본문이 너무 큽니다");
  const text = await request.text();
  if (text.length > maxBytes) throw new ApiError(413, "INVALID_INPUT", "요청 본문이 너무 큽니다");
  if (!text) return {};
  try {
    const v = JSON.parse(text);
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("object");
    return v;
  } catch (e) {
    throw badInput("JSON 본문이 올바르지 않습니다");
  }
}

// ../js/engine_v2/clock_v2.js
var offsetMs = 0;
function gameNow() {
  return Date.now() + offsetMs;
}

// ../js/engine_v2/kstTime_v2.js
var DAY_MS = 24 * 60 * 60 * 1e3;
function kstDayKey(now = gameNow()) {
  return new Date(now + 9 * 60 * 60 * 1e3).toISOString().slice(0, 10);
}

// src/admin/auth.js
var auth_exports = {};
__export(auth_exports, {
  ROLES: () => ROLES,
  SETUP_MS: () => SETUP_MS,
  currentAdmin: () => currentAdmin,
  logStmt: () => logStmt,
  needRole: () => needRole,
  newSetup: () => newSetup,
  register: () => register
});

// src/lib/crypto.js
var enc = new TextEncoder();
var b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var keyCache = /* @__PURE__ */ new Map();
async function hmacKey(secret) {
  if (!keyCache.has(secret)) {
    keyCache.set(secret, crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]));
  }
  return keyCache.get(secret);
}
async function sha256Hex(text) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function deriveToken(secret, text) {
  return b64url(await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(text)));
}
function randomToken(bytes = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

// src/admin/auth.js
var RANK = { viewer: 1, operator: 2, owner: 3 };
var ROLES = Object.keys(RANK);
var SESSION_MS = 12 * 36e5;
var WINDOW_MS = 15 * 6e4;
var IP_TRIES = 5;
var MAIL_TRIES = 30;
var SETUP_MS = 24 * 36e5;
var cookieName = (ctx) => ctx.url.protocol === "https:" ? "__Host-mo_admin" : "mo_admin";
var setCookie = (ctx, value, maxAge) => {
  ctx.setCookie = `${cookieName(ctx)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${ctx.url.protocol === "https:" ? "; Secure" : ""}`;
};
var readCookie = (ctx) => {
  const n = `${cookieName(ctx)}=`, c = (ctx.request.headers.get("cookie") || "").split(/;\s*/).find((x) => x.startsWith(n));
  return c && /^[\w-]{40,64}$/.test(c.slice(n.length)) ? c.slice(n.length) : null;
};
var mailOf = (v) => {
  const m = String(v || "").trim().toLowerCase();
  if (!m || m.length > 200) throw badInput("이메일을 적어 주세요", { field: "email" });
  return m;
};
var keyOf = (v, field = "key") => {
  if (!/^[0-9a-f]{64}$/.test(v || "")) throw badInput("비밀번호 값이 올바르지 않습니다", { field });
  return v;
};
var hashOf = (ctx, email, key) => deriveToken(ctx.env.ADMIN_SECRET, `admin-password:${email}:${key}`);
function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function currentAdmin(ctx) {
  const token = readCookie(ctx);
  if (!token) return null;
  const hash = await sha256Hex(token);
  const r = await ctx.env.DB.prepare(`SELECT a.email, a.name, a.role, a.last_seen_at FROM admin_sessions s JOIN admins a ON a.email = s.email WHERE s.token_hash = ? AND s.expires_at > ? AND a.is_active = 1`).bind(hash, ctx.now).first();
  if (!r) return null;
  if (!r.last_seen_at || ctx.now - r.last_seen_at > 36e5) ctx.execCtx.waitUntil(ctx.env.DB.prepare("UPDATE admins SET last_seen_at = ? WHERE email = ?").bind(ctx.now, r.email).run());
  ctx.sessionHash = hash;
  return { email: r.email, name: r.name, role: r.role };
}
function needRole(ctx, role) {
  if ((RANK[ctx.admin?.role] || 0) < RANK[role]) throw new ApiError(403, "FORBIDDEN", role === "owner" ? "전체 권한(owner)이 필요합니다" : "처리 권한(operator)이 필요합니다");
}
var logStmt = (ctx, action, type, id, before, after, memo = null) => ctx.env.DB.prepare(
  "INSERT INTO admin_actions (actor, action, target_type, target_id, before_json, after_json, memo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
).ifChanged().bind(ctx.admin.email, action, type, String(id), JSON.stringify(before ?? null), JSON.stringify(after ?? null), memo ? String(memo).slice(0, 500) : null, ctx.now);
function ipOf(ctx) {
  const ip = ctx.request.headers.get("cf-connecting-ip") || "local";
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}
async function countTry(ctx, key, max) {
  const row = await ctx.env.DB.prepare(`INSERT INTO admin_login_tries AS t (key, tries, since) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET
        tries = CASE WHEN t.since < ?3 THEN 1 ELSE t.tries + 1 END, since = CASE WHEN t.since < ?3 THEN ?2 ELSE t.since END WHERE t.since < ?3 OR t.tries < ?4 RETURNING tries`).bind(key, ctx.now, ctx.now - WINDOW_MS, max).first();
  if (!row) throw new ApiError(429, "TOO_MANY_TRIES", "여러 번 틀려서 잠시 막았습니다. 15분 뒤에 다시 해 주세요", { retryAfter: WINDOW_MS / 1e3 });
}
async function openSession(ctx, email, extra = []) {
  const token = randomToken(), db = ctx.env.DB;
  await db.batch([
    ...extra,
    db.prepare("INSERT INTO admin_sessions (token_hash, email, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(await sha256Hex(token), email, ctx.now, ctx.now + SESSION_MS),
    db.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").bind(ctx.now),
    db.prepare("DELETE FROM admin_login_tries WHERE key IN (?, ?) OR since < ?").bind(`ip:${ipOf(ctx)}`, `mail:${email}`, ctx.now - WINDOW_MS)
  ]);
  setCookie(ctx, token, SESSION_MS / 1e3);
}
async function newSetup(ctx, email) {
  const code = randomToken(24);
  return { code, stmt: ctx.env.DB.prepare("UPDATE admins SET setup_hash = ?, setup_expires_at = ? WHERE email = ?").bind(await sha256Hex(code), ctx.now + SETUP_MS, email) };
}
function register(router2) {
  router2.add("POST", "/admin/v1/auth/login", async (ctx) => {
    const body = await readJson(ctx.request, 2048), email = mailOf(body.email), key = keyOf(body.key);
    await countTry(ctx, `ip:${ipOf(ctx)}`, IP_TRIES);
    const a = await ctx.env.DB.prepare("SELECT password_hash, is_active FROM admins WHERE email = ?").bind(email).first();
    if (a) await countTry(ctx, `mail:${email}`, MAIL_TRIES);
    const ok2 = same(await hashOf(ctx, email, key), a?.password_hash || "");
    if (!ok2 || !a.is_active) throw new ApiError(401, "WRONG_LOGIN", "이메일이나 비밀번호가 맞지 않습니다");
    await openSession(ctx, email);
    return {};
  }, { auth: "public" });
  router2.add("POST", "/admin/v1/auth/setup", async (ctx) => {
    const body = await readJson(ctx.request, 2048), email = mailOf(body.email), key = keyOf(body.key), db = ctx.env.DB;
    await countTry(ctx, `ip:${ipOf(ctx)}`, IP_TRIES);
    const code = await sha256Hex(String(body.code || "").slice(0, 100)), hash = await hashOf(ctx, email, key);
    const res = await db.prepare("UPDATE admins SET password_hash = ?, password_at = ?, setup_hash = NULL, setup_expires_at = NULL WHERE email = ? AND is_active = 1 AND setup_hash = ? AND setup_expires_at > ?").bind(hash, ctx.now, email, code, ctx.now).run();
    if (res.meta.changes !== 1) throw new ApiError(400, "SETUP_EXPIRED", "이미 썼거나 시간이 지난 링크입니다. 새 링크를 받아 주세요");
    ctx.admin = { email };
    await openSession(ctx, email, [db.prepare("DELETE FROM admin_sessions WHERE email = ?").bind(email), db.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, created_at) VALUES (?1, 'admin.password', 'admin', ?1, ?2)`).bind(email, ctx.now)]);
    return {};
  }, { auth: "public" });
  router2.add("POST", "/admin/v1/auth/logout", async (ctx) => {
    await ctx.env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(ctx.sessionHash).run();
    setCookie(ctx, "", 0);
    return {};
  });
  router2.add("POST", "/admin/v1/auth/password", async (ctx) => {
    const body = await readJson(ctx.request, 2048), email = ctx.admin.email, db = ctx.env.DB;
    const key = keyOf(body.key), next = keyOf(body.next, "next");
    await countTry(ctx, `ip:${ipOf(ctx)}`, IP_TRIES);
    const a = await db.prepare("SELECT password_hash FROM admins WHERE email = ?").bind(email).first();
    if (!same(await hashOf(ctx, email, key), a.password_hash || "")) throw new ApiError(400, "WRONG_LOGIN", "지금 비밀번호가 맞지 않습니다");
    await openSession(ctx, email, [
      db.prepare("UPDATE admins SET password_hash = ?, password_at = ?, setup_hash = NULL, setup_expires_at = NULL WHERE email = ?").bind(await hashOf(ctx, email, next), ctx.now, email),
      logStmt(ctx, "admin.password", "admin", email, null, null),
      db.prepare("DELETE FROM admin_sessions WHERE email = ?").bind(email)
    ]);
    return {};
  });
}

// src/admin/stats.js
var stats_exports = {};
__export(stats_exports, {
  mainKpis: () => mainKpis,
  register: () => register3,
  retentionSummary: () => retentionSummary
});

// src/admin/settings.js
var settings_exports = {};
__export(settings_exports, {
  load: () => load,
  register: () => register2
});

// src/admin/query.js
var DAY = 864e5;
var PAID = `('verified', 'fulfilled', 'refunded')`;
var dayStart = (day) => Date.parse(`${day}T00:00:00+09:00`);
var pad = (p, id, n) => `${p}-${String(id).padStart(n, "0")}`;
var NO = { user: (id) => pad("MO", id, 6), pay: (id) => pad("PAY", id, 6), ref: (id) => pad("REF", id, 4), bug: (id) => pad("BUG", id, 4), err: (id) => pad("ERR", id, 4), aud: (id) => pad("AUD", id, 4) };
function idOf(prefix, v) {
  const m = new RegExp(`^${prefix}-(\\d{1,12})$`).exec(v || "");
  if (!m) throw badInput("번호가 올바르지 않습니다", { field: "id" });
  return Number(m[1]);
}
function rangeOf(ctx) {
  const p = ctx.url.searchParams.get("period") || "7";
  const n = { today: 1, 7: 7, 30: 30 }[p];
  if (!n) throw badInput("period는 today · 7 · 30", { field: "period" });
  const at = (i) => kstDayKey(ctx.now - i * DAY);
  return {
    period: p,
    n,
    from: at(n - 1),
    to: at(0),
    prevFrom: at(2 * n - 1),
    prevTo: at(n),
    t0: dayStart(at(n - 1)),
    t1: dayStart(at(0)) + DAY,
    days: Array.from({ length: n }, (_, i) => at(n - 1 - i)),
    prevDays: Array.from({ length: n }, (_, i) => at(2 * n - 1 - i))
  };
}
var rangeView = (r) => ({ from: r.from, to: r.to, prevFrom: r.prevFrom, prevTo: r.prevTo });
function platformOf(ctx) {
  const p = ctx.url.searchParams.get("platform") || "all";
  if (!["all", "android", "ios", "web"].includes(p)) throw badInput("platform이 올바르지 않습니다", { field: "platform" });
  return p;
}
function paging(ctx) {
  const int = (k, d, max) => {
    const v = Number(ctx.url.searchParams.get(k) ?? d);
    return Number.isInteger(v) && v >= 0 ? Math.min(v, max) : d;
  };
  return { limit: Math.max(1, int("limit", 50, 1e3)), offset: int("offset", 0, 1e5) };
}
function searchOf(ctx) {
  const q = (ctx.url.searchParams.get("q") || "").trim().slice(0, 60);
  const no2 = /^(?:MO|PAY|REF|AUD|BUG|ERR)?-?0*(\d{1,12})$/i.exec(q);
  return { q, like: `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`, no: no2 ? Number(no2[1]) : -1 };
}
function statusOf(ctx, allowed) {
  const s = ctx.url.searchParams.get("status") || "all";
  if (s !== "all" && !allowed.includes(s)) throw badInput("status가 올바르지 않습니다", { field: "status" });
  return s;
}
var deltaPct = (cur, prev) => prev > 0 ? Math.round((cur - prev) / prev * 1e3) / 10 : null;
var userRef = (r) => r.user_no ? { no: NO.user(r.user_no), nickname: r.nickname || null } : null;
var page = (rows, { limit, offset }) => ({ items: rows.slice(0, limit), hasMore: rows.length > limit, nextOffset: offset + limit });
var oneOf = (v, allowed, field) => {
  if (!allowed.includes(v)) throw badInput(`${field} 값이 올바르지 않습니다`, { field });
  return v;
};
var note = (v, max = 1e3) => typeof v === "string" ? v.trim().slice(0, max) : "";
var parse = (s, d) => {
  try {
    return JSON.parse(s) ?? d;
  } catch (e) {
    return d;
  }
};

// src/admin/settings.js
var ALERTS = { errorSpike: "alert.error_spike", unfulfilled: "alert.unfulfilled", auditHigh: "alert.audit_high" };
async function load(db) {
  const { results } = await db.prepare(`SELECT key, value FROM admin_settings WHERE key LIKE 'alert.%'`).all();
  const m = Object.fromEntries(results.map((r) => [r.key, parse(r.value, {})]));
  return Object.fromEntries(Object.entries(ALERTS).map(([k, key]) => [k, m[key] || { on: true }]));
}
function register2(router2) {
  router2.add("GET", "/admin/v1/settings", async (ctx) => ({ alerts: await load(ctx.env.DB) }));
  router2.add("PUT", "/admin/v1/settings", async (ctx) => {
    const body = await readJson(ctx.request, 4096), db = ctx.env.DB, cur = await load(db), stmts = [];
    for (const [k, v] of Object.entries(body.alerts || {})) {
      if (!ALERTS[k] || typeof v?.on !== "boolean") throw badInput("알림 설정이 올바르지 않습니다", { field: k });
      const next = { ...cur[k], on: v.on };
      stmts.push(db.prepare(`INSERT INTO admin_settings (key, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`).bind(ALERTS[k], JSON.stringify(next), ctx.admin.email, ctx.now), logStmt(ctx, "settings.alert", "setting", ALERTS[k], cur[k], next));
    }
    if (!stmts.length) throw badInput("바꿀 설정이 없습니다");
    await db.batch(stmts);
    return { alerts: await load(db) };
  }, { auth: "owner" });
  router2.add("GET", "/admin/v1/admin-actions", async (ctx) => {
    const { results } = await ctx.env.DB.prepare(`SELECT a.*, m.name FROM admin_actions a LEFT JOIN admins m ON m.email = a.actor ORDER BY a.id DESC LIMIT 20`).all();
    return { items: results.map((a) => ({ actor: a.actor, actorName: a.actor === "system" ? "자동 작업" : a.name || a.actor, action: a.action, target: a.target_id, before: parse(a.before_json, null), after: parse(a.after_json, null), memo: a.memo, at: a.created_at })) };
  });
  router2.add("GET", "/admin/v1/admins", async (ctx) => {
    const { results } = await ctx.env.DB.prepare("SELECT email, name, role, is_active, last_seen_at, password_hash IS NOT NULL AS ready FROM admins ORDER BY is_active DESC, created_at").all();
    return { items: results.map((a) => ({ email: a.email, name: a.name, role: a.role, isActive: !!a.is_active, lastSeenAt: a.last_seen_at, hasPassword: !!a.ready })) };
  }, { auth: "owner" });
  router2.add("PUT", "/admin/v1/admins", async (ctx) => {
    const body = await readJson(ctx.request, 4096), db = ctx.env.DB;
    const email = note(body.email, 200).toLowerCase(), name = note(body.name, 40), role = oneOf(body.role, ROLES, "role"), active = body.isActive !== false;
    if (!/^[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+$/.test(email)) throw badInput("이메일이 올바르지 않습니다", { field: "email" });
    if (!name) throw badInput("이름을 적어 주세요", { field: "name" });
    if (email === ctx.admin.email && (role !== "owner" || !active)) throw new ApiError(409, "NOT_AVAILABLE", "자기 자신의 전체 권한은 뺄 수 없습니다");
    const old = await db.prepare("SELECT name, role, is_active FROM admins WHERE email = ?").bind(email).first();
    const setup = !old || body.newLink === true ? await newSetup(ctx, email) : null;
    await db.batch([
      db.prepare(`INSERT INTO admins (email, name, role, is_active, created_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(email) DO UPDATE SET name = excluded.name, role = excluded.role, is_active = excluded.is_active`).bind(email, name, role, active ? 1 : 0, ctx.now),
      logStmt(ctx, "admin.set", "admin", email, old ? { role: old.role, isActive: !!old.is_active } : null, { role, isActive: active }, setup && old ? "새 비밀번호 링크" : null),
      ...setup ? [setup.stmt] : [],
      ...active ? [] : [db.prepare("DELETE FROM admin_sessions WHERE email = ?").bind(email)]
    ]);
    return { email, name, role, isActive: active, setupCode: setup?.code || null };
  }, { auth: "owner" });
}

// src/admin/stats.js
var sum = (rows, days, key = "value") => {
  const m = Object.fromEntries(rows.map((r) => [r.day, r[key] || 0]));
  return days.reduce((n, d) => n + (m[d] || 0), 0);
};
var series = (rows, days, key = "value") => {
  const m = Object.fromEntries(rows.map((r) => [r.day, r[key] || 0]));
  return days.map((d) => m[d] || 0);
};
var kpi = (value, prev, spark) => ({ value, deltaPct: deltaPct(value, prev), spark });
async function mainKpis(ctx, r, p) {
  const db = ctx.env.DB, all = p === "all";
  const plat = all ? "" : " AND platform = ?4";
  const bind = (q, ...a) => all ? db.prepare(q).bind(...a) : db.prepare(q).bind(...a, p);
  const [st, today, fresh, pay, payers] = await db.batch([
    db.prepare(`SELECT day, metric, value FROM stats_daily WHERE day BETWEEN ? AND ? AND platform = ? AND metric IN ('dau', 'new_users')`).bind(r.prevFrom < r.prevTo ? r.prevFrom : r.prevTo, r.to, p),
    all ? db.prepare("SELECT count(*) AS n FROM daily_activity WHERE day = ?").bind(r.to) : db.prepare("SELECT count(*) AS n FROM daily_activity WHERE day = ? AND platform = ?").bind(r.to, p),
    all ? db.prepare("SELECT count(*) AS n FROM installs WHERE first_day = ?").bind(r.to) : db.prepare("SELECT count(*) AS n FROM installs WHERE first_day = ? AND platform = ?").bind(r.to, p),
    bind(`SELECT day, sum(amount_krw) AS value, count(*) AS n FROM purchases WHERE day BETWEEN ?1 AND ?2 AND is_test = ?3 AND status IN ${PAID}${plat} GROUP BY day`, r.prevFrom, r.to, 0),
    bind(`SELECT count(DISTINCT CASE WHEN day >= ?1 THEN user_id END) AS cur, count(DISTINCT CASE WHEN day < ?1 THEN user_id END) AS prev FROM purchases WHERE day BETWEEN ?2 AND ?3 AND is_test = 0 AND status IN ${PAID}${plat}`, r.from, r.prevFrom, r.to)
  ]);
  const pick = (m, live) => [...st.results.filter((x) => x.metric === m && x.day !== r.to), { day: r.to, value: live }];
  const dau = pick("dau", today.results[0].n), nu = pick("new_users", fresh.results[0].n), rev = pay.results;
  const last = series(dau, [...r.prevDays, ...r.days]).slice(-2);
  const pr = payers.results[0];
  return {
    dau: kpi(last[1], last[0], series(dau, r.days)),
    newUsers: kpi(sum(nu, r.days), sum(nu, r.prevDays), series(nu, r.days)),
    revenue: kpi(sum(rev, r.days), sum(rev, r.prevDays), series(rev, r.days)),
    payingUsers: kpi(pr.cur, pr.prev, series(rev, r.days, "n")),
    _: { dau, rev }
  };
}
async function retentionSummary(db, p, now) {
  const { results } = await db.prepare(`SELECT cohort_day, cohort_size, d1, d7, d30 FROM stats_retention WHERE platform = ? ORDER BY cohort_day DESC LIMIT 60`).bind(p).all();
  const avg = (rows, k) => {
    const ok2 = rows.filter((x) => x[k] != null), n = ok2.reduce((a, x) => a + x.cohort_size, 0);
    return n ? Math.round(ok2.reduce((a, x) => a + x[k] * x.cohort_size, 0) / n * 1e3) / 10 : null;
  };
  const cur = results.slice(0, 30), prev = results.slice(30);
  const d1 = avg(cur, "d1"), p1 = avg(prev, "d1");
  return { d1, d1Delta: d1 != null && p1 != null ? Math.round((d1 - p1) * 10) / 10 : null, d7: avg(cur, "d7"), d30: avg(cur, "d30"), rows: cur };
}
async function generatedAt(db) {
  const r = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'cron.state'`).first();
  return parse(r?.value, {}).hourlyAt || null;
}
async function openIssues(ctx) {
  const db = ctx.env.DB, on = await load(db);
  const [pay, audit, al, nav] = await db.batch([
    db.prepare(`SELECT count(*) AS n, max(verified_at) AS at FROM purchases WHERE status = 'verified' AND verified_at < ?`).bind(ctx.now - (on.unfulfilled.afterMinutes || 5) * 6e4),
    db.prepare(`SELECT count(*) AS n, max(created_at) AS at, (SELECT reason FROM audit_flags WHERE status = 'open' AND risk = 'high' ORDER BY created_at DESC LIMIT 1) AS reason FROM audit_flags WHERE status = 'open' AND risk = 'high'`),
    db.prepare(`SELECT value, updated_at FROM admin_settings WHERE key = 'state.alerts'`),
    db.prepare(`SELECT (SELECT count(*) FROM error_groups WHERE status IN ('new', 'investigating')) + (SELECT count(*) FROM bug_reports WHERE status IN ('received', 'investigating', 'need_info')) AS errors,
            (SELECT count(*) FROM audit_flags WHERE status IN ('open', 'reviewing')) AS audits, (SELECT count(*) FROM refund_requests WHERE status IN ('received', 'reviewing', 'store_processing')) AS refunds`)
  ]);
  const list = [], p = pay.results[0], a = audit.results[0], spikes = on.errorSpike.on ? parse(al.results[0]?.value, {}).errorSpikes || [] : [], n = nav.results[0];
  if (p.n && on.unfulfilled.on) list.push({ kind: "payment", title: "결제 후 상품 미지급", desc: "결제는 끝났지만 상품이 지급되지 않았습니다", badge: `${p.n}건`, at: p.at });
  for (const s of spikes) list.push({ kind: "error", id: NO.err(s.id), title: "오류 증가", desc: `${s.title} · 최근 1시간 ${s.affected}명`, badge: "높음", at: al.results[0].updated_at });
  if (a.n && on.auditHigh.on) list.push({ kind: "audit", title: "고위험 의심 계정", desc: a.reason, badge: `${a.n}건`, at: a.at });
  if (n.refunds) list.push({ kind: "refund", title: "처리할 환불 요청", desc: "접수 · 검토 · 스토어 처리 중", badge: `${n.refunds}건`, at: null });
  return { list, unfulfilled: on.unfulfilled.on ? p.n : 0, navCounts: { errors: n.errors, audits: n.audits, refunds: n.refunds } };
}
async function hourly(db, day, p) {
  const all = p === "all";
  const [u, m] = await db.batch([
    db.prepare(`SELECT h.h, sum((a.hours_mask >> h.h) & 1) AS n FROM daily_activity a, generate_series(0, 23) AS h(h) WHERE a.day = ?1 AND (?2 = 'all' OR a.platform = ?2) GROUP BY 1`).bind(day, p),
    db.prepare(`SELECT ((created_at / 3600000) + 9) % 24 AS h, sum(amount_krw) AS n FROM purchases WHERE day = ?1 AND is_test = 0 AND status IN ${PAID} AND (?2 = 'all' OR platform = ?2) GROUP BY 1`).bind(day, all ? "all" : p)
  ]);
  const fill = (rows) => {
    const o = Object.fromEntries(rows.map((r) => [r.h, r.n]));
    return Array.from({ length: 24 }, (_, i) => o[i] || 0);
  };
  return { users: fill(u.results), revenue: fill(m.results) };
}
var PATHS = {
  // 원장 사유 → 대시보드 경로 (설계_테이블_D1 3장)
  BATTLE_STAGE: "스테이지 클리어",
  BATTLE_BOSS: "스페셜맵",
  BATTLE_TOWER: "스페셜맵",
  BATTLE_SMASH: "스페셜맵",
  OFFLINE: "파견 · 오프라인 보상",
  DISPATCH_START: "파견 · 오프라인 보상",
  DISPATCH_COLLECT: "파견 · 오프라인 보상",
  PASS_DAILY: "결제 · 패스",
  IAP_GRANT: "결제 · 패스",
  PART_BUY: "파츠 구매 · 강화",
  PART_UPGRADE: "파츠 구매 · 강화",
  GRADE_UP: "파츠 구매 · 강화",
  CRAFT: "파츠 구매 · 강화",
  SKILL_UP: "연구 · 스킬 강화",
  MODULE_BUY: "연구 · 스킬 강화",
  MODULE_UP: "연구 · 스킬 강화",
  RESEARCH: "연구 · 스킬 강화",
  CHAR_UNLOCK: "별 사용",
  TRAIT: "별 사용",
  SKIN: "별 사용",
  LINK_REWARD: "연동 · 튜토리얼 보상",
  TUTORIAL: "연동 · 튜토리얼 보상",
  PET_UP: "펫 강화",
  STAMINA_BUY: "피로도 충전",
  ADMIN_GRANT: "운영 지급 · 회수",
  ADMIN_RECLAIM: "운영 지급 · 회수",
  REFUND_RECLAIM: "운영 지급 · 회수"
};
function register3(router2) {
  router2.add("GET", "/admin/v1/me", async (ctx) => ({ ...ctx.admin, environment: ctx.env.ENVIRONMENT }));
  router2.add("GET", "/admin/v1/notifications", async (ctx) => {
    const i = await openIssues(ctx);
    return { items: i.list, navCounts: i.navCounts };
  });
  router2.add("GET", "/admin/v1/overview", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), db = ctx.env.DB;
    const [k, ret, issues, top, at] = await Promise.all([
      mainKpis(ctx, r, p),
      retentionSummary(db, p, ctx.now),
      openIssues(ctx),
      db.prepare(`SELECT u.user_no, u.nickname, u.status, u.last_seen_at, sum(p.amount_krw - CASE WHEN p.status = 'refunded' THEN p.refund_amount_krw ELSE 0 END) AS net, count(*) AS n
                FROM purchases p JOIN users u ON u.id = p.user_id WHERE p.day BETWEEN ?1 AND ?2 AND p.is_test = 0 AND p.status IN ${PAID} AND (?3 = 'all' OR p.platform = ?3)
                GROUP BY u.user_no ORDER BY net DESC, n DESC LIMIT 5`).bind(r.from, r.to, p).all(),
      generatedAt(db)
    ]);
    const { dau, rev } = k._;
    delete k._;
    let trend;
    if (r.n === 1) {
      const [cur, prev] = await Promise.all([hourly(db, r.to, p), hourly(db, r.prevTo, p)]);
      const upto = Math.floor((ctx.now + 9 * 36e5) % 864e5 / 36e5) + 1, labels = Array.from({ length: 24 }, (_, i) => `${i}시`);
      trend = Object.fromEntries(["users", "revenue"].map((m) => [m, { labels, current: cur[m].slice(0, upto), previous: prev[m] }]));
    } else {
      const labels = r.days;
      trend = { users: { labels, current: series(dau, r.days), previous: series(dau, r.prevDays) }, revenue: { labels, current: series(rev, r.days), previous: series(rev, r.prevDays) } };
    }
    return {
      range: rangeView(r),
      generatedAt: at,
      kpis: k,
      trend,
      retention: { d1: ret.d1, d1Delta: ret.d1Delta, d7: ret.d7, d30: ret.d30 },
      topPayers: top.results.map((u, i) => ({ rank: i + 1, ...userRef(u), net: u.net, count: u.n, status: u.status, lastSeenAt: u.last_seen_at })),
      issues: issues.list,
      alert: { unfulfilled: issues.unfulfilled }
    };
  });
  router2.add("GET", "/admin/v1/economy", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), db = ctx.env.DB;
    const cur = ctx.url.searchParams.get("currency") || "dark_matter";
    if (!["dark_matter", "shards", "cores", "stones", "spent_stars"].includes(cur)) return { rows: [] };
    const [e, s, at] = await Promise.all([
      db.prepare(`SELECT CASE WHEN day >= ?1 THEN 1 ELSE 0 END AS cur, direction, reason, is_paid, sum(amount) AS n, sum(tx_count) AS tx FROM stats_economy_daily WHERE day BETWEEN ?2 AND ?3 AND currency = ?4 AND (?5 = 'all' OR platform = ?5) GROUP BY 1, 2, 3, 4`).bind(r.from, r.prevFrom, r.to, cur, p).all(),
      db.prepare(`SELECT count(*) AS n FROM audit_flags WHERE rule LIKE 'economy.%' AND created_at >= ? AND created_at < ?`).bind(r.t0, r.t1).first(),
      generatedAt(db)
    ]);
    const tot = (c, d) => e.results.filter((x) => x.cur === c && x.direction === d).reduce((n, x) => n + x.n, 0);
    const earned = tot(1, "earn"), spent = tot(1, "spend"), pe = tot(0, "earn"), ps = tot(0, "spend");
    const g = /* @__PURE__ */ new Map();
    for (const x of e.results) {
      if (x.cur !== 1) continue;
      const path = PATHS[x.reason] || "기타", key = `${x.direction}|${path}|${x.is_paid}`, had = g.get(key) || { direction: x.direction, path, paid: !!x.is_paid, amount: 0, count: 0 };
      had.amount += x.n;
      had.count += x.tx;
      g.set(key, had);
    }
    const rows = [...g.values()].map((x) => ({ ...x, sharePct: Math.round(x.amount / ((x.direction === "earn" ? earned : spent) || 1) * 1e3) / 10 })).sort((a, b) => a.direction.localeCompare(b.direction) || b.amount - a.amount);
    const ratio = earned ? Math.round(spent / earned * 1e3) / 10 : null, pr = pe ? ps / pe * 100 : null;
    return { range: rangeView(r), generatedAt: at, currency: cur, kpis: {
      earned: { value: earned, deltaPct: deltaPct(earned, pe) },
      spent: { value: spent, deltaPct: deltaPct(spent, ps) },
      spendRatio: { value: ratio, deltaPoint: ratio != null && pr != null ? Math.round((ratio - pr) * 10) / 10 : null },
      suspicious: { value: s.n }
    }, rows };
  });
  router2.add("GET", "/admin/v1/retention", async (ctx) => {
    const s = await retentionSummary(ctx.env.DB, platformOf(ctx), ctx.now), pct = (v) => v == null ? null : Math.round(v * 1e3) / 10;
    return { summary: { d1: s.d1, d7: s.d7, d30: s.d30 }, cohorts: s.rows.map((c) => ({ day: c.cohort_day, size: c.cohort_size, d1: pct(c.d1), d7: pct(c.d7), d30: pct(c.d30) })) };
  });
}

// src/admin/people.js
var people_exports = {};
__export(people_exports, {
  register: () => register4
});
var USER_STATUS = ["active", "review", "restricted", "banned"];
var AUDIT_STATUS = ["open", "reviewing", "normal", "sanction_review", "sanctioned"];
var notFound = () => new ApiError(404, "NOT_FOUND", "찾지 못했습니다");
async function userByNo(ctx) {
  const u = await ctx.env.DB.prepare("SELECT * FROM users WHERE user_no = ?").bind(idOf("MO", ctx.params.no)).first();
  if (!u) throw notFound();
  return u;
}
async function history(db, uid, n) {
  const [b, l] = await db.batch([
    db.prepare(`SELECT request_key, created_at, mode, stage_id, step, difficulty, result, clear_time_ms, currency_delta, items, suspicious FROM battle_logs WHERE user_id = ? ORDER BY request_key DESC LIMIT ?`).bind(uid, n),
    db.prepare(`SELECT request_key, created_at, action, is_paid, currency_delta, items, detail, ref_id FROM asset_ledger WHERE user_id = ? ORDER BY request_key DESC LIMIT ?`).bind(uid, n)
  ]);
  return [
    ...b.results.map((x) => ({
      at: x.created_at,
      type: "battle",
      action: `BATTLE_${x.mode.toUpperCase()}`,
      stage: x.stage_id,
      step: x.step,
      difficulty: x.difficulty,
      result: x.result,
      seconds: Math.round(x.clear_time_ms / 1e3),
      currencyDelta: parse(x.currency_delta, {}),
      items: parse(x.items, []),
      suspicious: !!x.suspicious
    })),
    ...l.results.map((x) => {
      const d = parse(x.detail, {});
      return {
        at: x.created_at,
        type: "ledger",
        action: x.action,
        paid: !!x.is_paid,
        currencyDelta: parse(x.currency_delta, {}),
        items: parse(x.items, []).slice(0, 20),
        ...x.action === "SAVE_SYNC" ? { spends: d.totals || {} } : {},
        ref: x.ref_id
      };
    })
  ].sort((a, c) => c.at - a.at).slice(0, n);
}
function register4(router2) {
  router2.add("GET", "/admin/v1/users", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), pg2 = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, USER_STATUS);
    const [k, { results }, total] = await Promise.all([
      mainKpis(ctx, r, p),
      ctx.env.DB.prepare(`SELECT u.user_no, u.nickname, u.platform, u.progress_label, u.status, u.last_seen_at, u.created_at, coalesce(x.net, 0) AS net, coalesce(x.n, 0) AS n FROM users u
                LEFT JOIN (SELECT user_id, sum(amount_krw - CASE WHEN status = 'refunded' THEN refund_amount_krw ELSE 0 END) AS net, count(*) AS n FROM purchases WHERE day BETWEEN ?1 AND ?2 AND is_test = 0 AND status IN ${PAID} GROUP BY user_id) x ON x.user_id = u.id
                WHERE u.status <> 'deleted' AND (?3 = 'all' OR u.platform = ?3) AND (?4 = 'all' OR u.status = ?4) AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR u.user_no = ?7)
                ORDER BY net DESC, u.last_seen_at DESC LIMIT ?8 OFFSET ?9`).bind(r.from, r.to, p, st, s.q, s.like, s.no, pg2.limit + 1, pg2.offset).all(),
      ctx.env.DB.prepare(`SELECT count(*) AS n FROM users WHERE status <> 'deleted' AND (?1 = 'all' OR platform = ?1)`).bind(p).first()
    ]);
    delete k._;
    const { items: items2, ...more } = page(results, pg2);
    return { range: rangeView(r), kpis: k, total: total.n, items: items2.map((u, i) => ({ rank: pg2.offset + i + 1, ...userRef(u), platform: u.platform, progress: u.progress_label, net: u.net, count: u.n, status: u.status, lastSeenAt: u.last_seen_at, createdAt: u.created_at })), ...more };
  });
  router2.add("GET", "/admin/v1/users/:no", async (ctx) => {
    const u = await userByNo(ctx), r = rangeOf(ctx), db = ctx.env.DB;
    const [st, id, net, fl, se] = await db.batch([
      db.prepare("SELECT dark_matter, shards, cores, stones, star_count - spent_stars AS stars, revision, updated_at FROM user_state WHERE user_id = ?").bind(u.id),
      db.prepare("SELECT email FROM auth.users WHERE id = ?").bind(u.id),
      db.prepare(`SELECT coalesce(sum(amount_krw - CASE WHEN status = 'refunded' THEN refund_amount_krw ELSE 0 END), 0) AS net FROM purchases WHERE user_id = ? AND day BETWEEN ? AND ? AND is_test = 0 AND status IN ${PAID}`).bind(u.id, r.from, r.to),
      db.prepare(`SELECT id, reason, risk, status, created_at FROM audit_flags WHERE user_id = ? ORDER BY created_at DESC LIMIT 5`).bind(u.id),
      db.prepare(`SELECT (extract(epoch FROM created_at) * 1000)::bigint AS created_at, NULL AS app_version FROM auth.sessions WHERE user_id = ? ORDER BY 1 DESC LIMIT 5`).bind(u.id)
    ]);
    const s = st.results[0] || {}, email = id.results[0]?.email || null;
    const recent = [...await history(db, u.id, 10), ...se.results.map((x) => ({ at: x.created_at, type: "login", version: x.app_version }))].sort((a, b) => b.at - a.at).slice(0, 10);
    return {
      no: NO.user(u.user_no),
      nickname: u.nickname,
      status: u.status,
      statusReason: u.status_reason,
      platform: u.platform,
      version: u.app_version,
      net: net.results[0].net,
      lifetimeNet: u.paid_total_krw - u.refunded_total_krw,
      progress: u.progress_label,
      wallet: { dm: s.dark_matter || 0, shards: s.shards || 0, cores: s.cores || 0, stones: s.stones || 0, stars: s.stars || 0 },
      lastSeenAt: u.last_seen_at,
      createdAt: u.created_at,
      linkedEmailMasked: email ? email.replace(/^(.{0,3})[^@]*/, (_, a) => `${a}***`) : null,
      audits: fl.results.map((f) => ({ id: NO.aud(f.id), reason: f.reason, risk: f.risk, status: f.status, at: f.created_at })),
      recent
    };
  });
  router2.add("GET", "/admin/v1/users/:no/history", async (ctx) => {
    const u = await userByNo(ctx);
    return { items: await history(ctx.env.DB, u.id, Math.min(200, paging(ctx).limit)) };
  });
  router2.add("PATCH", "/admin/v1/users/:no/status", async (ctx) => {
    const body = await readJson(ctx.request, 8 * 1024), u = await userByNo(ctx), db = ctx.env.DB;
    const status = oneOf(body.status, USER_STATUS, "status"), reason = note(body.reason, 300);
    if (u.status === "deleted") throw new ApiError(409, "NOT_AVAILABLE", "삭제된 계정입니다");
    if (status !== "active" && reason.length < 2) throw badInput("이유를 적어 주세요", { field: "reason" });
    const stmts = [
      db.prepare("UPDATE users SET status = ?, status_reason = ?, updated_at = ? WHERE id = ? AND status = ?").bind(status, reason || null, ctx.now, u.id, u.status),
      logStmt(ctx, "user.status", "user", NO.user(u.user_no), { status: u.status, reason: u.status_reason }, { status }, reason)
    ];
    if (["restricted", "banned"].includes(status)) stmts.push(db.prepare(`UPDATE audit_flags SET status = 'sanctioned', reviewer = ?, reviewed_at = ? WHERE user_id = ? AND status = 'sanction_review' AND EXISTS (SELECT 1 FROM users WHERE id = ? AND status = ? AND updated_at = ?)`).bind(ctx.admin.email, ctx.now, u.id, u.id, status, ctx.now));
    const res = await db.batch(stmts);
    if (res[0].meta.changes !== 1) throw new ApiError(409, "CONFLICT", "그 사이 상태가 바뀌었습니다. 다시 열어 주세요");
    return { status };
  }, { auth: "owner" });
  router2.add("GET", "/admin/v1/audits", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), pg2 = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, AUDIT_STATUS), db = ctx.env.DB;
    const today = Date.parse(`${ctx.day}T00:00:00+09:00`);
    const [k, { results }] = await Promise.all([
      db.prepare(`SELECT count(*) FILTER (WHERE f.status = 'open') AS open, count(*) FILTER (WHERE f.status = 'open' AND f.risk = 'high') AS high, count(*) FILTER (WHERE f.reviewed_at >= ?1) AS done, count(*) FILTER (WHERE f.reviewed_at >= ?1 AND f.status = 'normal') AS normal
                FROM audit_flags f LEFT JOIN users u ON u.id = f.user_id WHERE (?2 = 'all' OR u.platform = ?2)`).bind(today, p).first(),
      // 기간 안에 생긴 것 + 아직 안 끝난 것 (오래된 미검토가 기간 때문에 안 보이는 일이 없게)
      db.prepare(`SELECT f.id, f.reason, f.risk, f.status, f.observed, f.expected, f.rule, f.created_at, u.user_no, u.nickname, u.platform FROM audit_flags f LEFT JOIN users u ON u.id = f.user_id
                WHERE ((f.created_at >= ?1 AND f.created_at < ?2) OR f.status IN ('open', 'reviewing', 'sanction_review')) AND (?3 = 'all' OR u.platform = ?3) AND (?4 = 'all' OR f.status = ?4)
                  AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR f.reason ILIKE ?6 ESCAPE '\\' OR u.user_no = ?7 OR f.id = ?7) ORDER BY f.created_at DESC, f.id DESC LIMIT ?8 OFFSET ?9`).bind(r.t0, r.t1, p, st, s.q, s.like, s.no, pg2.limit + 1, pg2.offset).all()
    ]);
    const { items: items2, ...more } = page(results, pg2);
    return {
      kpis: { open: k.open || 0, high: k.high || 0, reviewedToday: k.done || 0, normalToday: k.normal || 0 },
      items: items2.map((f) => ({ id: NO.aud(f.id), user: userRef(f), platform: f.platform, reason: f.reason, risk: f.risk, status: f.status, observed: f.observed, expected: f.expected, rule: f.rule, at: f.created_at })),
      ...more
    };
  });
  router2.add("GET", "/admin/v1/audits/:id", async (ctx) => {
    const id = idOf("AUD", ctx.params.id), db = ctx.env.DB;
    const f = await db.prepare("SELECT f.*, u.user_no, u.nickname, u.platform, u.status AS user_status FROM audit_flags f LEFT JOIN users u ON u.id = f.user_id WHERE f.id = ?").bind(id).first();
    if (!f) throw notFound();
    const [h, same3] = await db.batch([
      db.prepare(`SELECT actor, after_json, memo, created_at FROM admin_actions WHERE target_type = 'audit' AND target_id = ? ORDER BY id DESC LIMIT 20`).bind(NO.aud(id)),
      db.prepare("SELECT count(*) AS n FROM audit_flags WHERE user_id = ? AND id <> ?").bind(f.user_id, id)
    ]);
    return {
      id: NO.aud(id),
      user: userRef(f),
      userStatus: f.user_status,
      platform: f.platform,
      reason: f.reason,
      risk: f.risk,
      observed: f.observed,
      expected: f.expected,
      rule: f.rule,
      status: f.status,
      note: f.review_note,
      reviewer: f.reviewer,
      at: f.created_at,
      otherFlags: same3.results[0].n,
      history: h.results.map((x) => ({ actor: x.actor, status: parse(x.after_json, {}).status, memo: x.memo, at: x.created_at }))
    };
  });
  router2.add("PATCH", "/admin/v1/audits/:id", async (ctx) => {
    const id = idOf("AUD", ctx.params.id), body = await readJson(ctx.request, 8 * 1024), db = ctx.env.DB;
    const status = oneOf(body.status, ["reviewing", "normal", "sanction_review"], "status"), memo = note(body.note);
    const f = await db.prepare("SELECT user_id, status FROM audit_flags WHERE id = ?").bind(id).first();
    if (!f) throw notFound();
    if (f.status === "sanctioned") throw new ApiError(409, "NOT_AVAILABLE", "이미 제재까지 끝난 건입니다");
    if (status !== "reviewing" && memo.length < 2) throw badInput("판단한 근거를 메모에 적어 주세요", { field: "note" });
    const stmts = [db.prepare("UPDATE audit_flags SET status = ?, reviewer = ?, review_note = coalesce(?, review_note), reviewed_at = ? WHERE id = ? AND status = ?").bind(status, ctx.admin.email, memo || null, status === "reviewing" ? null : ctx.now, id, f.status), logStmt(ctx, "audit.status", "audit", NO.aud(id), { status: f.status }, { status }, memo)];
    if (status === "sanction_review") stmts.push(db.prepare(`UPDATE users SET status = 'review', updated_at = ? WHERE id = ? AND status = 'active' AND EXISTS (SELECT 1 FROM audit_flags WHERE id = ? AND status = 'sanction_review' AND reviewed_at = ?)`).bind(ctx.now, f.user_id, id, ctx.now));
    const res = await db.batch(stmts);
    if (res[0].meta.changes !== 1) throw new ApiError(409, "CONFLICT", "그 사이 다른 관리자가 바꿨습니다. 다시 열어 주세요");
    return { status };
  }, { auth: "operator" });
}

// src/admin/money.js
var money_exports = {};
__export(money_exports, {
  register: () => register5
});

// ../js/engine_v2/shopCatalog_v2.js
var PASS_HOURS = 168;

// src/admin/money.js
var PAY_STATUS = ["pending", "verified", "fulfilled", "failed", "refunded", "canceled"];
var REF_STATUS = ["received", "reviewing", "store_processing", "refunded", "rejected"];
var USAGE = ["none_granted", "checking", "unused_pending_reclaim", "reclaimed", "partially_used"];
var OPEN = `('received', 'reviewing', 'store_processing')`;
var notFound2 = () => new ApiError(404, "NOT_FOUND", "찾지 못했습니다");
var payRow = (p) => ({ id: NO.pay(p.id), user: userRef(p), product: p.product, productId: p.product_id, amount: p.amount_krw, status: p.status, platform: p.platform, isTest: !!p.is_test, at: p.created_at });
var refRow = (r) => ({ id: NO.ref(r.id), paymentId: NO.pay(r.purchase_id), user: userRef(r), product: r.product, reason: r.reason, amount: r.amount_krw, status: r.status, usageState: r.usage_state, usageNote: r.usage_note, platform: r.platform, isTest: !!r.is_test, at: r.created_at });
function register5(router2) {
  router2.add("GET", "/admin/v1/payments/summary", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), db = ctx.env.DB, span = r.t1 - r.t0;
    const [m, f, u, q] = await db.batch([
      db.prepare(`SELECT sum(CASE WHEN day >= ?1 THEN amount_krw ELSE 0 END) AS cur, sum(CASE WHEN day < ?1 THEN amount_krw ELSE 0 END) AS prev, count(*) FILTER (WHERE day >= ?1) AS n, count(*) FILTER (WHERE day < ?1) AS pn FROM purchases
                WHERE day BETWEEN ?2 AND ?3 AND is_test = 0 AND status IN ${PAID} AND (?4 = 'all' OR platform = ?4)`).bind(r.from, r.prevFrom, r.to, p),
      db.prepare(`SELECT sum(CASE WHEN refunded_at >= ?1 THEN refund_amount_krw ELSE 0 END) AS cur, sum(CASE WHEN refunded_at < ?1 THEN refund_amount_krw ELSE 0 END) AS prev FROM purchases
                WHERE status = 'refunded' AND is_test = 0 AND refunded_at >= ?2 AND refunded_at < ?3 AND (?4 = 'all' OR platform = ?4)`).bind(r.t0, r.t0 - span, r.t1, p),
      db.prepare(`SELECT count(*) AS n FROM purchases WHERE status = 'verified' AND verified_at < ?1 AND (?2 = 'all' OR platform = ?2)`).bind(ctx.now - 5 * 6e4, p),
      db.prepare(`SELECT count(*) AS total, count(*) FILTER (WHERE r.status IN ${OPEN}) AS pending, sum(CASE WHEN r.status IN ${OPEN} THEN x.amount_krw ELSE 0 END) AS amount FROM refund_requests r JOIN purchases x ON x.id = r.purchase_id
                WHERE ((r.created_at >= ?1 AND r.created_at < ?2) OR r.status IN ${OPEN}) AND (?3 = 'all' OR x.platform = ?3)`).bind(r.t0, r.t1, p)
    ]);
    const a = m.results[0], b = f.results[0], c = q.results[0];
    return {
      range: rangeView(r),
      revenue: { value: a.cur || 0, deltaPct: deltaPct(a.cur || 0, a.prev || 0) },
      count: { value: a.n || 0, deltaPct: deltaPct(a.n || 0, a.pn || 0) },
      refund: { value: b.cur || 0, deltaPct: deltaPct(b.cur || 0, b.prev || 0) },
      unfulfilled: { value: u.results[0].n },
      refunds: { total: c.total || 0, pending: c.pending || 0, pendingAmount: c.amount || 0 }
    };
  });
  router2.add("GET", "/admin/v1/payments", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), pg2 = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, PAY_STATUS);
    const { results } = await ctx.env.DB.prepare(`SELECT p.*, d.name AS product, u.user_no, u.nickname FROM purchases p JOIN products d ON d.id = p.product_id LEFT JOIN users u ON u.id = p.user_id
            WHERE (p.day BETWEEN ?1 AND ?2 OR p.status = 'verified') AND (?3 = 'all' OR p.platform = ?3) AND (?4 = 'all' OR p.status = ?4)
              AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR d.name ILIKE ?6 ESCAPE '\\' OR p.order_id ILIKE ?6 ESCAPE '\\' OR p.id = ?7 OR u.user_no = ?7) ORDER BY p.id DESC LIMIT ?8 OFFSET ?9`).bind(r.from, r.to, p, st, s.q, s.like, s.no, pg2.limit + 1, pg2.offset).all();
    const { items: items2, ...more } = page(results, pg2);
    return { items: items2.map(payRow), ...more };
  });
  router2.add("GET", "/admin/v1/payments/:id", async (ctx) => {
    const id = idOf("PAY", ctx.params.id), db = ctx.env.DB;
    const p = await db.prepare("SELECT p.*, d.name AS product, u.user_no, u.nickname FROM purchases p JOIN products d ON d.id = p.product_id LEFT JOIN users u ON u.id = p.user_id WHERE p.id = ?").bind(id).first();
    if (!p) throw notFound2();
    const { results } = await db.prepare("SELECT id, status, created_at FROM refund_requests WHERE purchase_id = ? ORDER BY id DESC").bind(id).all();
    const steps = [
      { name: p.store === "mock" ? "시험 결제 확인" : "스토어 결제 검증", at: p.verified_at, ok: !!p.verified_at, note: p.verified_at ? null : "아직 확인되지 않음" },
      { name: "상품 지급", at: p.fulfilled_at, ok: !!p.fulfilled_at, note: p.fulfilled_at ? null : p.fulfill_attempts ? `${p.fulfill_attempts}번 시도 · ${p.last_error || ""}` : "아직 지급되지 않음" }
    ];
    if (p.refunded_at) steps.push({ name: "환불", at: p.refunded_at, ok: true, note: { none: "회수할 것 없음", pending: "회수 대기", done: "회수 완료", partial: "일부 사용" }[p.reclaim_state] || null });
    return { ...payRow(p), store: p.store, orderId: p.order_id, steps, attempts: p.fulfill_attempts, lastError: p.last_error, refundRequests: results.map((x) => ({ id: NO.ref(x.id), status: x.status, at: x.created_at })) };
  });
  const REF_SQL = `SELECT r.*, x.amount_krw, x.platform, x.is_test, x.status AS pay_status, d.name AS product, u.user_no, u.nickname FROM refund_requests r JOIN purchases x ON x.id = r.purchase_id JOIN products d ON d.id = x.product_id LEFT JOIN users u ON u.id = r.user_id`;
  router2.add("GET", "/admin/v1/refund-requests", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), pg2 = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, REF_STATUS);
    const { results } = await ctx.env.DB.prepare(`${REF_SQL} WHERE ((r.created_at >= ?1 AND r.created_at < ?2) OR r.status IN ${OPEN}) AND (?3 = 'all' OR x.platform = ?3) AND (?4 = 'all' OR r.status = ?4)
              AND (?5 = '' OR u.nickname ILIKE ?6 ESCAPE '\\' OR d.name ILIKE ?6 ESCAPE '\\' OR r.id = ?7 OR r.purchase_id = ?7 OR u.user_no = ?7) ORDER BY r.id DESC LIMIT ?8 OFFSET ?9`).bind(r.t0, r.t1, p, st, s.q, s.like, s.no, pg2.limit + 1, pg2.offset).all();
    const { items: items2, ...more } = page(results, pg2);
    return { items: items2.map(refRow), ...more };
  });
  const oneRefund = async (ctx) => {
    const x = await ctx.env.DB.prepare(`${REF_SQL} WHERE r.id = ?`).bind(idOf("REF", ctx.params.id)).first();
    if (!x) throw notFound2();
    return x;
  };
  router2.add("GET", "/admin/v1/refund-requests/:id", async (ctx) => {
    const x = await oneRefund(ctx);
    const { results } = await ctx.env.DB.prepare(`SELECT actor, before_json, after_json, memo, created_at FROM admin_actions WHERE target_type = 'refund' AND target_id = ? ORDER BY id DESC LIMIT 20`).bind(NO.ref(x.id)).all();
    return { ...refRow(x), message: x.message, adminNote: x.admin_note, assignee: x.assignee, paymentStatus: x.pay_status, resolvedAt: x.resolved_at, history: results.map((h) => ({ actor: h.actor, status: JSON.parse(h.after_json || "{}").status, memo: h.memo, at: h.created_at })) };
  });
  router2.add("PATCH", "/admin/v1/refund-requests/:id", async (ctx) => {
    const body = await readJson(ctx.request, 8 * 1024), x = await oneRefund(ctx), db = ctx.env.DB;
    const status = body.status === void 0 ? x.status : oneOf(body.status, REF_STATUS, "status");
    const usage2 = body.usageState === void 0 ? x.usage_state : oneOf(body.usageState, USAGE, "usageState");
    const memo = note(body.adminNote), usageNote = note(body.usageNote, 300);
    if (x.status === "refunded" && status !== "refunded") throw new ApiError(409, "NOT_AVAILABLE", "환불까지 끝난 요청은 되돌릴 수 없습니다");
    if (["refunded", "rejected"].includes(status) && status !== x.status && memo.length < 2) throw badInput("처리한 근거를 메모에 적어 주세요", { field: "adminNote" });
    const done = status === "refunded" && x.status !== "refunded", uid = x.user_id, pid = x.purchase_id;
    if (done && !["verified", "fulfilled"].includes(x.pay_status)) throw new ApiError(409, "NOT_AVAILABLE", "이미 환불됐거나 환불할 수 없는 결제입니다");
    const stmts = [
      db.prepare(`UPDATE refund_requests SET status = ?, usage_state = ?, usage_note = coalesce(?, usage_note), admin_note = coalesce(?, admin_note), assignee = ?, updated_at = ?, resolved_at = ? WHERE id = ? AND status = ? AND updated_at = ?`).bind(status, usage2, usageNote || null, memo || null, ctx.admin.email, ctx.now, ["refunded", "rejected"].includes(status) ? x.resolved_at || ctx.now : null, x.id, x.status, x.updated_at),
      logStmt(ctx, "refund.update", "refund", NO.ref(x.id), { status: x.status, usageState: x.usage_state }, { status, usageState: usage2 }, memo)
    ];
    if (done) {
      const mine = `EXISTS (SELECT 1 FROM refund_requests WHERE id = ${Number(x.id)} AND status = 'refunded' AND updated_at = ${Number(ctx.now)})`;
      const reclaim = { none_granted: "none", reclaimed: "done", partially_used: "partial" }[usage2] || "pending";
      stmts.push(
        // 합계는 결제를 '환불'로 바꾸기 전에: 지급까지 끝난 진짜 결제만 (시험 결제 · 미지급은 합계에 든 적이 없음)
        db.prepare(`UPDATE users SET refunded_total_krw = refunded_total_krw + coalesce((SELECT amount_krw FROM purchases WHERE id = ?1 AND status = 'fulfilled' AND is_test = 0), 0), updated_at = ?2 WHERE id = ?3 AND ${mine}`).bind(pid, ctx.now, uid),
        db.prepare(`UPDATE purchases SET status = 'refunded', refunded_at = ?, refund_amount_krw = amount_krw, refund_source = 'admin', reclaim_state = ?, updated_at = ? WHERE id = ? AND status IN ('verified', 'fulfilled') AND ${mine}`).bind(ctx.now, reclaim, ctx.now, pid),
        // 권한을 남은 구매로 다시 계산 (게임은 다음 접속 때 반영)
        db.prepare(`UPDATE users SET has_no_ads = CASE WHEN EXISTS (SELECT 1 FROM purchases WHERE user_id = ?1 AND product_id = 'remove_ads_forever' AND status = 'fulfilled') THEN 1 ELSE 0 END,
                    pass_until = (SELECT max(fulfilled_at) + ${PASS_HOURS * 36e5} FROM purchases WHERE user_id = ?1 AND product_id = 'weekly_pass_7d' AND status = 'fulfilled') WHERE id = ?1`).bind(uid)
      );
    }
    const res = await db.batch(stmts);
    if (res[0].meta.changes !== 1) throw new ApiError(409, "CONFLICT", "그 사이 다른 관리자가 처리했습니다. 다시 열어 주세요");
    return { status, usageState: usage2 };
  }, { auth: "operator" });
  router2.add("GET", "/admin/v1/products", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx);
    const { results } = await ctx.env.DB.prepare(`SELECT d.id, d.name, d.price_krw, d.is_active, coalesce(count(*) FILTER (WHERE x.id IS NOT NULL), 0) AS n, coalesce(sum(x.amount_krw), 0) AS rev FROM products d
            LEFT JOIN purchases x ON x.product_id = d.id AND x.day BETWEEN ?1 AND ?2 AND x.is_test = 0 AND x.status IN ${PAID} AND (?3 = 'all' OR x.platform = ?3) GROUP BY d.id ORDER BY d.sort_order`).bind(r.from, r.to, p).all();
    return { items: results.map((d) => ({ id: d.id, name: d.name, price: d.price_krw, isActive: !!d.is_active, sold: d.n, revenue: d.rev })) };
  });
  router2.add("PATCH", "/admin/v1/products/:id", async (ctx) => {
    const body = await readJson(ctx.request, 1024), db = ctx.env.DB;
    if (typeof body.isActive !== "boolean") throw badInput("isActive가 필요합니다", { field: "isActive" });
    const d = await db.prepare("SELECT id, is_active FROM products WHERE id = ?").bind(ctx.params.id).first();
    if (!d) throw notFound2();
    await db.batch([db.prepare("UPDATE products SET is_active = ?, updated_at = ? WHERE id = ?").bind(body.isActive ? 1 : 0, ctx.now, d.id), logStmt(ctx, "product.active", "product", d.id, { isActive: !!d.is_active }, { isActive: body.isActive })]);
    return { isActive: body.isActive };
  }, { auth: "owner" });
}

// src/admin/issues.js
var issues_exports = {};
__export(issues_exports, {
  register: () => register6
});
var ERR = ["new", "investigating", "resolved", "ignored"];
var BUG = ["received", "investigating", "need_info", "resolved", "closed"];
var LEVEL = ["high", "medium", "low"];
var notFound3 = () => new ApiError(404, "NOT_FOUND", "찾지 못했습니다");
var guest = (r) => userRef(r) || { no: null, nickname: `게스트 · ${String(r.install_id || "").slice(-6)}` };
function register6(router2) {
  router2.add("GET", "/admin/v1/monitoring", async (ctx) => {
    const r = rangeOf(ctx), p = platformOf(ctx), pg2 = paging(ctx), s = searchOf(ctx), st = statusOf(ctx, [.../* @__PURE__ */ new Set([...ERR, ...BUG])]), db = ctx.env.DB;
    const source = oneOf(ctx.url.searchParams.get("source") || "all", ["all", "automatic", "user"], "source");
    const [k, o, b, list] = await db.batch([
      db.prepare(`SELECT count(DISTINCT CASE WHEN day >= ?1 AND error_count > 0 THEN install_id END) AS users, count(DISTINCT CASE WHEN day < ?1 AND error_count > 0 THEN install_id END) AS pu,
                sum(CASE WHEN day >= ?1 THEN error_count ELSE 0 END) AS ev, sum(CASE WHEN day < ?1 THEN error_count ELSE 0 END) AS pe, sum(CASE WHEN day >= ?1 THEN sessions ELSE 0 END) AS se, sum(CASE WHEN day >= ?1 THEN fatal_sessions ELSE 0 END) AS fa,
                sum(CASE WHEN day < ?1 THEN sessions ELSE 0 END) AS ps, sum(CASE WHEN day < ?1 THEN fatal_sessions ELSE 0 END) AS pf FROM daily_activity WHERE day BETWEEN ?2 AND ?3 AND (?4 = 'all' OR platform = ?4)`).bind(r.from, r.prevFrom, r.to, p),
      db.prepare(`SELECT count(*) AS n FROM error_groups WHERE status IN ('new', 'investigating') AND last_seen_at >= ?1 AND (?2 = 'all' OR last_platform = ?2)`).bind(r.t0, p),
      db.prepare(`SELECT count(*) AS n, count(*) FILTER (WHERE status IN ('received', 'investigating', 'need_info')) AS open FROM bug_reports WHERE ((created_at >= ?1 AND created_at < ?2) OR status IN ('received', 'investigating', 'need_info')) AND (?3 = 'all' OR platform = ?3)`).bind(r.t0, r.t1, p),
      db.prepare(`SELECT * FROM (
                SELECT 'automatic' AS source, g.id, g.title, g.code, g.event_count AS n, g.affected_count AS users, g.severity, g.status, g.last_platform AS platform, g.last_version AS version, g.last_seen_at AS at, NULL AS user_no, NULL AS nickname, NULL AS install_id, g.source AS origin
                  FROM error_groups g WHERE g.last_seen_at >= ?1 AND g.last_seen_at < ?2 AND ?8 <> 'user'
                UNION ALL
                SELECT 'user', b.id, b.title, NULL, 1, 1, b.severity, b.status, b.platform, b.app_version, b.created_at, u.user_no, u.nickname, b.install_id, NULL
                  FROM bug_reports b LEFT JOIN users u ON u.id = b.user_id WHERE ((b.created_at >= ?1 AND b.created_at < ?2) OR b.status IN ('received', 'investigating', 'need_info')) AND ?8 <> 'automatic')
              WHERE (?3 = 'all' OR platform = ?3) AND (?4 = 'all' OR status = ?4) AND (?5 = '' OR title ILIKE ?6 ESCAPE '\\' OR code ILIKE ?6 ESCAPE '\\' OR nickname ILIKE ?6 ESCAPE '\\' OR id = ?7 OR user_no = ?7)
              ORDER BY at DESC LIMIT ?9 OFFSET ?10`).bind(r.t0, r.t1, p, st, s.q, s.like, s.no, source, pg2.limit + 1, pg2.offset)
    ]);
    const a = k.results[0], free = (se, f) => se ? Math.round((1 - Math.min(f, se) / se) * 1e4) / 100 : null, cur = free(a.se, a.fa), prev = free(a.ps, a.pf);
    const { items: items2, ...more } = page(list.results, pg2);
    return {
      range: rangeView(r),
      kpis: {
        affectedUsers: { value: a.users, deltaPct: deltaPct(a.users, a.pu) },
        events: { value: a.ev || 0, deltaPct: deltaPct(a.ev || 0, a.pe || 0) },
        openGroups: { value: o.results[0].n },
        crashFreePct: { value: cur, deltaPoint: cur != null && prev != null ? Math.round((cur - prev) * 100) / 100 : null }
      },
      reports: { total: b.results[0].n, open: b.results[0].open || 0 },
      items: items2.map((x) => ({ source: x.source, id: x.source === "user" ? NO.bug(x.id) : NO.err(x.id), title: x.title, code: x.code, origin: x.origin, reporter: x.source === "user" ? guest(x) : null, count: x.n, users: x.users, severity: x.severity, status: x.status, platform: x.platform, version: x.version, at: x.at })),
      ...more
    };
  });
  router2.add("GET", "/admin/v1/errors/:id", async (ctx) => {
    const id = idOf("ERR", ctx.params.id), db = ctx.env.DB;
    const g = await db.prepare("SELECT * FROM error_groups WHERE id = ?").bind(id).first();
    if (!g) throw notFound3();
    const [ev, bugs] = await db.batch([
      db.prepare("SELECT request_id, endpoint, message, stack, context, device, app_version, platform, created_at FROM error_events WHERE group_id = ? ORDER BY created_at DESC LIMIT 5").bind(id),
      db.prepare("SELECT id, title FROM bug_reports WHERE related_error_id = ? ORDER BY id DESC LIMIT 5").bind(id)
    ]);
    return {
      id: NO.err(id),
      title: g.title,
      code: g.code,
      origin: g.source,
      severity: g.severity,
      status: g.status,
      fatal: !!g.is_fatal,
      count: g.event_count,
      users: g.affected_count,
      platform: g.last_platform,
      version: g.last_version,
      assignee: g.assignee,
      note: g.note,
      firstAt: g.first_seen_at,
      at: g.last_seen_at,
      samples: ev.results.map((e) => ({ requestId: e.request_id, endpoint: e.endpoint, message: e.message, stack: e.stack, where: parse(e.context, {}), device: e.device, version: e.app_version, platform: e.platform, at: e.created_at })),
      reports: bugs.results.map((b) => ({ id: NO.bug(b.id), title: b.title }))
    };
  });
  router2.add("GET", "/admin/v1/bug-reports/:id", async (ctx) => {
    const b = await ctx.env.DB.prepare("SELECT b.*, u.user_no, u.nickname FROM bug_reports b LEFT JOIN users u ON u.id = b.user_id WHERE b.id = ?").bind(idOf("BUG", ctx.params.id)).first();
    if (!b) throw notFound3();
    return {
      id: NO.bug(b.id),
      title: b.title,
      reporter: guest(b),
      status: b.status,
      severity: b.severity,
      platform: b.platform,
      device: b.device,
      version: b.app_version,
      at: b.created_at,
      frequency: b.frequency,
      description: b.description,
      steps: parse(b.steps, []),
      expected: b.expected,
      actual: b.actual,
      relatedErrorId: b.related_error_id ? NO.err(b.related_error_id) : null,
      note: b.admin_note,
      assignee: b.assignee
    };
  });
  const patch = (path, prefix, table, type, statuses, noteCol, extra) => router2.add("PATCH", path, async (ctx) => {
    const id = idOf(prefix, ctx.params.id), body = await readJson(ctx.request, 8 * 1024), db = ctx.env.DB;
    const x = await db.prepare(`SELECT status, severity FROM ${table} WHERE id = ?`).bind(id).first();
    if (!x) throw notFound3();
    const status = body.status === void 0 ? x.status : oneOf(body.status, statuses, "status"), severity = body.severity === void 0 ? x.severity : oneOf(body.severity, LEVEL, "severity"), memo = note(body.note);
    await db.batch([
      db.prepare(`UPDATE ${table} SET status = ?, severity = ?, ${noteCol} = coalesce(?, ${noteCol}), assignee = ?${extra} WHERE id = ?`).bind(...[status, severity, memo || null, ctx.admin.email, ...extra ? [ctx.now] : [], id]),
      logStmt(ctx, `${type}.update`, type, ctx.params.id, x, { status, severity }, memo)
    ]);
    return { status, severity };
  }, { auth: "operator" });
  patch("/admin/v1/errors/:id", "ERR", "error_groups", "error", ERR, "note", "");
  patch("/admin/v1/bug-reports/:id", "BUG", "bug_reports", "bug", BUG, "admin_note", ", updated_at = ?");
}

// src/admin/archives.js
var archives_exports = {};
__export(archives_exports, {
  register: () => register7
});

// src/archive.js
var HOUR = 36e5;
var MB = 1048576;
var ROW_BYTES = { battle: 850, ledger: 650 };
var LIMITS = { battleDays: 60, suspiciousDays: 180, ledgerDays: 90, minDays: 14, maxMb: 350 };
var CUR = { dark_matter: "DM", shards: "조각", cores: "코어", stones: "승급석", spent_stars: "별(사용)", star_count: "별(획득)" };
var MODE = { stage: "스테이지", boss: "보스 러시", tower: "무한의 탑", smash: "파괴 작전" };
var DIFF = { normal: "노말", hard: "하드", hell: "헬", nightmare: "나이트메어" };
var RESULT = { win: "클리어", lose: "패배", quit: "포기", timeout: "시간 초과" };
var ACTION = { OFFLINE: "방치 보상", DISPATCH_START: "파견 보냄", DISPATCH_COLLECT: "파견 보상", PASS_DAILY: "패스 보상", IAP_GRANT: "구매 지급", TUTORIAL: "튜토리얼 보상", LINK_REWARD: "연동 보상", MIGRATION: "기록 연동", SAVE_SYNC: "강화 · 구매", STAMINA_BUY: "피로도 충전", PET_GRANT: "펫 지급" };
var SPEND = { PART_BUY: "파츠 구매", PART_UPGRADE: "파츠 강화", GRADE_UP: "등급 올리기", CRAFT: "제작", SKILL_UP: "스킬 강화", MODULE_BUY: "모듈 구매", MODULE_UP: "모듈 강화", RESEARCH: "연구", CHAR_UNLOCK: "캐릭터 해금", TRAIT: "특성", SKIN: "외형", PET_UP: "펫 강화" };
var obj = (s) => {
  try {
    return JSON.parse(s) || {};
  } catch (e) {
    return {};
  }
};
var flow = (s) => Object.entries(obj(s)).filter(([, v]) => v).map(([k, v]) => `${CUR[k] || k} ${v > 0 ? "+" : ""}${v}`).join(" / ");
var wallet = (s) => Object.entries(obj(s)).map(([k, v]) => `${CUR[k] || k} ${v}`).join(" / ");
var items = (s) => {
  const a = obj(s);
  return Array.isArray(a) ? a.map((i) => `${i.id}${i.grade ? `(${i.grade})` : ""}${i.op && i.op !== "add" ? ` ${i.op}` : ""}`).join(" / ") : "";
};
var spends = (s) => Object.entries(obj(s).totals || {}).map(([k, v]) => {
  const [a, c] = k.split(":");
  return `${SPEND[a] || a} ${CUR[c === "stars" ? "spent_stars" : c] || c} -${v}`;
}).join(" / ");
var when = (ms) => new Date(ms + 9 * HOUR).toISOString().slice(0, 19).replace("T", " ");
var no = (n) => `MO-${String(n).padStart(6, "0")}`;
var KINDS = {
  battle: {
    table: "battle_logs",
    cols: "t.*",
    head: ["번호", "유저", "시각(한국)", "종류", "스테이지", "단계", "난이도", "캐릭터", "결과", "시간(초)", "처치 수", "별(요새)", "별(기지)", "별(체력)", "새로 얻은 별", "점수", "기기가 보고한 DM", "서버가 준 DM", "재화 변화", "받은 아이템", "판 뒤 잔고", "의심", "플랫폼", "앱 버전", "요청 키", "유저 번호(UUID)", "상세(JSON)"],
    row: (r) => [
      r.id,
      no(r.user_no),
      when(r.created_at),
      MODE[r.mode] || r.mode,
      r.stage_id,
      r.step,
      DIFF[r.difficulty] || r.difficulty,
      r.character_id,
      RESULT[r.result] || r.result,
      Math.round(r.clear_time_ms / 100) / 10,
      r.kill_count,
      r.stars_mask & 1 ? "O" : "",
      r.stars_mask & 2 ? "O" : "",
      r.stars_mask & 4 ? "O" : "",
      r.new_stars,
      r.score,
      r.claimed_dm,
      r.granted_dm,
      flow(r.currency_delta),
      items(r.items),
      wallet(r.balances_after),
      r.suspicious ? "의심" : "",
      r.platform,
      r.app_version,
      r.request_key,
      r.user_id,
      r.detail
    ],
    summary: `count(*) AS n, count(DISTINCT user_id) AS users, count(*) FILTER (WHERE result = 'win') AS wins, coalesce(sum(granted_dm), 0) AS dm, count(*) FILTER (WHERE suspicious = 1) AS suspicious`
  },
  ledger: {
    table: "asset_ledger",
    cols: "t.*",
    head: ["번호", "유저", "시각(한국)", "행동", "유료", "재화 변화", "소모 내역", "아이템", "뒤 잔고", "출처", "연결 종류", "연결 번호", "플랫폼", "앱 버전", "요청 키", "유저 번호(UUID)", "상세(JSON)"],
    row: (r) => [r.id, no(r.user_no), when(r.created_at), ACTION[r.action] || r.action, r.is_paid ? "유료" : "", flow(r.currency_delta), r.action === "SAVE_SYNC" ? spends(r.detail) : "", items(r.items), wallet(r.balances_after), r.source, r.ref_type, r.ref_id, r.platform, r.app_version, r.request_key, r.user_id, r.detail],
    summary: `count(*) AS n, count(DISTINCT user_id) AS users, count(*) FILTER (WHERE action = 'SAVE_SYNC') AS upgrades, count(*) FILTER (WHERE is_paid = 1) AS paid`
  }
};
var kindOf = (k) => Object.hasOwn(KINDS, k) ? KINDS[k] : null;
async function usage(db) {
  const r = await db.prepare(`SELECT pg_database_size(current_database()) AS db, pg_total_relation_size('battle_logs') AS b, pg_total_relation_size('asset_ledger') AS l,
        (SELECT n_live_tup FROM pg_stat_user_tables WHERE relid = 'battle_logs'::regclass) AS bn, (SELECT n_live_tup FROM pg_stat_user_tables WHERE relid = 'asset_ledger'::regclass) AS ln, (SELECT coalesce(sum(bytes), 0) FROM archive_files) AS files`).first();
  return { dbMb: r.db / MB, liveMb: (r.db - r.b - r.l + Math.min(r.b, r.bn * ROW_BYTES.battle) + Math.min(r.l, r.ln * ROW_BYTES.ledger)) / MB, fileMb: r.files / MB };
}
async function limitsOf(db) {
  const r = await db.prepare(`SELECT value FROM admin_settings WHERE key = 'cleanup.limits'`).first();
  try {
    return { ...LIMITS, ...JSON.parse(r.value) };
  } catch (e) {
    return LIMITS;
  }
}

// src/admin/archives.js
var round = (v) => Math.round(v * 10) / 10;
function register7(router2) {
  router2.add("GET", "/admin/v1/archives", async (ctx) => {
    const db = ctx.env.DB;
    const [{ results }, u, limits] = await Promise.all([db.prepare(`SELECT w.kind, w.week, (w.week + 6) AS "end", w.status, w.rows, w.summary, w.done_at, coalesce(sum(f.bytes), 0) AS bytes, count(f.part) AS parts
            FROM archive_weeks w LEFT JOIN archive_files f ON f.kind = w.kind AND f.week = w.week GROUP BY w.kind, w.week ORDER BY w.week DESC, w.kind LIMIT 520`).all(), usage(db), limitsOf(db)]);
    return {
      usage: { dbMb: round(u.dbMb), liveMb: round(u.liveMb), fileMb: round(u.fileMb) },
      limits,
      items: results.map((r) => ({ kind: r.kind, week: r.week, end: r.end, status: r.status, rows: r.rows, bytes: r.bytes, parts: r.parts, summary: parse(r.summary, {}), at: r.done_at }))
    };
  });
  router2.add("GET", "/admin/v1/archives/file", async (ctx) => {
    const q = ctx.url.searchParams, kind = oneOf(q.get("kind"), ["battle", "ledger"], "kind"), week = q.get("week") || "", part = Number(q.get("part"));
    if (!kindOf(kind) || !/^\d{4}-\d{2}-\d{2}$/.test(week) || !Number.isInteger(part) || part < 1) throw badInput("파일을 찾을 수 없습니다", { field: "week" });
    const f = await ctx.env.DB.prepare("SELECT path FROM archive_files WHERE kind = ? AND week = ? AND part = ?").bind(kind, week, part).first();
    if (!f) throw new ApiError(404, "NOT_FOUND", "파일을 찾지 못했습니다");
    const bytes = await ctx.env.STORAGE.get(f.path);
    if (part === 1) await ctx.env.DB.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, created_at) VALUES (?, 'archive.download', 'archive', ?, ?)`).bind(ctx.admin.email, `${kind} ${week}`, ctx.now).run();
    return new Response(bytes, { headers: { "content-type": "application/gzip", "cache-control": "no-store" } });
  }, { auth: "operator" });
}

// src/admin.js
var router = new Router();
for (const m of [auth_exports, stats_exports, people_exports, money_exports, issues_exports, settings_exports, archives_exports]) m.register(router);
var admin_default = {
  async fetch(request, env2, execCtx) {
    const now = Date.now(), url = new URL(request.url);
    try {
      if (!env2.DB || !["dev", "prod"].includes(env2.ENVIRONMENT)) throw new ApiError(500, "SERVER_ERROR", "서버 설정 오류");
      if (String(env2.ADMIN_SECRET || "").length < 32) throw new ApiError(503, "NOT_READY", "서버 비밀 키가 없습니다");
      const ctx = { request, env: env2, execCtx, url, now, day: kstDayKey(now), admin: null };
      if (request.method !== "GET") {
        const origin = request.headers.get("origin");
        if (request.headers.get("x-admin") !== "1" || origin && origin !== url.origin) throw new ApiError(403, "FORBIDDEN", "대시보드 화면에서만 할 수 있습니다");
      }
      const found = router.match(request.method, url.pathname), open = found?.route?.auth === "public";
      if (open && env2.LIMITER && !(await env2.LIMITER.limit({ key: `admin:${request.headers.get("cf-connecting-ip") || "local"}` })).success) throw new ApiError(429, "TOO_MANY_TRIES", "잠시 뒤에 다시 해 주세요", { retryAfter: 60 });
      if (!open && !(ctx.admin = await currentAdmin(ctx))) throw new ApiError(401, "UNAUTHORIZED", "로그인이 필요합니다");
      if (!found) throw new ApiError(404, "NOT_FOUND", "없는 API입니다");
      if (found.allowed) throw new ApiError(405, "METHOD_NOT_ALLOWED", "허용되지 않는 방법입니다", { allowed: found.allowed });
      ctx.params = found.params;
      if (!open) needRole(ctx, found.route.auth === "none" ? "viewer" : found.route.auth);
      const out = await found.route.handler(ctx), res = out instanceof Response ? out : ok(ctx, out);
      if (ctx.setCookie) res.headers.append("set-cookie", ctx.setCookie);
      return res;
    } catch (err) {
      if (err instanceof ApiError) return fail(request, env2, now, err);
      console.error("[admin]", url.pathname, err && err.stack || err);
      return fail(request, env2, now, new ApiError(500, "SERVER_ERROR", "서버 오류", env2.ENVIRONMENT === "dev" ? { detail: String(err && err.message).slice(0, 300) } : void 0));
    }
  }
};

// src/lib/db.js
import pg from "npm:pg@8.16.3";
var PARSE = { 20: Number, 1700: Number, 1082: String, 114: String, 3802: String };
var types = { getTypeParser: (oid, format) => PARSE[oid] || pg.types.getTypeParser(oid, format) };
var RETRY = /* @__PURE__ */ new Set(["40P01", "40001"]);
var cache = /* @__PURE__ */ new Map();
function toPg(sql) {
  let out = cache.get(sql);
  if (out) return out;
  let n = 0;
  out = sql.replace(/'(?:[^']|'')*'|\?(\d*)/g, (m, d) => m[0] === "'" ? m : `$${d || ++n}`);
  if (cache.size > 500) cache.clear();
  cache.set(sql, out);
  return out;
}
var clean = (v) => v === void 0 ? null : typeof v === "string" && v.includes("\0") ? v.replaceAll("\0", "") : v;
var Stmt = class _Stmt {
  constructor(db, sql, args = [], cond = false) {
    this.db = db;
    this.sql = sql;
    this.args = args;
    this.cond = cond;
  }
  bind(...args) {
    return new _Stmt(this.db, this.sql, args.map(clean), this.cond);
  }
  ifChanged() {
    return new _Stmt(this.db, this.sql, this.args, true);
  }
  async on(client) {
    const r = await client.query({ text: toPg(this.sql), values: this.args, types });
    return { results: r.rows || [], meta: { changes: r.command === "SELECT" ? 0 : r.rowCount || 0 } };
  }
  all() {
    return this.on(this.db.pool);
  }
  run() {
    return this.on(this.db.pool);
  }
  async first() {
    return (await this.on(this.db.pool)).results[0] ?? null;
  }
};
function makeDb(pool) {
  const db = {
    pool,
    prepare: (sql) => new Stmt(db, sql),
    async batch(stmts, { guard = false } = {}) {
      for (let attempt = 0; ; attempt++) {
        const client = await pool.connect();
        let broken = null;
        try {
          await client.query("BEGIN");
          const out = [];
          for (const [i, s] of stmts.entries()) {
            if (s.cond && !(out[i - 1]?.meta.changes > 0)) {
              out.push({ results: [], meta: { changes: 0 } });
              continue;
            }
            out.push(await s.on(client));
            if (guard && i === 0 && out[0].meta.changes < 1) {
              await client.query("ROLLBACK");
              return stmts.map(() => ({ results: [], meta: { changes: 0 } }));
            }
          }
          await client.query("COMMIT");
          return out;
        } catch (e) {
          await client.query("ROLLBACK").catch((x) => {
            broken = x;
          });
          if (attempt < 2 && RETRY.has(e.code)) continue;
          throw e;
        } finally {
          client.release(broken || void 0);
        }
      }
    }
  };
  return db;
}
function openDb(connectionString, { max = 3, ssl } = {}) {
  const pool = new pg.Pool({ connectionString, max, idleTimeoutMillis: 2e4, connectionTimeoutMillis: 8e3, ...ssl === void 0 ? {} : { ssl } });
  pool.on("error", (e) => console.error("[db] 쉬는 연결이 끊김", e.message));
  return makeDb(pool);
}
var makeLimiter = (db, max) => ({
  async limit({ key }) {
    const minute = Math.floor(Date.now() / 6e4);
    const r = await db.prepare(`INSERT INTO rate_limits (key, minute, n) VALUES (?1, ?2, 1)
            ON CONFLICT (key) DO UPDATE SET n = CASE WHEN rate_limits.minute = ?2 THEN rate_limits.n + 1 ELSE 1 END, minute = ?2 RETURNING n`).bind(String(key).slice(0, 100), minute).first();
    return { success: r.n <= max };
  }
});

// src/lib/storage.js
var BUCKET = "archives";
function makeStorage(url, key) {
  const call = async (method, path, body) => {
    const r = await fetch(`${url}/storage/v1/object/${BUCKET}/${path}`, {
      method,
      body,
      signal: AbortSignal.timeout(25e3),
      headers: { apikey: key, authorization: `Bearer ${key}`, ...body ? { "content-type": "application/gzip", "x-upsert": "true" } : {} }
    });
    if (!r.ok) throw new Error(`파일 저장소 ${method} ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r;
  };
  return {
    put: async (path, bytes) => {
      await (await call("POST", path, bytes)).text();
    },
    get: async (path) => new Uint8Array(await (await call("GET", path)).arrayBuffer())
  };
}

// src/projects.js
var GAME_DEV = "http://localhost:8099,http://127.0.0.1:8099,https://localhost,http://localhost,http://127.0.0.1";
var PROJECTS = {
  zbprmbooxbymihwdhijn: { ENVIRONMENT: "dev", DEV_MOCK_IAP: "1", ALLOWED_ORIGINS: GAME_DEV }
  // 'Mad Overlord' = 개발용 (D-189)
};
var PROD = { ENVIRONMENT: "prod", DEV_MOCK_IAP: "", ALLOWED_ORIGINS: "https://localhost" };
function settingsOf(supabaseUrl) {
  const ref = (/^https:\/\/([a-z0-9]+)\.supabase\.co$/.exec(supabaseUrl || "") || [])[1];
  return Object.hasOwn(PROJECTS, ref || "") ? PROJECTS[ref] : PROD;
}

// src/entry_admin.js
var get = (k) => Deno.env.get(k) || "";
var port = Number(get("LOCAL_PORT"));
var DB = openDb(port ? get("DB_URL") : get("SUPABASE_DB_URL"), { max: 2 });
var env = { DB, LIMITER: makeLimiter(DB, 20), STORAGE: makeStorage(get("SUPABASE_URL"), get("SUPABASE_SERVICE_ROLE_KEY")), ENVIRONMENT: port ? get("ENVIRONMENT") : settingsOf(get("SUPABASE_URL")).ENVIRONMENT, ADMIN_SECRET: port ? get("ADMIN_SECRET") : "" };
var waitUntil = (p) => {
  const q = Promise.resolve(p).catch((e) => console.error("[waitUntil]", e?.message));
  globalThis.EdgeRuntime?.waitUntil?.(q);
};
function same2(a, b) {
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return d === 0;
}
var proxy = { hash: "", at: 0 };
async function fromProxy(sent) {
  if (sent.length < 32 || sent.length > 200) return false;
  const h = await sha256Hex(sent);
  if (proxy.hash && same2(h, proxy.hash)) return true;
  if (Date.now() - proxy.at < 5e3) return false;
  const r = await DB.prepare(`SELECT value ->> 'hash' AS h FROM admin_settings WHERE key = 'admin.proxy'`).first();
  proxy = { hash: /^[0-9a-f]{64}$/.test(r?.h || "") ? r.h : "", at: Date.now() };
  return !!proxy.hash && same2(h, proxy.hash);
}
async function loadSecret() {
  if (!port && !env.ADMIN_SECRET) env.ADMIN_SECRET = (await DB.prepare(`SELECT decrypted_secret AS s FROM vault.decrypted_secrets WHERE name = 'mo_admin_secret'`).first())?.s || "";
}
var json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
async function adminLink(request) {
  const b = await request.json().catch(() => ({})), email = String(b.email || "").trim().toLowerCase(), name = String(b.name || "").trim().slice(0, 40) || "관리자", role = b.role || "owner", now = Date.now();
  if (!/^[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+$/.test(email) || email.length > 200 || !["owner", "operator", "viewer"].includes(role)) return json(400, { ok: false, message: "이메일이나 권한이 올바르지 않습니다" });
  const had = await DB.prepare("SELECT password_hash IS NOT NULL AS ready FROM admins WHERE email = ?").bind(email).first();
  const code = had?.ready && b.reset !== true ? null : randomToken(24);
  await DB.batch([
    DB.prepare(`INSERT INTO admins (email, name, role, is_active, created_at) VALUES (?1, ?2, ?3, 1, ?4) ON CONFLICT (email) DO UPDATE SET role = excluded.role, is_active = 1`).bind(email, name, role, now),
    ...code ? [DB.prepare("UPDATE admins SET setup_hash = ?, setup_expires_at = ? WHERE email = ?").bind(await sha256Hex(code), now + SETUP_MS, email)] : [],
    DB.prepare(`INSERT INTO admin_actions (actor, action, target_type, target_id, after_json, memo, created_at) VALUES ('system', 'admin.set', 'admin', ?, ?, '배포 도구로 등록', ?)`).bind(email, JSON.stringify({ role, isActive: true, link: !!code }), now)
  ]);
  return json(200, { ok: true, email, code });
}
Deno.serve(port ? { port, hostname: "127.0.0.1", onListen() {
} } : {}, async (request) => {
  const url = new URL(request.url), h = new Headers(request.headers);
  try {
    if (!await fromProxy(h.get("x-mo-proxy") || "")) return json(404, { ok: false, error: { code: "NOT_FOUND", message: "not found" } });
    await loadSecret();
  } catch (e) {
    console.error("[admin] DB", e?.message);
    return json(503, { ok: false, error: { code: "NOT_READY", message: "DB에 연결하지 못했습니다" } });
  }
  const path = url.pathname.replace(/^(?:\/functions\/v1)?\/admin(?=\/|$)/, "") || "/";
  if (path === "/internal/admin-link" && request.method === "POST") return adminLink(request);
  url.searchParams.delete("forceFunctionRegion");
  let to;
  try {
    to = new URL(`${path}${url.search}`, h.get("x-mo-origin"));
  } catch (e) {
    return json(404, { ok: false });
  }
  h.set("cf-connecting-ip", h.get("x-mo-ip") || "local");
  for (const k of ["x-mo-proxy", "x-mo-origin", "x-mo-ip", "x-forwarded-for"]) h.delete(k);
  return admin_default.fetch(new Request(to, { method: request.method, headers: h, body: ["GET", "HEAD"].includes(request.method) ? void 0 : await request.arrayBuffer() }), env, { waitUntil });
});
