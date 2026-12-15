import {createReviewerVerifier,makeD1ApprovalStore} from './access-approval.mjs';

// Wire this only to the dedicated HTTP reviewer route, not to any agent-facing tool.
export function makeReviewerRoute(env){
 const reply=(status,body)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
 if(env.APPROVAL_REVIEW_ENABLED!=='true')return async()=>reply(503,{error:'review_disabled'});
 const origin=new URL(env.APPROVAL_REVIEW_ORIGIN);
 if(origin.protocol!=='https:'||origin.origin!==env.APPROVAL_REVIEW_ORIGIN)throw Error('Reviewer origin configuration required');
 const verify=createReviewerVerifier({issuer:env.APPROVAL_ACCESS_ISSUER,audience:env.APPROVAL_ACCESS_AUD,reviewerSubjects:JSON.parse(env.APPROVAL_REVIEWER_SUBJECTS)});
 const store=makeD1ApprovalStore(env.APPROVAL_DB,{reviewerTagSecret:env.APPROVAL_REVIEWER_TAG_SECRET});
 return async req=>{
  if(req.method!=='POST')return reply(405,{error:'method_not_allowed'});
  if(req.headers.get('origin')!==origin.origin||
     req.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return reply(403,{error:'not_allowed'});
  try {
   const body=await req.text();if(body.length>2048)return reply(413,{error:'too_large'});
   const x=JSON.parse(body);
   const ok=await store.decide({id:x.id,h:x.digest,decision:x.decision,token:req.headers.get('cf-access-jwt-assertion')},verify);
   return ok?reply(200,{recorded:true}):reply(403,{recorded:false});
  }catch{return reply(503,{error:'review_unavailable'});}
 };
}
