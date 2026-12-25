/* 비밀번호 → 서버로 보낼 값 (D-187): 원문은 이 기기를 떠나지 않음. PBKDF2-SHA256 60만 번 — 로그인 화면과 비밀번호 바꾸기가 같이 씀.
   소금 · 횟수를 바꾸면 모두 비밀번호를 다시 정해야 함 */
'use strict';
async function adminKey(email,password){
 const enc=new TextEncoder(),base=await crypto.subtle.importKey('raw',enc.encode(password.normalize('NFC')),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('mad-overlord-admin:v1:'+email.trim().toLowerCase()),iterations:600000},base,256);
 return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
/* 새 비밀번호로 쓸 수 있는지 → 안 되는 까닭 (되면 '') */
function passwordProblem(email,password,again){
 if(password.length<12)return '비밀번호는 12자 이상이어야 합니다.';
 if(new Set(password).size<5)return '같은 글자가 너무 많습니다.';
 if(password.toLowerCase().includes(email.split('@')[0].toLowerCase()))return '이메일 이름이 들어간 비밀번호는 쓸 수 없습니다.';
 if(password!==again)return '두 칸의 비밀번호가 서로 다릅니다.';
 return '';
}
