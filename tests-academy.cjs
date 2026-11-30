'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),A=require('./academy.js'),G=require('./geometry.js'),H=require('./guides.js');
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;},near=(a,b)=>Math.abs(a-b)<1e-7;
ok(A.levels.length===7&&A.levels.filter(l=>l.available).length===3,'honest seven-level roadmap');
ok(A.lessons.length===12&&new Set(A.lessons.map(l=>l.id)).size===12,'twelve unique lessons');
for(const level of [1,2,3])ok(A.lessons.filter(l=>l.level===level).length===4,'four lessons per implemented level');
for(const lesson of A.lessons){ok(lesson.steps.length>=3&&lesson.checks.length>=3&&lesson.explanation.length>60,'complete teaching sequence');for(const state of [false,true])ok(!/NaN|Infinity|undefined/.test(A.diagram(lesson,state)),'finite task and visual guide '+lesson.id);ok(A.example(lesson).length>100,'study example '+lesson.id);}
// Independent pinhole projection for the translated one/two/three-point boxes.
for(const [id,finiteCount] of [['one-point',1],['two-point',2],['three-point',3]]){
 const lesson=A.lessons.find(l=>l.id===id),v=lesson.visual.view,d=A.boxData(lesson.visual),rad=Math.PI/180,y=v.yaw*rad,p=v.pitch*rad,f=280/Math.tan(v.fov*rad/2);
 ok(d.guides.axes.filter(a=>!a.infinite).length===finiteCount,'correct finite vanishing-point count '+id);
 for(const edge of d.edges){const line=H.cross([...edge.points[0].slice(0,2),1],[...edge.points[1].slice(0,2),1]),vp=d.guides.axes[edge.axis].h;ok(Math.abs(line.reduce((sum,n,i)=>sum+n*vp[i],0))<1e-7*Math.max(1,Math.hypot(...line)*Math.hypot(...vp)),'translated edge shares family VP');
  edge.world.forEach((point,i)=>{const [x0,y0,z0]=point,yp=Math.cos(p)*y0-Math.sin(p)*z0,zp=Math.sin(p)*y0+Math.cos(p)*z0,xr=Math.cos(y)*x0+Math.sin(y)*zp,zr=-Math.sin(y)*x0+Math.cos(y)*zp;ok(near(edge.points[i][0],400+xr*f/(6-zr))&&near(edge.points[i][1],280-yp*f/(6-zr)),'independent off-center projection');ok(edge.points[i][0]>20&&edge.points[i][0]<780&&edge.points[i][1]>20&&edge.points[i][1]<540,'box stays in exercise frame');});
 }
 if(id!=='three-point')ok(d.guides.horizon.every(q=>near(q[1],280)),'level horizon for untitled view');
 ok(A.axisLabels(lesson).length===3,'VP positions explained without clamping');
}
const first=A.lessons[0],ready={revealed:true,practiced:true,checks:[true,true,true]},empty={schema:1,completed:[]};
ok((A.diagram(first,false).match(/<circle /g)||[]).length===6,'line exercise has six actual visible endpoint markers');
for(const state of [{...ready,revealed:false},{...ready,practiced:false},{...ready,checks:[true,false,true]},{}])ok(A.complete(empty,first.id,state,'2026-11-30').completed.length===0,'cannot record before actual review confirmations');
let progress=A.complete(empty,first.id,ready,'2026-11-30');ok(progress.completed.length===1&&empty.completed.length===0,'completion without mutating source');
progress=A.complete(progress,first.id,ready,'2026-11-30');ok(progress.completed.length===1,'idempotent completion');
ok(A.complete(progress,'unknown',ready,'2026-11-30').completed.length===1,'unknown lesson cannot complete');
ok(A.complete(empty,first.id,ready,'2026-02-30').completed.length===0,'invalid calendar date rejected');
const dirty={schema:1,completed:[null,{id:first.id,date:'2026-11-30',email:'private',score:99},{id:'<script>',date:'2026-11-30'},{id:A.lessons[1].id,date:'2026-99-99'}],email:'private'};
ok(JSON.stringify(A.normalize(dirty))===JSON.stringify(progress),'only recognized ids and valid dates survive');
ok(A.summary(progress).next===A.lessons[1].id&&A.summary(progress,1).done===1,'recommended next study and per-level count');
const merged=A.merge(progress,A.complete(empty,A.lessons[1].id,ready,'2026-12-01'));ok(merged.completed.length===2,'import merges rather than overwriting');
for(const bad of ['{','[]','{"schema":2,"completed":[]}', 'x'.repeat(16385)]){assert.throws(()=>A.decode(bad));checks++;}
ok(A.decode(JSON.stringify(dirty)).completed.length===1,'safe import drops unrecognized fields');
const calls=[],values=new Map([['formlab.v02.history','unchanged']]),adapter={getItem:k=>{calls.push(k);return values.get(k)||null;},setItem:(k,v)=>{calls.push(k);values.set(k,v);}},store=A.createStore(adapter);store.save(progress);
ok(calls.every(k=>k===A.key)&&values.get('formlab.v02.history')==='unchanged','old browser history untouched');ok(A.createStore(adapter).get().completed.length===1,'persisted progress reloads');
const fallback=A.createStore({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});fallback.save(progress);ok(!fallback.persistent()&&fallback.get().completed.length===1,'storage unavailable retains in-memory progress');
// Pointer coordinate conversion, pointer isolation, undo, cancellation and limits.
let drawn=[],changes=0;const group={replaceChildren(){drawn=[];},appendChild(p){drawn.push(p);}};
const doc={createElementNS:()=>({attributes:{},setAttribute(k,v){this.attributes[k]=v;}})},context={document:doc};vm.createContext(context);vm.runInContext(fs.readFileSync('drawing-pad.js','utf8'),context);
const svg={querySelector:()=>group,getScreenCTM:()=>({inverse:()=>({})}),createSVGPoint:()=>({x:0,y:0,matrixTransform(){return {x:(this.x-100)*2,y:(this.y-50)*2};}}),setPointerCapture(){}};
const strokes=[],pad=context.FormDrawingPad.attach(svg,strokes,()=>changes++),event=(x,y,id=1)=>({clientX:x,clientY:y,pointerId:id,isPrimary:true,button:0,preventDefault(){}});
svg.onpointerdown(event(110,60));svg.onpointermove(event(150,100,2));ok(strokes[0].length===1,'other pointer cannot draw');svg.onpointerdown(event(130,80,2));ok(strokes.length===1,'second primary pointer cannot replace active stroke');svg.onpointermove(event(150,100));svg.onpointerup(event(150,100));ok(strokes[0][0][0]===20&&strokes[0][1][0]===100&&strokes[0][1][1]===100,'screen coordinates mapped through SVG transform');ok(drawn[0].attributes.d==='M20,20L100,100','finite stroke path');
pad.undo();ok(strokes.length===0&&drawn.length===0,'undo removes stroke');svg.onpointerdown(event(110,60));svg.onpointercancel(event(110,60));ok(strokes.length===0,'single-point cancelled stroke discarded');
svg.onpointerdown(event(0,0));svg.onpointermove(event(9999,9999));svg.onlostpointercapture(event(9999,9999));ok(strokes[0][0][0]===0&&strokes[0][1][0]===800&&strokes[0][1][1]===560,'pad clamps outside frame after capture');pad.clear();ok(strokes.length===0&&changes>=5,'clear and state notifications');pad.destroy();ok(svg.onpointerdown===null,'leaving a lesson removes pointer handlers');
const source=fs.readFileSync('app.js','utf8');ok(source.includes("range('dim'+i,key,.4,3.6,d[i],.05)")&&source.includes('n.toFixed(2)'),'dimension controls represent original 1.15 and 2.25 exactly');
console.log(`PASS Academy: ${checks} checks; 12 lesson visuals, translated-box projection and vanishing incidence, completion gates, import/privacy, local persistence and pointer drawing.`);
