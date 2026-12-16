const paths = new Set(['/api/owasp']);
const hosts = new Set(['marketnow.site','www.marketnow.site']);
const base = {'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
export default {fetch(request) {
 const url = new URL(request.url);
 let status = 503;
 let body = {status:'unavailable', error:'OWASP_EVIDENCE_UNAVAILABLE', message:'MarketNow has no current verified OWASP compliance dataset for this endpoint. No compliance determination was made.'};
 const headers = {...base};
 if (!hosts.has(url.hostname) || !paths.has(url.pathname)) { status = 404; body = {error:'NOT_FOUND'}; }
 else if (request.method !== 'GET' && request.method !== 'HEAD') { status = 405; body = {error:'METHOD_NOT_ALLOWED'}; headers.allow = 'GET, HEAD'; }
 return new Response(request.method === 'HEAD' ? null : JSON.stringify(body), {status,headers});
}};
