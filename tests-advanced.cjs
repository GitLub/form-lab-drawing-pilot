'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises'), os=require('node:os'), path=require('node:path');
const {File}=require('node:buffer');
const G=require('./geometry.js'), O=require('./object-geometry.js');
const A=require('./advanced-lessons.js'), L=require('./interactive-lessons.js'), N=require('./notebook.js');
let count=0, maxChordError=0;
function ok(value,message){assert.ok(value,message);count++;}
function same(a,b,message){assert.deepEqual(a,b,message);count++;}
const near=(a,b,t=1e-7)=>Math.abs(a-b)<t;
const midpoint=(a,b)=>a.map((n,i)=>(n+b[i])/2);
const models=['rotated-boxes','cylinder-plane','cylinder-box','crossed-cylinders','complex-assembly','final-construction'];

function inside([x,y,z],polygon,limits){
  const sides=polygon.every(([ax,az],i)=>{
    const [bx,bz]=polygon[(i+1)%polygon.length];
    return (bx-ax)*(z-az)-(bz-az)*(x-ax)>-1e-7;
  });
  return sides&&y>=limits[0]-1e-7&&y<=limits[1]+1e-7;
}
function surface([x,,z],poly){
  return poly.some(([ax,az],i)=>{
    const [bx,bz]=poly[(i+1)%poly.length];
    return Math.abs((bx-ax)*(z-az)-(bz-az)*(x-ax))<1e-7;
  });
}
function analyticPlane(p,m){
  const [x,y,z]=p;
  return near(x*x+z*z,m.r*m.r)&&near(y,m.off+m.a*x+m.b*z)&&y>=m.cap[0]&&y<=m.cap[1];
}
function verifyStrip(scene){
  const {target:{paths},meta:m}=scene;
  const top=(x,z)=>m.off+m.a*x+m.b*z;
  same(paths.length,12,'four lower edges, four upper edges, four joins');
  for(const [i,poly] of paths.entries())for(const p of poly){
    const [x,y,z]=p, upper=top(x,z);
    ok(x>=m.range[0]-1e-8&&x<=m.range[1]+1e-8&&x*x+z*z<=m.r*m.r+1e-8,'inside all radial and side constraints');
    ok(y>=m.lower-1e-8&&y<=upper+1e-8&&y>=m.overall[0]&&y<=m.overall[1],'inside both axial constraints');
    if([0,1,4,5].includes(i))ok(near(x*x+z*z,m.r*m.r),'samples on analytic cylinder');
    if([2,3,6,7].includes(i))ok(m.range.some(t=>near(t,x)),'straight chord on its clipping plane');
    if(i<4)ok(near(y,m.lower),'flat lower section');
    else if(i<8)ok(near(y,upper),'analytic upper plane');
  }
  for(const [p,q] of paths.slice(8))ok(near(p[0],q[0])&&near(p[2],q[2]),'vertical joins with consistent endpoints');
  ok(m.off-m.r*Math.hypot(m.a,m.b)>m.lower&&m.off+m.r*Math.hypot(m.a,m.b)<m.overall[1],
    'oblique section stays strictly between the vertical limits');
}
function validateScene(id,scene){
  const {target:{paths},meta:m}=scene;
  if(id==='rotated-boxes'){
    for(const p of paths.flat()){
      ok(inside(p,m.a,m.yA)&&inside(p,m.b,m.yB),'intersection vertex inside both rotated blocks');
      ok(surface(p,m.a)||surface(p,m.b),'intersection vertex on a source side');
      ok(near(p[1],Math.max(m.yA[0],m.yB[0]))||near(p[1],Math.min(m.yA[1],m.yB[1])),'exact common height');
    }
  }else if(id==='cylinder-plane'){
    for(const p of paths[0])ok(analyticPlane(p,m),'point satisfies both independent surface equations');
    const ys=paths[0].map(p=>p[1]);
    const extrema=m.r*Math.hypot(m.a,m.b);
    ok(Math.min(...ys)>=m.off-extrema-1e-8&&Math.max(...ys)<=m.off+extrema+1e-8,'height within analytic extrema');
    ok(Math.hypot(...G.sub(paths[0][0],paths[0].at(-1)))<1e-8,'closed loop');
  }else if(id==='cylinder-box'||id==='final-construction')verifyStrip(scene);
  else if(id==='crossed-cylinders'){
    for(const [i,section] of paths.entries())for(const [x,y,z] of section){
      ok(near(x*x+z*z,m.r*m.r)&&near(y*y+z*z,m.r*m.r),'point is on both perpendicular cylinders');
      ok(near(y,(i===0?-1:1)*x)&&Math.abs(x)<m.half&&Math.abs(y)<m.half,'correct plane branch, not cut by caps');
    }
    for(const x of [m.r,-m.r])ok(paths.every(p=>p.some(q=>near(q[0],0)&&near(q[1],0)&&near(q[2],x))),'two branches meet at each depth extreme');
  }else if(id==='complex-assembly'){
    const [base,left,right,deck]=scene.given;
    const levels=p=>p.paths.flat().map(v=>v[1]);
    for(const support of [left,right]){
      ok(near(Math.min(...levels(support)),Math.max(...levels(base))),'support contacts base');
      ok(near(Math.max(...levels(support)),Math.min(...levels(deck))),'support contacts deck');
    }
    ok(Math.max(...left.paths.flat().map(p=>p[0]))<Math.min(...right.paths.flat().map(p=>p[0])),'bridge gap remains empty');
    ok(Math.abs(m.center)+m.r<m.width&&m.r<m.depth,'whole drum footprint fits deck');
    ok(near(Math.min(...levels(scene.target)),Math.max(...levels(deck))), 'drum base contacts deck');
    ok(near(Math.max(...levels(scene.target)),m.top),'drum height is preserved');
  }
}

same(A.lessons.map(l=>l.visual.model),models);
const fragment=markup=>markup.match(/<g data-target="[^"]+">.*?<\/g>/)?.[0];
for(const id of models)for(const variant of [0,1]){
  const lesson=A.lessons.find(l=>l.visual.model===id), scene=A.scene(id,variant), c=L.create(lesson,variant);
  validateScene(id,scene);
  const [x,y,w,h]=c.frame;
  for(const q of [...c.given,c.target].flatMap(p=>p.paths.flat()))
    ok(q[0]>=x&&q[0]<=x+w&&q[1]>=y&&q[1]<=y+h,'diagram remains inside fixed drawing frame');
  const task=L.art(c,'task',{guides:false}),solved=L.art(c,'solution',{guides:false}),study=L.art(c,'observe',{guides:false});
  ok(fragment(solved)&&fragment(solved)===fragment(study),'identical target for observation and solution');
  ok(!fragment(task)&&!fragment(L.art(c,'observe',{stage:2})),'construction result omitted before final view');
  ok(!fragment(L.art(c,'task',{hint:3}))&&/data-hint-landmarks/.test(L.art(c,'task',{hint:3})),'only landmarks in the third hint');
  same((L.art(c,'task',{hint:3}).match(/<circle /g)||[]).length,2);
  if(['cylinder-plane','crossed-cylinders','cylinder-box','final-construction'].includes(id)){
    for(const [i,poly] of scene.target.paths.entries()){
      if(poly.length<3)continue;
      for(let j=1;j<poly.length;j++){
        const [x,,z]=midpoint(poly[j-1],poly[j]), r=scene.meta.r;
        const factor=r/Math.hypot(x,z), X=x*factor,Z=z*factor;
        const m=scene.meta;
        const Y=id==='crossed-cylinders'?(i===0?-X:X):id!=='cylinder-plane'&&i<4?m.lower:m.off+m.a*X+m.b*Z;
        const a=G.project([X,Y,Z],c.view), b=G.project(midpoint(poly[j-1],poly[j]),c.view);
        const error=Math.hypot(a[0]-b[0],a[1]-b[1]);
        maxChordError=Math.max(error,maxChordError);
        ok(error<=O.curveTolerance,'analytic section midpoint stays within projected tolerance');
      }
    }
  }
  for(const [yaw,pitch] of [[-75,-60],[75,40],[52,-12]]){
    const rotated=L.orbit(c,yaw,pitch);
    ok(L.art(rotated,'observe')!==study&&rotated.frame.every(Number.isFinite),'orbit has independent projected scene');
    same(L.art(L.create(lesson,variant),'task',{guides:false}),task);
  }
}

for(const model of Object.values(O.refinedModels))for(const part of model.parts){
  if(!part.facets)continue;
  ok(part.facets>O.FACETS,'adapted facet budget exceeds v0.5 where needed');
  const rad=part.curveRadius, R=part.curveBound, f=G.optics(O.view()).focal;
  const gain=Math.max(132,f*6/(6-R)**2);
  ok(gain*rad*(2*Math.PI/part.facets)**2/8<=O.curveTolerance+1e-8,'analytic projected interpolation error bound');
  for(const turn of [-75,-28,0,41,75])for(const pitch of [-60,0,40])for(const variant of [0,1]){
    const view={...O.view(variant),yaw:turn,pitch};
    for(const line of part.edges.filter(e=>e.chain==='lower')){
      const center=part.axis[0], m=midpoint(line.a,line.b);
      const v=G.sub(m,center), scale=Math.hypot(...G.sub(line.a,center))/Math.hypot(...v);
      const exact=v.map((n,i)=>n*scale+center[i]);
      const a=G.project(exact,view), b=G.project(m,view);
      const error=Math.hypot(a[0]-b[0],a[1]-b[1]);
      maxChordError=Math.max(maxChordError,error);
      ok(error<=O.curveTolerance,'sampled analytic circle-to-chord deviation below budget');
    }
  }
}

const mug=L.create(L.lookup.get('object-coffee-mug'),2), [cup,handle]=mug.model.parts;
same(handle.id,'curved-handle');
const caps=handle.faces.filter(f=>f.points.every(p=>near(p[0],f.points[0][0]))&&f.normal[0]<-.9);
same(caps.length,2,'two attachment caps');
for(const face of caps)for(const [x,y,z] of face.points){
  const outer=.69+.14*(y+1)/1.94, floor=-1+1.94*.16;
  const inner=.58+.13*(y-floor)/(.94-floor);
  const radius=Math.hypot(x,z);
  ok(radius>inner+.002&&radius<outer-.01,'attachment ends inside material, outside mug cavity');
}
const mugClues=L.art(mug,'task',{guides:false}),mugSolution=L.art(mug,'solution',{guides:false});
ok(!mugClues.includes('data-part="curved-handle"')&&mugSolution.includes('data-part="curved-handle"'),'curved handle omitted and restored');

async function files(){
  const cupStyle={width:4,dashed:false,points:[[200,160],[245,210],[320,235]]};
  const origin={schema:2,reviews:[{id:'object-coffee-mug',date:'2026-11-30',difficulties:[],note:'Previous local review'}],
    drawings:{'object-coffee-mug@1':[cupStyle]}};
  const old='formlab.v05.notebook';
  const entries=new Map([[old,JSON.stringify(origin)]]);
  const storage={getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
  const notebook=N.create(storage);
  same(notebook.get(),origin,'old notebook copied with original keys and points');
  ok(notebook.saveDrawing('object-coffee-mug@2',[cupStyle]),'third variation persists');
  ok(notebook.saveDrawing('advanced-cylinder-plane@1',[cupStyle]),'new study drawing persists');
  same(N.create(storage).drawing('advanced-cylinder-plane@1'),[cupStyle]);
  same(entries.get(old),JSON.stringify(origin));
  const directory=await fs.mkdtemp(path.join(os.tmpdir(),'formlab-v06-test-'));
  const fileName=path.join(directory,'primitive-drawing-notebook.json');
  try{
    for(const consent of [false,true]){
      const blob=N.backupBlob(notebook.encode(consent));
      same(blob.type,'application/json');
      await fs.writeFile(fileName,Buffer.from(await blob.arrayBuffer()));
      const bytes=await fs.readFile(fileName);
      const file=new File([bytes],path.basename(fileName),{type:'application/json'});
      const imported=await N.readBackupFile(file);
      same(imported.reviews,origin.reviews);
      same(Object.keys(imported.drawings).length,consent?3:0,'file includes drawings only with consent');
      if(consent){
        const restored=N.create({getItem:()=>null,setItem(){}});
        restored.import(imported,false);
        same(restored.drawing('object-coffee-mug@2'),[cupStyle]);
      }
    }
    await assert.rejects(N.readBackupFile(new File(['{broken'], 'bad.json')),/valid JSON/);count++;
    await assert.rejects(N.readBackupFile({size:N.maxSize*4+1,text(){throw Error('Must reject before reading');}}),/size limit/);count++;
  }finally {
    await fs.unlink(fileName).catch(error=>{if(error.code!=='ENOENT')throw error;});
    await fs.rmdir(directory);
  }
}
files().then(()=>{
  console.log('PASS Advanced Construction: '+count+' assertions; six lessons, 12 setups, geometric constraints and JSON files. Max sampled chord deviation '+maxChordError.toFixed(3)+' board units.');
}).catch(error=>{console.error(error);process.exitCode=1;});
