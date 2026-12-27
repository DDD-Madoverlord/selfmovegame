/* 프로젝트마다 정해진 설정 (비밀 값 아님). 여기 없는 프로젝트는 운영으로 봄 → 시험 기능이 실수로 켜질 수 없음 */
// 끝의 pages.dev = 팀 테스트용 웹판 (Cloudflare Pages, 12-27). 빼면 그 주소에서 구글 연동 · 서버 기록이 안 됨
const GAME_DEV = 'http://localhost:8099,http://127.0.0.1:8099,https://localhost,http://localhost,http://127.0.0.1,https://madoverlord-dev.pages.dev';
const PROJECTS = {
    zbprmbooxbymihwdhijn: { ENVIRONMENT: 'dev', DEV_MOCK_IAP: '1', ALLOWED_ORIGINS: GAME_DEV }   // 'Mad Overlord' = 개발용 (D-189)
};
const PROD = { ENVIRONMENT: 'prod', DEV_MOCK_IAP: '', ALLOWED_ORIGINS: 'https://localhost' };   // 앱(Capacitor). 운영 웹 주소가 정해지면 추가

export function settingsOf(supabaseUrl) {
    const ref = (/^https:\/\/([a-z0-9]+)\.supabase\.co$/.exec(supabaseUrl || '') || [])[1];
    return Object.hasOwn(PROJECTS, ref || '') ? PROJECTS[ref] : PROD;
}
