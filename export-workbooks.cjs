'use strict';
const W=require('./workbooks.js');
const names={fundamentals:'01-drawing-fundamentals',perspective:'02-perspective-and-spatial-thinking',
  objects:'03-drawing-everyday-objects',sampler:'free-sampler'};
const books=Object.keys(names).flatMap(preset=>Object.keys(W.paper).map(paper=>{
  const doc=W.make({preset,paper,guides:true,solutions:true,economy:false});
  return {filename:'Primitive-Drawing-'+names[preset]+'-'+paper+'.pdf',title:doc.title,series:doc.series,
    width:W.paper[paper].width,height:W.paper[paper].height,steps:doc.entries.map(e=>e.scene.item.title),pages:W.pages(doc)};
}));
process.stdout.write(JSON.stringify({publicUrl:W.publicUrl,books}));
