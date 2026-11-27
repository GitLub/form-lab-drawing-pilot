'use strict';
const assert=require('node:assert/strict'),G=require('./geometry.js'),H=require('./guides.js'),P=require('./practice.js'),C=require('./content.js'),fs=require('node:fs'),vm=require('node:vm');
let count=0,views=0,rays=0,grazing=0;const ok=(x,m)=>{assert.ok(x,m);count++;},near=(a,b,e=1e-6)=>Math.abs(a-b)<e;
// The v0.1 independent implicit-solid oracle is kept verbatim. Rays are expressed
// in the unscaled object's coordinates, so diagonal scaling needs no new oracle.
const legacy=fs.readFileSync('tests.cjs','utf8');
const oracle={G,Math};vm.createContext(oracle);vm.runInContext(legacy.slice(legacy.indexOf('function roots'),legacy.indexOf('let rayChecks')),oracle);
const rand=P.random('v02-extremes'),base={yaw:32,pitch:-22,roll:0,projection:'perspective',hidden:true,solid:false};
for(const shape of Object.keys(G.defaults))for(const projection of ['perspective','orthographic'])for(const dims of [[.4,.4,.4],[3.6,3.6,3.6],[.4,3.6,.4],[3.6,.4,3.6]])for(const fov of [20,40,100])for(const axial of [true,false]){
 const v={...base,shape,projection,dimensions:dims,fov,yaw:axial?90:rand()*360-180,pitch:axial?0:rand()*360-180,roll:axial?0:rand()*360-180},model=G.scene(v);views++;
 const html=G.render(v),off=G.render({...v,hidden:false});ok(!/NaN|Infinity/.test(html),'finite extreme rendering');ok(!off.includes('data-visible="false"'),'hidden removal at scaled extremes');
 for(const feature of model.features){for(let i=0;i<feature.samples.length;i+=Math.max(1,Math.floor(feature.samples.length/7))){const s=feature.samples.length===2?{p:feature.samples[0].p.map((n,j)=>(n+feature.samples[1].p[j])/2),n:feature.samples[0].n}:feature.samples[i],q=G.project(s.p,v);ok(q.every(Number.isFinite)&&q[0]>=20&&q[0]<=780&&q[1]>=20&&q[1]<=540,'extreme framing');if(!feature.outline&&s.n.some(n=>Math.abs(G.dot(n,projection==='orthographic'?G.camera(v):G.sub(G.camera(v),s.p)))<1e-7)){grazing++;}else if(!feature.outline){ok(s.n.some(n=>G.facing(s.p,n,v))===oracle.visibleRay(s.p,v),'scaled implicit ray visibility '+JSON.stringify({v,id:feature.id,s,normal:s.n.some(n=>G.facing(s.p,n,v)),ray:oracle.visibleRay(s.p,v)}));rays++;}}}
 const guide=H.data(v);ok(!/NaN|Infinity/.test(H.render(v)),'finite guides');
 // Each box edge meets the corresponding homogeneous vanishing point, even
 // when it is far outside the frame or lies at infinity.
 if(['cube','box'].includes(shape))for(const feature of model.features){const axis=Number(feature.id.split('-')[1]),p=feature.samples.map(s=>G.project(s.p,v)),line=H.cross([p[0][0],p[0][1],1],[p[1][0],p[1][1],1]),h=guide.axes[axis].h,res=line.reduce((n,a,i)=>n+a*h[i],0);ok(Math.abs(res)<1e-7*Math.max(1,Math.hypot(...line)*Math.hypot(...h)),'edge/vanishing incidence');}
 if(projection==='perspective')for(const i of [0,2]){const h=guide.axes[i].h,l=guide.horizonLine;ok(Math.abs(l.reduce((n,a,j)=>n+a*h[j],0))<1e-7*Math.max(1,Math.hypot(...l)*Math.hypot(...h)),'support-plane vanishing line incidence');}
}
ok(H.data({...base,yaw:0,pitch:0,roll:0}).axes[0].infinite,'frontal X infinity');ok(H.data({...base,yaw:0,pitch:0,roll:0}).axes[1].infinite,'frontal Y infinity');
ok(H.data({...base,projection:'orthographic',yaw:0,pitch:0,roll:0}).axes[2].collapsed,'orthographic axial direction collapses');
ok(H.data({...base,yaw:0,pitch:90,roll:0}).horizonInfinite,'support plane parallel to image has vanishing line at infinity');
assert.deepEqual(G.dimensions({shape:'box',dimensions:[-1,100,NaN]}),[.4,3.6,1.15]);count++;
for(const level of ['beginner','intermediate','advanced']){
 const a=P.plan('2026-11-26',level);assert.deepEqual(a,P.plan('2026-11-26',level));count++;ok(JSON.stringify(a)!==JSON.stringify(P.plan('2026-11-27',level)),'date variation');ok(a.reduce((n,s)=>n+s.seconds,0)===240,'four minutes');ok(a.map(s=>s.type).join(',')==='observe,complete,memory','stable stages');
}
ok(JSON.stringify(P.plan('2026-11-26','beginner'))!==JSON.stringify(P.plan('2026-11-26','advanced')),'difficulty changes daily plan');
ok(P.dateKey(new Date(2026,0,2,0,1))==='2026-01-02','local midnight uses local calendar');ok(P.dateKey(new Date(2026,11,31,23,59))==='2026-12-31','year boundary local date');
for(const type of ['complete','rotation','memory']){let c=P.challenge(type,{...base,shape:'cube',dimensions:[1,1,1]});const original=JSON.stringify(c);if(type==='memory'){ok(P.transition(c,'reveal')===c,'cannot reveal while observing');c=P.transition(c,'hide');ok(P.visible(c)===null,'memory answer withheld');}else ok(P.visible(c).yaw===32,'target not exposed');const solved=P.transition(c,'reveal');ok(solved.phase==='solution','reveal transition');ok(P.transition(solved,'reveal')===solved,'idempotent reveal');if(type==='rotation')ok(P.visible(solved).yaw===77,'target exactly 45 Y');ok(original.includes('cube'),'snapshot has shape');}
let rows=P.record([], '2026-11-26','beginner');rows=P.record(rows,'2026-11-26','beginner');ok(rows.length===1,'no duplicate daily completion');rows=P.record(rows,'2026-11-26','advanced');ok(rows.length===2,'levels separately recorded');assert.deepEqual(P.history([{date:'2026-11-26',level:'beginner',email:'discard'},null,{date:'bad',level:'advanced'}]),[{date:'2026-11-26',level:'beginner'}]);count++;
ok(P.history(Array.from({length:120},()=>({date:'2026-11-26',level:'beginner'}))).length===90,'bounded history');
// Translation coverage includes all literal lookups plus original shape lessons.
const app=fs.readFileSync('app.js','utf8'),capture={};vm.createContext(capture);vm.runInContext(app.slice(app.indexOf('const words='),app.indexOf("let lang='pt'"))+';this.words=words;',capture);
assert.deepEqual(Object.keys(capture.words.pt).sort(),Object.keys(capture.words.en).sort());count++;
for(const k of [...app.matchAll(/\bt\('([^']+)'\)/g)].map(m=>m[1]))for(const lang of ['pt','en'])ok(capture.words[lang][k]!==undefined||C[lang][k]!==undefined,'translated literal '+k);
for(const lang of ['pt','en'])for(const shape of Object.keys(G.defaults))ok(C[lang].lessons[shape].length===3,'preserved pedagogical text');
console.log(`PASS v0.2: ${count} assertions; ${views} extreme views; ${rays} independent scaled ray comparisons; ${grazing} grazing/axial boundary samples checked for finite framing; projection/guide incidence, dimensions, daily dates, states, storage, PT/EN.`);
