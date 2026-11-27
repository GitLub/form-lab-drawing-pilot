/* Original FORM LAB geometry. No runtime dependencies. Coordinates: right-handed,
   camera (0,0,6), looking toward origin, image Y points down. */
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI,D=6,SCALE=132,EPS=1e-8;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/Math.hypot(...a));
function rotate(p,v,inverse=false){
 const angles=[v.pitch,v.yaw,v.roll].map(n=>(n||0)*PI/180);
 const turn=(q,axis,a)=>{const c=Math.cos(a),s=Math.sin(a);let [x,y,z]=q;return axis===0?[x,y*c-z*s,y*s+z*c]:axis===1?[x*c+z*s,y,-x*s+z*c]:[x*c-y*s,x*s+y*c,z];};
 let q=p.slice();for(const i of inverse?[2,1,0]:[0,1,2])q=turn(q,i,inverse?-angles[i]:angles[i]);return q;
}
const defaults={cube:[1.8,1.8,1.8],box:[2.7,1.5,1.15],cylinder:[1.7,2.2,1.7],cone:[2,2.25,2],sphere:[2.4,2.4,2.4]};
function dimensions(v){const base=defaults[v.shape]||defaults.cube;return base.map((n,i)=>{const x=Number(v.dimensions?.[i]??n);return Number.isFinite(x)?Math.max(.4,Math.min(3.6,x)):n;});}
function scales(v){const base=defaults[v.shape]||defaults.cube;return dimensions(v).map((n,i)=>n/base[i]);}
function optics(v){
 if(!v.dimensions&&v.fov===undefined)return {distance:D,focal:D*SCALE,scale:SCALE};
 const dims=dimensions(v),r=Math.hypot(...dims)/2,fov=Math.max(20,Math.min(100,Number(v.fov)||40)),tan=Math.tan(fov*PI/360);
 return {distance:Math.max(D,r+r/tan*1.28),focal:280/tan,scale:Math.min(SCALE,220/r)};
}
function camera(v){const o=optics(v),s=scales(v);return rotate(v.projection==='orthographic'?[0,0,1]:[0,0,o.distance],v,true).map((n,i)=>n/s[i]);}
function project(p,v){const o=optics(v),s=scales(v),q=rotate(p.map((n,i)=>n*s[i]),v),k=v.projection==='orthographic'?o.scale:o.focal/(o.distance-q[2]);return [400+q[0]*k,280-q[1]*k,q[2]];}
function facing(p,n,v){const c=camera(v);return dot(n,v.projection==='orthographic'?c:sub(c,p))>=-EPS;}
function sample(p,n){return {p,n:Array.isArray(n[0])?n:[n]};}
function circle(point,normal,count=192){return Array.from({length:count+1},(_,i)=>{const t=TAU*i/count;return sample(point(t),normal(t));});}
function scene(v){
 const features=[],faces=[],shape=v.shape||'cube';
 const feature=(id,samples,outline=false)=>features.push({id,samples,outline});
 const face=(points,normal)=>faces.push({points,normal});
 if(shape==='cube'||shape==='box'){
  const h=shape==='cube'?[.9,.9,.9]:[1.35,.75,.575];
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const b=(axis+1)%3,c=(axis+2)%3,n=[0,0,0];n[axis]=sign;
   face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,w])=>{const p=[0,0,0];p[axis]=sign*h[axis];p[b]=u*h[b];p[c]=w*h[c];return p;}),n);
  }
  for(let axis=0;axis<3;axis++)for(const s of [-1,1])for(const t of [-1,1]){
   const b=(axis+1)%3,c=(axis+2)%3,p=[0,0,0],q=[0,0,0],n1=[0,0,0],n2=[0,0,0];p[axis]=-h[axis];q[axis]=h[axis];p[b]=q[b]=s*h[b];p[c]=q[c]=t*h[c];n1[b]=s;n2[c]=t;
   feature(`edge-${axis}-${s}-${t}`,[sample(p,[n1,n2]),sample(q,[n1,n2])]);
  }
 }else if(shape==='cylinder'||shape==='cone'){
  const cone=shape==='cone',r=cone?1:.85,h=cone?2.25:2.2,y0=-h/2,y1=h/2,N=96;
  const ring=(a,y)=>[r*Math.cos(a),y,r*Math.sin(a)],side=a=>norm([Math.cos(a),cone?r/h:0,Math.sin(a)]);
  for(let i=0;i<N;i++){const a=TAU*i/N,b=TAU*(i+1)/N;face(cone?[ring(a,y0),ring(b,y0),[0,y1,0]]:[ring(a,y0),ring(b,y0),ring(b,y1),ring(a,y1)],side((a+b)/2));}
  face(Array.from({length:N},(_,i)=>ring(TAU*i/N,y0)),[0,-1,0]);
  if(!cone)face(Array.from({length:N},(_,i)=>ring(TAU*i/N,y1)),[0,1,0]);
  for(const y of cone?[y0]:[y0,y1]){const samples=circle(t=>ring(t,y),t=>[side(t),[0,y===y0?-1:1,0]]);for(let quarter=0;quarter<4;quarter++)feature(`rim-${y}-${quarter}`,samples.slice(quarter*48,quarter*48+49));}
  // Tangent generators solve the actual camera/surface tangency equation.
  const c=camera(v),rho=Math.hypot(c[0],c[2]),phi=Math.atan2(c[2],c[0]);
  const target=v.projection==='orthographic'?(cone?-(r/h)*c[1]:0):(cone?(r/h)*(h/2-c[1]):r);
  if(rho>EPS&&Math.abs(target/rho)<1){const delta=Math.acos(target/rho);for(const [i,a] of [phi-delta,phi+delta].entries())feature(`side-${i}`,[sample(ring(a,y0),side(a)),sample(cone?[0,y1,0]:ring(a,y1),side(a))],true);}
 }else if(shape==='sphere'){
  const r=1.2,N=64,M=32,point=(a,b)=>[r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)];
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=TAU*i/N,b=TAU*(i+1)/N,c=PI*j/M,d=PI*(j+1)/M;face([point(a,c),point(b,c),point(b,d),point(a,d)],norm(point((a+b)/2,(c+d)/2)));}
  for(let axis=0;axis<3;axis++)feature(`guide-${axis}`,circle(t=>{const p=[0,0,0];p[(axis+1)%3]=r*Math.cos(t);p[(axis+2)%3]=r*Math.sin(t);return p;},t=>{const n=[0,0,0];n[(axis+1)%3]=Math.cos(t);n[(axis+2)%3]=Math.sin(t);return n;}));
  const c=camera(v),u=norm(c),center=v.projection==='orthographic'?[0,0,0]:mul(c,r*r/dot(c,c)),radius=v.projection==='orthographic'?r:r*Math.sqrt(1-r*r/dot(c,c));
  const e=norm(cross(u,Math.abs(u[1])<.9?[0,1,0]:[1,0,0])),f=cross(u,e);
  feature('silhouette',circle(t=>add(center,add(mul(e,radius*Math.cos(t)),mul(f,radius*Math.sin(t)))),()=>u),true);
 }
 return {features,faces};
}
function segments(feature,v){
 const out=[];for(let i=1;i<feature.samples.length;i++){
  const a=feature.samples[i-1],b=feature.samples[i],mid=mul(add(a.p,b.p),.5);
  const visible=feature.outline||a.n.some((n,j)=>facing(mid,mul(add(n,b.n[j]),.5),v));
  out.push({a:project(a.p,v),b:project(b.p,v),visible});
 }return out;
}
function chooseMissing(v){const fs=scene(v).features.filter(f=>f.id!=='silhouette'&&segments(f,v).some(s=>s.visible));return fs.filter((_,i)=>i%2===0).map(f=>f.id);}
const fnum=n=>Number(n.toFixed(3));
function render(v,options={}){
 const model=scene(v),missing=new Set(options.missing||[]),paths=[];
 if(v.solid&&!missing.size){
  const light=norm([-.4,.8,1]);const visible=model.faces.filter(f=>facing(mul(f.points.reduce(add,[0,0,0]),1/f.points.length),f.normal,v));
  visible.sort((a,b)=>rotate(mul(a.points.reduce(add,[0,0,0]),1/a.points.length),v)[2]-rotate(mul(b.points.reduce(add,[0,0,0]),1/b.points.length),v)[2]);
  for(const face of visible){const n=norm(rotate(face.normal.map((n,i)=>n/scales(v)[i]),v)),gray=Math.round(184+57*Math.max(0,dot(n,light)));paths.push(`<polygon points="${face.points.map(p=>project(p,v).slice(0,2).map(fnum).join(',')).join(' ')}" fill="rgb(${gray},${gray},${gray})" stroke="rgb(${gray},${gray},${gray})" stroke-width=".65"/>`);}
 }
 for(const feature of model.features){
  const isMissing=missing.has(feature.id);if(isMissing&&!options.reveal)continue;
  let run=[],lastVisible=null;
  const flush=()=>{if(run.length<2)return;const hidden=lastVisible===false;if(hidden&&!v.hidden){run=[];return;}paths.push(`<path data-feature="${feature.id}" data-visible="${!hidden}" d="M${run.map(p=>p.slice(0,2).map(fnum).join(',')).join('L')}" fill="none" stroke="${hidden?'#686860':'#20201e'}" stroke-width="${isMissing?(hidden?2.7:3.3):1.65}"${hidden?' stroke-dasharray="5 6"':''} stroke-linejoin="round" stroke-linecap="round"/>`);run=[];};
  for(const s of segments(feature,v)){if(s.visible!==lastVisible){flush();run=[s.a];lastVisible=s.visible;}run.push(s.b);}flush();
 }
 return paths.join('');
}
const api={rotate,camera,project,facing,scene,segments,chooseMissing,render,dot,sub,norm,D,SCALE,dimensions,scales,optics,defaults};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.FormGeometry=api;
})(typeof globalThis!=='undefined'?globalThis:this);
