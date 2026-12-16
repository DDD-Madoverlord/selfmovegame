"""게임 시계의 기기 기본값·서버 보정·날짜/피로도 연동·초기화."""


def run(ctx):
    g = ctx.game(fresh=True)
    g.enter_v2()
    st = g.js("""
        const { gameNow, gameClock } = await import('/js/engine_v2/clock_v2.js');
        const { kstDayKey } = await import('/js/engine_v2/kstTime_v2.js');
        const originalNow = Date.now, originalStamina = progress.stamina;
        const hour = 3600000;
        let deviceNow = Date.parse('2026-12-14T14:30:00.789Z');
        const device = gameClock.source() === 'device' && gameClock.offset() === 0
            && Math.abs(gameNow() - Date.now()) < 50;
        try {
            Date.now = () => deviceNow;
            const beforeTick = gameNow();
            deviceNow += 1000;
            const freshRead = gameNow() === beforeTick + 1000 && gameClock.now() === deviceNow;
            const dayBefore = kstDayKey();

            const hasStamina = typeof progress.staminaView === 'function';
            let staminaBefore;
            if (hasStamina) {
                progress.stamina = { ...originalStamina, on: true, v: 20, at: deviceNow, seen: deviceNow };
                staminaBefore = progress.staminaView().v;
            }
            const synced = gameClock.sync(Date.now() + hour) && gameClock.source() === 'server'
                && Math.abs(gameNow() - Date.now() - hour) < 50;
            const kstDay = kstDayKey() !== dayBefore && kstDayKey() === kstDayKey(Date.now() + hour);
            const stamina = !hasStamina || (staminaBefore === 20 && progress.staminaView().v === staminaBefore + 10);

            const offset = gameClock.offset();
            const invalid = [NaN, -1, 'x'].every(value => gameClock.sync(value) === false
                && gameClock.offset() === offset && gameClock.source() === 'server');
            const rtt = gameClock.sync(Date.now() + hour, { rttMs: 200 }) && gameClock.offset() === hour + 100;
            const response = new Response('', { headers: { Date: new Date(Date.now() + 2 * hour).toUTCString() } });
            const fromResponse = gameClock.syncFromResponse(response) && gameClock.source() === 'server'
                && Math.abs(gameNow() - Date.now() - 2 * hour) <= 1500;
            const responseOffset = gameClock.offset();
            const unreadable = { headers: { get() { throw new Error('헤더를 읽을 수 없음'); } } };
            const invalidResponse = [new Response(''), new Response('', { headers: { Date: 'x' } }), unreadable]
                .every(value => gameClock.syncFromResponse(value) === false
                    && gameClock.offset() === responseOffset && gameClock.source() === 'server');

            gameClock.reset();
            const reset = gameClock.source() === 'device' && gameClock.offset() === 0 && gameNow() === Date.now();
            return { device, freshRead, synced, kstDay, stamina, hasStamina, invalid, rtt, fromResponse, invalidResponse, reset };
        } finally {
            gameClock.reset();
            Date.now = originalNow;
            progress.stamina = originalStamina;
        }
    """)
    ctx.check(st['device'] and st['freshRead'], '기본 기기 시각 · 호출할 때마다 Date.now 읽기', str(st))
    ctx.check(st['synced'] and st['kstDay'], '1시간 보정 · 한국 날짜 경계 반영', str(st))
    if st['hasStamina']:
        ctx.check(st['stamina'], '피로도 보기에 1시간 회복량 반영', str(st))
    ctx.check(st['invalid'] and st['rtt'], '잘못된 시각은 보정값 유지 · 왕복 시간의 절반 반영', str(st))
    ctx.check(st['fromResponse'] and st['invalidResponse'], '응답 Date 헤더로 보정 · 누락 또는 읽기 실패 처리', str(st))
    ctx.check(st['reset'], '초기화 후 기기 시각 · 보정값 0', str(st))
