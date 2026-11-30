(function (root) {
'use strict';

const node = typeof module === 'object' && module.exports;
const G = node ? require('./geometry.js') : root.FormGeometry;
const EPS = 1e-8;
const FACETS = 24;
const curveTolerance = .16;
const add = (a,b)=>a.map((v,i)=>v+b[i]);
const mul = (a,s)=>a.map(v=>v*s);
const mix = (a,b,t)=>add(a,mul(G.sub(b,a),t));
const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mean = points=>mul(points.reduce(add,[0,0,0]),1/points.length);
const face = (points,outward)=>{
  let normal = G.norm(cross(G.sub(points[1],points[0]),G.sub(points[2],points[0])));
  if(G.dot(normal,outward)<0)normal=mul(normal,-1);
  return {points,normal,center:mean(points)};
};
const edge = (a,b,axis=null)=>({a,b,axis});
function planarPart(id,faces,main=false){
  const unique = new Map();
  for(const f of faces)for(const [i,a] of f.points.entries()){
    const b=f.points[(i+1)%f.points.length], key=[a.join(','),b.join(',')].sort().join('/');
    const direction=G.sub(b,a), axes=direction.flatMap((v,j)=>Math.abs(v)>EPS?[j]:[]);
    if(!unique.has(key))unique.set(key,{...edge(a,b,axes.length===1?axes[0]:null),neighbors:[]});
    unique.get(key).neighbors.push(f);
  }
  return {id,main,faces,edges:[...unique.values()],silhouettes:[]};
}
function box(id,low,high,main=false){
  const faces=G.scene({shape:'cube'}).faces.map(f=>face(
    f.points.map(p=>p.map((n,i)=>n<0?low[i]:high[i])),f.normal
  ));
  return planarPart(id,faces,main);
}
function prism(id,profile,back,front,main=false){
  const rear=profile.map(([x,y])=>[x,y,back]), fore=profile.map(([x,y])=>[x,y,front]);
  const center=mean([...rear,...fore]);
  const faces=[face(rear,[0,0,-1]),face(fore,[0,0,1])];
  for(const i of rear.keys()){
    const j=(i+1)%rear.length, points=[rear[i],rear[j],fore[j],fore[i]];
    faces.push(face(points,G.sub(mean(points),center)));
  }
  return planarPart(id,faces,main);
}
function verticalPrism(id,profile,bottom,top){
  const lo=profile.map(([x,z])=>[x,bottom,z]), hi=profile.map(([x,z])=>[x,top,z]);
  const center=mean([...lo,...hi]), sides=[];
  for(const i of profile.keys()){
    const j=(i+1)%profile.length, points=[lo[i],lo[j],hi[j],hi[i]];
    sides.push(face(points,G.sub(mean(points),center)));
  }
  return planarPart(id,[face(lo,[0,-1,0]),face(hi,[0,1,0]),...sides],true);
}
// A circular-looking part is an explicitly faceted solid. The rim, any
// open interior, and occluders use exactly the same polygonal surface.
function round(id,start,end,radii,{main=false,inner=null,facets=FACETS}={}){
  const axis=G.norm(G.sub(end,start));
  const u=G.norm(cross(Math.abs(axis[1])<.8?[0,1,0]:[1,0,0],axis));
  const v=cross(axis,u);
  const ring=(center,radius)=>Array.from({length:facets},(_,i)=>{
    const angle=2*Math.PI*i/facets;
    return add(center,add(mul(u,radius*Math.cos(angle)),mul(v,radius*Math.sin(angle))));
  });
  const a=ring(start,radii[0]), b=ring(end,radii[1]);
  const innerStart=inner?mix(start,end,inner.floor):null;
  const from=inner?ring(innerStart,inner.radii[0]):null, to=inner?ring(end,inner.radii[1]):null;
  const lowFace=face(a,mul(axis,-1)), floor=face(inner?from:b,axis);
  const faces=[lowFace,floor], edges=[], outer=[], interior=[], silhouettes=[];
  for(const i of a.keys()){
    const j=(i+1)%facets;
    const around=G.norm(G.sub(mix(a[i],a[j],.5),start));
    const wall=face([a[i],a[j],b[j],b[i]],around);
    outer.push(wall);
    const rim=inner?face([b[i],b[j],to[j],to[i]],axis):floor;
    if(inner)faces.push(rim);
    edges.push({...edge(a[i],a[j]),neighbors:[lowFace,wall],chain:'lower'},
      {...edge(b[i],b[j]),neighbors:[rim,wall],chain:'upper'});
    if(inner){
      const innerWall=face([from[i],from[j],to[j],to[i]],mul(around,-1));
      interior.push(innerWall);
      edges.push({...edge(to[i],to[j]),neighbors:[rim,innerWall],chain:'inner-rim'},
        {...edge(from[i],from[j]),neighbors:[floor,innerWall],chain:'inner-floor'});
    }
  }
  for(const i of a.keys()){
    const j=(i+facets-1)%facets;
    silhouettes.push({line:edge(a[i],b[i]),neighbors:[outer[j],outer[i]]});
    if(inner)silhouettes.push({line:edge(from[i],to[i]),neighbors:[interior[j],interior[i]]});
  }
  return {id,main,faces:faces.concat(outer,interior),edges,silhouettes,axis:[start,end],facets};
}
// The view camera is at least six world units away and uses a fixed FOV.
// Its Jacobian norm is bounded by f*D/(D-R)^2 for |p| <= R.
function curveSegments(arc,secondDerivativeBound,worldRadius,tolerance=curveTolerance){
  if(!(worldRadius<6&&secondDerivativeBound>0&&tolerance>0))throw Error('Invalid bounded curve');
  const focal=G.optics(view()).focal;
  const gain=Math.max(132,focal*6/(6-worldRadius)**2);
  return Math.max(4,Math.ceil(arc*Math.sqrt(gain*secondDerivativeBound/(8*tolerance))));
}
function refinedRound(id,start,end,radii,options={}){
  const radius=Math.max(...radii), bound=Math.max(Math.hypot(...start),Math.hypot(...end))+radius;
  const facets=Math.ceil(curveSegments(2*Math.PI,radius,bound)/4)*4;
  return {...round(id,start,end,radii,{...options,facets}),curveBound:bound,curveRadius:radius};
}
function curvedHandle(){
  const start=-Math.PI/2, span=Math.PI;
  const radii=[[.62,.63],[.47,.45]];
  const count=curveSegments(span,.70,1.58);
  const points=(front,r)=>Array.from({length:count+1},(_,i)=>{
    const a=start+span*i/count;
    return [.67+.055*Math.sin(a)+r[0]*Math.cos(a),.11+r[1]*Math.sin(a),front?.11:-.11];
  });
  const [ob,ib]=radii.map(r=>points(false,r)), [of,inf]=radii.map(r=>points(true,r));
  const faces=[], edges=[], outer=[], inner=[], silhouettes=[];
  for(let i=0;i<count;i++){
    const j=i+1;
    const toward=G.sub(mean([of[i],of[j]]),mean([inf[i],inf[j]]));
    const f=face([of[i],of[j],inf[j],inf[i]],[0,0,1]);
    const b=face([ob[i],ob[j],ib[j],ib[i]],[0,0,-1]);
    outer.push(face([ob[i],ob[j],of[j],of[i]],toward));
    inner.push(face([ib[i],ib[j],inf[j],inf[i]],mul(toward,-1)));
    faces.push(f,b,outer[i],inner[i]);
    [[of,f,outer[i],'outer-front'],[ob,b,outer[i],'outer-back'],[inf,f,inner[i],'inner-front'],[ib,b,inner[i],'inner-back']]
      .forEach(([ring,cap,wall,chain])=>edges.push({...edge(ring[i],ring[j]),neighbors:[cap,wall],chain}));
    if(i>0){
      silhouettes.push({line:edge(ob[i],of[i]),neighbors:[outer[i-1],outer[i]]},
        {line:edge(ib[i],inf[i]),neighbors:[inner[i-1],inner[i]]});
    }
  }
  for(const i of [0,count]){
    const cap=face([ob[i],of[i],inf[i],ib[i]],[-1,0,0]);
    faces.push(cap);
    for(let j=0;j<cap.points.length;j++)edges.push(edge(cap.points[j],cap.points[(j+1)%cap.points.length]));
  }
  return {id:'curved-handle',main:false,faces,edges,silhouettes,intervals:count};
}
function createModels(R){
  const B=box, P=prism;
  return {
  camera:{
    omit:['lens','shutter'],
    parts:[
      B('body',[-1.38,-.77,-.48],[1.38,.68,.48],true),
      B('grip',[.86,-.71,.48],[1.36,.59,.69]),
      B('finder',[-.49,.68,-.3],[.31,.99,.28]),
      B('shutter',[.71,.68,-.12],[1.08,.79,.19]),
      R('lens-mount',[-.24,-.06,.48],[-.24,-.06,.64],[.62,.62]),
      R('lens',[-.24,-.06,.64],[-.24,-.06,1.24],[.53,.53],{inner:{floor:.7,radii:[.42,.42]}})
    ]
  },
  'coffee-mug':{
    omit:['handle-top','handle-outer','handle-bottom'],
    parts:[
      R('cup',[0,-1.0,0],[0,.94,0],[.69,.83],{main:true,inner:{floor:.16,radii:[.58,.71]}}),
      P('handle-top',[[.70,.53],[1.13,.53],[1.32,.70],[.72,.70]],-.12,.12),
      P('handle-outer',[[1.13,.53],[1.13,-.30],[1.32,-.48],[1.32,.70]],-.12,.12),
      P('handle-bottom',[[.65,-.30],[1.13,-.30],[1.32,-.48],[.66,-.48]],-.12,.12)
    ]
  },
  chair:{
    omit:['rear-right','backrest'],
    parts:[
      B('seat',[-.92,-.03,-.85],[.92,.18,.72],true),
      B('front-left',[-.81,-1.28,.47],[-.58,-.03,.68]),
      B('front-right',[.58,-1.28,.47],[.81,-.03,.68]),
      B('rear-left',[-.81,-1.28,-.79],[-.58,1.47,-.57]),
      B('rear-right',[.58,-1.28,-.79],[.81,1.47,-.57]),
      B('backrest',[-.58,.87,-.79],[.58,1.47,-.57])
    ]
  },
  house:{
    omit:['roof','window'],
    parts:[
      B('walls',[-1.15,-1.02,-.85],[1.15,.47,.85],true),
      P('roof',[[-1.3,.47],[1.3,.47],[0,1.46]],-1.04,1.04),
      B('door',[-.32,-1.02,.85],[.16,-.06,.88]),
      B('window',[.48,-.17,.85],[.89,.22,.88]),
      B('chimney',[.60,.80,-.45],[.91,1.54,-.15])
    ]
  },
  'desk-lamp':{
    omit:['shade'],
    parts:[
      R('base',[-.49,-1.30,0],[-.49,-1.13,0],[.76,.76],{main:true}),
      B('upright',[-.57,-1.13,-.09],[-.41,.53,.09],true),
      P('arm',[[-.56,.36],[.39,1.19],[.51,1.07],[-.45,.25]],-.09,.09),
      R('shade',[.43,1.12,0],[.80,.43,.13],[.24,.58],{inner:{floor:.30,radii:[.24,.52]}})
    ]
  },
  vehicle:{
    omit:['cabin','front-near'],
    parts:[
      B('body',[-1.69,-.34,-.61],[1.66,.25,.61],true),
      P('cabin',[[-1.04,.25],[.94,.25],[.43,.91],[-.69,.91]],-.50,.50),
      R('front-near',[1.00,-.32,.48],[1.00,-.32,.79],[.40,.40]),
      R('rear-near',[-1.04,-.32,.48],[-1.04,-.32,.79],[.40,.40]),
      R('front-far',[1.00,-.32,-.79],[1.00,-.32,-.48],[.40,.40]),
      R('rear-far',[-1.04,-.32,-.79],[-1.04,-.32,-.48],[.40,.40]),
      B('bumper',[1.66,-.27,-.60],[1.75,-.12,.60])
    ]
  }
  };
}
const models=createModels(round);
const refinedModels=createModels(refinedRound);
refinedModels['coffee-mug-curved']={omit:['curved-handle'],parts:[refinedModels['coffee-mug'].parts[0],curvedHandle()]};

function view(variant=0){
  return {shape:'cube',projection:variant?'orthographic':'perspective',yaw:variant?-34:32,pitch:variant?17:24,roll:0,fov:43};
}
function signedPlane(n,point) {
  const offset=-G.dot(n,point);
  return p=>G.dot(n,p)+offset;
}
function occluder(surface,viewpoint,camera){
  const {normal,points,center}=surface;
  const perspective=viewpoint.projection==='perspective';
  if(G.dot(normal,perspective?G.sub(camera,center):camera)<=EPS)return null;
  const planes=points.map((a,i)=>{
    const b=points[(i+1)%points.length];
    const n=G.norm(perspective?cross(G.sub(a,camera),G.sub(b,camera)):cross(G.sub(b,a),camera));
    const origin=perspective?camera:a;
    const signed=signedPlane(n,origin);
    return signed(center)<0?p=>-signed(p):signed;
  });
  const depth=signedPlane(normal,points[0]);
  return [p=>-depth(p)-EPS,...planes];
}
function clipInterval(planes,a,b){
  let low=0, high=1;
  for(const evaluate of planes){
    const first=evaluate(a), last=evaluate(b), change=last-first;
    if(Math.abs(change)<EPS){if(first<0)return null;continue;}
    const crossing=-first/change;
    if(change>0)low=Math.max(low,crossing);
    else high=Math.min(high,crossing);
    if(high-low<EPS)return null;
  }
  return [low,high];
}
function screenBounds(points){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const [x,y] of points){
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
  }
  return [x0,y0,x1,y1];
}
const intersects=(a,b)=>a[2]+EPS>=b[0]&&a[0]-EPS<=b[2]&&a[3]+EPS>=b[1]&&a[1]-EPS<=b[3];
function visibleRuns(a,b,occluders,bounds) {
  const hits=[];
  for(const planes of occluders){
    if(bounds&&planes.bounds&&!intersects(bounds,planes.bounds))continue;
    const hit=clipInterval(planes,a,b);
    if(hit)hits.push(hit);
  }
  hits.sort((a,b)=>a[0]-b[0]);
  const runs=[];
  let next=0;
  for(const [low,high] of hits){
    if(low>next+EPS)runs.push({range:[next,low],visible:true});
    if(high>next){
      const end=runs[runs.length-1];
      if(end&&!end.visible)end.range[1]=high;
      else runs.push({range:[Math.max(low,next),high],visible:false});
      next=high;
    }
  }
  if(next<1-EPS)runs.push({range:[next,1],visible:true});
  return runs;
}
function project(model,viewpoint){
  const camera=G.camera(viewpoint);
  const projected=new Map();
  function projectPoint(p){
    if(!projected.has(p))projected.set(p,G.project(p,viewpoint));
    return projected.get(p);
  }
  const orthographic=viewpoint.projection==='orthographic';
  const facing=f=>G.dot(f.normal,orthographic?camera:G.sub(camera,f.center))>=-EPS;
  const occluders=[];
  for(const part of model.parts)for(const f of part.faces){
    const planes=occluder(f,viewpoint,camera);
    if(planes){planes.bounds=screenBounds(f.points.map(projectPoint));occluders.push(planes);}
  }
  const points=[], groups=[];
  for(const part of model.parts){
    for(const f of part.faces)points.push(...f.points.map(projectPoint));
    const silhouette=part.silhouettes.filter(({neighbors:[a,b]})=>facing(a)!==facing(b)).map(s=>({...s.line,contour:true}));
    const lines=part.edges.concat(silhouette);
    const runs=lines.flatMap((line,index)=>{
      const first=projectPoint(line.a),last=projectPoint(line.b);
      const bounds=screenBounds([first,last]);
      const contour=line.contour||line.neighbors?.length===2&&facing(line.neighbors[0])!==facing(line.neighbors[1]);
      return visibleRuns(line.a,line.b,occluders,bounds).map(({range,visible})=>({
        feature:part.id+'-'+index,axis:line.axis,chain:line.chain,contour:!!contour,visible,range,
        points:range.map(t=>t===0?first:t===1?last:G.project(mix(line.a,line.b,t),viewpoint))
      }));
    });
    const axis=part.axis?.map(projectPoint);
    groups.push({id:part.id,main:part.main,runs,axis});
  }
  return {groups,points};
}
const projectionPoints=(model,viewpoint)=>model.parts.flatMap(p=>p.faces.flatMap(f=>f.points.map(q=>G.project(q,viewpoint))));
const api={models,refinedModels,view,project,projectionPoints,box,prism,verticalPrism,round,refinedRound,curveSegments,curveTolerance,occluder,clipInterval,visibleRuns,FACETS};
root.FormObjectGeometry=api;
if(node)module.exports=api;
})(globalThis);
