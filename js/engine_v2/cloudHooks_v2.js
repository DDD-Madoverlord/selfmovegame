/* 서버 연결 고리 (D-182 · D-183) — 게임 규칙 모듈(방치 보상 · 튜토리얼 · 상점 · 피로도)이 서버 모듈을 직접 불러오지 않게 하는 빈 자리.
   cloudRewards_v2.js가 채운다(부를 때마다 연동 상태를 다시 봄). 비어 있거나 on()이 false면(게스트 · 서버 꺼짐 · 서버 쪽 번들) 지금처럼 기기에서 지급. */
export const cloudHooks = {
    /** 방치 보상: (pool, double) → Promise<{ dm }> — 서버가 다시 잰 DM. 실패하면 오류를 던짐 */
    offlineClaim: null,
    /** 튜토리얼 보상: () → Promise<{ dm }> */
    tutorialReward: null,
    /** 지금 서버로 처리하는가 (연동 계정 · 서버 켜짐 · 시험 모드 아님) */
    on: null,
    /** 서버가 계산한 상점 권한 (server/src/lib/shop.js commerceOf 모양) — 서버로 처리하지 않으면 null */
    commerce: null,
    /** 구매 · 패스 받기 · 구매 복원 · DM 피로도 충전 — Promise */
    purchase: null,
    claimPass: null,
    restore: null,
    /** 결제는 됐는데 지급이 안 끝난 구글 구매를 마무리 (게임을 켤 때 · 상점을 열 때, D-202) — Promise<새로 지급한 개수> */
    settlePurchases: null,
    staminaBuy: null
};
