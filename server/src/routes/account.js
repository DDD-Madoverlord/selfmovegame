/* 접속 데이터 · 계정 삭제 (설계_API 2-1 · 2-2, D-166) */
import { ok, readJson } from '../lib/http.js';
import { checkRequestKey } from '../lib/ids.js';
import { loadState, bootstrapView, replaceState } from '../lib/state.js';
import { loadCommerce, missingPets, addPet } from '../lib/shop.js';
import { fromServerState, toServerState } from '../../../js/engine_v2/rules/saveShape_v2.js';

const LAST_SEEN_EVERY_MS = 3600 * 1000;   // 최근 접속은 1시간에 한 번만 갱신 (D-163 쓰기 절약)

export function register(router) {
    router.add('GET', '/v1/bootstrap', async ctx => {
        const db = ctx.env.DB;
        const read = () => Promise.all([db.prepare('SELECT * FROM users WHERE id = ?').bind(ctx.user.id).first(), loadState(db, ctx.user.id), loadCommerce(db, ctx.user.id, ctx.env, ctx.now)]);
        let [u, st, commerce] = await read();
        // 권한은 있는데 못 받은 결제 펫(공개 전에 산 것 · 기록 고르기로 빠진 것)을 접속할 때 지급 (D-183)
        const save = fromServerState(st), pets = missingPets(save, commerce, ctx.now);
        if (pets.length) {
            pets.forEach(id => addPet(save, id));
            await db.batch([replaceState(db, u.id, toServerState(save), ctx.now, st.revision),
                db.prepare(`INSERT INTO asset_ledger (user_id, request_key, action, source, is_paid, items, platform, app_version, created_at, day)
                    SELECT ?, ?, 'PET_GRANT', 'store', 1, ?, ?, ?, ?, ? WHERE (SELECT revision FROM user_state WHERE user_id = ?) = ?`).bind(u.id, `pet:${st.revision + 1}`,
                    JSON.stringify(pets.map(id => ({ type: 'pet', id, op: 'add' }))), ctx.platform, ctx.appVersion, ctx.now, ctx.day, u.id, st.revision + 1)]);
            [u, st, commerce] = await read();
        }
        if (ctx.now - u.last_seen_at > LAST_SEEN_EVERY_MS) {
            ctx.execCtx.waitUntil(db.prepare('UPDATE users SET last_seen_at = ?, platform = coalesce(?, platform), app_version = coalesce(?, app_version) WHERE id = ?')
                .bind(ctx.now, ctx.platform, ctx.appVersion, u.id).run());
        }
        return ok(ctx, bootstrapView(u, st, commerce));
    }, { auth: 'user' });

    // 계정 삭제: 개인정보 · 게임 상태 · 세션 · 로그인 수단 삭제, 결제 · 원장 · 감사는 보관(users 행은 남기고 'deleted'), 연동 보상 기록은 남음
    router.add('DELETE', '/v1/account', async ctx => {
        const body = await readJson(ctx.request);
        checkRequestKey(body.requestKey, ctx.now);
        const db = ctx.env.DB, id = ctx.user.id;
        const st = await loadState(db, id);
        await db.batch([
            ...(st ? [db.prepare(`INSERT INTO save_snapshots (user_id, reason, revision, payload, created_at, expires_at) VALUES (?, 'pre_delete', ?, ?, ?, ?)`)
                .bind(id, st.revision, JSON.stringify(fromServerState(st)), ctx.now, ctx.now + 30 * 24 * 3600 * 1000)] : []),
            db.prepare('DELETE FROM user_state WHERE user_id = ?').bind(id),
            db.prepare('DELETE FROM auth_sessions WHERE user_id = ?').bind(id),
            db.prepare('DELETE FROM auth_identities WHERE user_id = ?').bind(id),
            db.prepare('UPDATE installs SET user_id = NULL WHERE user_id = ?').bind(id),
            db.prepare(`UPDATE users SET status = 'deleted', nickname = NULL, install_id = NULL, deleted_at = ?, updated_at = ? WHERE id = ?`).bind(ctx.now, ctx.now, id)
        ]);
        return ok(ctx, {});
    }, { auth: 'user' });
}
