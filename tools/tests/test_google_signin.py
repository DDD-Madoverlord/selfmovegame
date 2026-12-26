"""실제 구글 로그인 (googleSignIn_v2.js, D-189) — 구글 · 기기 쪽은 가짜로 바꿔 끼우고 게임 쪽 흐름만 확인.
- 개발 환경: 기본은 꺼짐(가짜 토큰 그대로), ?google=real 로 켜고 기억, ?google=fake 로 끔
- 웹: 로그인 창 → 구글이 토큰을 주면 닫히고 토큰을 돌려줌 · 취소 단추 · 뒤로 · Esc = cancel
- 앱: 기기 플러그인의 결과 · 오류 코드 → 토큰 · cancel · no_account · google · not_ready
- 연동 흐름(authProvider)이 켜졌을 때만 실제 로그인을 부름 · 취소하면 서버를 부르지 않음
실제 구글 화면까지 가는 것은 사람이 확인(MD/테스터_서버연동_확인방법.md)."""

MOD = "const gs = await import('/js/engine_v2/googleSignIn_v2.js');"
STUB = """window.gsi = { calls: [], init: null };
window.google = { accounts: { id: {
    initialize: o => { window.gsi.init = o; window.gsi.calls.push('init'); },
    renderButton: (el, o) => { window.gsi.calls.push('render:' + o.locale); el.innerHTML = '<button id="fake-google">Google</button>'; },
    disableAutoSelect: () => window.gsi.calls.push('disable') } } };"""
START = "window.gsiResult = gs.googleSignIn().then(t => ({ token: t }), e => ({ reason: e.reason })); await new Promise(r => setTimeout(r, 60));"
OPEN = "!!document.querySelector('.v2-gsi')"


def run(ctx):
    g = ctx.game(fresh=True)
    outside = []
    g.page.on('request', lambda r: outside.append(r.url) if 'google' in r.url.split('/')[2] else None)
    g.enter_v2()

    # ---- 개발 환경에서 켜고 끄기 ----
    st = g.js(MOD + """const go = q => { history.replaceState(null, '', location.pathname + q); return gs.realGoogleEnabled(); };
        localStorage.removeItem('mo_dev_google_mode');
        return { id: /^\\d+-[a-z0-9]+\\.apps\\.googleusercontent\\.com$/.test(gs.GOOGLE_WEB_CLIENT_ID), base: go(''), real: go('?google=real'),
            kept: go(''), fake: go('?google=fake'), after: go(''),
            built: (window.madOverlordGoogleReal = true, go('')), off: (delete window.madOverlordGoogleReal, go('')) };""")
    ctx.check(st == {'id': True, 'base': False, 'real': True, 'kept': True, 'fake': False, 'after': False, 'built': True, 'off': False},
              '개발 환경: 기본은 꺼짐 · ?google=real 로 켜고 기억 · ?google=fake 로 끔 · 빌드 표시(madOverlordGoogleReal)로 켬 · 클라이언트 ID 모양', str(st))

    # ---- 웹: 구글이 토큰을 줌 ----
    st = g.js(MOD + STUB + START + f"""const open = {OPEN}, btn = !!document.querySelector('.v2-gsi #fake-google');
        const id = window.gsi.init.client_id === gs.GOOGLE_WEB_CLIENT_ID;
        window.gsi.init.callback({{ credential: 'aaa.bbb.ccc' }});
        return {{ open, btn, id, calls: window.gsi.calls.join(','), r: await window.gsiResult, closed: !{OPEN} }};""")
    ctx.check(st == {'open': True, 'btn': True, 'id': True, 'calls': 'init,render:ko', 'r': {'token': 'aaa.bbb.ccc'}, 'closed': True},
              '웹: 로그인 창에 구글 단추 → 토큰을 받으면 창이 닫히고 토큰을 돌려줌', str(st))
    g.js(MOD + START)

    # ---- 웹: 취소 세 가지 + 다시 열어도 초기화는 한 번 ----
    st = g.js(f"""document.querySelector('.v2-gsi [data-act="cancel"]').click();
        return {{ r: await window.gsiResult, closed: !{OPEN} }};""")
    ctx.check(st == {'r': {'reason': 'cancel'}, 'closed': True}, '웹: 취소 단추 → cancel', str(st))
    st = g.js(MOD + START + f"""const back = window.madOverlordBack();
        return {{ back, r: await window.gsiResult, closed: !{OPEN} }};""")
    ctx.check(st == {'back': True, 'r': {'reason': 'cancel'}, 'closed': True}, '웹: 뒤로 → 로그인 창만 닫힘(cancel)', str(st))
    st = g.js(MOD + START + f"""document.dispatchEvent(new KeyboardEvent('keydown', {{ key: 'Escape' }}));
        return {{ r: await window.gsiResult, closed: !{OPEN}, inits: window.gsi.calls.filter(c => c === 'init').length }};""")
    ctx.check(st == {'r': {'reason': 'cancel'}, 'closed': True, 'inits': 1}, '웹: Esc → cancel · 구글 초기화는 한 번만', str(st))
    st = g.js(MOD + START + """window.gsi.init.callback({});
        const r = await window.gsiResult; await gs.googleSignedOut();
        return { r, disable: window.gsi.calls.includes('disable') };""")
    ctx.check(st == {'r': {'reason': 'google'}, 'disable': True}, '웹: 토큰 없는 응답 → google · 로그아웃 뒤 구글 쪽 자동 선택을 끔', str(st))

    # ---- 연동 흐름: 켰을 때만 실제 로그인 · 취소하면 서버를 부르지 않음 ----
    st = g.js(MOD + f"""const {{ cloudAuthProvider }} = await import('/js/engine_v2/authProvider_v2.js');
        const sent = []; const realFetch = window.fetch;
        window.fetch = (u, o) => {{ sent.push(String(u)); return realFetch(u, o); }};
        localStorage.setItem('mo_dev_google_mode', 'real');
        const p = cloudAuthProvider.linkGoogle(); await new Promise(r => setTimeout(r, 60));
        const open = {OPEN};
        document.querySelector('.v2-gsi [data-act="cancel"]').click();
        const r = await p;
        localStorage.removeItem('mo_dev_google_mode');
        window.fetch = realFetch;
        return {{ open, r, sent: sent.length }};""")
    ctx.check(st == {'open': True, 'r': {'status': 'error', 'reason': 'cancel'}, 'sent': 0},
              '연동: 켜져 있으면 실제 로그인 창 · 취소하면 서버 요청 없음', str(st))
    st = g.js(MOD + f"""const {{ cloudAuthProvider }} = await import('/js/engine_v2/authProvider_v2.js');
        const p = cloudAuthProvider.linkGoogle(); await new Promise(r => setTimeout(r, 60));
        const open = {OPEN}; const r = await p;
        return {{ open, status: r.status }};""")
    ctx.check(st == {'open': False, 'status': 'error'}, '연동: 개발 환경 기본(꺼짐)에서는 로그인 창을 띄우지 않음(가짜 토큰 길 — 서버가 꺼져 있어 오류)', str(st))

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
        out.noDialog = !document.querySelector('.v2-gsi');
        if (keep === undefined) delete window.Capacitor; else window.Capacitor = keep;
        return out;""")
    ctx.check(st.pop('logAfterCancel') == 0 and st.pop('quick') == {'reason': 'google'} and st.pop('config') == {'reason': 'google'} and st.pop('logged') is True,
              '앱: 사람이 닫은 취소는 기록 없이 cancel · 너무 빠른 취소와 설정 오류(CONFIG)는 google + 오류 기록에 구글 내용 · 서명 SHA-1', str(st))
    ctx.check(st == {'ok': {'token': 'x.y.z'}, 'id': True, 'cancel': {'reason': 'cancel'}, 'none': {'reason': 'no_account'},
                     'other': {'reason': 'google'}, 'empty': {'reason': 'google'}, 'missing': {'reason': 'not_ready'}, 'cleared': 1, 'noDialog': True},
              '앱: 기기 플러그인에 웹 클라이언트 ID를 넘김 · 오류 코드별 이유 · 로그아웃 뒤 기억 지움 · 웹 창을 띄우지 않음', str(st))

    # ---- 계정 화면 문구 · 바깥 요청 ----
    st = g.js("""const src = await (await fetch('/js/ui_v2/account_v2.js')).text();
        return ['cancel', 'net', 'google', 'no_account', 'not_ready'].every(k => new RegExp('\\\\b' + k + ': \\\\[').test(src));""")
    ctx.check(st is True, '계정 화면에 구글 로그인 오류 이유마다 안내 문구가 있음')
    ctx.check(not outside, '검사 동안 구글 서버로 나간 요청 없음(가짜로 바꿔 끼움)', str(outside[:2]))
