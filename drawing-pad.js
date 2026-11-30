(function(root){
'use strict';
const NS='http://www.w3.org/2000/svg';
function attach(svg,strokes,onChange){let active=null,activePath=null,id=null;const group=svg.querySelector('[data-strokes]');
 const point=e=>{const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());return [Math.max(0,Math.min(800,q.x)),Math.max(0,Math.min(560,q.y))];};
 const update=(p,stroke)=>p.setAttribute('d','M'+stroke.map(x=>x.map(n=>Number(n.toFixed(2))).join(',')).join('L'));
 const draw=()=>{group.replaceChildren();for(const stroke of strokes){const p=document.createElementNS(NS,'path');update(p,stroke);group.appendChild(p);}};
 const finish=e=>{if(!active||e&&e.pointerId!==id)return;if(active.length<2){strokes.pop();draw();}active=null;activePath=null;id=null;onChange(strokes);};
 svg.onpointerdown=e=>{if(active||e.isPrimary===false||e.button!==0||strokes.length>=150)return;const p=point(e);if(!p)return;e.preventDefault();active=[p];strokes.push(active);activePath=document.createElementNS(NS,'path');update(activePath,active);group.appendChild(activePath);id=e.pointerId;svg.setPointerCapture(id);};
 svg.onpointermove=e=>{if(!active||e.pointerId!==id||active.length>=1500)return;const p=point(e);if(!p)return;const last=active[active.length-1];if(Math.hypot(p[0]-last[0],p[1]-last[1])<1)return;active.push(p);update(activePath,active);};
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=finish;draw();
 return {undo(){finish();strokes.pop();draw();onChange(strokes);},clear(){finish();strokes.length=0;draw();onChange(strokes);},destroy(){finish();svg.onpointerdown=svg.onpointermove=svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=null;}};
}
root.FormDrawingPad={attach};
})(globalThis);
