/* ==========================================================================
   PROJECT: MAD OVERLORD // 개발용 Supabase 프로젝트의 주소와 공개 키
   쓰는 곳: api_v2.js(?server=dev · 서버 함수 지역) · app/build_www.py --server dev(아래 url · publishableKey 줄을 글로 읽음 — 줄 모양을 바꾸지 말 것).
   Publishable Key는 앱에 넣어도 되는 공개 키. DB 접속 암호는 여기에도 저장소 어디에도 적지 않는다.
   로그인은 supabaseAuth_v2.js가 REST로 직접 부른다 — Supabase SDK(js/lib/supabase.js)는 쓰지 않아 뺌(D-204).
   ========================================================================== */
export const SUPABASE_CONFIG = Object.freeze({
    projectName: 'Mad Overlord',
    projectId: 'zbprmbooxbymihwdhijn',
    region: 'ap-northeast-2',   // DB가 있는 곳 (서울)
    url: 'https://zbprmbooxbymihwdhijn.supabase.co',
    publishableKey: 'sb_publishable_XyiJpDGccrkosSwLvmS5WA_vUv3IW6b',
});
