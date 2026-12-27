# 쓰기 행 수 추정: python -I server/tests/estimate_writes.py server/migrations
# D1 규칙(테이블 1행 + 바뀐 컬럼이 들어간 인덱스마다 1행)으로 행동별 쓰기 행 수를 세고, 하루 유저 1명 시나리오로 합친다.
# 실제 값은 개발 D1에서 쿼리 응답 meta.rows_written으로 다시 잰다 (설계_무료한도_점검.md).
import sqlite3, sys
db = sqlite3.connect(':memory:')
for f in ['0001_init.sql', '0002_seed.sql']:
    db.executescript(open(f'{sys.argv[1]}/{f}', encoding='utf-8').read())

def indexes(t):
    sql = db.execute("select sql from sqlite_master where name=?", (t,)).fetchone()[0].upper()
    wr = sql.rstrip().endswith('WITHOUT ROWID')
    out = []
    for _, name, _, origin, _ in db.execute(f"pragma index_list('{t}')"):
        if wr and origin == 'pk':
            continue
        cols = {r[2] for r in db.execute(f"pragma index_info('{name}')")}
        out.append(cols)
    return out

def ins(t):            return 1 + len(indexes(t))
def upd(t, *cols):     return 1 + sum(1 for c in indexes(t) if c & set(cols))

STATE = ('dark_matter', 'shards', 'cores', 'stones', 'stages', 'star_count', 'equipment', 'stamina', 'revision', 'updated_at')
A = {
 '판 정산 (진행도 변화 없음)':         upd('user_state', *STATE) + ins('battle_logs'),
 '판 정산 + 진행도 갱신':              upd('user_state', *STATE) + ins('battle_logs') + upd('users', 'progress_rank', 'progress_label', 'updated_at'),
 '판 정산에 저장·소모 신고 실음':       upd('user_state', *STATE) + ins('battle_logs') + ins('asset_ledger'),
 '따로 저장 (소모 없음)':              upd('user_state', 'growth', 'ui', 'revision', 'updated_at'),
 '따로 저장 (소모 신고 있음)':         upd('user_state', 'dark_matter', 'growth', 'revision', 'updated_at') + ins('asset_ledger'),
 '파견 시작 · 수령 (각각)':            upd('user_state', 'dispatch', 'dark_matter', 'revision') + ins('asset_ledger'),
 '방치 보상 수령':                    upd('user_state', 'offline', 'dark_matter', 'revision') + ins('asset_ledger'),
 '패스 하루 수령':                    ins('pass_claims') + upd('user_state', 'dark_matter', 'shards', 'revision') + ins('asset_ledger'),
 '광고 보상 (요청 + SSV 확인)':        ins('ad_rewards') + upd('ad_rewards', 'status', 'granted_at'),
 '세션 시작·끝 (하루 활동)':           ins('daily_activity') + upd('daily_activity', 'sessions', 'play_sec', 'hours_mask', 'last_at'),
 '하루 첫 접속 (기기·유저 최근 접속)':  upd('installs', 'last_seen_at', 'last_version') + upd('users', 'last_seen_at'),
 '토큰 재발급':                      upd('auth_sessions', 'refresh_hash', 'last_used_at', 'expires_at'),
}
for k, v in A.items(): print(f'{v:>3} 행  {k}')

# 연동 유저 하루 시나리오 (30분 세션 1회, 판 20회)
day = {'판 정산 (진행도 변화 없음)': 7, '판 정산 + 진행도 갱신': 5, '판 정산에 저장·소모 신고 실음': 8,
       '따로 저장 (소모 없음)': 1, '따로 저장 (소모 신고 있음)': 1, '파견 시작 · 수령 (각각)': 4,
       '방치 보상 수령': 1, '패스 하루 수령': 1, '광고 보상 (요청 + SSV 확인)': 2,
       '세션 시작·끝 (하루 활동)': 1, '하루 첫 접속 (기기·유저 최근 접속)': 1, '토큰 재발급': 1}
linked = sum(A[k] * n for k, n in day.items())
guest = A['세션 시작·끝 (하루 활동)'] + upd('installs', 'last_seen_at', 'last_version')
print(f'\n연동 유저 1명/일: {linked} 행   게스트 1명/일: {guest} 행')
for ratio in (1.0, 0.5, 0.3):
    per = linked * ratio + guest * (1 - ratio)
    print(f'  연동 비율 {int(ratio*100):>3}% → 1명 평균 {per:5.1f} 행 → 무료 10만 행으로 하루 활성 약 {int(100000/per):,}명')
