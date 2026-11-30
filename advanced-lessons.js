(function (root) {
'use strict';
const node=typeof module==='object'&&module.exports;
const G=node?require('./geometry.js'):root.FormGeometry;
const O=node?require('./object-geometry.js'):root.FormObjectGeometry;
const A=node?require('./advanced-preview.js'):root.FormAdvancedPreview;
const tau=2*Math.PI;
const definitions=[
  ['rotated-boxes','Intersection of Rotated Boxes',
    'Read both footprints. The blocks share the vertical direction.',
    'Find the common polygon in plan, then raise its vertices through the shared height.',
    'Check each corner against a footprint boundary and both height limits.',
    'The common volume is the clipped convex footprint extruded through the overlap of the two height intervals.',
    ['Look for corners of one footprint that are inside the other.',
      'Add crossings of footprint edges. Use the higher base and the lower top.'],
    ['Locate the shared polygon','Place both height limits','Connect matching corners']],
  ['cylinder-plane','Cylinder and Plane',
    'Follow the circular rim and the tilted plane through the cylinder wall.',
    'Draw the complete line where the plane meets the curved wall.',
    'Match the high and low points to the actual slope of the plane.',
    'Every point on the cut keeps the same radius in plan. Its height comes from the plane equation. The cut is an ellipse in the plane.',
    ['Choose four radial positions on the cylinder and find where their verticals reach the plane.',
      'Connect the positions with a smooth loop. Both end caps lie beyond the cut.'],
    ['Transfer radial positions','Follow the plane tilt','Close the section']],
  ['cylinder-box','Cylinder and Box',
    'The box cuts the upright cylinder with two parallel vertical faces and two horizontal planes.',
    'Construct the common volume. Connect its clipped top and bottom profiles.',
    'Compare the straight chord edges with the curved wall edges.',
    'The box covers the full depth of the cylinder. The overlap clips each circular section to a strip, joined by two straight chords.',
    ['In plan, mark where the two X limits cross the circle.',
      'Reuse the same four points at each height and connect them with verticals.'],
    ['Locate the four endpoints','Separate arcs from chords','Keep corresponding points vertical']],
  ['crossed-cylinders','Cylinder and Cylinder',
    'Both cylinders have equal radii. Their horizontal and vertical axes cross at the center.',
    'Draw the two intersection loops through their shared end points.',
    'Compare the loops in the planes Y = X and Y = −X.',
    'Equal radii give x² + z² = y² + z², so the intersection lies in two planes. The finite caps are beyond both loops.',
    ['The extreme Z points belong to both loops.',
      'For a point at a given depth, the magnitudes of X and Y must match. Try both signs.'],
    ['Share both depth extrema','Build two separate loops','Use the same radius in both cylinders']],
  ['complex-assembly','Complex Form Assembly',
    'Find the base, two supports, the bridge deck and the upright drum.',
    'Seat the drum on the deck and align it with the marked axis.',
    'Check the contact plane, the gap under the deck and the drum footprint.',
    'The support ends and deck share planes. The complete drum footprint lies inside the deck, and its base touches the deck top.',
    ['First draw the drum base on the deck. Keep it inside the deck outline.',
      'Use a vertical axis to carry that footprint to the top rim.'],
    ['Seat the drum on the deck','Maintain the clearance','Align the rim centers']],
  ['final-construction','Final Construction Challenge',
    'Trace the vertical side planes, the flat base and the oblique upper cut.',
    'Build the retained piece of cylinder after both side cuts and the sloping top cut.',
    'Check the four vertical joins, the sloping chords and both curved edges.',
    'The vertical planes establish a circular strip. The lower section is flat, and the analytic plane gives the upper height at every point on the strip.',
    ['Find the four strip endpoints in plan before applying the slope.',
      'Keep each pair of endpoints vertically aligned. Interpolate the plane height on the curved wall.'],
    ['Clip the circular strip','Lift every landmark onto the plane','Join the correct top and bottom edges']]
];
const lessons=definitions.map(([id,title,observe,draw,compare,explanation,hints,checks])=>({
  id:'advanced-'+id,title,level:7,minutes:12,variants:2,visual:{kind:'advanced',model:id},
  goal:observe,steps:[observe,draw,compare],explanation,hints,checks
}));
const piece=(id,paths,axis=null)=>({id,paths,axis});
const straight=(a,b)=>[a,b];
function curve(span,secondBound,worldBound,at){
  const count=Math.ceil(O.curveSegments(span,secondBound,worldBound)/4)*4;
  return Array.from({length:count+1},(_,i)=>at(span*i/count));
}
function rim(r,height,start=0,end=tau,slope=0){
  return curve(end-start,r*Math.hypot(1,slope),2.25,t=>{
    const a=t+start,x=r*Math.cos(a),z=r*Math.sin(a);
    return [x,height(x,z),z];
  });
}
function wire(part){
  const rings=new Map(), paths=[];
  for(const e of part.edges){
    if(!e.chain){paths.push(straight(e.a,e.b));continue;}
    if(!rings.has(e.chain))rings.set(e.chain,[e.a]);
    rings.get(e.chain).push(e.b);
  }
  paths.push(...rings.values());
  if(part.axis){
    const count=part.silhouettes.length;
    for(let i=0;i<4;i++){
      const rail=part.silhouettes[Math.floor(i*count/4)].line;
      paths.push(straight(rail.a,rail.b));
    }
  }
  return piece(part.id,paths,part.axis);
}
const box=(id,a,b)=>wire(O.box(id,a,b));
const upright=(id,r,lo,hi,x=0)=>wire(O.refinedRound(id,[x,lo,0],[x,hi,0],[r,r]));
const plane=(height,size)=>piece('plane',[[[-size,-size],[size,-size],[size,size],[-size,size],[-size,-size]]
  .map(([x,z])=>[x,height(x,z),z])]);

function rotated(variant){
  const data=A.setup(variant);
  const {a,b,yA,yB,intersection}=data;
  return {
    given:[wire(O.verticalPrism('first-block',a,...yA)),wire(O.verticalPrism('turned-block',b,...yB))],
    target:wire(O.verticalPrism('overlap',intersection.poly,intersection.bottom,intersection.top)),
    meta:data
  };
}
function cylinderPlane(variant){
  const r=variant?.90:.81, cap=[-1.21,1.17], off=variant?.14:-.16;
  const a=variant?-.55:.49, b=variant?.28:.31;
  const height=(x,z)=>off+a*x+b*z;
  return {
    given:[upright('cylinder',r,...cap),plane(height,1.19)],
    target:piece('section',[rim(r,height,0,tau,Math.hypot(a,b))]),
    meta:{r,cap,off,a,b}
  };
}
function clipStrip(r,range,height,slope=0){
  const [lo,hi]=range;
  const from=Math.acos(hi/r),to=Math.acos(lo/r);
  const front=rim(r,height,from,to,slope),back=rim(r,height,tau-to,tau-from,slope);
  return {
    paths:[front,back,straight(front[0],back.at(-1)),straight(front.at(-1),back[0])],
    corners:[front[0],front.at(-1),back[0],back.at(-1)]
  };
}
function sliced(variant,challenge){
  const r=variant?.88:.94, range=variant?[-.68,.4]:[-.46,.67], overall=[-1.32,1.27];
  const lower=variant?-.68:-.61, off=variant?.55:.47;
  const a=challenge?(variant?.30:-.41):0, b=challenge?(variant?-.24:.27):0;
  const height=(x,z)=>off+a*x+b*z;
  const lowerProfile=clipStrip(r,range,()=>lower), upperProfile=clipStrip(r,range,height,Math.hypot(a,b));
  const constraint=box('clipping-box',[range[0],lower,-1.06],[range[1],challenge?overall[1]:off,1.06]);
  const given=[upright('cylinder',r,...overall),constraint];
  if(challenge)given.push(plane(height,1.08));
  const seams=lowerProfile.corners.map((point,i)=>straight(point,upperProfile.corners[i]));
  return {given,target:piece('retained-piece',[...lowerProfile.paths,...upperProfile.paths,...seams]),
    meta:{r,range,overall,lower,off,a,b}};
}
function crossed(variant){
  const r=variant?.88:.80, half=1.36;
  const given=[
    upright('vertical-cylinder',r,-half,half),
    wire(O.refinedRound('horizontal-cylinder',[-half,0,0],[half,0,0],[r,r]))
  ];
  const loops=[-1,1].map(sign=>curve(tau,r*Math.SQRT2,r*Math.SQRT2,t=>{
    const x=r*Math.cos(t);
    return [x,sign*x,r*Math.sin(t)];
  }));
  return {given,target:piece('intersection-loops',loops),meta:{r,half}};
}
function assembly(variant){
  const base=[-1.30,-.97], deck=[.37,.61], top=variant?1.38:1.25;
  const center=variant?-.39:.26, r=variant?.47:.50, width=1.46, depth=.74;
  const given=[
    box('base',[-1.57,base[0],-.79],[1.57,base[1],.79]),
    box('left-post',[-1.28,base[1],-.49],[-.91,deck[0],.49]),
    box('right-post',[.91,base[1],-.49],[1.28,deck[0],.49]),
    box('deck',[-width,deck[0],-depth],[width,deck[1],depth])
  ];
  return {given,target:upright('drum',r,deck[1],top,center),
    guides:[[[center,deck[1],0],[center,top,0]]],
    meta:{base,deck,top,center,r,width,depth}};
}
function scene(id,variant){
  if(id==='rotated-boxes')return rotated(variant);
  if(id==='cylinder-plane')return cylinderPlane(variant);
  if(id==='cylinder-box'||id==='final-construction')return sliced(variant,id==='final-construction');
  if(id==='crossed-cylinders')return crossed(variant);
  if(id==='complex-assembly')return assembly(variant);
  throw Error('Unrecognized construction');
}
function create(item,variant,frameFor,view=O.view(variant)){
  const construction=scene(item.visual.model,variant);
  const projectPath=path=>path.map(p=>G.project(p,view));
  const projectPart=part=>({...part,paths:part.paths.map(projectPath),axis:part.axis?projectPath(part.axis):null});
  const given=construction.given.map(projectPart),target=projectPart(construction.target);
  const guides=(construction.guides||[]).map(projectPath);
  const frame=frameFor([...given,target].flatMap(p=>p.paths.flat()).concat(guides.flat()));
  return {item,kind:'advanced',variant,view,frame,given,target,guides,construction};
}
const number=n=>Number(n.toFixed(3));
const xy=p=>p.slice(0,2).map(number).join(',');
function pathMarkup(p,attrs){
  return '<path d="M'+p.map(xy).join('L')+'" fill="none" stroke-linejoin="round" stroke-linecap="round" '+attrs+'/>';
}
function hintAnchor(c){
  const paths=c.target.paths.slice().sort((a,b)=>b.length-a.length);
  const first=paths[0];
  const marks=[first[Math.floor(first.length*.24)],first[Math.floor(first.length*.68)]];
  return marks.map(([x,y])=>'<circle cx="'+number(x)+'" cy="'+number(y)+'" r="4" fill="#fffefa" stroke="#205c4b" stroke-width="2"/>').join('');
}
function art(c,phase,{guides=true,stage=3,hint=0}={}){
  const given=phase==='observe'&&stage===1?c.given.slice(0,1):c.given;
  const parents=given.map((p,i)=>{
    const color=i===0?'#46554e':i%2===0?'#14635b':'#634481';
    return '<g data-input="'+p.id+'">'+p.paths.map(path=>pathMarkup(path,
      'stroke="'+color+'" stroke-width="1.55" stroke-dasharray="5 4"')).join('')+'</g>';
  }).join('');
  const showTarget=phase==='solution'||phase==='observe'&&stage===3;
  const target=showTarget?'<g data-target="'+c.target.id+'">'+c.target.paths.map(path=>
    pathMarkup(path,'stroke="#8a4618" stroke-width="3.0"')).join('')+'</g>':'';
  const axes=guides?'<g data-guides>'+given.flatMap(p=>p.axis?[p.axis]:[]).concat(c.guides)
    .map(path=>pathMarkup(path,'stroke="#14635b" stroke-width="1.3" stroke-dasharray="10 4 2 4"')).join('')+'</g>':'';
  return parents+axes+target+(phase==='task'&&hint>=3?'<g data-hint-landmarks>'+hintAnchor(c)+'</g>':'');
}
const legend=phase=>[['wire','Dashes · transparent input shapes'],
  phase===1?['missing','Omitted · construct the result']:['target','Amber · construction result'],
  ['z','Dash-dot · auxiliary axis']];
const api={lessons,scene,create,art,legend,hintAnchor,clipStrip,rim};
root.FormAdvancedLessons=api;
if(node)module.exports=api;
})(globalThis);
