(function (root) {
'use strict';

const node = typeof module === 'object' && module.exports;
const N = node ? require('./notebook.js') : root.FormNotebook;
const ns = 'http://www.w3.org/2000/svg';
const length = strokes=>strokes.reduce((sum,s)=>sum+s.points.length,0);
const distance = (p,a,b)=>{
  const dx=b[0]-a[0], dy=b[1]-a[1];
  const t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
};
function touches(stroke,point) {
  const {points,width}=stroke;
  return points.some((p,i)=>distance(point,points[i-1]||p,p)<11+width/2);
}
function path(stroke) {
  const {points}=stroke;
  return 'M'+points.map(p=>p.join(',')).join('L')+(points.length===1?'l0.01,0':'');
}
function draw(group,strokes) {
  group.replaceChildren(...strokes.map(stroke=>element(stroke)));
}
function element(stroke) {
  const p=document.createElementNS(ns,'path');
  p.setAttribute('d',path(stroke));
  p.setAttribute('stroke-width',stroke.width);
  if(stroke.dashed)p.setAttribute('stroke-dasharray','10 7');
  return p;
}

function editor(initial, onSave) {
  let current=initial;
  const back=[], forward=[];
  function replace(next) {onSave(next);current=next;}
  return {
    get:()=>current,
    canUndo:()=>back.length>0,canRedo:()=>forward.length>0,
    commit(next) {
      if(next===current)return false;
      const previous=current;
      replace(next);
      back.push(previous);
      if(back.length>24)back.shift();
      forward.length=0;
      return true;
    },
    undo() {
      if(!back.length)return false;
      const previous=current;
      replace(back[back.length-1]);
      back.pop();forward.push(previous);
      return true;
    },
    redo() {
      if(!forward.length)return false;
      const previous=current;
      replace(forward[forward.length-1]);
      forward.pop();back.push(previous);
      return true;
    }
  };
}
function attach(svg,frame,model,settings,onUpdate,onError) {
  const group=svg.querySelector('[data-ink]');
  let gesture=null;
  function point(event,clamp) {
    const matrix=svg.getScreenCTM();
    if(!matrix)return null;
    const p=svg.createSVGPoint();
    p.x=event.clientX;p.y=event.clientY;
    const q=p.matrixTransform(matrix.inverse());
    const [x,y,w,h]=frame;
    if(!clamp&&(q.x<x||q.x>x+w||q.y<y||q.y>y+h))return null;
    return [Math.min(800,Math.max(0,Math.round(Math.max(x,Math.min(x+w,q.x))*10)/10)),
      Math.min(560,Math.max(0,Math.round(Math.max(y,Math.min(y+h,q.y))*10)/10))];
  }
  function erase(p) {
    const remaining=gesture.next.filter(stroke=>!touches(stroke,p));
    if(remaining.length!==gesture.next.length){gesture.next=remaining;draw(group,remaining);}
  }
  function move(event) {
    if(!gesture||gesture.id!==event.pointerId)return;
    const p=point(event,true);
    if(!p)return;
    if(gesture.eraser){
      const a=gesture.last;
      const hops=Math.max(1,Math.ceil(Math.hypot(a[0]-p[0],a[1]-p[1])/8));
      for(let step=1;step<=hops;step++)erase(a.map((n,i)=>n+(p[i]-n)*step/hops));
      gesture.last=p;
      return;
    }
    const list=gesture.stroke.points, last=list[list.length-1];
    if(list.length>=gesture.limit||Math.hypot(last[0]-p[0],last[1]-p[1])<.7)return;
    list.push(p);
    gesture.element.setAttribute('d',path(gesture.stroke));
  }
  function finish(event, cancel=false) {
    if(!gesture||(event&&event.pointerId!==gesture.id))return;
    if(event?.type==='pointerup')move(event);
    const previous=gesture;
    gesture=null;
    if(!cancel){
      try {model.commit(previous.eraser?previous.next:model.get().concat(previous.stroke));}
      catch(error){onError(error.message);}
    }
    draw(group,model.get());
    onUpdate();
  }
  svg.onpointerdown=event=>{
    if(gesture||event.isPrimary===false||event.button!==0)return;
    const p=point(event,false);
    if(!p)return;
    const config=settings(), strokes=model.get();
    const limit=Math.min(N.maxStrokePoints,N.maxPoints-length(strokes));
    if(!config.eraser&&(strokes.length>=N.maxStrokes||limit<1)){
      onError('This drawing is full. Erase strokes or export a backup before clearing it.');
      return;
    }
    event.preventDefault();
    gesture={id:event.pointerId,eraser:config.eraser,next:strokes,last:p,limit};
    if(config.eraser)erase(p);
    else{
      gesture.stroke={width:config.width,dashed:config.dashed,points:[p]};
      gesture.element=element(gesture.stroke);
      group.appendChild(gesture.element);
    }
    svg.setPointerCapture(event.pointerId);
  };
  svg.onpointermove=move;
  svg.onpointerup=finish;
  svg.onlostpointercapture=finish;
  svg.onpointercancel=event=>finish(event,true);
  draw(group,model.get());
  return {
    refresh(){draw(group,model.get());onUpdate();},
    destroy(){
      finish(null,true);
      svg.onpointerdown=svg.onpointermove=svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=null;
    }
  };
}
const api={editor,attach,draw,distance,touches,path};
root.FormInteractivePad=api;
if(node)module.exports=api;
})(globalThis);
