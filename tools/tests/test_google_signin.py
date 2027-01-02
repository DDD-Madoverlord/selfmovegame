"""앱의 구글 로그인 (googleSignIn_v2.js, D-194) — 기기 쪽은 가짜로 바꿔 끼우고 게임 쪽 흐름만 확인.
- 기기 플러그인의 결과 · 오류 코드 → 토큰 · cancel · no_account · google · not_ready
- 연동: 앱에서는 기기 계정 창 → 구글 ID 토큰을 Supabase로 보내 확인 → 그 로그인으로 게임 서버를 부름. 취소하면 아무 데도 보내지 않음
- 개발 PC의 브라우저에는 구글 로그인이 없음 → '준비 중'(not_ready), 구글 · Supabase 어디로도 보내지 않음 (D-204). 진짜 기기 · 구글 화면은 사람이 확인."""

MOD = "const gs = await import('/js/engine_v2/googleSignIn_v2.js');"


def run(ctx):
    g = ctx.game(fresh=True)
    outside = []
    g.page.on('request', lambda r: outside.append(r.url) if 'google' in r.url.split('/')[2] or 'supabase' in r.url.split('/')[2] else None)
    g.enter_v2()

    # ---- 앱: 기기 플러그인 ----
    st = g.js(MOD + """const out = {}; const keep = window.Capacitor;
        const run = async plugin => { window.Capacitor = { isNativePlatform: () => true, Plugins: plugin ? { GoogleSignIn: plugin } : {} };
            try { return { token: await gs.googleSignIn() }; } catch (e) { return { reason: e.reason }; } };
        let asked = null, cleared = 0;
        out.ok = await run({ signIn: async o => { asked = o.clientId; return { idToken: 'x.y.z' }; } });
        out.id = asked === gs.GOOGLE_WEB_CLIENT_ID;
        const { readErrorLog, clearErrorLog } = await import('/js/engine_v2/errorLog_v2.js');
        clearErrorLog();
        const wait = ms => new Promise(r => setTimeout(r, ms));
        window.madOverlordQuickCancelMs = 300;
        out.cancel = await run({ signIn: async () => { await wait(450); throw Object.assign(new Error('취소'), { code: 'CANCELED' }); } });
        out.logAfterCancel = readErrorLog().length;
        out.quick = await run({ signIn: async () => { throw Object.assign(new Error('x'), { code: 'CANCELED', data: { detail: 'activity is cancelled', cert: 'AA:BB' } }); } });
        out.config = await run({ signIn: async () => { await wait(450); throw Object.assign(new Error('x'), { code: 'CONFIG', data: { detail: '[16] Account reauth failed', cert: 'AA:BB' } }); } });
        const log = readErrorLog().map(e => e.message);
        out.logged = log.length === 2 && log[0].includes('너무 빠른 취소') && log[1].includes('[16] Account reauth failed') && log.every(m => m.includes('서명 AA:BB'));
        delete window.madOverlordQuickCancelMs;
        out.none = await run({ signIn: async () => { throw Object.assign(new Error('없음'), { code: 'NO_CREDENTIAL' }); } });
        out.other = await run({ signIn: async () => { throw Object.assign(new Error('x'), { code: 'FAILED' }); } });
        out.empty = await run({ signIn: async () => ({}) });
        out.missing = await run(null);
        window.Capacitor = { isNativePlatform: () => true, Plugins: { GoogleSignIn: { clear: async () => { cleared++; } } } };
        await gs.googleSignedOut(); out.cleared = cleared;
        if (keep === undefined) delete window.Capacitor; else window.Capacitor = keep;
        return out;""")
    ctx.check(st.pop('logAfterCancel') == 0 and st.pop('quick') == {'reason': 'google'} and st.pop('config') == {'reason': 'google'} and st.pop('logged') is True,
              '앱: 사람이 닫은 취소는 기록 없이 cancel · 너무 빠른 취소와 설정 오류(CONFIG)는 google + 오류 기록에 구글 내용 · 서명 SHA-1', str(st))
    ctx.check(st == {'ok': {'token': 'x.y.z'}, 'id': True, 'cancel': {'reason': 'cancel'}, 'none': {'reason': 'no_account'},
                     'other': {'reason': 'google'}, 'empty': {'reason': 'google'}, 'missing': {'reason': 'not_ready'}, 'cleared': 1},
              '앱: 기기 플러그인에 웹 클라이언트 ID를 넘김 · 오류 코드별 이유 · 로그아웃 뒤 기억 지움', str(st))

    # ---- 연동: 기기 계정 → Supabase → 게임 서버 ----
    st = g.js(MOD + """const { cloudAuthProvider } = await import('/js/engine_v2/authProvider_v2.js');
        const apiv = await import('/js/engine_v2/api_v2.js');
        const realFetch = window.fetch, keep = window.Capacitor, sent = [];
        window.madOverlordSupabase = { url: 'https://test-project.example/', key: 'public-key' }; apiv._resetApiBase();
        window.fetch = async (u, o = {}) => { const url = new URL(String(u), location.href); if (url.origin === location.origin) return realFetch(u, o);
            sent.push([url.pathname + url.search, o.body ? JSON.parse(o.body) : null, new Headers(o.headers).get('authorization')]);
            const body = url.pathname === '/auth/v1/token' ? { access_token: 'A1', refresh_token: 'R1', expires_in: 3600 } : { ok: false, error: { code: 'ACCOUNT_RESTRICTED', message: 'x' } };
            return new Response(JSON.stringify(body), { status: body.access_token ? 200 : 403, headers: { 'content-type': 'application/json' } }); };
        const pc = await cloudAuthProvider.linkGoogle(), pcSent = sent.length;
        window.Capacitor = { isNativePlatform: () => true, Plugins: { GoogleSignIn: { signIn: async () => ({ idToken: 'x.y.z' }) } } };
        const r1 = await cloudAuthProvider.linkGoogle(), first = sent.splice(0);
        window.Capacitor.Plugins.GoogleSignIn.signIn = async () => { await new Promise(r => setTimeout(r, 1700)); throw Object.assign(new Error('취소'), { code: 'CANCELED' }); };
        const r2 = await cloudAuthProvider.linkGoogle(), second = sent.length;
        window.fetch = realFetch; delete window.madOverlordSupabase; apiv._resetApiBase(); if (keep === undefined) delete window.Capacitor; else window.Capacitor = keep;
        return { r1, token: first[0], next: [first[1]?.[0].split('?')[0], first[1]?.[2]], n: first.length, r2, second, pc, pcSent };""")
    ctx.check(st['pc'] == {'status': 'error', 'reason': 'not_ready'} and st['pcSent'] == 0, "개발 PC: 구글 로그인 기능이 없음 → '준비 중' · 아무 데도 보내지 않음", str(st))
    ctx.check(st['token'][:2] == ['/auth/v1/token?grant_type=id_token', {'provider': 'google', 'id_token': 'x.y.z'}] and st['next'] == ['/functions/v1/api/v1/auth/check', 'Bearer A1'],
              '앱 연동: 구글 ID 토큰을 Supabase로 확인 → 그 로그인으로 게임 서버를 부름', str(st))
    ctx.check(st['r1'] == {'status': 'error', 'reason': 'restricted'} and st['r2'] == {'status': 'error', 'reason': 'cancel'} and st['second'] == 0, '앱 연동: 취소하면 아무 데도 보내지 않음', str(st))

    # ---- 계정 화면 문구 · 바깥 요청 ----
    st = g.js("""const src = await (await fetch('/js/ui_v2/account_v2.js')).text();
        return ['cancel', 'net', 'google', 'no_account', 'not_ready'].every(k => new RegExp('\\\\b' + k + ': \\\\[').test(src));""")
    ctx.check(st is True, '계정 화면에 구글 로그인 오류 이유마다 안내 문구가 있음')
    ctx.check(not outside, '검사 동안 구글 · Supabase로 나간 요청 없음(가짜로 바꿔 끼움)', str(outside[:2]))
