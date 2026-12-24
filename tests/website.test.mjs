import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import bank from '../netlify/lib/bank.mjs';
import tutor from '../netlify/functions/tutor.mjs';
const base=new URL('../',import.meta.url);
test('question bank exactly covers 178 solved and 48 practice questions and PDF page bounds',()=>{
 assert.equal(bank.items.filter(q=>q.type==='lesson').length,178);
 assert.equal(bank.items.filter(q=>q.type==='practice').length,48);
 assert.equal(new Set(bank.items.map(q=>q.id)).size,bank.items.length);
 assert.equal(bank.subjects.length,7);
 for(const q of bank.items){assert(q.title);assert(q.blocks.length);assert(q.page>0&&q.page<=bank.documents.find(d=>d.id===q.file).pages)}
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(new URL('public/data/bank.js',base),'utf8'),ctx);
 assert.equal(JSON.stringify(ctx.window.STUDY_BANK),JSON.stringify(bank));
});
test('frontend renders all views and core event state with a minimal DOM harness',()=>{
 const elems=new Map(),listeners={},windowListeners={},storage=new Map();
 function el(s){if(!elems.has(s))elems.set(s,{innerHTML:'',textContent:'',hidden:false,value:'',dataset:{},setAttribute(){},addEventListener(){},classList:{remove(){},add(){}},showModal(){},close(){},getBoundingClientRect(){return {bottom:0}},scrollIntoView(){},focus(){}});return elems.get(s)}
 const fakeDoc={querySelector:el,querySelectorAll:()=>[],addEventListener:(n,f)=>listeners[n]=f,createElement:()=>el('created')};
 const ctx={console,window:{STUDY_BANK:bank,addEventListener:(n,f)=>windowListeners[n]=f,scrollTo(){}},document:fakeDoc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},sessionStorage:{getItem:()=>null,setItem(){}},location:{hash:'',protocol:'file:'},navigator:{},setTimeout:()=>1,clearTimeout(){},requestAnimationFrame:f=>f(),innerWidth:1280,innerHeight:900,confirm:()=>true,Date,Map,Set,JSON,URL,Blob,Event:class{},AbortSignal};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('public/app.js',base),'utf8'),ctx);
 assert.match(el('#main').innerHTML,/178/);assert.match(el('#main').innerHTML,/Data Science/);
 for(const route of ['study','practice','ai','pdf','progress','home']){ctx.location.hash='#'+route;windowListeners.hashchange();assert(el('#main').innerHTML.length>300,route)}
 const click=(action,value)=>listeners.click({target:{closest:()=>({dataset:{action,value}})}});
 click('subject','data-structure');ctx.location.hash='#study';windowListeners.hashchange();
 assert.match(el('#main').innerHTML,/OOP/);click('toggle-answer','');assert.match(el('#main').innerHTML,/Show answer/);
 click('toggle-answer','');click('status','known');assert.match(storage.get('mca-study-progress-v1'),/"status":"known"/);
 click('bookmark','dsa-Q1');assert.match(storage.get('mca-study-progress-v1'),/"bookmark":true/);
 click('filter','priority');assert.match(el('#main').innerHTML,/Important/);
 ctx.location.hash='#practice';windowListeners.hashchange();click('quiz-reveal','');assert.match(el('#main').innerHTML,/सही answer/);
});
test('server rejects unauthorized users and missing config before external Gemini calls',async()=>{
 const old=process.env.APP_ACCESS_CODE;process.env.APP_ACCESS_CODE='test-password-123456';
 const oldKey=process.env.GEMINI_API_KEY;delete process.env.GEMINI_API_KEY;
 let r=await tutor(new Request('https://test.example/',{method:'POST'}));assert.equal(r.status,401);
 r=await tutor(new Request('https://test.example/',{method:'POST',headers:{Authorization:'Bearer test-password-123456'}}));assert.equal(r.status,503);
 if(old===undefined)delete process.env.APP_ACCESS_CODE;else process.env.APP_ACCESS_CODE=old;
 if(oldKey!==undefined)process.env.GEMINI_API_KEY=oldKey;
});
test('Gemini request uses server-only credential, correct selected notes, and handles quota',async()=>{
 const prev=global.fetch;const old={...process.env};process.env.APP_ACCESS_CODE='test-password-123456';process.env.GEMINI_API_KEY='test-not-a-real-api-key';process.env.GEMINI_MODEL='gemini-3.1-flash-lite';
 const req=()=>new Request('https://test.example/',{method:'POST',headers:{Authorization:'Bearer test-password-123456','Content-Type':'application/json'},body:JSON.stringify({questionId:'dsa-Q1',history:[{role:'user',text:'Explain OOP'}]})});
 try{
 global.fetch=async(url,options)=>{assert.match(url,/generativelanguage.googleapis.com/);assert.equal(options.headers['x-goog-api-key'],'test-not-a-real-api-key');let b=JSON.parse(options.body);assert.match(JSON.stringify(b.systemInstruction),/Encapsulation/);assert.match(JSON.stringify(b.contents),/Explain OOP/);return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'आसान उत्तर'}]}}]}),{status:200})};
 let r=await tutor(req());assert.equal(r.status,200);assert.equal((await r.json()).answer,'आसान उत्तर');
 global.fetch=async()=>new Response('',{status:429});r=await tutor(req());assert.equal(r.status,429);
 }finally{global.fetch=prev;for(const k of ['APP_ACCESS_CODE','GEMINI_API_KEY','GEMINI_MODEL']){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
});
