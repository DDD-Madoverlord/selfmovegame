/* 로그인 흐름 (설계_API 2-1, D-106 · D-166): google → link(서버 기록 없음) | choose(있음) · refresh · signout */
import { ok, ApiError, badInput, readJson } from '../lib/http.js';
import { signToken, verifyToken, sha256Hex, deriveToken } from '../lib/crypto.js';
import { checkRequestKey } from '../lib/ids.js';
import { verifyGoogleIdToken, maskEmail } from '../lib/google.js';
import { newSession, REFRESH_TTL_MS, ACCESS_TTL_SEC } from '../lib/session.js';
import { checkGuestSave, MIGRATION_CAPS_VERSION } from '../lib/migration.js';
import { insertState, replaceState, loadState, bootstrapView, progressOfSave, serverSummary, userView } from '../lib/state.js';
import { loadCommerce } from '../lib/shop.js';
import { toServerState, fromServerState } from '../../../js/engine_v2/rules/saveShape_v2.js';

export const LINK_REWARD_DM = 5000;   // auth_v2.js LINK_REWARD_DM과 같게 (D-106)
const LINK_TTL_SEC = 300;
const CONSENT_KINDS = ['terms', 'privacy', 'analytics', 'marketing'];
const REFRESH_AGAIN_MS = 60000;   // 재발급 응답을 못 받은 기기가 같은 토큰으로 다시 물어볼 수 있는 시간 (D-184)
const SNAPSHOT_TTL_MS = 90 * 24 * 3600 * 1000;

async function readLink(ctx, linkToken) {
    const c = await verifyToken(ctx.env.JWT_SECRET, linkToken, ctx.now).catch(() => { throw new ApiError(401, 'UNAUTHORIZED', '연동 시간이 지났습니다. 다시 로그인해 주세요'); });
    if (c.typ !== 'link' || c.prov !== 'google' || !c.sub) throw new ApiError(401, 'UNAUTHORIZED', '연동 정보가 올바르지 않습니다');
    return c;
}

async function identityOf(db, sub) {
    return db.prepare(`SELECT i.user_id, u.user_no, u.status FROM auth_identities i JOIN users u ON u.id = i.user_id
        WHERE i.provider = 'google' AND i.provider_sub = ?`).bind(sub).first();
}

/** 업로드 검사 결과 → 감사 · 스냅샷 · 원장 문장 */
function migrationWrites(ctx, userId, check, raw, requestKey, action, extraDetail = {}, prev = null) {
    const db = ctx.env.DB, out = [];
    for (const f of check.flags) {
        out.push(db.prepare(`INSERT INTO audit_flags (user_id, rule, reason, risk, observed, expected, observed_value, threshold_value, ref_type, ref_id, created_at, day)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'migration', ?, ?, ?)`).bind(userId, f.rule, f.reason, f.risk, f.observed, f.expected,
            f.observedValue ?? null, f.thresholdValue ?? null, requestKey, ctx.now, ctx.day));
    }
    if (check.adjusted.length || check.flags.length) {
        out.push(db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'guest_upload', NULL, ?, ?, ?)`)
            .bind(userId, JSON.stringify(raw), ctx.now, ctx.now + SNAPSHOT_TTL_MS));
    }
    // 원장 증감: 새 계정이면 올린 값 전부, 기록 고르기(기기)면 덮인 서버 잔고와의 차이 — 원장 합 = 잔고가 되게 (D-184)
    const st = toServerState(check.save), delta = {};
    for (const c of ['dark_matter', 'shards', 'cores', 'stones', 'spent_stars', 'star_count']) { const d = (st[c] || 0) - (prev ? prev[c] || 0 : 0); if (d) delta[c] = d; }
    out.push(db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, items, detail, platform, app_version, created_at, day)
        VALUES (?, ?, 'MIGRATION', 'migration', ?, '[]', ?, ?, ?, ?, ?)`).bind(userId, requestKey,
        JSON.stringify(delta),
        JSON.stringify({ action, capCheck: { version: MIGRATION_CAPS_VERSION, adjusted: check.adjusted, flags: check.flags.map(f => f.rule) }, ...extraDetail }),
        ctx.platform, ctx.appVersion, ctx.now, ctx.day));
    return out;
}

function installLink(ctx, userId) {
    if (!ctx.installId) return [];
    return [ctx.env.DB.prepare(`INSERT INTO installs (install_id, first_seen_at, first_day, platform, last_seen_at, last_version, user_id, linked_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(install_id) DO UPDATE SET user_id = excluded.user_id, linked_at = excluded.linked_at`)
        .bind(ctx.installId, ctx.now, ctx.day, ctx.platform || 'web', ctx.now, ctx.appVersion, userId, ctx.now)];
}

async function respondWithState(ctx, userId, tokens, extra = {}) {
    const db = ctx.env.DB;
    const [u, st, commerce] = await Promise.all([db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first(), loadState(db, userId), loadCommerce(db, userId, ctx.env, ctx.now)]);
    return ok(ctx, { session: tokens, ...bootstrapView(u, st, commerce), ...extra });
}

export function register(router) {
    // 1) 구글 토큰 확인 → 연동용 짧은 토큰 + 서버 기록이 있는지
    router.add('POST', '/v1/auth/google', async ctx => {
        const body = await readJson(ctx.request);
        const g = await verifyGoogleIdToken(body.idToken, ctx.env, ctx.now);
        const ident = await identityOf(ctx.env.DB, g.sub);
        let serverSummaryView = null;
        if (ident) {
            if (ident.status === 'banned') throw new ApiError(403, 'ACCOUNT_RESTRICTED', '이용이 제한된 계정입니다');
            const st = await loadState(ctx.env.DB, ident.user_id);
            serverSummaryView = st ? serverSummary(st) : null;
        }
        const linkToken = await signToken(ctx.env.JWT_SECRET, { typ: 'link', prov: 'google', sub: g.sub, email: g.email, ev: g.emailVerified ? 1 : 0 }, LINK_TTL_SEC, ctx.now);
        return ok(ctx, { linkToken, email: maskEmail(g.email), hasServerRecord: !!ident, serverSummary: serverSummaryView, userNo: ident ? userView(ident).no : null });
    });

    // 2) 연동: 서버 기록이 없는 구글 계정 — 게스트 저장을 검사해 올리고 계정을 만듦 + 연동 보상(구글 계정마다 1번)
    router.add('POST', '/v1/auth/link', async ctx => {
        const body = await readJson(ctx.request);
        const link = await readLink(ctx, body.linkToken);
        const requestKey = checkRequestKey(body.requestKey, ctx.now);
        const db = ctx.env.DB;
        const existing = await identityOf(db, link.sub);
        if (existing) {
            // 같은 요청의 재시도면(응답을 못 받음) 새 세션으로 같은 결과
            const again = await db.prepare(`SELECT 1 FROM asset_ledger WHERE user_id = ? AND request_key = ? AND action = 'MIGRATION'`).bind(existing.user_id, requestKey).first();
            if (!again) throw new ApiError(409, 'ALREADY_LINKED', '이미 서버 기록이 있는 계정입니다 — 기록을 골라 주세요');
            const s = await newSession(ctx, existing.user_id);
            await s.stmt.run();
            return respondWithState(ctx, existing.user_id, s.tokens, { reward: 0, adjusted: [], retried: true });
        }
        const check = checkGuestSave(body.save, ctx.now);
        const st = toServerState(check.save);
        const userId = crypto.randomUUID();
        const subHash = await sha256Hex(`google:${link.sub}`);
        const claimed = await db.prepare(`SELECT 1 FROM link_reward_claims WHERE provider = 'google' AND sub_hash = ?`).bind(subHash).first();
        const reward = claimed ? 0 : LINK_REWARD_DM;
        const prog = progressOfSave(check.save);
        const session = await newSession(ctx, userId);
        const stmts = [
            db.prepare(`INSERT INTO users (id, status, platform, app_version, install_id, progress_rank, progress_label, created_at, last_login_at, last_seen_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(userId, check.review ? 'review' : 'active', ctx.platform, ctx.appVersion, ctx.installId,
                prog.rank, prog.label, ctx.now, ctx.now, ctx.now, ctx.now),
            db.prepare(`INSERT INTO auth_identities (provider, provider_sub, user_id, email, email_verified, linked_at, last_used_at) VALUES ('google', ?, ?, ?, ?, ?, ?)`)
                .bind(link.sub, userId, link.email || null, link.ev ? 1 : 0, ctx.now, ctx.now),
            // 게스트 때 쌓아 둔 방치 시간도 연동 뒤 받을 수 있게 그만큼 앞에서부터 셈 (최대 8시간, D-184)
            insertState(db, userId, st, ctx.now, { offlineClaimAt: ctx.now - Math.min(8 * 3600000, check.save.offline?.pool?.elapsedMs || 0) }),
            ...migrationWrites(ctx, userId, check, body.save, requestKey, 'link'),
            session.stmt,
            ...installLink(ctx, userId)
        ];
        if (reward) {
            stmts.push(
                db.prepare(`INSERT INTO link_reward_claims (provider, sub_hash, claimed_at, amount_dm) VALUES ('google', ?, ?, ?)`).bind(subHash, ctx.now, reward),
                db.prepare(`UPDATE user_state SET dark_matter = dark_matter + ?, revision = revision + 1 WHERE user_id = ?`).bind(reward, userId),
                db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, currency_delta, balances_after, platform, app_version, created_at, day)
                    VALUES (?, ?, 'LINK_REWARD', 'server', ?, ?, ?, ?, ?, ?)`).bind(userId, `${requestKey}:reward`, JSON.stringify({ dark_matter: reward }),
                    JSON.stringify({ dark_matter: st.dark_matter + reward }), ctx.platform, ctx.appVersion, ctx.now, ctx.day));
        }
        for (const c of Array.isArray(body.consent) ? body.consent.slice(0, 8) : []) {
            if (CONSENT_KINDS.includes(c?.kind) && typeof c.version === 'string') {
                stmts.push(db.prepare(`INSERT INTO consent_logs (install_id, user_id, kind, version, agreed, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
                    .bind(ctx.installId, userId, c.kind, c.version.slice(0, 20), c.agreed === false ? 0 : 1, ctx.now));
            }
        }
        try {
            await db.batch(stmts);
        } catch (e) {
            if (/UNIQUE|PRIMARY KEY/i.test(String(e.message))) throw new ApiError(409, 'ALREADY_LINKED', '이미 서버 기록이 있는 계정입니다 — 기록을 골라 주세요');
            throw e;
        }
        return respondWithState(ctx, userId, session.tokens, { reward, adjusted: check.adjusted });
    });

    // 3) 기록 고르기: 서버 기록이 있는 구글 계정 — 'server'면 서버 기록으로, 'device'면 이 기기 저장(검사 후)으로 덮음. 버린 쪽은 보관
    router.add('POST', '/v1/auth/choose', async ctx => {
        const body = await readJson(ctx.request);
        const link = await readLink(ctx, body.linkToken);
        const requestKey = checkRequestKey(body.requestKey, ctx.now);
        if (!['server', 'device'].includes(body.side)) throw badInput('side는 server 또는 device', { field: 'side' });
        const db = ctx.env.DB;
        const ident = await identityOf(db, link.sub);
        if (!ident) throw new ApiError(404, 'NOT_FOUND', '서버 기록이 없습니다 — 연동을 진행해 주세요');
        if (ident.status === 'banned' || ident.status === 'restricted') throw new ApiError(403, 'ACCOUNT_RESTRICTED', '이용이 제한된 계정입니다');
        const userId = ident.user_id;
        const session = await newSession(ctx, userId);
        const stmts = [session.stmt, ...installLink(ctx, userId),
            db.prepare('UPDATE users SET last_login_at = ?, last_seen_at = ?, platform = ?, app_version = ?, updated_at = ? WHERE id = ?')
                .bind(ctx.now, ctx.now, ctx.platform, ctx.appVersion, ctx.now, userId),
            db.prepare('UPDATE auth_identities SET last_used_at = ? WHERE provider = ? AND provider_sub = ?').bind(ctx.now, 'google', link.sub)];
        let adjusted = [];
        if (body.side === 'server') {
            const dropped = body.save && typeof body.save === 'object' ? JSON.stringify(body.save) : null;
            if (dropped && dropped.length <= 200 * 1024) {
                stmts.push(db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'choose_record', NULL, ?, ?, ?)`)
                    .bind(userId, dropped, ctx.now, ctx.now + SNAPSHOT_TTL_MS));
            }
        } else {
            const already = await db.prepare(`SELECT 1 FROM asset_ledger WHERE user_id = ? AND request_key = ?`).bind(userId, requestKey).first();
            if (!already) {
                const { pets } = await loadCommerce(db, userId, ctx.env, ctx.now);   // 결제로 받은 펫은 조건 없이 인정 (펫 레벨을 잃지 않게)
                const check = checkGuestSave(body.save, ctx.now, { paidPets: pets });
                adjusted = check.adjusted;
                const cur = await loadState(db, userId);
                const prog = progressOfSave(check.save);
                stmts.push(
                    db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'choose_record', ?, ?, ?, ?)`)
                        .bind(userId, cur.revision, JSON.stringify(fromServerState(cur)), ctx.now, ctx.now + SNAPSHOT_TTL_MS),
                    replaceState(db, userId, toServerState(check.save), ctx.now),
                    ...migrationWrites(ctx, userId, check, body.save, requestKey, 'choose_device', { replacedRevision: cur.revision }, cur),
                    db.prepare('UPDATE users SET progress_rank = ?, progress_label = ?, status = CASE WHEN ? = 1 AND status = \'active\' THEN \'review\' ELSE status END WHERE id = ?')
                        .bind(prog.rank, prog.label, check.review ? 1 : 0, userId));
            }
        }
        await db.batch(stmts);
        return respondWithState(ctx, userId, session.tokens, { adjusted });
    });

    // 4) 토큰 재발급 (리프레시 토큰 회전 — 옛 것은 못 씀)
    router.add('POST', '/v1/auth/refresh', async ctx => {
        const body = await readJson(ctx.request);
        if (typeof body.refreshToken !== 'string' || body.refreshToken.length > 200) throw new ApiError(401, 'UNAUTHORIZED', '다시 로그인이 필요합니다');
        const db = ctx.env.DB;
        const find = async token => db.prepare(`SELECT s.id, s.user_id, s.revoked_at, s.expires_at, s.last_used_at, u.status FROM auth_sessions s JOIN users u ON u.id = s.user_id WHERE s.refresh_hash = ?`)
            .bind(await sha256Hex(token)).first();
        // 다음 토큰은 지금 토큰에서 비밀 키로 만듦 → 응답을 못 받고 같은 토큰으로 다시 오면 같은 답을 줄 수 있음 (로그인이 풀리지 않게)
        const refresh = await deriveToken(ctx.env.JWT_SECRET, `refresh:${body.refreshToken}`);
        let row = await find(body.refreshToken), again = false;
        if (!row) {
            row = await find(refresh);
            again = true;
            if (row && ctx.now - row.last_used_at > REFRESH_AGAIN_MS) row = null;
        }
        if (!row || row.revoked_at || row.expires_at <= ctx.now || row.status === 'deleted') throw new ApiError(401, 'UNAUTHORIZED', '다시 로그인이 필요합니다');
        if (row.status === 'restricted' || row.status === 'banned') throw new ApiError(403, 'ACCOUNT_RESTRICTED', '이용이 제한된 계정입니다');
        if (!again) {
            await db.prepare('UPDATE auth_sessions SET refresh_hash = ?, last_used_at = ?, expires_at = ?, app_version = coalesce(?, app_version) WHERE id = ?')
                .bind(await sha256Hex(refresh), ctx.now, ctx.now + REFRESH_TTL_MS, ctx.appVersion, row.id).run();
        }
        const accessToken = await signToken(ctx.env.JWT_SECRET, { sub: row.user_id, sid: row.id }, ACCESS_TTL_SEC, ctx.now);
        return ok(ctx, { accessToken, refreshToken: refresh, expiresIn: ACCESS_TTL_SEC });
    });

    // 5) 로그아웃: 이 세션만 폐기
    router.add('POST', '/v1/auth/signout', async ctx => {
        await ctx.env.DB.prepare(`UPDATE auth_sessions SET revoked_at = ?, revoke_reason = 'signout' WHERE id = ? AND user_id = ?`).bind(ctx.now, ctx.user.sid, ctx.user.id).run();
        return ok(ctx, {});
    }, { auth: 'user' });
}
