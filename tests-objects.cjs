'use strict';
const assert = require('node:assert/strict');
const G = require('./geometry.js'), O = require('./object-geometry.js'), L = require('./interactive-lessons.js');
const N = require('./notebook.js'), P = require('./interactive-pad.js');
const A = require('./advanced-preview.js');
let assertions=0, rayChecks=0;
function check(result,label){assert.ok(result,label);assertions++;}
function same(a,b,label){assert.deepEqual(a,b,label);assertions++;}
const near=(a,b)=>Math.abs(a-b)<1e-6;
const plus=(a,b)=>a.map((n,i)=>n+b[i]);
const mult=(a,k)=>a.map(n=>n*k);
const norm=v=>Math.hypot(...v);
const lerp=(a,b,t)=>plus(a,mult(G.sub(b,a),t));
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const expected=['Camera','Coffee Mug','Chair','House','Desk Lamp','Vehicle'];
same(L.lessons.filter(l=>l.level===6).map(l=>l.title),expected,'exact set and order of Object Drawing lessons');
same(L.levels.filter(l=>l.available).at(-1).number,7,'Level 7 implemented');
const square=O.box('block',[-1,-1,-1],[1,1,1]);
const front={...O.view(1),yaw:0,pitch:0};
const c=G.camera(front), face=square.faces.find(f=>f.normal[2]>.9);
const panes=[O.occluder(face,front,c)];
const runs=O.visibleRuns([-2,0,-2],[2,0,-2],panes);
same(runs.map(r=>r.visible),[true,false,true]);
check(near(runs[1].range[0],.25)&&near(runs[1].range[1],.75),'analytic partial occlusion at projected square bounds');
same(O.visibleRuns([-2,0,2],[2,0,2],panes),[{range:[0,1],visible:true}]);
same(O.visibleRuns([-2,0,1],[2,0,1],panes),[{range:[0,1],visible:true}],'coplanar segment stays visible');

// Independent convex intersection: use the original corners inside the
// other rectangle and every pairwise finite boundary-line intersection.
function verticesOfBoth(a,b){
  function inside(p,polygon){
    return polygon.every((q,i)=>{
      const r=polygon[(i+1)%polygon.length];
      return (r[0]-q[0])*(p[1]-q[1])-(r[1]-q[1])*(p[0]-q[0])>=-1e-7;
    });
  }
  const vertices=[...a.filter(p=>inside(p,b)),...b.filter(p=>inside(p,a))];
  for(const [i,u] of a.entries())for(const [j,v] of b.entries()){
    const d=G.sub(a[(i+1)%a.length],u), e=G.sub(b[(j+1)%b.length],v);
    const [dx,dy]=d, [ex,ey]=e, [vx,vy]=G.sub(v,u);
    const det=dy*ex-dx*ey;
    if(Math.abs(det)<1e-8)continue;
    const t=(vy*ex-vx*ey)/det, w=(dx*vy-dy*vx)/det;
    if(t>=-1e-8&&t<=1+1e-8&&w>=-1e-8&&w<=1+1e-8)vertices.push(plus(u,mult(d,t)));
  }
  return vertices;
}
for(let index=0;index<32;index++){
  const initial=index<2?A.setup(index):{
    a:A.footprint(0,0,2,2,0),b:A.footprint((index%6)*.24-.6,(index%4)*.19-.35,2.2,1.8,index*13),
    yA:[-.8,.4],yB:[-.25,.8]
  };
  const {a,b,yA,yB}=initial;
  const result=A.intersect(a,b,...yA,...yB);
  const independent=verticesOfBoth(a,b);
  check(result&&result.poly.length>=3,'nonzero common volume');
  for(const point of result.poly)check(independent.some(p=>norm(G.sub(p,point))<1e-6),'each clipped vertex is a real intersection or parent vertex');
  for(const point of independent)check(result.poly.some(p=>norm(G.sub(p,point))<1e-6),'no independent vertex lost');
  check(near(result.volume,A.intersect(b,a,...yB,...yA).volume),'volume is independent of clipping order');
  same([result.bottom,result.top],[Math.max(yA[0],yB[0]),Math.min(yA[1],yB[1])]);
  for(const face of O.verticalPrism('test',result.poly,result.bottom,result.top).faces)
    check(face.points.every(p=>Math.abs(G.dot(face.normal,G.sub(p,face.center)))<1e-7),'intersection mesh remains planar');
}
const a0=A.footprint(0,0,2,2,0), b0=A.footprint(0,0,2,2,45);
check(near(A.intersect(a0,b0,0,1,0,1).volume,8*Math.SQRT2-8),'independent exact centered square overlap');
same(A.intersect(a0,b0,0,1,1,2),null,'shared horizontal face has no volume');
same(A.intersect(a0,A.footprint(3,0,2,2,12),0,1,0,1),null,'horizontal disjoint case has no volume');
same(A.intersect(a0,A.footprint(2,0,2,2,0),0,1,0,1),null,'shared vertical face has no volume');
for(const i of [0,1])check(!/NaN|Infinity|undefined/.test(A.diagram(i).art),'valid preview markup');

// Independent double-sided, ray/triangle intersection. Polygon orientation is
// deliberately not used by the oracle, unlike the interval clipping renderer.
function rayCut(origin, direction, triangle, end){
  const [a,b,c]=triangle, e1=G.sub(b,a),e2=G.sub(c,a);
  const p=cross(direction,e2), det=G.dot(e1,p);
  if(Math.abs(det)<1e-11)return false;
  const s=G.sub(origin,a),u=G.dot(s,p)/det;
  if(u < -1e-9||u > 1+1e-9)return false;
  const q=cross(s,e1),v=G.dot(direction,q)/det;
  if(v < -1e-9||u+v > 1+1e-9)return false;
  const d=G.dot(e2,q)/det;
  return d>1e-7&&d<end-1e-7;
}
function triangulate(model){
  return model.parts.flatMap(part=>part.faces.flatMap(({points})=>
    points.slice(1,-1).map((p,i)=>[points[0],p,points[i+2]])));
}
function oracle(point,view,camera,triangles){
  const ortho=view.projection==='orthographic';
  const origin=ortho?plus(point,mult(camera,12)):camera;
  const direction=ortho?mult(camera,-1):G.sub(point,camera);
  return !triangles.some(t=>rayCut(origin,direction,t,ortho?12:1));
}
function visibleMap(html){
  return new Set([...html.matchAll(/data-part="([^"]+)" data-object-edge="([^"]+)" data-visible="true" d="([^"]+)"/g)]
    .map(m=>m.slice(1).join(':')));
}
const start=performance.now();
for(const item of L.lessons.filter(l=>l.level===6)){
  const original=L.create(item,0), model=original.model;
  for(const part of model.parts)for(const surface of part.faces){
    check(near(norm(surface.normal),1),part.id+' unit face normal');
    for(const p of surface.points)check(Math.abs(G.dot(surface.normal,G.sub(p,surface.center)))<1e-7,part.id+' planar face');
  }
  for(let variant=0;variant<item.variants;variant++){
    const scene=L.create(item,variant);
    const model=scene.model,triangles=triangulate(model);
    const options={guides:false};
    const orig=L.art(scene,'observe',options), task=L.art(scene,'task',options), done=L.art(scene,'solution',options);
    const observeLines=visibleMap(orig), taskLines=visibleMap(task), doneLines=visibleMap(done);
    same(observeLines,doneLines,'reference and solution share identical contour coordinates');
    check(taskLines.size>0&&taskLines.size<doneLines.size,item.title+' real partial reconstruction');
    for(const signature of doneLines)
      same(taskLines.has(signature),!model.omit.includes(signature.split(':')[0]),item.title+' given edges match exact solution');
    for(const id of model.omit)check([...doneLines].some(l=>l.startsWith(id+':')),item.title+' visible missing part '+id);
    const stage1=L.art(scene,'observe',{stage:1}), stage2=L.art(scene,'observe',{stage:2});
    check(visibleMap(stage1).size<visibleMap(stage2).size,'build adds new geometry without moving existing marks');
    check([...visibleMap(stage1)].every(x=>visibleMap(stage2).has(x)),'keeps primary contour coordinates');
    const hints=[1,2,3].map(hint=>L.art(scene,'task',{hint,guides:false}));
    same(hints.slice(0,2),[task,task]);
    same(visibleMap(hints[2]),taskLines,'last hint still withholds every omitted edge');
    same((hints[2].match(/<circle /g)||[]).length,2,'last hint adds only two landmarks');
    check(/data-visible="false"/.test(L.art(scene,'solution',{guides:true})),'occlusion classified in solution');
    for(const [yaw,pitch] of [[0,0],[-75,-60],[75,40],[-45,23]]){
      const orbit=L.orbit(scene,yaw,pitch);
      check(!/NaN|undefined|Infinity/.test(L.art(orbit,'observe')),'finite explored view');
      check(orbit.view!==scene.view&&orbit.view.yaw===yaw&&scene.view.yaw===O.view(variant===1?1:0).yaw,'orbit never mutates locked study');
      same(L.art(L.create(item,variant),'task',options),task);
    }
    const eye=G.camera(scene.view), [x,y,w,h]=scene.frame;
    const occluders=model.parts.flatMap(p=>p.faces).map(f=>O.occluder(f,scene.view,eye)).filter(Boolean);
    for(const part of model.parts){
      const candidates=part.edges.concat(part.silhouettes.map(s=>s.line));
      for(const line of candidates){
        const intervals=O.visibleRuns(line.a,line.b,occluders);
        const params=[.09,.28,.49,.72,.91];
        for(const t of params){
          const p=lerp(line.a,line.b,t), image=G.project(p,scene.view);
          check(image[0]>=x&&image[0]<=x+w&&image[1]>=y&&image[1]<=y+h,'candidate is inside exercise frame');
          const interval=intervals.find(s=>t>s.range[0]+1e-5&&t<s.range[1]-1e-5);
          if(interval){
            same(interval.visible,oracle(p,scene.view,eye,triangles),item.title+' analytic visibility agrees with ray/triangle oracle');
            rayChecks++;
          }
        }
      }
    }
  }
}
const mug=O.models['coffee-mug'].parts[0], lens=O.models.camera.parts.find(p=>p.id==='lens');
const d=(a,b)=>norm(G.sub(a,b));
const rimFaces=mug.faces.filter(f=>f.points.every(p=>near(p[1],.94)));
same(rimFaces.length,O.FACETS,'open mug has a ring of rim quads');
same(rimFaces.every(f=>f.points.some(p=>near(d(p,[0,.94,0]),.71))),true,'inner opening uses its own radius');
check(lens.faces.some(f=>f.points.length===O.FACETS&&f.points.every(p=>near(p[2],1.06))),'camera lens is inset inside the barrel');
const vehicle=O.models.vehicle.parts;
for(const id of ['front','rear']){
  const wheels=vehicle.filter(p=>p.id.startsWith(id+'-'));
  same(wheels.length,2);
  same(wheels[0].axis[0].slice(0,2),wheels[1].axis[0].slice(0,2),'wheels share X and Y coordinates');
}

const oldKey='formlab.v04.notebook', oldId='box-structure', newId='object-camera';
const oldStroke={width:4,dashed:true,points:[[345,234],[415,252]]};
const initial={schema:2,reviews:[{id:oldId,date:'2026-11-30',difficulties:[1],note:'Prior reflection'}],drawings:{[oldId+'@1']:[oldStroke]}};
const entries=new Map([[oldKey,JSON.stringify(initial)],['formlab.v02.history','legacy']]);
const storage={getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
const notebook=N.create(storage);
same(notebook.get(),initial,'migration keeps prior drawings and reviews');
const editor=P.editor(notebook.drawing(newId+'@1'),ink=>notebook.saveDrawing(newId+'@1',ink));
editor.commit([oldStroke]);
notebook.review({id:newId,date:'2026-11-30',difficulties:[],note:'Next attempt'});
same(N.create(storage).drawing(newId+'@1'),[oldStroke]);
same(notebook.drawing(newId+'@0'),[]);
same(N.decode(notebook.encode(true)).drawings,{[oldId+'@1']:[oldStroke],[newId+'@1']:[oldStroke]});
same(N.decode(notebook.encode(false)).drawings,{});
same(entries.get(oldKey),JSON.stringify(initial),'v0.4 source data still readable after rollback');
same(entries.get('formlab.v02.history'),'legacy');
notebook.reset();
same(N.create(storage).get(),N.empty());
same(entries.get(oldKey),JSON.stringify(initial),'confirmed v0.5 reset leaves v0.4 data intact');
console.log('PASS Object Drawing: '+assertions+' assertions, including '+rayChecks+' independent visibility comparisons. '+Math.round(performance.now()-start)+' ms total.');
