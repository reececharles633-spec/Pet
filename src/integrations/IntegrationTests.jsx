import React, { lazy, Suspense, useEffect, useState } from 'react';
import {supabase} from '../supabase';
const TestWallet=lazy(()=>import('./TestWallet'));
export default function IntegrationTests(){
 const [level,setLevel]=useState('loading'),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{let alive=true;supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({data,error})=>{if(alive)setLevel(!error&&data?.currentLevel==='aal2'?'ready':'locked')});return()=>{alive=false}},[]);
 async function metaCheck(){
  setBusy(true);setStatus('');
  try{const {data}=await supabase.auth.getSession();const response=await fetch('/api/meta-test',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${data.session?.access_token||''}`},body:'{}'});const body=await response.json();setStatus(response.ok?`${body.message} @${body.username}`:body.error||'Check failed.')}catch{setStatus('Account check unavailable.')}finally{setBusy(false)}
 }
 if(!__IS_VERCEL_PREVIEW__ || import.meta.env.VITE_TEST_INTEGRATIONS!=='true')return <p>Test integrations are disabled in this build.</p>;
 if(level==='loading')return <p>Checking MFA…</p>;
 if(level!=='ready')return <p>Verify administrator MFA in Inquiries, then reopen Operations.</p>;
 return <div className="admin-form"><h2>Provider integration tests</h2><p>Staging tests only. Use separate test accounts and fictional data. These checks do not activate the adoption workflow.</p><Suspense fallback={<p>Loading wallet test…</p>}><TestWallet/></Suspense><div className="admin-note"><strong>Vapi test assistant</strong><p>The staging-only <code>/api/vapi-test</code> endpoint can return fictional sample availability to an authenticated Vapi function tool. Configure a test assistant and webhook credential; it does not make calls or access real pets.</p></div><div className="admin-note"><strong>Meta read-only test</strong><p>Check a configured Instagram test account. This does not publish anything.</p><button className="outline-button" disabled={busy} onClick={metaCheck}>{busy?'Checking…':'Check Instagram account'}</button>{status&&<p role="status">{status}</p>}</div></div>;
}
