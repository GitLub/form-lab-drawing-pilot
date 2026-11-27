/* Projective guides share the geometry engine's rotation and camera optics. */
(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./geometry.js'):root.FormGeometry;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function clip(line){
 const [a,b,c]=line,pts=[];
 if(Math.hypot(a,b)<1e-10)return [];
 for(const x of [20,780])if(Math.abs(b)>1e-10){const y=-(a*x+c)/b;if(y>=20&&y<=540)pts.push([x,y]);}
 for(const y of [20,540])if(Math.abs(a)>1e-10){const x=-(b*y+c)/a;if(x>=20&&x<=780)pts.push([x,y]);}
 const unique=pts.filter((p,i)=>!pts.slice(0,i).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6));return unique.length>=2?[unique[0],unique[unique.length-1]]:[];
}
function data(v){
 const o=G.optics(v),axes=[0,1,2].map(i=>{const d=[0,0,0];d[i]=1;const q=G.rotate(d,v),h=v.projection==='orthographic'?[q[0],-q[1],0]:[o.focal*q[0]-400*q[2],-o.focal*q[1]-280*q[2],-q[2]];
 const infinite=Math.abs(h[2])<1e-8,collapsed=infinite&&Math.hypot(h[0],h[1])<1e-8;
 return {axis:'XYZ'[i],h,infinite,collapsed,point:infinite?null:[h[0]/h[2],h[1]/h[2]]};});
 const horizonLine=cross(axes[0].h,axes[2].h),horizonInfinite=Math.hypot(horizonLine[0],horizonLine[1])<1e-7;
 const horizon=v.projection==='orthographic'?[]:clip(horizonLine);
 const axisLines=axes.map(a=>a.collapsed?[]:clip(cross([400,280,1],a.h)));
 const extensions=[];
 if(v.shape==='cube'||v.shape==='box')for(const f of G.scene(v).features){if(!G.segments(f,v).some(s=>s.visible))continue;const [a,b]=f.samples.map(s=>G.project(s.p,v));const seg=clip(cross([a[0],a[1],1],[b[0],b[1],1]));if(seg.length)extensions.push(seg);}
 return {axes,axisLines,horizon,horizonInfinite,horizonLine,extensions};
}
function render(v){const d=data(v),line=(p,cls)=>p.length?`<path class="${cls}" d="M${p[0].join(',')}L${p[1].join(',')}"/>`:'';
 return `<g fill="none" stroke="#777" stroke-width="1" stroke-dasharray="3 7">${d.axisLines.map(p=>line(p,'axis-guide')).join('')}${d.extensions.map(p=>line(p,'extension')).join('')}</g><g fill="none" stroke="#222" stroke-width="1.4" stroke-dasharray="12 7">${line(d.horizon,'horizon')}</g>`+d.axes.map(a=>a.point&&a.point[0]>=20&&a.point[0]<=780&&a.point[1]>=20&&a.point[1]<=540?`<g><circle cx="${a.point[0]}" cy="${a.point[1]}" r="5" fill="#fff" stroke="#111"/><text x="${a.point[0]+9}" y="${a.point[1]-9}" font-size="15">${a.axis}</text></g>`:'').join('');
}
const api={data,render,clip,cross};root.FormGuides=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
