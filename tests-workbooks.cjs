'use strict';

const assert=require('node:assert/strict');
const W=require('./workbooks.js'), A=require('./interactive-lessons.js');
const options={paper:'a4',guides:true,solutions:true,economy:false};
let count=0;
function same(a,b,why){assert.deepEqual(a,b,why);count++;}
function ok(v,why){assert.ok(v,why);count++;}
function fails(fn,pattern){assert.throws(fn,pattern);count++;}
const key=s=>s.id+'@'+s.variant;
const figures=svg=>[...svg.matchAll(/<svg x="[^"]+"[^>]*>(.*?)<\/svg>/gs)].map(m=>m[1]);
const normalize=svg=>svg.replace(/\s(data-[\w-]+)(?=\s|\/?>)(?!\s*=)/g,' $1=""');
function canonical(c,phase,guides,stage=3){return normalize(A.art(c,phase,{guides,stage}));}

same(W.paper.a4,{label:'A4',width:595.276,height:841.89});
same(W.paper.letter,{label:'US Letter',width:612,height:792});
for(const level of A.levels){
  const lessons=A.lessons.filter(l=>l.level===level.number);
  const original=W.available(level.number,'original');
  const all=W.available(level.number,'all'),alternates=W.available(level.number,'alternates');
  same(original.map(s=>s.id),lessons.map(l=>l.id));
  ok(original.every(s=>s.variant===0));
  same(all.length,lessons.reduce((sum,l)=>sum+l.variants,0));
  same(new Set(all.map(key)).size,all.length,'catalog has one record per validated variation');
  same(alternates,all.filter(s=>s.variant>0));
  for(const paper of ['a4','letter'])for(const guides of [true,false]){
    const doc=W.make({...options,level:level.number,mode:'all',count:all.length,paper,guides});
    const pages=W.pages(doc);
    same(pages.filter(p=>p.section==='Practice').length,all.length);
    for(const [i,page] of pages.filter(p=>p.section==='Practice').entries()){
      const entry=doc.entries[i];
      same(figures(page.svg),[canonical(entry.scene,'task',guides)],'practice uses the exact locked exercise scene');
      ok(page.svg.includes('VARIATION '+['A','B','C'][entry.variant]));
    }
    same(pages.filter(p=>p.section==='Solutions').flatMap(p=>figures(p.svg)),
      doc.entries.map(e=>canonical(e.scene,'solution',guides)), 'solution order and geometry align exactly');
    for(const [i,p] of pages.entries()){
      ok(p.svg.includes(W.publicUrl));
      ok(!/NaN|undefined|Infinity/.test(p.svg));
      ok(p.svg.includes('>'+String(i+1)+' / '+pages.length+'<'));
    }
  }
  fails(()=>W.make({...options,level:level.number,mode:'all',count:all.length+1}),/available exercises/);
  if(!alternates.length)fails(()=>W.make({...options,level:level.number,mode:'alternates',count:1}),/no alternate/);
}
fails(()=>W.make({...options,level:0,mode:'all',count:1}),/valid level/);
fails(()=>W.make({...options,preset:'toString'}),/library/);
fails(()=>W.make({...options,paper:'legal',preset:'fundamentals'}),/A4 or US Letter/);
for(const countSetting of [0,1.5,Infinity,NaN,'4']){
  fails(()=>W.make({...options,level:1,mode:'original',count:countSetting}),/available exercises/);
}
same(W.available(6,'alternates').find(s=>s.variant===2)?.id,'object-coffee-mug');
same(W.make({...options,level:6,mode:'all',count:1,selected:['object-coffee-mug@2']}).entries.map(e=>e.variant),[2]);
fails(()=>W.make({...options,level:6,mode:'original',count:1,selected:['object-coffee-mug@2']}),/validated/);
fails(()=>W.make({...options,level:6,mode:'all',count:1,selected:[]}),/Select at least one/);

for(const [preset,exerciseCount,pageCount] of [['fundamentals',8,14],['perspective',8,18],['objects',8,14],['sampler',3,7]]){
  for(const paper of ['a4','letter']){
    const doc=W.make({...options,preset,paper,economy:true}),pages=W.pages(doc);
    same(doc.entries.length,exerciseCount);
    same(pages.length,pageCount);
    for(const p of pages)for(const [,r,g,b] of p.svg.matchAll(/(?:stroke|fill)="?#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/gi)){
      ok(r===g&&g===b,'ink saver uses neutral tones only');
    }
    const noSolutions=W.pages(W.make({...options,preset,paper,solutions:false,guides:false}));
    ok(noSolutions.every(p=>p.section!=='Solutions'));
    same(noSolutions.filter(p=>p.section==='Reference').length,preset==='perspective'?4:0,
      'reference cards are kept when the answer key is off');
  }
}
same(W.presets.sampler.studies.map(s=>A.lookup.get(s.id).level),[1,3,6]);
console.log('PASS Printable Workbooks: '+count+' checks across seven levels, both papers, all locked diagrams, quantity limits and ink saver.');
