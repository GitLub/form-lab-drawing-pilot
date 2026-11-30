(function (root) {
'use strict';
const node=typeof module==='object'&&module.exports;
const G=node?require('./geometry.js'):root.FormGeometry;
const O=node?require('./object-geometry.js'):root.FormObjectGeometry;
const eps=1e-8;
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const signed=(a,b,p)=>cross(delta(b,a),delta(p,a));
const area=poly=>poly.reduce((sum,p,i)=>sum+cross(p,poly[(i+1)%poly.length]),0)*.5;
function footprint(x,z,width,length,turn){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
    const [u,,v]=G.rotate([a*width/2,0,b*length/2],{yaw:turn});
    return [u+x,v+z];
  });
}
function simplify(poly){
  const unique=poly.filter((p,i)=>Math.hypot(...delta(p,poly[(i+poly.length-1)%poly.length]))>eps);
  let current=unique;
  while(current.length>2){
    const next=current.filter((p,i)=>Math.abs(signed(current[(i+current.length-1)%current.length],p,current[(i+1)%current.length]))>eps);
    if(next.length===current.length)break;
    current=next;
  }
  return current;
}
// Upright blocks share a vertical direction. Their footprint intersection is
// clipped in XZ, then extended only through the overlap of the Y intervals.
function intersect(a,b,lowA,highA,lowB,highB){
  const bottom=Math.max(lowA,lowB),top=Math.min(highA,highB);
  if(top-bottom<=eps)return null;
  let poly=a;
  for(const [i,start] of b.entries()){
    if(!poly.length)return null;
    const end=b[(i+1)%b.length], out=[];
    for(const [j,p] of poly.entries()){
      const q=poly[(j+1)%poly.length], vp=signed(start,end,p),vq=signed(start,end,q);
      if(vp>=-eps)out.push(p);
      if((vp>=-eps)!==(vq>=-eps)){
        const t=Math.max(0,Math.min(1,vp/(vp-vq)));
        out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
      }
    }
    poly=out;
  }
  poly=simplify(poly);
  return poly.length>=3&&area(poly)>eps ? {poly,bottom,top,volume:area(poly)*(top-bottom)} : null;
}
function setup(variant=0){
  const a=footprint(-.35,-.24,2.8,1.43,0);
  const b=footprint(variant ? .43 : .36,variant ? -.24 : .24,2.42,1.5,variant ? -37 : 31);
  const yA=[-.80,.45], yB=variant?[-.44,.90]:[-.22,.84];
  return {a,b,yA,yB,intersection:intersect(a,b,...yA,...yB)};
}
const point=p=>p.slice(0,2).map(n=>Number(n.toFixed(3))).join(',');
function line([a,b],color,width,dash=''){
  return '<path d="M'+point(a)+'L'+point(b)+'" fill="none" stroke="'+color+
    '" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round"/>';
}
function diagram(variant=0){
  const {a,b,yA,yB,intersection}=setup(variant);
  const {poly,bottom,top}=intersection;
  const view={...O.view(1),yaw:variant?-28:33,pitch:26};
  const parts=[O.verticalPrism('a',a,...yA),O.verticalPrism('b',b,...yB)];
  const shared=O.verticalPrism('intersection',poly,bottom,top);
  const parents=parts.map((part,i)=>part.edges.map(e=>line([G.project(e.a,view),G.project(e.b,view)],
    i?'#634481':'#14635b',2.2,'4 5')).join('')).join('');
  const target=O.project({parts:[shared]},view).groups[0].runs;
  return {frame:[30,8,740,544],area:area(poly), volume:intersection.volume,
    art:parents+target.map(r=>line(r.points,'#8a4618',r.visible?3.6:2,r.visible?'':'5 5')).join('')};
}
const api={footprint,intersect,setup,diagram,area,signed};
root.FormAdvancedPreview=api;
if(node)module.exports=api;
})(globalThis);
