/* 이 게임에서 쓰는 말 · 재화 · 메뉴 (D-196) — 대시보드는 여러 게임을 보므로 게임마다 다른 것은 게임이 알려 줌. 형식: 대시보드 git의 docs/게임_연결_형식.md
   재화 · 행동 코드 · 화면을 더하면 여기도 고칠 것 (빠지면 대시보드에 코드가 그대로 보임) */
export const CURRENCIES = { dark_matter: 'DM', shards: '조각', cores: '코어', stones: '승급석', spent_stars: '별(사용)' };   // '게임 경제'에서 고르는 순서

const PROFILE = {
    userPrefix: 'MO',
    pages: ['overview', 'users', 'payments', 'errors', 'audit', 'economy', 'retention', 'archive', 'settings'],
    currencies: Object.entries(CURRENCIES).map(([id, name]) => ({ id, name })),
    wallet: [['dm', '보유 DM'], ['shards', '조각'], ['cores', '코어'], ['stones', '승급석'], ['stars', '별']].map(([id, name]) => ({ id, name })),
    archives: [{ id: 'battle', name: '판 기록' }, { id: 'ledger', name: '습득 · 소모 내역' }],
    labels: {
        currency: { stars: '별(사용)', star_count: '별(획득)' },
        action: {
            BATTLE_STAGE: '스테이지', BATTLE_BOSS: '보스 러시', BATTLE_TOWER: '무한의 탑', BATTLE_SMASH: '파괴 작전', OFFLINE: '방치 보상', DISPATCH_START: '파견 보냄', DISPATCH_COLLECT: '파견 보상', PASS_DAILY: '패스 보상', IAP_GRANT: '구매 지급',
            TUTORIAL: '튜토리얼 보상', LINK_REWARD: '연동 보상', MIGRATION: '기록 연동', SAVE_SYNC: '강화 · 구매', STAMINA_BUY: '피로도 충전', PET_GRANT: '펫 지급', PART_BUY: '파츠 구매', PART_UPGRADE: '파츠 강화', GRADE_UP: '등급 올리기', CRAFT: '제작',
            SKILL_UP: '스킬 강화', MODULE_BUY: '모듈 구매', MODULE_UP: '모듈 강화', RESEARCH: '연구', CHAR_UNLOCK: '캐릭터 해금', TRAIT: '특성', SKIN: '외형', PET_UP: '펫 강화', ADMIN_GRANT: '운영 지급', ADMIN_RECLAIM: '운영 회수', REFUND_RECLAIM: '환불 회수', ADMIN_RESTORE: '백업 되살리기'
        },
        result: { win: '클리어', lose: '패배', quit: '포기', timeout: '시간 초과' },
        difficulty: { normal: '노말', hard: '하드', hell: '헬', nightmare: '나이트메어' }
    }
};
const n = v => Number(v || 0).toLocaleString('ko-KR');
/** 기록 보관함의 한 주 요약 글 */
export const archiveNote = (kind, rows, s) => (rows ? [`유저 ${n(s.users)}명`, ...(kind === 'battle' ? [`클리어 ${Math.round((s.wins || 0) / rows * 100)}%`, `DM ${n(s.dm)}`, s.suspicious && `의심 ${n(s.suspicious)}건`] : [`강화·구매 ${n(s.upgrades)}건`, s.paid && `유료 ${n(s.paid)}건`])].filter(Boolean).join(' · ') : '');

export function register(router) { router.add('GET', '/admin/v1/profile', async () => PROFILE); }
