(function (root) {
'use strict';

const node=typeof module==='object'&&module.exports;
const A=node?require('./interactive-lessons.js'):root.FormInteractiveLessons;
const publicUrl='https://form-lab-drawing-beta.pages.dev/';
const paper={a4:{label:'A4',width:595.276,height:841.890},letter:{label:'US Letter',width:612,height:792}};
const variantName=['A','B','C'];
const study=(id,variant=0)=>({id,variant});
const levelStudies=levels=>A.lessons.filter(l=>levels.includes(l.level)).map(l=>study(l.id));
const presets={
  fundamentals:{
    series:'Volume 01',title:'Drawing Fundamentals',
    strap:'Turn deliberate lines into convincing forms.',
    introduction:'Start with controlled strokes and round forms. Then carry the same care for endpoints, symmetry and axes into boxes, cylinders, cones and spheres.',
    example:study('box-structure'),cover:study('cylinder-axis'),studies:levelStudies([1,2])
  },
  perspective:{
    series:'Volume 02',title:'Perspective & Spatial Thinking',
    strap:'Understand direction, depth and change of viewpoint.',
    introduction:'Begin with one, two and three vanishing directions. Then use them to read hidden faces, predict rotation and rebuild a solid from memory.',
    example:study('two-point'),cover:study('three-point'),studies:levelStudies([3,4])
  },
  objects:{
    series:'Volume 03',title:'Drawing Everyday Objects',
    strap:'Build recognizable objects from simple solids.',
    introduction:'Use boxes, cylinders and tapered forms as construction tools. Six object studies build from a camera to a vehicle. Two alternate views extend the practice.',
    example:study('object-camera'),cover:study('object-coffee-mug',2),
    studies:levelStudies([6]).concat(study('object-coffee-mug',2),study('object-vehicle',1))
  },
  sampler:{
    series:'Free sampler',title:'Primitive Drawing Sampler',
    strap:'Try one exercise from each of the first three volumes.',
    introduction:'Sample three different skills: control a flat ellipse, separate two receding directions, and reconstruct an everyday object. Use the Academy to explore the full sequence.',
    example:study('box-structure'),cover:study('object-camera'),
    studies:[study('ellipse-axes'),study('two-point'),study('object-coffee-mug',2)]
  }
};
function available(level,mode){
  if(!A.levels.some(l=>l.number===level)||!['original','alternates','all'].includes(mode))throw Error('Choose a valid level and variation policy.');
  return A.lessons.filter(l=>l.level===level).flatMap(lesson=>
    Array.from({length:lesson.variants},(_,variant)=>study(lesson.id,variant)).filter(s=>
      mode==='all'||(mode==='original'?s.variant===0:s.variant>0)));
}
function resolve({id,variant}){
  const lesson=A.lookup.get(id);
  if(!lesson||!Number.isInteger(variant)||variant<0||variant>=lesson.variants)throw Error('An exercise variation is unavailable.');
  return A.create(lesson,variant);
}
function make(options){
  if(!Object.hasOwn(paper,options.paper))throw Error('Choose A4 or US Letter.');
  const config={paper:options.paper,guides:!!options.guides,solutions:!!options.solutions,economy:!!options.economy};
  let book;
  if(options.preset){
    if(!Object.hasOwn(presets,options.preset))throw Error('Choose a workbook from the library.');
    book=presets[options.preset];
  }else{
    const catalog=available(options.level,options.mode);
    const key=s=>s.id+'@'+s.variant;
    let pool=catalog;
    if(options.selected){
      const allowed=new Set(catalog.map(key));
      if(!Array.isArray(options.selected)||new Set(options.selected).size!==options.selected.length||
        options.selected.some(id=>!allowed.has(id)))throw Error('Choose from the validated variations shown for this level.');
      const selected=new Set(options.selected);
      pool=catalog.filter(s=>selected.has(key(s)));
    }
    const size=options.count;
    if(!Number.isInteger(size)||size<1||size>pool.length)
      throw Error(pool.length?'Choose between 1 and '+pool.length+' available exercises.':catalog.length?
        'Select at least one exercise variation.':'This level has no alternate variations. Choose Original or All validated.');
    const level=A.levels.find(l=>l.number===options.level);
    const studies=pool.slice(0,size);
    book={series:'Academy / Level '+level.number,title:level.title,
      strap:'A printable practice selection from the Academy.',
      introduction:level.description+' The exercises follow the Academy sequence.',
      example:studies[0],cover:studies[Math.min(1,size-1)],studies};
  }
  const seen=new Set();
  const entries=book.studies.map((entry,index)=>{
    const key=entry.id+'@'+entry.variant;
    if(seen.has(key))throw Error('A workbook cannot repeat an exercise variation.');
    seen.add(key);
    return {number:index+1,variant:entry.variant,scene:resolve(entry)};
  });
  return {config,...book,entries,exampleScene:resolve(book.example),coverScene:resolve(book.cover)};
}

const xml=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
const plain=s=>String(s).replace(/[–—−]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/·/g,'/').replace(/²/g,'^2');
const fmt=n=>Number(n.toFixed(3));
const num=n=>String(n).padStart(2,'0');
const sans='Helvetica', serif='Times', mono='Courier';
const ink='#202923', soft='#425249', rule='#9eaaa2', light='#cbd3cb';
const accent=doc=>doc.config.economy?'#000000':'#205c4b';
function text(x,y,body,{size=11,font=sans,color=ink,bold=false,anchor='start'}={}){
  return '<text x="'+fmt(x)+'" y="'+fmt(y)+'" font-size="'+size+'" font-family="'+font+
    '" font-weight="'+(bold?'bold':'normal')+'" text-anchor="'+anchor+'" fill="'+color+'">'+xml(plain(body))+'</text>';
}
function line(x1,y1,x2,y2,color=rule,width=.65){
  return '<path d="M'+fmt(x1)+','+fmt(y1)+'L'+fmt(x2)+','+fmt(y2)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
}
function outline(x,y,w,h,color=light){
  return '<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" fill="none" stroke="'+color+'" stroke-width=".65"/>';
}
function split(input,max){
  const words=plain(input).trim().split(/\s+/);
  const lines=[];
  for(const word of words){
    const previous=lines.at(-1);
    if(previous&&previous.length+word.length+1<=max)lines[lines.length-1]=previous+' '+word;
    else lines.push(word);
  }
  return lines;
}
function paragraph(x,y,input,{max=70,leading=15,...style}={}){
  const rows=split(input,max);
  return {lines:rows.length,markup:rows.map((row,i)=>text(x,y+i*leading,row,style)).join('')};
}
function grayscale(svg){
  return svg.replace(/(fill|stroke|color)="(#[0-9a-f]{3}(?:[0-9a-f]{3})?|rgb\(\d+,\s*\d+,\s*\d+\))"/gi,(match,name,value)=>{
    let rgb=value.startsWith('#')?value.slice(1):value.match(/\d+/g).map(Number);
    if(typeof rgb==='string'){
      if(rgb.length===3)rgb=rgb.split('').map(c=>c+c).join('');
      rgb=rgb.match(/../g).map(c=>parseInt(c,16));
    }
    const v=Math.round(rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722);
    const gray=v>=238?255:v<76?0:Math.max(55,Math.min(145,v));
    const code=gray.toString(16).padStart(2,'0').repeat(3);
    return name+'="#'+code+'"';
  });
}
function figure(doc,c,kind,x,y,w,h,stage=3){
  const graphic=A.art(c,kind,{guides:doc.config.guides,stage})
    .replace(/\s(data-[\w-]+)(?=\s|\/?>)(?!\s*=)/g,' $1=""');
  return '<svg x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" viewBox="'+c.frame.join(' ')+
    '" overflow="hidden" color="#202923" font-family="'+sans+'" role="img" aria-label="'+xml(c.item.title)+'">'+
    graphic+'</svg>';
}
const M=40;
const needsReference=c=>['memory','turn','tilt','comparison'].includes(c.kind);
function running(doc,w,h,index,total,section){
  return text(M,40,'PRIMITIVE DRAWING',{font:mono,size:9,bold:true,color:accent(doc)})+
    text(w-M,40,section,{font:mono,size:9,color:soft,anchor:'end'})+
    line(M,51,w-M,51)+line(M,h-51,w-M,h-51)+
    text(M,h-31,publicUrl,{size:9,color:soft})+
    text(w-M,h-31,String(index)+' / '+total,{font:mono,size:9,color:soft,anchor:'end'});
}
function cover(doc,w,h){
  const title=paragraph(M,144,doc.title,{max:24,font:serif,size:43,leading:47,bold:true});
  const y=144+(title.lines-1)*47;
  return text(M,65,'PRIMITIVE DRAWING',{font:mono,size:12,bold:true,color:accent(doc)})+
    line(M,79,w-M,79,accent(doc),1)+text(M,107,doc.series.toUpperCase(),{font:mono,size:11,color:soft})+
    title.markup+paragraph(M,y+32,doc.strap,{max:63,size:13,leading:17,color:soft}).markup+
    figure(doc,doc.coverScene,'observe',M+8,y+72,w-2*M-16,h-y-220)+
    line(M,h-133,w-M,h-133,accent(doc),1)+
    text(M,h-105,doc.entries.length+' guided exercises / '+paper[doc.config.paper].label,{font:mono,size:10,color:accent(doc),bold:true})+
    text(M,h-82,doc.config.solutions?'Practice pages and separate solutions':'Practice pages',{size:11,color:soft});
}
function introduction(doc,w,h){
  const p=paragraph(M,118,doc.introduction,{max:81,size:11.5,leading:16,color:soft});
  let y=118+(p.lines-1)*16+34;
  let out=text(M,93,'How to use this workbook',{font:serif,size:28,bold:true})+p.markup;
  const instructions=[
    ['01 / OBSERVE','Read the prompt. Identify the main landmarks and directions.'],
    ['02 / DRAW','Work in the frame at your own pace. Keep construction marks light.'],
    ['03 / COMPARE',doc.config.solutions?'Compare with the numbered solution after making an attempt.':'Compare with the matching lesson and variation in the Academy.']
  ];
  for(const [tag,body] of instructions){
    out+=text(M,y,tag,{font:mono,size:9,bold:true,color:accent(doc)})+
      text(M+108,y,body,{size:10.5,color:soft});
    y+=22;
  }
  y+=19;
  const c=doc.exampleScene, stepwise=!!(c.edges||c.parts||['object','advanced'].includes(c.kind));
  const labels=stepwise?['Start with the main structure','Check the completed study']:['Read the supplied clues','Compare the completed study'];
  const bw=(w-2*M-16)/2, artTop=y+42, artHeight=172;
  out+=text(M,y,'Construction example',{font:serif,size:21,bold:true})+
    text(M,y+19,c.item.title+' / Variation '+variantName[c.variant],{size:11,color:soft});
  for(let i=0;i<2;i++){
    const x=M+i*(bw+16);
    out+=outline(x,artTop,bw,artHeight)+figure(doc,c,i?'observe':stepwise?'observe':'task',x+6,artTop+7,bw-12,artHeight-14,i?3:1)+
      text(x,artTop+artHeight+16,labels[i],{size:10,color:soft});
  }
  y=artTop+artHeight+48;
  const tip='Use dashed lines for hidden edges only when the prompt calls for them. On transparent construction studies, dashed input outlines identify the starting forms.';
  const tips=paragraph(M,y,tip,{max:82,size:11,leading:15,color:soft});
  out+=tips.markup;
  y+=tips.lines*15+13;
  out+=text(M,y,'Exercise index',{font:serif,size:16,bold:true});
  let pageNumber=2;
  const list=doc.entries.map(entry=>{
    if(needsReference(entry.scene))pageNumber++;
    return {entry,page:++pageNumber};
  });
  const rows=Math.ceil(list.length/2);
  for(const [i,{entry,page}] of list.entries()){
    const column=Math.floor(i/rows), start=M+column*(bw+16), baseline=y+18+(i%rows)*15;
    const l=entry.scene.item;
    out+=text(start,baseline,num(entry.number)+' / '+l.title+' ('+variantName[entry.variant]+')',{size:9.5,color:soft})+
      text(start+bw,baseline,String(page),{size:9,font:mono,bold:true,anchor:'end',color:accent(doc)});
  }
  out+=text(M,h-81,'Paper setup',{font:mono,size:9,bold:true,color:accent(doc)})+
    text(M+108,h-81,'Print at actual size on '+paper[doc.config.paper].label+'. Turn off browser headers and footers.',{size:10.5,color:soft});
  return out;
}
function exercise(doc,w,h,e){
  const {scene:c}=e, l=c.item;
  const title=paragraph(M,111,l.title,{font:serif,max:36,size:28,leading:31,bold:true});
  const y=111+(title.lines-1)*31+24;
  const prompt=c.kind==='memory'?'Study the reference card first. Put it aside, then rebuild the view from memory.':l.steps[1];
  const body=paragraph(M,y,prompt,{max:82,size:11.5,leading:16,color:soft});
  const top=y+body.lines*16+26, bottom=h-105;
  return text(M,77,'EXERCISE '+num(e.number)+' / LEVEL '+l.level+' / VARIATION '+variantName[e.variant],{font:mono,size:9,bold:true,color:accent(doc)})+
    title.markup+body.markup+
    text(M,top-9,'DRAW HERE',{font:mono,size:9,bold:true,color:soft})+
    outline(M,top,w-2*M,bottom-top)+figure(doc,c,'task',M+11,top+11,w-2*M-22,bottom-top-22)+
    text(M,h-76,'One thing to compare',{size:10,color:soft})+line(M+110,h-75,w-M,h-75,light);
}
function referenceCard(doc,w,h,e){
  const c=e.scene;
  const intro=c.kind==='memory'?
    'Look at the silhouette, axis and proportions. Put this page aside before drawing from memory.':
    'Study this starting view before you move to the matching practice page.';
  return text(M,78,'REFERENCE CARD / EXERCISE '+num(e.number)+' / VARIATION '+variantName[e.variant],{font:mono,size:9,bold:true,color:accent(doc)})+
    text(M,110,c.item.title,{font:serif,size:26,bold:true})+
    paragraph(M,137,intro,{max:80,size:11.5,leading:16,color:soft}).markup+
    outline(M,175,w-2*M,h-280)+figure(doc,c,'observe',M+12,187,w-2*M-24,h-304);
}
function solutions(doc,w,h,entries){
  let out=text(M,92,'Solution key',{font:serif,size:30,bold:true});
  const top=111, availableH=h-172, row=availableH/2;
  for(const [i,e] of entries.entries()){
    const y=top+i*row, {scene:c}=e,l=c.item;
    if(i)out+=line(M,y-3,w-M,y-3);
    out+=text(M,y+16,'EXERCISE '+num(e.number)+' / VARIATION '+variantName[e.variant],{size:9,font:mono,bold:true,color:accent(doc)})+
      text(M,y+39,l.title,{font:serif,size:20,bold:true})+
      figure(doc,c,'solution',M+4,y+49,w-2*M-8,row-112)+
      paragraph(M,y+row-47,l.explanation,{max:91,size:10.2,leading:13,color:soft}).markup;
  }
  return out;
}
function pages(doc){
  const {width:w,height:h}=paper[doc.config.paper];
  const contents=[{kind:'Cover',art:cover(doc,w,h)},{kind:'Instructions',art:introduction(doc,w,h)}];
  for(const entry of doc.entries){
    if(needsReference(entry.scene))
      contents.push({kind:'Reference',art:referenceCard(doc,w,h,entry)});
    contents.push({kind:'Practice',art:exercise(doc,w,h,entry),exercise:entry.number});
  }
  if(doc.config.solutions)for(let i=0;i<doc.entries.length;i+=2)
    contents.push({kind:'Solutions',art:solutions(doc,w,h,doc.entries.slice(i,i+2))});
  return contents.map((page,i)=>{
    const label=page.exercise?'Exercise '+num(page.exercise):page.kind;
    const chrome=page.kind==='Cover'?line(M,h-51,w-M,h-51)+text(M,h-31,publicUrl,{size:9,color:soft})+
      text(w-M,h-31,'1 / '+contents.length,{font:mono,size:9,color:soft,anchor:'end'}):
      running(doc,w,h,i+1,contents.length,page.kind);
    const art=page.art+chrome;
    return {number:i+1,section:page.kind,label,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+
      'pt" height="'+h+'pt" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+xml(label)+
      '" fill="'+(doc.config.economy?'#000000':ink)+'" font-family="'+sans+'"><title>'+xml(label)+'</title>'+
      (doc.config.economy?grayscale(art):art)+'</svg>'};
  });
}
const api={paper,presets,available,make,pages,publicUrl,grayscale};
root.FormWorkbooks=api;
if(node)module.exports=api;
})(globalThis);
