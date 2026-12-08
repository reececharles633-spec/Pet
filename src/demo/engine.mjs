export const EXAMPLES = {
  taylor: { name:'Taylor Example', email:'taylor@example.invalid' },
  jordan: { name:'Jordan Example', email:'jordan@example.invalid' },
  alex: { name:'Alex Example', email:'alex@example.invalid' },
};
const seedPets = [
  {id:'sunny',name:'Sunny',species:'Dog',breed:'Golden retriever mix',age:'2 years',image:'/demo-sunny.jpg',status:'available',reservation:null},
  {id:'mochi',name:'Mochi',species:'Cat',breed:'Domestic shorthair',age:'1 year',image:'/demo-mochi.jpg',status:'available',reservation:null},
  {id:'biscuit',name:'Biscuit',species:'Dog',breed:'Terrier mix',age:'3 years',image:'/demo-biscuit.jpg',status:'available',reservation:null},
];
export function initialDemo() {return {version:1,pets:seedPets.map(p=>({...p})),applications:[],payments:[],calls:[],posts:[],events:[],error:''}}
const event = (state, action, text, category) => ({...state,error:'',events:[{id:action.id,at:action.at,text,category},...state.events].slice(0,80)});
const fail = (state,error) => ({...state,error});
export function demoReducer(state, action) {
 if(action.type==='RESET')return initialDemo();
 if(action.type==='CLEAR_ERROR')return {...state,error:''};
 const pet=state.pets.find(p=>p.id===action.petId);
 if(action.type==='APPLY'){
  const applicant=EXAMPLES[action.applicant];
  if(!pet||pet.status!=='available')return fail(state,'This fictional pet is no longer available in the demo.');
  if(!applicant)return fail(state,'Choose an example adopter.');
  if(action.state==='NY')return fail(state,'New York is excluded from this demonstration.');
  if(!['TX','CA','FL'].includes(action.state))return fail(state,'Choose a demo state.');
  const application={id:action.id,petId:pet.id,petName:pet.name,name:applicant.name,email:applicant.email,state:action.state,status:'new',payment:'unpaid',source:'Website',createdAt:action.at};
  return event({...state,applications:[application,...state.applications]},action,`A demo inquiry for ${pet.name} arrived.`, 'Inquiry');
 }
 if(action.type==='REVIEW'){
  const app=state.applications.find(a=>a.id===action.applicationId);
  if(!app||!['in_review','approved','declined'].includes(action.status))return fail(state,'Unable to update this demo inquiry.');
  if(app.payment==='paid')return fail(state,'Refund the simulated payment before changing this decision.');
  return event({...state,applications:state.applications.map(a=>a.id===app.id?{...a,status:action.status}:a)},action,`Demo inquiry for ${app.petName} marked ${action.status.replace('_',' ')}.`, 'Review');
 }
 if(action.type==='PAY'){
  const app=state.applications.find(a=>a.id===action.applicationId);
  const selected=state.pets.find(p=>p.id===app?.petId);
  if(!app||app.status!=='approved'||app.payment==='paid')return fail(state,'Only an approved, unpaid demo inquiry can proceed.');
  if(!selected||selected.status!=='available')return fail(state,'This fictional pet is not available for another demo reservation.');
  if(!['success','failure'].includes(action.outcome))return fail(state,'Choose a demo outcome.');
  const success=action.outcome==='success';
  const payment={id:action.id,applicationId:app.id,petName:app.petName,amount:75,status:success?'paid':'failed',createdAt:action.at};
  return event({...state, payments:[payment,...state.payments],applications:state.applications.map(a=>a.id===app.id?{...a,payment:success?'paid':'failed'}:a),pets:success?state.pets.map(p=>p.id===selected.id?{...p,status:'reserved',reservation:app.id}:p):state.pets},action,success?`Simulated payment received; ${app.petName} marked reserved in this demo.`:`Simulated payment failed; ${app.petName} remains available.`, 'Payment');
 }
 if(action.type==='REFUND'){
  const payment=state.payments.find(p=>p.id===action.paymentId);
  if(!payment||payment.status!=='paid')return fail(state,'Only a successful demo payment can be refunded.');
  return event({...state,payments:state.payments.map(p=>p.id===payment.id?{...p,status:'refunded'}:p),applications:state.applications.map(a=>a.id===payment.applicationId?{...a,payment:'refunded'}:a),pets:state.pets.map(p=>p.reservation===payment.applicationId?{...p,status:'available',reservation:null}:p)},action,`Simulated refund issued for ${payment.petName}; demo reservation released.`, 'Payment');
 }
 if(action.type==='CALL'){
  if(!pet||!EXAMPLES[action.applicant]||!['Soon','Within a month','Just exploring'].includes(action.timeframe))return fail(state,'Choose a demo pet, caller, and timeframe.');
  const call={id:action.id,petName:pet.name,name:EXAMPLES[action.applicant].name,email:EXAMPLES[action.applicant].email,timeframe:action.timeframe,answer:pet.status==='available'?'Available in this demo':'Not currently available in this demo',createdAt:action.at};
  return event({...state,calls:[call,...state.calls]},action,`Simulated call summary captured for ${pet.name}.`, 'Call');
 }
 if(action.type==='SCHEDULE'){
  if(!pet||pet.status!=='available')return fail(state,'Choose an available demo pet for a post.');
  if(!['Instagram','Facebook','TikTok','Threads'].includes(action.platform))return fail(state,'Choose a demo platform.');
  const post={id:action.id,petId:pet.id,petName:pet.name,platform:action.platform,status:'scheduled',text:`Meet ${pet.name}! This fictional ${pet.breed} is looking for a home. #AdoptDontShop`,createdAt:action.at};
  return event({...state,posts:[post,...state.posts]},action,`Demo ${action.platform} post for ${pet.name} added to the local queue.`, 'Social');
 }
 if(action.type==='PUBLISH'){
  const post=state.posts.find(p=>p.id===action.postId);if(!post||post.status!=='scheduled')return fail(state,'This demo post is not queued.');
  const current=state.pets.find(p=>p.id===post.petId);if(!current||current.status!=='available')return fail(state,'This pet is no longer available. Do not publish an outdated demo post.');
  return event({...state,posts:state.posts.map(p=>p.id===post.id?{...p,status:'published (simulated)'}:p)},action,`Demo ${post.platform} post marked published locally. Nothing was sent to a social network.`, 'Social');
 }
 return state;
}
