import test from 'node:test';
import assert from 'node:assert/strict';
import { configured, validateApplication } from '../lib/application.mjs';
const good = {pet_id:'029b101e-9c41-45a6-96cf-4e4f1145a698',name:'Alex Example',email:'alex@example.org',phone:'',city:'Dallas',state:'TX',message:'Hello',consent:true};
test('valid application is normalized',()=>{assert.equal(validateApplication({...good,email:' ALEX@example.org '}).value.email,'alex@example.org')});
test('New York and non-US states rejected',()=>{assert.ok(validateApplication({...good,state:'NY'}).error); assert.ok(validateApplication({...good,state:'XX'}).error)});
test('consent and valid pet are required',()=>{assert.ok(validateApplication({...good,consent:false}).error);assert.ok(validateApplication({...good,pet_id:'fake'}).error)});
test('bad fields are rejected',()=>{assert.ok(validateApplication({...good,email:'bad'}).error);assert.ok(validateApplication({...good,name:' '.repeat(10)}).error);assert.ok(validateApplication({...good,message:'x'.repeat(2001)}).error)});
test('disabled unless every safety setting is configured',()=>{assert.equal(configured({}),false); const e={APPLICATIONS_ENABLED:'true', TURNSTILE_SECRET_KEY:'test',VITE_TURNSTILE_SITE_KEY:'test',SUPABASE_SERVICE_ROLE_KEY:'test',SUPABASE_URL:'https://example.org',APPLICATION_ALLOWED_HOSTNAME:'example.org',VITE_PRIVACY_POLICY_URL:'https://example.org/privacy'};assert.equal(configured(e),true);assert.equal(configured({...e,VITE_PRIVACY_POLICY_URL:'http://example.org/privacy'}),false);assert.equal(configured({...e,APPLICATIONS_ENABLED:'false'}),false)});
