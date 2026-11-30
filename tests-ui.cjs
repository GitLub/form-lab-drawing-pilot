'use strict';
// Event-handler integration tests in a minimal in-memory DOM host. This checks
// application logic, not browser rendering or accessibility (tested separately).
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let assertions=0;const ok=(x,m)=>{assert.ok(x,m);assertions++;};
function host(storageFails=false,seed=[]){
 const nodes=new Map(),data=new Map(seed),listeners={},intervals=[];let now=0;
 class Element{
  constructor(id,attrs=''){this.id=id;this._html='';this.children=[];this.textContent='';this.value=(attrs.match(/value="([^"]*)"/)||[])[1]||'';this.disabled=/\sdisabled(?:\s|>|$)/.test(attrs);this.checked=false;nodes.set(id,this);}
  set innerHTML(html){for(const id of this.children)nodes.delete(id);this.children=[];this._html=html;for(const m of html.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)){new Element(m[1],m[0]);this.children.push(m[1]);}}
  get innerHTML(){return this._html;}
  setAttribute(k,v){this[k]=v;}
  focus(){doc.activeElement=this;}
 }
 const doc={getElementById:id=>nodes.get(id)||null,documentElement:{},body:{toggleAttribute(){}},activeElement:null};
 for(const id of ['workspace','headline','eyebrow','intro','skip','footer','aboutTitle','aboutText','geometryNote','navigation','languageLabel','language','status'])new Element(id);
 const context={console,Math,Date,performance:{now:()=>now},document:doc,location:{hash:'#daily'},FormWarmup:require('./warmup.js'),FormGeometry:require('./geometry.js'),FormGuides:require('./guides.js'),FormPractice:require('./practice.js'),FormContent:require('./content.js'),setInterval:f=>intervals.push(f),setTimeout:()=>{},localStorage:{getItem:k=>{if(storageFails)throw Error('storage disabled');return data.get(k)||null;},setItem:(k,v)=>{if(storageFails)throw Error('storage disabled');data.set(k,v);}}};
 context.window=context;context.addEventListener=(name,fn)=>listeners[name]=fn;vm.createContext(context);vm.runInContext(fs.readFileSync('app.js','utf8'),context);
 const get=id=>nodes.get(id),click=id=>{const e=get(id);assert.ok(e,'control exists '+id);assert.ok(!e.disabled,'enabled '+id);e.onclick?.({currentTarget:e});},change=(id,value)=>get(id).onchange({target:{value}}),route=name=>{context.location.hash='#'+name;listeners.hashchange();},tick=ms=>{now+=ms;intervals.forEach(f=>f());};
 return {get,click,change,route,tick,data};
}
for(const fails of [false,true]){
 const h=host(fails);h.click('start');ok(h.get('level').disabled,'active difficulty locked');h.tick(1100);ok(h.get('timer').textContent==='0:59','monotonic countdown');h.click('pause');h.tick(5000);ok(h.get('timer').textContent==='0:59','paused time stable');h.change('language','en');ok(h.get('pause').textContent===''&&h.get('workspace').innerHTML.includes('Resume'),'language preserves pause');h.click('pause');h.tick(70000);ok(h.get('timer').textContent==='0:00','timer clamps to zero');ok(h.get('workspace').innerHTML.includes('dailyObserve')===false,'no raw translation keys');
 // This event-level check guards against the canNext scope regression.
 h.click('next');ok(h.get('next').disabled,'completion requires reveal');ok(h.get('revealDaily'),'complete stage');h.click('revealDaily');ok(!h.get('next').disabled,'revealed complete can advance');h.click('next');ok(h.get('hideDaily'),'memory starts visible');ok(h.get('next').disabled,'memory cannot finish before reveal');h.click('hideDaily');ok(!h.get('workspace').innerHTML.includes('<svg'),'memory solution absent from DOM host');h.change('language','pt');ok(!h.get('workspace').innerHTML.includes('<svg'),'translation cannot reveal memory');h.click('revealDaily');h.click('next');ok(h.get('start'),'completed returns to ready');ok(h.get('workspace').innerHTML.includes('Treino concluído'),'completion message');
 if(!fails){const records=JSON.parse(h.data.get('formlab.v02.history'));ok(records.length===1&&Object.keys(records[0]).sort().join(',')==='date,level','only date and level persist');}else ok(h.get('workspace').innerHTML.includes('temporário'),'storage failure stays usable');
 h.click('start');h.route('warm');h.tick(5000);h.route('daily');ok(h.get('workspace').innerHTML.includes('Continuar'),'leaving daily auto-pauses');h.click('cancel');ok(!h.get('timer'),'cancel removes timer');
 h.route('challenges');h.change('challengeType','memory');ok(h.get('hideMemory'),'new memory observes');h.tick(11000);ok(h.get('reveal')&&!h.get('workspace').innerHTML.includes('<svg'),'memory automatically hides');h.click('reveal');ok(h.get('workspace').innerHTML.includes('<svg'),'memory reveals only on request');h.click('newChallenge');ok(h.get('hideMemory'),'new challenge resets observation');
 h.change('challengeType','rotation');ok(h.get('workspace').innerHTML.includes('Referência inicial'),'rotation initially source only');h.click('reveal');ok(h.get('workspace').innerHTML.includes('Vista após +45°'),'rotation reveals target');
}
console.log(`PASS UI logic: ${assertions} assertions; daily timer, pause, translation, gated progression, cancel, storage fallback, memory DOM withholding and rotation.`);

// Legacy browser records must survive a visual rebrand without migration.
{
 const prior=JSON.stringify([{date:'2026-11-26',level:'advanced'}]);
 const h=host(false,[['formlab.v02.language','en'],['formlab.v02.history',prior]]);
 ok(h.get('language').value==='en','legacy language loads');
 ok(h.get('workspace').innerHTML.includes('2026-11-26'),'legacy completion remains visible');
 h.change('language','pt');
 ok(h.data.get('formlab.v02.history')===prior,'language change preserves legacy history bytes');
 ok(h.get('workspace').innerHTML.includes('Avançado'),'legacy difficulty translated');
 console.log('PASS rebrand compatibility: 4 legacy-storage assertions.');
}
