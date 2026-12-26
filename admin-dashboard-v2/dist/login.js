/* 로그인 · 비밀번호 정하기 화면 (D-187). 비밀번호 정하기 링크: /#setup=<이메일>:<한 번짜리 코드> — # 뒤는 서버 기록에 남지 않음 */
'use strict';
const $=id=>document.getElementById(id);
let setup=null;
const ready=typeof adminKey==='function'&&typeof passwordProblem==='function';   // key.js를 못 받으면(배포 직후 등) 아무 반응이 없던 문제 (2026-12-26)
function read(){
 const m=/^#setup=([^:]+):([\w-]{20,60})$/.exec(location.hash);
 if(!m||!ready)return;   // 화면을 다 못 받았으면 코드를 주소에 남겨 둠 → 새로 고침하면 이어짐
 setup={email:decodeURIComponent(m[1]),code:m[2]};
 history.replaceState(null,'',location.pathname);   // 주소창 · 방문 기록에 코드를 남기지 않음
 $('title').textContent='비밀번호 정하기';
 $('desc').textContent='앞으로 로그인할 때 쓸 비밀번호를 정해 주세요. 12자 이상이어야 합니다.';
 $('email').value=setup.email;$('email').readOnly=true;
 $('pw-label').textContent='새 비밀번호';$('password').autocomplete='new-password';
 $('again-row').hidden=false;$('again').required=true;
 $('submit').textContent='정하고 들어가기';$('help').textContent='이 링크는 한 번만 쓸 수 있습니다. 비밀번호 관리 프로그램에 저장해 두는 것을 권합니다.';
}
async function send(path,body){
 let r,j;
 try{r=await fetch('/admin/v1/auth/'+path,{method:'POST',headers:{'content-type':'application/json','x-admin':'1'},body:JSON.stringify(body)});j=await r.json();}
 catch(e){throw new Error('서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.');}
 if(!j.ok)throw new Error(j.error.message);
}
$('form').addEventListener('submit',async e=>{
 e.preventDefault();
 if(!ready){$('error').textContent='화면을 다 받지 못했습니다. 새로 고침(F5)한 뒤 다시 해 주세요.';return;}
 const email=$('email').value.trim(),pw=$('password').value,b=$('submit'),text=b.textContent;
 $('error').textContent=setup?passwordProblem(email,pw,$('again').value):'';
 if($('error').textContent)return;
 b.disabled=true;b.textContent='확인하는 중…';
 try{
  const key=await adminKey(email,pw);
  await send(setup?'setup':'login',setup?{email,code:setup.code,key}:{email,key});
  location.reload();
 }catch(err){$('error').textContent=err.message;b.disabled=false;b.textContent=text;$('password').select();}
});
read();
if(!ready)$('error').textContent='화면을 다 받지 못했습니다. 새로 고침(F5)해 주세요.';
window.addEventListener('hashchange',()=>{if(!setup)read();});
$(setup||$('email').value?'password':'email').focus();
