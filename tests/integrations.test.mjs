import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import vapi from '../api/vapi-test.js';
import meta from '../api/meta-test.js';
const saved = {...process.env};
afterEach(()=>{process.env=saved;});
function response(){return {headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v},status(n){this.statusCode=n;return this},json(value){this.body=value;return this}}}
function vreq(authorization='Bearer '+ 's'.repeat(40)){return {method:'POST',headers:{authorization,'content-type':'application/json'},body:{message:{type:'tool-calls',toolCallList:[{id:'call-1',function:{name:'lookup_demo_pets'}},{id:'call-2',function:{name:'unknown'}}]}}}}
test('Vapi remains unavailable in production, even with a configured secret',async()=>{
 Object.assign(process.env,{VERCEL_ENV:'production',VAPI_TEST_ENABLED:'true',VAPI_TEST_SECRET:'s'.repeat(40)});const r=response();await vapi(vreq(),r);assert.equal(r.statusCode,503);
});
test('Vapi requires the configured bearer credential and returns matched fictional tool results',async()=>{
 Object.assign(process.env,{VERCEL_ENV:'preview',VAPI_TEST_ENABLED:'true',VAPI_TEST_SECRET:'s'.repeat(40)});
 const bad=response();await vapi(vreq('Bearer wrong'),bad);assert.equal(bad.statusCode,401);
 const good=response();await vapi(vreq(),good);assert.equal(good.statusCode,200);assert.equal(good.body.results[0].toolCallId,'call-1');assert.match(good.body.results[0].result,/fictional/i);assert.equal(good.body.results[1].error,'Unknown tool.');
});
test('Vapi rejects malformed and excessive tool calls',async()=>{
 Object.assign(process.env,{VERCEL_ENV:'preview',VAPI_TEST_ENABLED:'true',VAPI_TEST_SECRET:'s'.repeat(40)});
 const request=vreq();request.body.message.toolCallList=Array.from({length:6},(_,i)=>({id:String(i)}));const r=response();await vapi(request,r);assert.equal(r.statusCode,400);
});
test('Meta is disabled in production and requires origin and MFA auth before contacting Meta',async()=>{
 Object.assign(process.env,{VERCEL_ENV:'production',META_TEST_ENABLED:'true',TEST_ALLOWED_ORIGIN:'https://test.example',VITE_SUPABASE_URL:'https://example.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'key',META_TEST_ACCESS_TOKEN:'token',META_TEST_IG_ACCOUNT_ID:'123',META_TEST_API_VERSION:'v25.0'});
 let calls=0;const original=globalThis.fetch;globalThis.fetch=async()=>{calls++;throw Error('unexpected network')};
 try {
  let r=response();const req={method:'POST',headers:{origin:'https://test.example','content-type':'application/json'}};await meta(req,r);assert.equal(r.statusCode,503);
  process.env.VERCEL_ENV='preview';r=response();await meta({...req,headers:{...req.headers,origin:'https://other.example'}},r);assert.equal(r.statusCode,403);
  r=response();await meta(req,r);assert.equal(r.statusCode,401);assert.equal(calls,0);
 }finally{globalThis.fetch=original}
});

test('test transfer encodes only one test USDC on Base Sepolia',async()=>{
 const {testTransfer,TEST_USDC}=await import('../lib/test-payment.mjs');
 const {decodeFunctionData,erc20Abi}=await import('viem');
 const address='0x1111111111111111111111111111111111111111';
 const tx=testTransfer(address,'0x14a34');assert.equal(tx.to,TEST_USDC);assert.equal(tx.chainId,84532);assert.equal(tx.value,0n);
 const decoded=decodeFunctionData({abi:erc20Abi,data:tx.data});assert.equal(decoded.functionName,'transfer');assert.equal(decoded.args[0],address);assert.equal(decoded.args[1],1000000n);
 assert.throws(()=>testTransfer(address,'0x2105'));assert.throws(()=>testTransfer('0x0000000000000000000000000000000000000000','0x14a34'));
});

test('Meta validates signed claims and membership before an authenticated read-only request',async()=>{
 const {createMetaTestHandler}=await import('../api/meta-test.js');
 Object.assign(process.env,{VERCEL_ENV:'preview',META_TEST_ENABLED:'true',TEST_ALLOWED_ORIGIN:'https://test.example',VITE_SUPABASE_URL:'https://example.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'key',META_TEST_ACCESS_TOKEN:'secret-token',META_TEST_IG_ACCOUNT_ID:'123',META_TEST_API_VERSION:'v25.0'});
 let level='aal1',member=true,requests=0;
 const makeClient=()=>({auth:{getClaims:async()=>({data:{claims:{aal:level,sub:'admin-id'}},error:null})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:member?{user_id:'admin-id'}:null,error:null})})})})});
 const request=async(url,opts)=>{requests++;assert.equal(url,'https://graph.facebook.com/v25.0/123?fields=id,username');assert.equal(opts.headers.Authorization,'Bearer secret-token');assert.equal(opts.method,undefined);return {ok:true,json:async()=>({id:'123',username:'test_account'})}};
 const handler=createMetaTestHandler({makeClient,request});const req={method:'POST',headers:{origin:'https://test.example','content-type':'application/json',authorization:'Bearer verified-token'}};
 let r=response();await handler(req,r);assert.equal(r.statusCode,403);assert.equal(requests,0);
 level='aal2';member=false;r=response();await handler(req,r);assert.equal(r.statusCode,403);assert.equal(requests,0);
 member=true;r=response();await handler(req,r);assert.equal(r.statusCode,200);assert.equal(r.body.username,'test_account');assert.equal(requests,1);assert.equal(JSON.stringify(r.body).includes('secret-token'),false);
});
