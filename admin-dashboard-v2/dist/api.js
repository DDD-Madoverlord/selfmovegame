/* 관리자 API 호출 + 화면 문구 표 (D-186) — 서버: supabase/src/admin.js (웹서버 admin-dashboard-v2/worker가 전달) */
'use strict';
const AdminApi={
 async call(method,path,params,body){
  const query=new URLSearchParams(Object.entries(params||{}).filter(([,v])=>v!==''&&v!=null)).toString();
  let res,json;
  try{
   res=await fetch('/admin/v1'+path+(query?'?'+query:''),{method,headers:{...(body?{'content-type':'application/json'}:{}),'x-admin':'1'},body:body?JSON.stringify(body):undefined});
   json=await res.json();
  }catch(e){throw e.code?e:Object.assign(new Error('서버에 연결하지 못했습니다. 인터넷 연결을 확인하거나 페이지를 새로고침해 주세요.'),{code:'NETWORK'});}
  if(res.status===401)throw Object.assign(new Error('로그인 시간이 끝났습니다. 다시 로그인하면 이어서 볼 수 있습니다.'),{code:'LOGIN'});
  if(!json.ok)throw Object.assign(new Error(json.error.message),json.error);
  return json.data;
 },
 get(path,params){return this.call('GET',path,params);},
 send(method,path,body){return this.call(method,path,null,body);}
};
/* DB 값 → [화면 문구, 색] (설계_대시보드_데이터 3장) */
const LABELS={
 user:{active:['정상','green'],review:['검토 중','purple'],restricted:['이용 제한','orange'],banned:['정지','red'],deleted:['삭제','gray']},
 payment:{pending:['결제 대기','gray'],verified:['미지급','orange'],fulfilled:['지급 완료','green'],refunded:['환불 완료','gray'],failed:['실패','gray'],canceled:['취소','gray']},
 refund:{received:['접수','orange'],reviewing:['검토 중','purple'],store_processing:['스토어 처리 중','orange'],refunded:['환불 완료','green'],rejected:['반려','gray']},
 reason:{not_received:['상품 미지급'],duplicate:['중복 구매'],cancel:['구매 취소'],mistake:['실수로 구매'],other:['기타']},
 usage:{none_granted:['지급 이력 없음'],checking:['확인 중'],unused_pending_reclaim:['미사용 · 회수 대기'],reclaimed:['회수 완료'],partially_used:['일부 사용']},
 error:{new:['확인 필요','orange'],investigating:['조사 중','purple'],resolved:['해결됨','green'],ignored:['무시','gray']},
 bug:{received:['접수','orange'],investigating:['조사 중','purple'],need_info:['추가 정보 요청','orange'],resolved:['해결됨','green'],closed:['닫힘','gray']},
 audit:{open:['미검토','orange'],reviewing:['검토 중','purple'],normal:['정상 판정','green'],sanction_review:['제재 검토','red'],sanctioned:['제재 완료','gray']},
 level:{high:['높음','red'],medium:['보통','orange'],low:['낮음','gray']},
 role:{owner:['전체 권한'],operator:['처리 가능'],viewer:['보기만']},
 platform:{android:['Android'],ios:['iOS'],web:['웹']},
 frequency:{always:['항상'],often:['자주'],sometimes:['가끔'],once:['한 번']},
 currency:{dark_matter:['DM'],shards:['조각'],cores:['코어'],stones:['승급석'],spent_stars:['별(사용)'],star_count:['별(획득)']},
 action:{BATTLE_STAGE:['스테이지'],BATTLE_BOSS:['보스 러시'],BATTLE_TOWER:['무한의 탑'],BATTLE_SMASH:['파괴 작전'],OFFLINE:['방치 보상'],DISPATCH_START:['파견 보냄'],DISPATCH_COLLECT:['파견 보상'],PASS_DAILY:['패스 보상'],IAP_GRANT:['구매 지급'],
  TUTORIAL:['튜토리얼 보상'],LINK_REWARD:['연동 보상'],MIGRATION:['기록 연동'],SAVE_SYNC:['강화 · 구매'],STAMINA_BUY:['피로도 충전'],PET_GRANT:['펫 지급'],PART_BUY:['파츠 구매'],PART_UPGRADE:['파츠 강화'],GRADE_UP:['등급 올리기'],CRAFT:['제작'],
  SKILL_UP:['스킬 강화'],MODULE_BUY:['모듈 구매'],MODULE_UP:['모듈 강화'],RESEARCH:['연구'],CHAR_UNLOCK:['캐릭터 해금'],TRAIT:['특성'],SKIN:['외형'],PET_UP:['펫 강화']},
 admin:{'user.status':['유저 상태 변경','purple'],'audit.status':['감사 검토','purple'],'refund.update':['환불 요청 처리','orange'],'product.active':['상품 판매 상태','orange'],'error.update':['오류 처리','purple'],'bug.update':['제보 처리','purple'],
  'settings.alert':['알림 설정','gray'],'admin.set':['관리자 등록 · 권한','red'],'admin.password':['비밀번호 변경','gray'],'cron.daily':['하루 집계 완료','green'],'archive.download':['기록 파일 받음','gray']},
 result:{win:['클리어'],lose:['패배'],quit:['포기'],timeout:['시간 초과']},
 difficulty:{normal:['노말'],hard:['하드'],hell:['헬'],nightmare:['나이트메어']}
};
const label=(kind,key)=>LABELS[kind]?.[key]?.[0]??String(key??'');
