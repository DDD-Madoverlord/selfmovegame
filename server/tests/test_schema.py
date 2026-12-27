# 스키마 검사: python -I server/tests/test_schema.py server/migrations
# D1 batch처럼 '하나라도 실패하면 전체 되돌림'을 흉내내어 제약·중복 방지·뷰·인덱스 사용을 확인한다.
import sqlite3, sys, time
db = sqlite3.connect(':memory:', isolation_level=None)
db.execute('PRAGMA foreign_keys=ON')   # D1은 외래키를 기본으로 검사
print('sqlite', sqlite3.sqlite_version)
base = sys.argv[1]
for f in ['0001_init.sql', '0002_seed.sql']:
    db.executescript(open(f'{base}/{f}', encoding='utf-8').read())
tables = [r[0] for r in db.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name")]
print(len(tables), 'tables')
now = int(time.time() * 1000); DAY = '2026-12-14'
ok = lambda m: print('  OK  ', m)

def batch(stmts):
    db.execute('BEGIN')
    try:
        for s, p in stmts: db.execute(s, p)
        db.execute('COMMIT'); return True
    except sqlite3.DatabaseError as e:
        db.execute('ROLLBACK'); return str(e)

uid = 'u-1'
# 1. 연동(가입) batch
r = batch([
 ("insert into users(id,created_at,last_login_at,last_seen_at,updated_at) values(?,?,?,?,?)", (uid, now, now, now, now)),
 ("insert into user_state(user_id,created_at,updated_at) values(?,?,?)", (uid, now, now)),
 ("insert into asset_ledger(user_id,request_key,action,source,currency_delta,created_at,day) values(?,?,?,?,?,?,?)",
  (uid, 'k-link', 'LINK_REWARD', 'server', '{"dark_matter":5000}', now, DAY)),
 ("update user_state set dark_matter = dark_matter + 5000, revision = revision + 1 where user_id=?", (uid,)),
])
assert r is True, r
ok(f'연동 batch — MO-{db.execute("select user_no from users").fetchone()[0]:06d}, DM {db.execute("select dark_matter from user_state").fetchone()[0]}')

# 2. 잔고 부족 → 원장까지 되돌림
r = batch([
 ("insert into asset_ledger(user_id,request_key,action,source,currency_delta,created_at,day) values(?,?,?,?,?,?,?)",
  (uid, 'k-buy', 'PART_UPGRADE', 'server', '{"dark_matter":-99999}', now, DAY)),
 ("update user_state set dark_matter = dark_matter - 99999 where user_id=?", (uid,)),
])
assert 'CHECK' in r and db.execute("select count(*) from asset_ledger").fetchone()[0] == 1
ok('잔고 부족 → CHECK 실패, 원장 행도 함께 되돌림')

# 3. 판 정산 중복 → battle_logs UNIQUE로 한 번만 지급
def settle(key):
    return batch([
     ("insert into battle_logs(user_id,request_key,mode,stage_id,difficulty,result,clear_time_ms,kill_count,power,loadout,detail,claimed_dm,granted_dm,currency_delta,items,created_at,day) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      (uid, key, 'stage', '1-1', 'normal', 'win', 41000, 14, 1520, '{"parts":[]}', '{"maxDps":88}', 1700, 1700, '{"dark_matter":1700,"cores":1}', '[{"type":"part","id":"arm_x","grade":"rare","op":"add"}]', now, DAY)),
     ("update user_state set dark_matter=dark_matter+1700, cores=cores+1, revision=revision+1 where user_id=?", (uid,)),
    ])
assert settle('0193b2c0-0000-7000-8000-000000000001') is True
assert 'UNIQUE' in settle('0193b2c0-0000-7000-8000-000000000001')
assert db.execute("select dark_matter from user_state").fetchone()[0] == 2500 + 5000 + 1700
ok('같은 requestKey 정산 두 번 → 두 번째 UNIQUE 실패, 한 번만 지급')

# 4. JSON 모양 검사
assert 'CHECK' in batch([("update user_state set growth=? where user_id=?", ('{bad', uid))])
assert 'CHECK' in batch([("insert into asset_ledger(user_id,request_key,action,source,items,created_at,day) values(?,?,?,?,?,?,?)", (uid, 'k-x', 'X', 'server', '{}', now, DAY))])
ok('잘못된 JSON · items가 배열이 아니면 거부')

# 5. 파견 이력이 원장에 남음
assert batch([("insert into asset_ledger(user_id,request_key,action,source,currency_delta,items,detail,ref_type,created_at,day) values(?,?,?,?,?,?,?,?,?,?)",
   (uid, 'k-disp', 'DISPATCH_COLLECT', 'server', '{"dark_matter":800,"shards":2}', '[]', '{"character":"mech","zone":2,"startAt":1,"endAt":2}', 'dispatch', now, DAY))]) is True
ok('파견 수령 이력(캐릭터·구역·시각) 원장 기록')

# 6. 습득 내역 뷰 = 판 보상 + 원장
rows = db.execute("select action, json_extract(currency_delta,'$.dark_matter') from asset_history where user_id=? order by created_at", (uid,)).fetchall()
assert {a for a, _ in rows} == {'LINK_REWARD', 'BATTLE_STAGE', 'DISPATCH_COLLECT'}, rows
ok(f'asset_history 뷰 {len(rows)}건 (판 보상 + 원장)')

# 7. 결제 · 패스
p = ("insert into purchases(user_id,platform,store,product_id,order_id,amount_krw,status,created_at,updated_at,day) values(?,?,?,?,?,?,?,?,?,?)",
     (uid, 'android', 'google_play', 'supply_small', 'GPA.1', 1500, 'verified', now, now, DAY))
assert batch([p]) is True and 'UNIQUE' in batch([p]); ok('같은 스토어 주문번호 중복 거부')
q = ("insert into pass_claims(user_id,day,claimed_at) values(?,?,?)", (uid, DAY, now))
assert batch([q]) is True and 'UNIQUE' in batch([q])
assert db.execute("select count(*) from pass_claims").fetchone()[0] == 1; ok('패스 같은 날 두 번 수령 거부')

# 8. 하루 활동 UPSERT (세션 시작·끝)
up = """insert into daily_activity(day,install_id,user_id,platform,sessions,hours_mask,first_at,last_at) values(?,?,?,?,1,?,?,?)
        on conflict(day,install_id) do update set sessions=sessions+excluded.sessions, hours_mask=hours_mask|excluded.hours_mask, last_at=excluded.last_at"""
db.execute(up, (DAY, 'i-1', uid, 'android', 1 << 22, now, now)); db.execute(up, (DAY, 'i-1', uid, 'android', 1 << 23, now, now))
assert db.execute("select sessions, hours_mask from daily_activity").fetchone() == (2, (1 << 22) | (1 << 23)); ok('하루 활동 UPSERT · 시간대 비트')

# 9. 유저별 최근 판 = UNIQUE(user_id, request_key) 인덱스로 (UUIDv7 = 시간순)
plan = str(db.execute("explain query plan select * from battle_logs where user_id=? order by request_key desc limit 10", (uid,)).fetchall())
assert 'sqlite_autoindex_battle_logs' in plan; ok('최근 판 조회가 UNIQUE 인덱스 사용')

# 10. 쓰기가 잦은 표의 인덱스 수 (D-163 쓰기 예산)
def extra_indexes(t):
    wr = db.execute(f"select sql from sqlite_master where name='{t}'").fetchone()[0].upper().rstrip().endswith('WITHOUT ROWID')
    return [i[1] for i in db.execute(f"pragma index_list('{t}')") if not (wr and i[3] == 'pk')]
budget = {'user_state': 1, 'battle_logs': 1, 'asset_ledger': 1, 'daily_activity': 0}   # user_state 1 = TEXT 기본키(가입 때만)
for t, n in budget.items():
    got = extra_indexes(t); assert len(got) <= n, (t, got)
ok('잦은 쓰기 표 인덱스: ' + ', '.join(f'{t} {len(extra_indexes(t))}' for t in budget))
# 11. 주간 잔고 스냅샷 + 잔고 검사 (D-164)
import os
sqldir = os.path.join(os.path.dirname(base.rstrip('/')), 'sql')
cp_sql = open(os.path.join(sqldir, 'balance_checkpoint.sql'), encoding='utf-8').read()
vf_sql = open(os.path.join(sqldir, 'balance_verify.sql'), encoding='utf-8').read()
WEEK = '2026-12-14'
db.execute(cp_sql, (WEEK, now, now - 7 * 86400000))
assert db.execute("select count(*) from balance_checkpoints").fetchone()[0] == 1
db.execute(cp_sql, (WEEK, now, now - 7 * 86400000))                    # 두 번 돌려도 한 주에 1행
assert db.execute("select count(*) from balance_checkpoints").fetchone()[0] == 1
# 스냅샷 뒤: 정상 판 1번(+1700 DM, +1 별) → 검사 통과
assert batch([
 ("insert into battle_logs(user_id,request_key,mode,result,clear_time_ms,currency_delta,created_at,day) values(?,?,?,?,?,?,?,?)",
  (uid, '0193b2c0-0000-7000-8000-000000000009', 'stage', 'win', 40000, '{"dark_matter":1700,"star_count":1}', now, DAY)),
 ("update user_state set dark_matter=dark_matter+1700, star_count=star_count+1, revision=revision+1, updated_at=? where user_id=?", (now + 1, uid)),
]) is True
assert db.execute(vf_sql, (now,)).fetchall() == []
# 원장 없이 잔고만 바뀜(버그·조작) → 검사에 걸림
db.execute("update user_state set dark_matter=dark_matter+99999, updated_at=? where user_id=?", (now + 2, uid))
bad = db.execute(vf_sql, (now,)).fetchall()
assert len(bad) == 1 and bad[0][2] == 'dark_matter' and bad[0][5] == 99999, bad
ok('주간 잔고 스냅샷 1주 1행 · 정상 증감 통과 · 원장 없는 잔고 변화 99,999 DM 탐지')
print('ALL PASS')
