/* 프로젝트마다 정해진 설정 (비밀 값 아님). 여기 없는 프로젝트는 운영으로 봄 → 시험 기능이 실수로 켜질 수 없음 */
// 게임이 서버를 부르는 곳: 앱(Capacitor) = https://localhost, 나머지는 개발 PC (python serve.py · 자동 검사). 웹 버전은 만들지 않음 (D-204)
const GAME_DEV = 'http://localhost:8099,http://127.0.0.1:8099,https://localhost,http://localhost,http://127.0.0.1';
const PROJECTS = {
    zbprmbooxbymihwdhijn: { ENVIRONMENT: 'dev', DEV_MOCK_IAP: '1', ALLOWED_ORIGINS: GAME_DEV }   // 'Mad Overlord' = 개발용 (D-189)
};
const PROD = { ENVIRONMENT: 'prod', DEV_MOCK_IAP: '', ALLOWED_ORIGINS: 'https://localhost' };   // 앱(Capacitor)만

export function settingsOf(supabaseUrl) {
    const ref = (/^https:\/\/([a-z0-9]+)\.supabase\.co$/.exec(supabaseUrl || '') || [])[1];
    return Object.hasOwn(PROJECTS, ref || '') ? PROJECTS[ref] : PROD;
}
