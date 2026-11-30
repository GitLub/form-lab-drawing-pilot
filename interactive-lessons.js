(function (root) {
'use strict';

const node = typeof module === 'object' && module.exports;
const base = node ? require('./academy.js') : root.FormAcademy;
const G = node ? require('./geometry.js') : root.FormGeometry;
const H = node ? require('./guides.js') : root.FormGuides;
const O = node ? require('./object-lessons.js') : root.FormObjectLessons;
const A = node ? require('./advanced-lessons.js') : root.FormAdvancedLessons;
const eye = {shape:'cube', projection:'orthographic', yaw:32, pitch:-23, roll:0};
const colors = ['#8a4618', '#634481', '#14635b'];
const patterns = ['18 4', '8 4', '2 4'];
const names = ['X · width', 'Y · height', 'Z · depth'];

function lesson(id, level, title, kind, prompts, explanation, criteria) {
  return {id, level, title, visual:{kind}, minutes:8, goal:prompts[0], steps:prompts,
    explanation, checks:criteria, variants:2};
}
const added = [
  lesson('rotate-around-y',4,'Turn a solid around Y','turn',[
    'Observe the rectangular box. Locate its vertical axis and the wide and narrow faces.',
    'Predict a +45° turn around Y. Keep the camera and the vertical axis fixed.',
    'Compare the width and depth directions after the turn.'
  ],'Both drawings use the same orthographic camera and origin. Only the box turns. Its vertical edge family therefore keeps the same direction and length.',[
    'Track the wide and narrow faces','Keep the vertical direction','Carry the given turn into the drawing']),
  lesson('hidden-faces',4,'Find the faces you cannot see','faces',[
    'Follow the three edge families around the box. Notice which faces meet at the rear corner.',
    'Identify the three faces behind the box. Reconstruct the edges where they meet using dashed strokes.',
    'Check the rear faces marked X, Y and Z and find their common corner.'
  ],'A face is front-facing when its outward normal points toward the camera. The three back-facing faces meet at the hidden corner. An edge shared by two back-facing faces is hidden.',[
    'Locate the rear corner','Connect the correct vertices','Distinguish hidden from visible']),
  lesson('spatial-memory',4,'Rebuild a view from memory','memory',[
    'Study the base opening, the apex position and the axis. Mark their relationships mentally.',
    'Rebuild the view from memory. The study is covered at this stage.',
    'Compare the placement of the apex, the ellipse and the tangent sides.'
  ],'The recovered view uses the same camera and cone as the study. Start your next attempt with two landmarks: the apex and the center of the base.',[
    'Remember the overall proportions','Place the apex and base','Follow the tangent sides']),
  lesson('predict-tilt',4,'Predict a tilt around X','tilt',[
    'Study the base orientation and centerline. The camera remains fixed.',
    'Predict a +28° tilt around local X. Rebuild the cylinder, including the new opening of both bases.',
    'Follow the centerline and compare how the two identical bases open.'
  ],'The entire cylinder turns by the given angle about X before the camera turns around Y. The bases remain equal orthographic projections and their centers remain on the projected axis.',[
    'Predict the direction of tilt','Keep the two bases equal','Align the centerline and bases']),
  lesson('stack-volumes',5,'Stack two volumes','stack',[
    'Find the shared horizontal plane and the centers of both rectangular blocks.',
    'Place the upper block on the marked footprint. Connect its corners to the top plane.',
    'Compare the footprint and verticals in the transparent construction.'
  ],'The upper block starts at exactly the height where the lower block ends. The contact region is its footprint on that plane. Gray dotted lines are construction edges of the transparent blocks.',[
    'Seat the upper block on the plane','Keep matching edges parallel','Place the footprint inside the base']),
  lesson('subdivide-box',5,'Subdivide a box','divide',[
    'Find the middle of the long dimension. An inner rectangle marks a plane through the box.',
    'Draw the rectangular section through the four midpoints of the long edges.',
    'Check that the section is parallel to both end faces.'
  ],'Every section vertex uses the same midpoint in X and keeps the original Y and Z bounds. In this orthographic view, the diagonals across the top meet at its projected center.',[
    'Locate all four midpoints','Keep the section parallel','Close the section']),
  lesson('align-axis',5,'Align two blocks to one axis','align',[
    'Find the line through the center of the long block.',
    'Place the second block on that axis at the marked distance. Keep its edge families parallel.',
    'Check that the projected axis passes through both centers.'
  ],'The two block centers share their Y and Z coordinates. Only X changes. The axis passes through the volume centers, which may sit inside their projected outlines.',[
    'Place the second center','Carry the edge families across','Keep the specified gap']),
  lesson('intersect-blocks',5,'Draw the overlap of two blocks','intersection',[
    'Study two transparent, axis-aligned blocks. In each direction, locate the interval both blocks share.',
    'Build the shared volume. Its limits are the larger lower bound and smaller upper bound on each axis.',
    'Compare all eight corners of the amber overlap with the boundaries of both blocks.'
  ],'The overlap is a rectangular prism. Each bound comes directly from one of the original boxes. The transparent wireframes show the complete intersection, including internal edges.',[
    'Find the overlapping intervals','Combine the three interval pairs','Place the eight overlap corners'])
];

const condensed = [
  ['Follow one smooth stroke between each pair of dots.','Join each pair in one pass. Lift before starting the next.','Compare where each stroke lands and how it bends.'],
  ['Follow the C curve and the change of bend in the S curve.','Rehearse each curve, then join its dots in one motion.','Compare the width, height and continuity of the bends.'],
  ['Notice how the squares touch the circles at four extremes.','Draw both closed loops inside their frames.','Compare equal width and height, then check the join.'],
  ['Find the two perpendicular axes and four extrema.','Draw the ellipse through all four marked points.','Compare the two halves on each side of the axes.'],
  ['Trace each X, Y and Z edge family to a shared corner.','Reconstruct the omitted edges. Use dashes for edges behind the box.','Check each corner and the direction and visibility of its edges.'],
  ['Find the equal base ellipses and the tangent side contours.','Complete the missing curves and sides. Use a light centerline.','Compare ellipse openings and where the sides meet the bases.'],
  ['Find the apex and the tangent joins on the base.','Rebuild the omitted parts. Connect the apex to the tangent joins.','Compare the apex, base arc and joins with the guide.'],
  ['Separate the silhouette from the three construction circles.','Rebuild the omitted internal arcs. Use dashes for rear arcs.','Compare the smooth silhouette and the orientation of each circle.'],
  ['Find the depth edges that converge toward the center.','Complete the box and extend the Z edges lightly.','Check the single finite point and the parallel X and Y families.'],
  ['Follow the two horizontal edge families away from the near vertical.','Complete both receding families. Keep the verticals parallel.','Compare both directions against the shared vanishing line.'],
  ['Look for convergence in all three edge families.','Complete the missing edges and predict each convergence direction.','Compare all three directions. A vanishing point can lie outside the frame.'],
  ['Match edge families across the two views.','Draw the same box in each panel. Compare direction and size.','Explain which edges converge and which remain parallel.']
];
const lessons = base.lessons.map((item,index)=>({
  ...item, steps:condensed[index], variants:index === 4 || (index >= 8 && index <= 10) ? 2 : 1
})).concat(added,O.lessons,A.lessons);
const levels = base.levels.map(level=>{
  if (level.number===4) return {...level,available:true,description:'Turn, remember and reconstruct solids.'};
  if (level.number===5) return {...level,available:true,description:'Stack, divide, align and intersect volumes.'};
  if (level.number===6) return {...level,available:true,description:'Build cameras, cups, furniture and vehicles from solids.'};
  if (level.number===7) return {...level,available:true,description:'Construct intersections and assemble complex forms.'};
  return {...level, description:level.description.replace(/^Planned: /,'').replace(/^./,s=>s.toUpperCase())};
});
const lookup = new Map(lessons.map(item=>[item.id,item]));
const lockedObjects = new Map();
const xyz = (a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const center = bounds=>xyz(bounds[0],bounds[1],.5);
const fmt = n=>Number(n.toFixed(3));
const point = p=>p.slice(0,2).map(fmt).join(',');
const segment = (a,b,attrs='')=>'<path d="M'+point(a)+'L'+point(b)+'" '+attrs+'/>';
const boxKind = (item)=>item.visual.kind==='perspective'||item.id==='box-structure';
const bounds = (min,max)=>[min,max];

function boxEdges(limits,view,turn=0) {
  const rotate = p=>G.rotate(p,{yaw:turn});
  return G.scene({shape:'cube'}).features.map(feature=>{
    const world = feature.samples.map(s=>rotate(s.p.map((n,i)=>n<0?limits[0][i]:limits[1][i])));
    const mid = xyz(...world,.5);
    return {
      id:feature.id,axis:Number(feature.id.split('-')[1]),world,
      points:world.map(p=>G.project(p,view)),
      visible:feature.samples[0].n.some(n=>G.facing(mid,rotate(n),view))
    };
  });
}

function overlap(a,b) {
  const low = a[0].map((n,i)=>Math.max(n,b[0][i]));
  const high = a[1].map((n,i)=>Math.min(n,b[1][i]));
  return low.every((n,i)=>n<high[i]) ? [low,high] : null;
}
function construction(kind,variant) {
  const v = {...eye,yaw:variant? -32:32,pitch:variant?-33:-24};
  const main = bounds([-1.55,-1,-.9],[1.55,.35,.9]);
  const small = variant ? bounds([-.8,.35,-.6],[.38,1.45,.3]) : bounds([-.35,.35,-.45],[.95,1.43,.55]);
  if (kind==='stack') return {v,parents:[main],target:small,
    footprint:bounds([small[0][0],.35,small[0][2]],[small[1][0],.35,small[1][2]])};
  if (kind==='divide') return {v,parents:[main],target:bounds([0,-1,-.9],[0,.35,.9])};
  if (kind==='align') {
    const a=bounds([-2,-.43,-.48],[-.35,.43,.48]), b=bounds([.55,-.62,-.65],[1.92,.62,.65]);
    return {v,parents:[a],target:b,axis:[[-2.32,0,0],[2.26,0,0]],marker:center(b)};
  }
  const a = bounds([-1.75,-.53,-.82],[1.45,.58,.76]);
  const b = variant ? bounds([-.32,-1.25,-.15],[.88,1.36,1.23]) : bounds([-.72,-1.17,-.38],[.62,1.36,1.19]);
  return {v,parents:[a,b],target:overlap(a,b)};
}
const constructKinds = new Set(['stack','divide','align','intersection']);
function frameFor(points) {
  const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  const lx=Math.max(0,Math.min(...xs)-46), ux=Math.min(800,Math.max(...xs)+46);
  const ly=Math.max(0,Math.min(...ys)-39), uy=Math.min(560,Math.max(...ys)+39);
  const width=Math.ceil(Math.max(ux-lx,(uy-ly)*1.25,350));
  const height=Math.ceil(Math.max(uy-ly,width*.64));
  return [Math.round(Math.max(0,Math.min(800-width,(lx+ux-width)/2))),
    Math.round(Math.max(0,Math.min(560-height,(ly+uy-height)/2))),width,height];
}
function modelPoints(v) {
  return G.scene(v).features.flatMap(f=>f.samples.map(s=>G.project(s.p,v)));
}

function create(item,variant=0) {
  const {kind}=item.visual;
  if(kind==='object'||kind==='advanced'){
    const key=item.id+'@'+variant;
    const library=kind==='object'?O:A;
    if(!lockedObjects.has(key))lockedObjects.set(key,library.create(item,variant,frameFor));
    return lockedObjects.get(key);
  }
  const c={item,variant,kind:item.id==='box-structure'?'box':kind,frame:[0,0,800,560]};
  if(kind==='warm')c.frame=[90,89,620,400];
  if (boxKind(item)||kind==='faces') {
    const visual = kind==='faces' ? {view:{...base.view('box'),yaw:variant?-35:31}} : {
      ...item.visual,view:{...item.visual.view}
    };
    if (variant && kind==='perspective') {
      if(item.id==='one-point') visual.offset=[-1.15,-.7,0];
      else visual.view.yaw=-visual.view.yaw;
    }
    if (variant && item.id==='box-structure') visual.view.yaw=-32;
    const {edges,guides}=base.boxData(visual);
    const visible=edges.filter(edge=>edge.visible);
    const chosen=kind==='faces' ? edges.filter(edge=>!edge.visible) :
      colors.map((_,axis)=>visible.find(edge=>edge.axis===axis)).filter(Boolean).concat(
        item.id==='box-structure' ? edges.filter(edge=>!edge.visible).slice(0,1):[]);
    c.edges=edges; c.guides=guides; c.missing=new Set(chosen.map(e=>e.id));
    if(kind==='faces'){
      const v=visual.view;
      c.rear=G.scene(v).faces.map(face=>{
        const mid=face.points.reduce((sum,p)=>sum.map((n,i)=>n+p[i]/4),[0,0,0]);
        return {mid,normal:face.normal,points:face.points.map(p=>G.project(p,v)),mark:G.project(mid,v)};
      }).filter(face=>!G.facing(face.mid,face.normal,v));
    }
    c.frame=frameFor(edges.flatMap(e=>e.points));
  } else if (constructKinds.has(kind)) {
    c.parts=construction(kind,variant);
    const {parents,target,v,axis}=c.parts;
    c.frame=frameFor([...parents,target].flatMap(b=>boxEdges(b,v).flatMap(e=>e.points))
      .concat((axis||[]).map(p=>G.project(p,v))));
  } else if(kind==='turn') {
    const v={...eye,yaw:variant?-30:23};
    const b=bounds([-1.45,-.9,-.56],[1.45,.9,.56]);
    c.before=boxEdges(b,v);
    c.edges=boxEdges(b,v,45);
    c.axis=[[0,-1.2,0],[0,1.2,0]].map(p=>G.project(p,v));
    c.frame=frameFor([...c.before,...c.edges].flatMap(e=>e.points).concat(c.axis));
  } else if (kind==='memory'||kind==='tilt'||kind==='solid') {
    c.v=item.visual.view||{...eye,shape:kind==='memory'?'cone':'cylinder',yaw:variant?-31:32,pitch:kind==='tilt'?(variant?-43:-13):(variant?-41:-23),hidden:true};
    c.target=kind==='tilt'?{...c.v,pitch:c.v.pitch+28}:c.v;
    c.missing=kind==='solid'?G.chooseMissing(c.v):[];
    c.frame=frameFor(modelPoints(c.v).concat(c.target===c.v?[]:modelPoints(c.target)));
  }
  return c;
}
function edgeArt(edges, {families=false, stage=3, missing=new Set(), task=false}={}) {
  return edges.filter(e=>(!task||!missing.has(e.id))&&(stage>1||e.visible)&&
    (stage!==1||families===false||e.axis===0)).map(e=>{
    const label=names[e.axis].slice(0,1);
    const width=!task&&missing.has(e.id)?4:3;
    const dash=e.visible?(families?patterns[e.axis]:''):'5 5';
    return segment(...e.points,'fill="none" stroke="'+(families?colors[e.axis]:e.visible?'#212a26':'#54625d')+
      '" stroke-width="'+width+'" data-edge="'+e.id+'" data-visible="'+e.visible+'" data-family="'+label+'"'+
      (dash?' stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round"');
  }).join('');
}
function extensions(c) {
  if(!c.guides)return '';
  const d=c.guides;
  const lines=colors.map((color,axis)=>{
    const edge=c.edges.find(e=>e.visible&&e.axis===axis);
    if(!edge)return '';
    const h=H.cross([...edge.points[0].slice(0,2),1],[...edge.points[1].slice(0,2),1]);
    const ends=H.clip(h);
    return ends.length?segment(...ends,'stroke="'+color+'" stroke-width="1.3" stroke-dasharray="4 4"'):'';
  }).join('');
  const horizon=d.horizon.length?segment(...d.horizon,'stroke="#586660" stroke-width="1.2" stroke-dasharray="8 6"'):'';
  const marks=d.axes.map((a,i)=>a.point&&a.point.every(Number.isFinite)&&a.point[0]>=0&&a.point[0]<=800&&a.point[1]>=0&&a.point[1]<=560?
    '<circle cx="'+fmt(a.point[0])+'" cy="'+fmt(a.point[1])+'" r="5" fill="'+colors[i]+'"/><text x="'+fmt(a.point[0]+8)+'" y="'+fmt(a.point[1]-9)+'" fill="'+colors[i]+'" font-size="17">'+a.axis+'</text>':'').join('');
  return '<g data-guides>'+horizon+lines+marks+'</g>';
}
function labelFamilies(c) {
  const [x,y,w,h]=c.frame;
  return colors.map((color,axis)=>{
    const v=c.edges.filter(e=>e.visible&&e.axis===axis);
    if(!v.length)return '';
    const e=v.reduce((a,b)=>b.points[0][1]+b.points[1][1]<a.points[0][1]+a.points[1][1]?b:a);
    const [mx,my]=xyz(...e.points,.5);
    const tx=Math.max(x+14,Math.min(x+w-14,mx)), ty=Math.max(y+19,Math.min(y+h-15,my-13));
    return '<circle cx="'+fmt(tx)+'" cy="'+fmt(ty-4)+'" r="11" fill="#fffefa" stroke="'+color+'"/>'+
      '<text x="'+fmt(tx)+'" y="'+fmt(ty+1)+'" text-anchor="middle" fill="'+color+'" font-size="15" font-weight="700">'+names[axis][0]+'</text>';
  }).join('');
}
function outline(b,v,attrs) {
  const seen=new Set();
  return boxEdges(b,v).map(e=>{
    const key=e.points.map(point).sort().join('/');
    if(seen.has(key)||point(e.points[0])===point(e.points[1]))return '';
    seen.add(key);
    return segment(...e.points,attrs);
  }).join('');
}
function cubeArt(c,solution,guides,stage) {
  const {v,parents,target,footprint,axis,marker}=c.parts;
  const helper='fill="none" stroke="#52665f" stroke-width="2" stroke-dasharray="3 5"';
  const shape='fill="none" stroke="#8a4618" stroke-width="3.6" stroke-linejoin="round"';
  let image=parents.map(b=>outline(b,v,helper)).join('');
  if(solution&&stage>1)image+=outline(target,v,shape);
  const details=[];
  if(footprint)details.push(outline(footprint,v,'stroke="#14635b" stroke-width="2.5" stroke-dasharray="7 4"'));
  if(axis)details.push(segment(...axis.map(p=>G.project(p,v)),helper));
  if(c.kind==='divide'){
    const [a,b]=parents[0],p1=G.project([a[0],b[1],a[2]],v),p2=G.project([b[0],b[1],b[2]],v);
    const p3=G.project([a[0],b[1],b[2]],v),p4=G.project([b[0],b[1],a[2]],v);
    details.push(segment(p1,p2,helper),segment(p3,p4,helper));
  }
  if(marker){
    const [x,y]=G.project(marker,v);
    details.push('<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="4" fill="#14635b"/>');
  }
  return image+(guides?'<g data-guides>'+details.join('')+'</g>':'');
}
function art(c, phase, {guides=true, stage=3,hint=0}={}) {
  if(c.kind==='object')return O.art(c,phase,{guides,stage,hint});
  if(c.kind==='advanced')return A.art(c,phase,{guides,stage,hint});
  const solution=phase!=='task';
  if(c.kind==='comparison'||c.kind==='warm') {
    if(c.kind==='comparison'&&phase==='task')return '<text x="200" y="510" text-anchor="middle" font-size="18">Perspective</text><text x="600" y="510" text-anchor="middle" font-size="18">Orthographic</text><path d="M400 70V480" stroke="#829188" stroke-dasharray="5 6"/>';
    if(c.kind==='warm'){
      const full=base.diagram(c.item,solution);
      if(guides||['lines','curves'].includes(c.item.visual.key))return full;
      return full.replace(/<g opacity="\.65" stroke-dasharray="3 3">.*?<\/g>(?=<g stroke-width|<\/g>$)/,'')
        .replace(/<path [^>]*stroke-dasharray="4 6"[^>]*\/>/g,'');
    }
    return base.diagram(c.item,solution&&guides);
  }
  if(c.parts)return cubeArt(c,solution,guides,stage);
  if(c.kind==='memory'&&!solution)return '';
  if(c.kind==='tilt'||c.kind==='memory'||c.kind==='solid'){
    if(c.kind==='tilt'&&!solution)return guides?axisArt(c.target):'';
    const v=phase==='observe'?c.v:c.target;
    const rm=c.kind==='solid'&&phase!=='observe'?c.missing:[];
    const outline=G.render({...v,hidden:v.hidden&&stage>1},{missing:rm,reveal:solution});
    return outline+(guides&&stage>1?axisArt(v):'');
  }
  const edges=phase==='observe'&&c.before?c.before:c.edges;
  let extra='';
  if(guides&&stage>1&&c.axis) extra=segment(...c.axis,'stroke="#54625d" stroke-width="1.5" stroke-dasharray="5 5"');
  if(guides&&stage===3&&solution&&c.guides&&c.kind!=='faces') extra=extensions(c);
  const showRear=guides&&phase==='solution'&&c.rear;
  if(showRear)extra+=rearArt(c.rear);
  const noClues=c.kind==='turn';
  if(!solution&&noClues)return extra;
  const families=solution;
  return extra+edgeArt(edges,{families,stage,missing:c.missing,task:!solution})+
    (showRear?rearArt(c.rear,true):guides&&solution&&stage>1&&c.kind!=='turn'?labelFamilies(c):'');
}
function axisArt(v) {
  if(!['cone','cylinder'].includes(v.shape))return '';
  const h=G.defaults[v.shape][1]/2;
  return '<g data-guides>'+segment(G.project([0,-h,0],v),G.project([0,h,0],v),
    'stroke="#14635b" stroke-width="2.1" stroke-dasharray="8 5"')+'</g>';
}
function rearArt(faces,labels=false) {
  return faces.map(face=>{
    const axis=face.normal.findIndex(n=>n!==0), color=colors[axis], [x,y]=face.mark.map(fmt);
    if(labels)return '<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="middle" font-size="15" font-weight="700" paint-order="stroke" stroke="#fffefa" stroke-width="3">'+names[axis][0]+' rear</text>';
    return '<polygon points="'+face.points.map(point).join(' ')+'" fill="'+color+'" fill-opacity=".09"/>';
  }).join('');
}
function hero(level) {
  const items=['ellipse-axes','box-structure','two-point','rotate-around-y','intersect-blocks'];
  if (level===6) {
    const a=create(lookup.get('object-camera'));
    return {frame:a.frame,art:art(a,'observe',{guides:false})};
  }
  if(level===7){
    const a=create(lookup.get('advanced-rotated-boxes'));
    return {frame:a.frame,art:art(a,'solution',{guides:false})};
  }
  const c=create(lookup.get(items[level-1]||'three-point'));
  return {frame:c.frame,art:art(c,'solution',{guides:level===1||level===3})};
}
function legend(c,phase=0,stage=3) {
  if(c.kind==='object')return O.legend(phase,stage);
  if(c.kind==='advanced')return A.legend(phase);
  if (c.parts)return [['wire','Dotted · transparent construction'],['target','Amber · target volume or section']];
  if (c.edges)return [['x',names[0]],['y',names[1]],['z',names[2]],['hidden','Short dashes · hidden'],...(c.missing?[['missing','Omitted · complete in Draw']]:[])];
  if (c.kind==='solid'||c.kind==='memory'||c.kind==='tilt')return [['visible','Dark · visible'],['hidden','Short dashes · hidden'],['wire','Green · guide axis when applicable']];
  return [];
}

function orbit(c,yaw,pitch){
  return (c.kind==='advanced'?A:O).create(c.item,c.variant,frameFor,{...c.view,yaw,pitch});
}
function hintAnchor(c){return (c.kind==='advanced'?A:O).hintAnchor(c);}
const api={lessons,levels,lookup,create,art,hero,legend,overlap,boxEdges,construction,orbit,hintAnchor};
root.FormInteractiveLessons=api;
if(node)module.exports=api;
})(globalThis);
