// Use jose on a server/Worker. This module is not a tool exposed to agents.
import {createRemoteJWKSet,jwtVerify} from 'jose';
export function createReviewerVerifier({issuer,audience,reviewerSubjects}){
 const u=new URL(issuer);
 if(u.protocol!=='https:'||!(/^[a-z0-9-]+\.cloudflareaccess\.com$/).test(u.hostname)||u.origin!==issuer||typeof audience!=='string'||!audience||!Array.isArray(reviewerSubjects)||!reviewerSubjects.length||reviewerSubjects.some(x=>typeof x!=='string'||!x))throw Error('Incomplete Access configuration');
 const keys=createRemoteJWKSet(new URL('/cdn-cgi/access/certs',issuer),{timeoutDuration:4000});
 return bindReviewerVerifier({issuer,audience,reviewerSubjects,keys});
}
export function bindReviewerVerifier({issuer,audience,reviewerSubjects,keys}){
 const reviewers=new Set(reviewerSubjects);
 return async token=>{
  if(typeof token!=='string'||token.length>8192)throw Error('Reviewer credential required');
  const {payload}=await jwtVerify(token,keys,{issuer,audience,algorithms:['RS256'],requiredClaims:['sub','exp','iat','iss','aud'],maxTokenAge:'15m',clockTolerance:0});
  if(!reviewers.has(payload.sub))throw Error('Reviewer not authorized');
  return payload.sub;
 };
}
const idCheck=v=>typeof v==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(v);
const hashCheck=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export function makeD1ApprovalStore(db,{reviewerTagSecret,clock=Date.now}={}){
 if(typeof reviewerTagSecret!=='string'||reviewerTagSecret.length<32)throw Error('Reviewer-tag key required');
 const tagKey=crypto.subtle.importKey('raw',new TextEncoder().encode(reviewerTagSecret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return {
  async create(id,h,expires){
   const now=clock();
   if(!idCheck(id)||!hashCheck(h)||!Number.isSafeInteger(expires)||expires<=now||expires-now>300000)throw Error('Invalid approval request');
   const x=await db.prepare("INSERT INTO mn_approval_v1(id,digest,expires,state,changed_at) VALUES(?,?,?,'HOLD',?) RETURNING id").bind(id,h,expires,now).all();
   return x.success===true&&x.results.length===1;
  },
  async decide({id,h,decision,token},verifyReviewer){
   if(!idCheck(id)||!hashCheck(h)||!['approve','refuse'].includes(decision))return false;
   let sub;try{sub=await verifyReviewer(token);}catch{return false;}
   if(typeof sub!=='string'||!sub)return false;
   const tag=await crypto.subtle.sign('HMAC',await tagKey,new TextEncoder().encode(sub));
   const hex=Array.from(new Uint8Array(tag),n=>n.toString(16).padStart(2,'0')).join('');
   const now=clock(),state=decision==='approve'?'APPROVED':'REFUSED';
   const x=await db.prepare("UPDATE mn_approval_v1 SET state=?,reviewer_tag=?,changed_at=? WHERE id=? AND digest=? AND state='HOLD' AND expires>? RETURNING id").bind(state,hex,now,id,h,now).all();
   return x.success===true&&x.results.length===1;
  },
  // Call only after checking authorization again. A false result never dispatches.
  async consume(id,h){
   if(!idCheck(id)||!hashCheck(h))return false;
   const now=clock();
   const x=await db.prepare("UPDATE mn_approval_v1 SET state='USED',changed_at=? WHERE id=? AND digest=? AND state='APPROVED' AND expires>? RETURNING id").bind(now,id,h,now).all();
   return x.success===true&&x.results.length===1;
  }
 };
}
