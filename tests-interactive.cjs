'use strict';
const assert = require('node:assert/strict');
const L = require('./interactive-lessons.js'), N = require('./notebook.js'), P = require('./interactive-pad.js');
const G = require('./geometry.js'), H = require('./guides.js'), legacy = require('./academy.js');
let checks = 0;
function check(result, message) { assert.ok(result, message); checks++; }
function eq(actual, expected, message) { assert.deepEqual(actual, expected, message); checks++; }
function rejects(fn, error) { assert.throws(fn,error); checks++; }
const close = (a,b)=>Math.abs(a-b)<1e-7;
const ids = markup=>[...markup.matchAll(/data-edge="([^"]+)"/g)].map(m=>m[1]);
const paths = markup=>new Set([...markup.matchAll(/<path data-feature="[^"]+" data-visible="[^"]+" d="([^"]+)"/g)].map(m=>m[1]));
const allPts = edges=>edges.flatMap(e=>e.points);

eq(L.lessons.slice(0,12).map(l=>l.id), legacy.lessons.map(l=>l.id), 'retain all 12 lesson routes');
eq(L.levels.filter(l=>l.available).map(l=>l.number),[1,2,3,4,5,6,7]);
eq(new Set(L.lessons.map(l=>l.id)).size,32);
for(const level of L.levels)check(L.hero(level.number).art.length>100,'illustration for each level');
for(const lesson of L.lessons){
  eq(lesson.steps.length,3);
  for(let variant=0;variant<lesson.variants;variant++){
    const c=L.create(lesson,variant), [x,y,w,h]=c.frame;
    check(x>=0&&y>=0&&x+w<=800&&y+h<=560,lesson.id+' usable drawing frame');
    const task=L.art(c,'task'), solution=L.art(c,'solution'), observe=L.art(c,'observe');
    check(observe.length>100&&solution.length>100,lesson.id+' complete reference and solution');
    check(!/NaN|undefined|Infinity/.test(task+solution+observe),lesson.id+' finite diagrams');
    check(!L.art(c,'observe',{guides:false}).includes('data-guides'),lesson.id+' guide toggle');
    if(c.edges){
      for(const p of allPts(c.edges)) check(p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h,'whole projected box in view');
    }
    if(c.missing instanceof Set){
      eq(ids(solution).length,12);
      eq(ids(task).length,12-c.missing.size);
      for(const edge of c.edges){
        const coords=edge.points.map(p=>p.slice(0,2).map(n=>Number(n.toFixed(3))).join(','));
        const d='d="M'+coords.join('L')+'"';
        check(solution.includes(d), 'solution uses stored edge coordinates');
        eq(task.includes(d),!c.missing.has(edge.id),'same coordinates for all clues; absent edges genuinely omitted');
        if(c.guides){
          const line=H.cross([...edge.points[0].slice(0,2),1],[...edge.points[1].slice(0,2),1]);
          const vp=c.guides.axes[edge.axis].h;
          check(Math.abs(G.dot(line,vp))<1e-7*Math.max(1,Math.hypot(...line)*Math.hypot(...vp)),'edge incidence at homogeneous VP');
        }
      }
      check(ids(L.art(c,'observe',{stage:1})).length<ids(L.art(c,'observe',{stage:2})).length);
    }
    if(c.kind==='perspective'){
      const count={'one-point':1,'two-point':2,'three-point':3}[lesson.id];
      eq(c.guides.axes.filter(a=>!a.infinite).length,count);
    }
    if(c.kind==='solid'){
      const target=paths(solution);
      check(paths(task).size>0&&paths(task).size<target.size);
      for(const path of paths(task))check(target.has(path),'original solid clue exactly matches reference path');
    }
    if(c.kind==='faces'){
      eq(c.rear.length,3);
      eq(c.missing.size,3);
      check(!task.includes(' rear'));
      check(solution.includes('X rear')&&solution.includes('Y rear')&&solution.includes('Z rear'));
      for(const e of c.edges)eq(c.missing.has(e.id),!e.visible);
    }
    if(c.kind==='turn'){
      for(let i=0;i<c.before.length;i++){
        const source=c.before[i], target=c.edges[i], s=source.world[0], t=target.world[0];
        check(close(t[0],(s[0]+s[2])/Math.sqrt(2))&&close(t[2],(s[2]-s[0])/Math.sqrt(2))&&s[1]===t[1],'rigid +45 Y turn');
        if(source.axis===1)check(close(source.points[1][1]-source.points[0][1],target.points[1][1]-target.points[0][1]),'Y projected length retained');
      }
    }
    if(c.kind==='tilt'){
      eq(c.target.pitch-c.v.pitch,28);
      for(const v of [c.v,c.target]){
        const top=G.project([0,1.1,0],v), bottom=G.project([0,-1.1,0],v);
        for(const p of [[.85,0],[-.85,0],[0,.85],[0,-.85]]){
          const a=G.project([p[0],1.1,p[1]],v), b=G.project([p[0],-1.1,p[1]],v);
          check(close(a[0]-top[0],b[0]-bottom[0])&&close(a[1]-top[1],b[1]-bottom[1]),'equal orthographic projected base ellipses');
        }
      }
    }
    if(c.kind==='memory'){eq(task,'','memory task contains no hidden SVG reference');eq(observe,solution);}
    if(c.parts){
      const {v,parents,target,axis,marker,footprint}=c.parts;
      const drawn=L.boxEdges(target,v);
      for(const e of drawn)for(const p of e.points)check(p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h,'construction target inside frame');
      check(!task.includes('stroke="#8a4618"')&&solution.includes('stroke="#8a4618"'),'target appears only in reference and solution');
      if(footprint){
        eq(target[0][1],parents[0][1][1],'same contact plane');
        for(const i of [0,2])check(footprint[0][i]>=parents[0][0][i]&&footprint[1][i]<=parents[0][1][i],'upper block fully supported');
      }
      if(c.kind==='divide')eq(target.map(b=>b[0]),Array(2).fill((parents[0][0][0]+parents[0][1][0])/2));
      if(axis){
        eq(axis[0].slice(1),marker.slice(1));
        check(target[0][0]>parents[0][1][0],'specified gap exists');
        const line=H.cross(...axis.map(p=>[...G.project(p,v).slice(0,2),1]));
        check(close(G.dot(line,[...G.project(marker,v).slice(0,2),1]),0),'projected centers on axis');
      }
      if(c.kind==='intersection') for(const edge of drawn)for(const p of edge.world){
        check(parents.every(b=>p.every((n,i)=>n>=b[0][i]&&n<=b[1][i])),'every overlap vertex is inside both solids');
        check(p.every((n,i)=>parents.some(b=>b[0][i]===n||b[1][i]===n)),'all three coordinates lie on original boundaries');
      }
    }
  }
}
eq(L.overlap([[0,0,0],[1,1,1]],[[1,0,0],[2,1,1]]),null,'contact is not a volume intersection');
eq(L.overlap([[0,0,0],[10,10,10]],[[1,2,3],[4,5,6]]),[[1,2,3],[4,5,6]],'contained solid overlap');

const id='box-structure', key=N.instance(id,0), key2=N.instance(id,1), stroke={width:4,dashed:false,points:[[100,150],[200,250]]};
const other={width:2,dashed:true,points:[[14.3,15],[17,28]]};
const seed=JSON.stringify({schema:1,completed:[{id,date:'2026-11-30'}]});
const entries=new Map([[legacy.key,seed],['formlab.v02.history','original']]);
const storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
const notebook=N.create(storage);
eq(notebook.get().reviews[0].id,id,'migrates v0.3 progress');
check(notebook.saveDrawing(key,[stroke]));
check(notebook.saveDrawing(key2,[other]));
check(notebook.review({id,date:'2026-11-30',difficulties:[2],note:'Work on convergence'}));
eq(N.create(storage).drawing(key),[stroke],'review and save survive independent instance');
eq(N.create(storage).drawing(key2),[other]);
eq(N.decode(notebook.encode(false)).drawings,{},'export does not include drawings without opt in');
eq(N.decode(notebook.encode(true)).drawings[key],[stroke]);
eq(N.decode(seed).reviews[0].id,id);
const imported={schema:2,reviews:[{id,date:'2026-12-01',difficulties:[0,0,99],note:'<b>private</b>',score:3}],drawings:{[key]:[other]}};
const incoming=N.decode(JSON.stringify(imported));
eq(incoming.reviews[0].difficulties,[0]);
eq(Object.keys(incoming.reviews[0]),['id','date','difficulties','note']);
eq(N.conflicts(notebook.get(),incoming),{reviews:1,drawings:1});
notebook.import(incoming,false);
eq(notebook.drawing(key),[stroke]);
notebook.import(incoming,true);
eq(notebook.drawing(key),[other]);
eq(notebook.drawing(key2),[other],'replacement leaves unrelated attempts alone');
for(const dirty of [
  {...imported,drawings:{['__proto__']:[stroke]}},
  {...imported,drawings:{[key]:[{...stroke,points:[[100,801]]}]}},
  {...imported,drawings:{[key]:[{...stroke,width:999}]}},
  {...imported,reviews:[{id:'unknown',date:'2026-11-30'}]}
])rejects(()=>N.decode(JSON.stringify(dirty)),/invalid|unknown/);
rejects(()=>N.decode('x'.repeat(N.maxSize+1)),/smaller/);
eq(entries.get(legacy.key),seed);
eq(entries.get('formlab.v02.history'),'original');
const stale=N.create(storage);
notebook.saveDrawing(key,[other,stroke]);
check(!stale.saveDrawing(key,[stroke]),'stale tab does not overwrite newer saved drawings');
eq(N.create(storage).drawing(key),[other,stroke]);
eq(stale.drawing(key),[stroke],'stale tab can still export its temporary drawing');
rejects(()=>stale.reset(),/another tab/);
const full=N.create({getItem(){return null;},setItem(){throw Error('quota');}});
check(!full.saveDrawing(key,[stroke]));
eq(full.drawing(key),[stroke]);
notebook.reset();
eq(N.create(storage).get(),N.empty(),'intentional reset does not automatically reimport legacy records');
eq(entries.get(legacy.key),seed);

let latest=[];
const editor=P.editor([],strokes=>{latest=strokes;});
const group={children:[],replaceChildren(...items){this.children=items;},appendChild(item){this.children.push(item);}};
global.document={createElementNS(){return {attrs:{},setAttribute(k,v){this.attrs[k]=String(v);}};}};
const svg={querySelector:()=>group,getScreenCTM:()=>({inverse:()=>({})}),
  createSVGPoint:()=>({matrixTransform(){return {x:(this.x-20)*2,y:(this.y-10)*2};}}),setPointerCapture(){}};
let settings={width:7,dashed:true,eraser:false};
const pad=P.attach(svg,[0,0,800,560],editor,()=>settings,()=>{},error=>assert.fail(error));
const event=(type,x,y,id=1)=>({type,clientX:x,clientY:y,pointerId:id,isPrimary:true,button:0,preventDefault(){}});
svg.onpointerdown(event('pointerdown',70,85));
svg.onpointermove(event('pointermove',85,100,2));
svg.onpointerup(event('pointerup',120,135));
eq(latest,[{width:7,dashed:true,points:[[100,150],[200,250]]}]);
eq(group.children[0].attrs['stroke-dasharray'],'10 7');
editor.undo();
eq(editor.get(),[]);
editor.redo();
eq(editor.get(),latest);
settings={...settings,eraser:true};
svg.onpointerdown(event('pointerdown',40,110));
svg.onpointerup(event('pointerup',125,110));
eq(editor.get(),[],'swept eraser hit removes the stroke');
editor.undo();
eq(editor.get().length,1);
svg.onpointerdown(event('pointerdown',95,110));
svg.onpointercancel(event('pointercancel',95,110));
eq(editor.get().length,1,'canceled eraser preserves prior drawing');
pad.destroy();
eq(svg.onpointerdown,null);

console.log('PASS Interactive Academy: '+checks+' checks across all 32 lessons, projection, exact construction, persistence, consent-aware export/import and drawing tools.');
