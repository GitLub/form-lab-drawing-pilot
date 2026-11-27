(function(root){
'use strict';
function dateKey(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function random(seed){let n=2166136261;for(const c of seed)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function plan(date,level='beginner'){
 const r=random(date+'|'+level),hard=level==='advanced',mid=level==='intermediate',span=hard?150:mid?95:50;
 return ['observe','complete','memory'].map((type,i)=>({type,shape:['cube','box','cylinder','cone','sphere'][Math.floor(r()*5)],yaw:Math.round((r()-.5)*span),pitch:Math.round(-15-r()*40),roll:hard?Math.round((r()-.5)*70):0,projection:'perspective',solid:false,hidden:true,fov:hard?65:40,seconds:i===0?60:90}));
}
function challenge(type,view){return {type,view:{...view,dimensions:view.dimensions?.slice()},phase:type==='memory'?'observe':'draw'};}
function transition(c,action){if(action==='hide'&&c.type==='memory'&&c.phase==='observe')return {...c,phase:'draw'};if(action==='reveal'&&c.phase==='draw')return {...c,phase:'solution'};return c;}
// Only drawing data allowed in the DOM. Memory answer and rotated target are withheld.
function visible(c){if(c.type==='memory'&&c.phase==='draw')return null;if(c.type==='rotation'&&c.phase!=='solution')return c.view;return c.type==='rotation'?{...c.view,yaw:c.view.yaw+45}:c.view;}
function history(raw){if(!Array.isArray(raw))return [];return raw.filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&['beginner','intermediate','advanced'].includes(x.level)).slice(-90).map(x=>({date:x.date,level:x.level}));}
function record(rows,date,level){return history([...rows.filter(x=>x.date!==date||x.level!==level),{date,level}]);}
const api={dateKey,random,plan,challenge,transition,visible,history,record};root.FormPractice=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
