'use strict';
const assert=require('node:assert/strict'),G=require('./geometry.js');
const base={shape:'cube',yaw:32,pitch:-22,roll:0,projection:'perspective',hidden:true,solid:false};
let checks=0;const check=(ok,message)=>{assert.ok(ok,message);checks++;};const near=(a,b,eps=1e-7)=>Math.abs(a-b)<eps;
// Deterministic random stream makes a failure reproducible.
let seed=271828;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<100;i++){const p=[rand(),rand(),rand()],v={...base,yaw:rand()*360,pitch:rand()*360,roll:rand()*360},q=G.rotate(p,v),r=G.rotate(q,v,true);check(near(Math.hypot(...p),Math.hypot(...q)),'rotation preserves length');check(p.every((n,j)=>near(n,r[j])),'inverse rotation');}
const zero={...base,yaw:0,pitch:0,roll:0};check(near(G.project([1,0,2],zero)[0]-400,198),'perspective magnification d/(d-z)');check(near(G.project([1,0,-2],zero)[0]-400,99),'far points shrink');check(near(G.project([1,0,2],{...zero,projection:'orthographic'})[0],G.project([1,0,-2],{...zero,projection:'orthographic'})[0]),'orthographic depth invariance');
// Independent ray/implicit-solid intersection, not the normal-based renderer.
function roots(a,b,c){if(Math.abs(a)<1e-12)return Math.abs(b)<1e-12?[]:[-c/b];const d=b*b-4*a*c;if(d<0)return [];return [(-b-Math.sqrt(d))/(2*a),(-b+Math.sqrt(d))/(2*a)];}
function visibleRay(p,v){
 const cam=G.camera(v),o=v.projection==='orthographic'?p.map((n,i)=>n+cam[i]*12):cam,d=p.map((n,i)=>n-o[i]);let hits=[];
 const at=t=>o.map((n,i)=>n+d[i]*t),valid=t=>t>1e-7&&t<1-1e-8;
 if(v.shape==='cube'||v.shape==='box'){
  const h=v.shape==='cube'?[.9,.9,.9]:[1.35,.75,.575];for(let a=0;a<3;a++)for(const sign of [-1,1]){if(Math.abs(d[a])<1e-10)continue;const t=(sign*h[a]-o[a])/d[a],q=at(t);if(q.every((n,i)=>Math.abs(n)<=h[i]+1e-7))hits.push(t);}
 }else if(v.shape==='sphere')hits=roots(G.dot(d,d),2*G.dot(o,d),G.dot(o,o)-1.44);
 else{
  const cone=v.shape==='cone',r=cone?1:.85,h=cone?2.25:2.2,k=r/h;
  const rr=cone?roots(d[0]**2+d[2]**2-k*k*d[1]**2,2*(o[0]*d[0]+o[2]*d[2]+k*k*(h/2-o[1])*d[1]),o[0]**2+o[2]**2-k*k*(h/2-o[1])**2):roots(d[0]**2+d[2]**2,2*(o[0]*d[0]+o[2]*d[2]),o[0]**2+o[2]**2-r*r);
  hits=rr.filter(t=>Math.abs(at(t)[1])<=h/2+1e-7);
  for(const y of cone?[-h/2]:[-h/2,h/2]){if(Math.abs(d[1])<1e-10)continue;const t=(y-o[1])/d[1],q=at(t);if(q[0]**2+q[2]**2<=r*r+1e-7)hits.push(t);}
 }
 return !hits.some(valid);
}
let rayChecks=0;
for(const shape of ['cube','box','cylinder','cone','sphere'])for(const projection of ['perspective','orthographic'])for(let i=0;i<40;i++){
 const v={...base,shape,projection,yaw:rand()*360-180,pitch:rand()*360-180,roll:rand()*360-180};
 const model=G.scene(v),missing=G.chooseMissing(v);check(missing.length>0,'every shape has an exercise');check(missing.length<model.features.length,'exercise retains context');
 const html=G.render(v),hiddenOff=G.render({...v,hidden:false}),puzzle=G.render(v,{missing}),solution=G.render(v,{missing,reveal:true});check(!/NaN|Infinity/.test(html),'finite SVG');check(!hiddenOff.includes('data-visible="false"'),'hidden lines actually removed');check(solution.length>puzzle.length,'reveal restores omitted geometry');
 for(const f of model.features){for(let j=0;j<f.samples.length;j+=Math.max(1,Math.floor(f.samples.length/13))){const s=f.samples.length===2?{p:f.samples[0].p.map((n,k)=>(n+f.samples[1].p[k])/2),n:f.samples[0].n}:f.samples[j],q=G.project(s.p,v);check(q[0]>=100&&q[0]<=700&&q[1]>=0&&q[1]<=560,'projection stays in responsive frame');if(f.outline)continue;const visible=s.n.some(n=>G.facing(s.p,n,v));check(visible===visibleRay(s.p,v),`ray visibility ${shape}/${projection}/${f.id} ${JSON.stringify({v,p:s.p,n:s.n,normal:visible,ray:visibleRay(s.p,v)})}`);rayChecks++;}}
 // Tangent contours must project into a straight tangent line on cylinders/cones.
 for(const f of model.features.filter(f=>f.id.startsWith('side-'))){const s=f.samples[0],toCamera=projection==='orthographic'?G.camera(v):G.sub(G.camera(v),s.p);check(Math.abs(G.dot(s.n[0],toCamera))<1e-7,'analytical side tangency');}
 if(shape==='sphere'){
  const pts=model.features.find(f=>f.id==='silhouette').samples.map(s=>G.project(s.p,v)),radii=pts.map(p=>Math.hypot(p[0]-400,p[1]-280));check(Math.max(...radii)-Math.min(...radii)<1e-6,'sphere silhouette is a circle');
 }
}
const ortho={...base,projection:'orthographic'},a=G.project([-.9,-.9,-.9],ortho),b=G.project([.9,-.9,-.9],ortho),c=G.project([-.9,.9,.9],ortho),d=G.project([.9,.9,.9],ortho);check(Math.abs((b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]))<1e-7,'orthographic parallelism');
// Exercise revelation reconstructs exactly the original feature IDs, with added weight.
const view={...base,shape:'cube'},missing=G.chooseMissing(view),before=G.render(view),after=G.render(view,{missing,reveal:true});const ids=s=>[...s.matchAll(/data-feature="([^"]+)"/g)].map(m=>m[1]).sort();assert.deepEqual(ids(after),ids(before));checks++;
console.log(`PASS: ${checks} assertions; ${rayChecks} independent ray visibility comparisons; 400 deterministic random shape/projection views.`);
