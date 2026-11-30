(function (root) {
'use strict';
const node=typeof module==='object'&&module.exports;
const O=node?require('./object-geometry.js'):root.FormObjectGeometry;
const definitions=[
  ['camera','Camera',
    'Find the large body, the front lens axis and the smaller grip.',
    'Extend the lens from the mount. Rebuild the shutter on the top plate.',
    'Compare the depth of the barrel and the shutter’s footprint.',
    'The mount, barrel and recess share a centerline. The shutter sits on the body’s top plane.',
    ['Start with the front face of the body. The lens grows normal to this face.',
      'The two ends of the lens have the same world radius. Their projected sizes can differ.'],
    ['Locate the shared lens axis','Control the lens opening','Seat the shutter on the top']],
  ['coffee-mug','Coffee Mug',
    'Read the open rim, narrower foot and open space inside the handle.',
    'Rebuild the missing handle with three pieces. Leave its opening clear.',
    'Compare both attachment points and the shape of the opening.',
    'The outer and inner rims share the same top plane. The hollow cup and three mitered handles use one view.',
    ['Anchor the handle at two different heights on the same side.',
      'Leave negative space between the outer handle and the cup wall.'],
    ['Keep the opening clear','Locate both attachments','Follow the same depth direction']],
  ['chair','Chair',
    'Identify the seat slab, paired posts and the four points touching the floor.',
    'Extend the missing rear post through the seat height and add the backrest.',
    'Check that the backrest connects the two posts and that their feet share a plane.',
    'The rear posts support the backrest. Every leg ends at the same height in the model.',
    ['Use the seat corners to locate all four posts.',
      'Carry the height of the existing rear post across the backrest using the seat width direction.'],
    ['Keep the legs on the same plane','Locate the missing rear post','Align the backrest to the posts']],
  ['house','House',
    'Read the wall block, triangular gable and roof ridge before studying the openings.',
    'Rebuild the roof and window. Extend the ridge in the wall depth direction.',
    'Check the center of the gable and the window’s alignment to the facade.',
    'The roof is a triangular prism. Its ridge projects along the same world axis as the side walls.',
    ['The gable peak sits over the midpoint of the end wall.',
      'Connect the peaks in the depth direction, keeping the overhang on both sides.'],
    ['Center the gable','Follow the ridge direction','Fit the window to the front plane']],
  ['desk-lamp','Desk Lamp',
    'Follow the circular base, upright, angled arm and tapered shade.',
    'Place the small end of the shade at the arm and widen it toward the opening.',
    'Compare the tilt, the opening and the connection to the arm.',
    'The shade is open at the wide end. Both rims occupy parallel planes perpendicular to the shade axis.',
    ['Fix the narrow end of the shade at the end of the arm.',
      'Imagine a line from the narrow end to the center of the opening. Build both rim planes across it.'],
    ['Attach the narrow end to the arm','Align the two rims','Keep the opening wider']],
  ['vehicle','Vehicle',
    'Find the chassis, tapered cabin and paired wheel axes.',
    'Rebuild the cabin and near front wheel. Locate the far wheel along the same axle.',
    'Check the wheel placement against the rear pair and the cabin against the chassis.',
    'Each wheel pair shares an axle. The cabin is a tapered prism seated on the flat chassis.',
    ['Use the rear wheel pair to judge how far the front pair sits below the chassis.',
      'Find the cabin footprint before placing the smaller roof.'],
    ['Place the wheel centers','Infer the far wheel from the axle','Seat the cabin on the chassis']]
];
const lessons=definitions.map(([id,title,observe,draw,compare,explanation,hints,checks])=>({
  id:'object-'+id,title,level:6,minutes:9,variants:id==='coffee-mug'?3:2,visual:{kind:'object',model:id},
  goal:observe,steps:[observe,draw,compare],explanation,hints,checks
}));
const palette=['#8a4618','#634481','#14635b'];
const dashes=['16 5','8 4','2 4'];
const n=v=>Number(v.toFixed(3));
const xy=p=>p.slice(0,2).map(n).join(',');
const create=(item,variant,frameFor,view)=>{
  const locked=!view;
  view=view||O.view(variant===1?1:0);
  const {model:id}=item.visual;
  const curvedMug=variant===2&&id==='coffee-mug';
  const model=O.refinedModels[curvedMug?'coffee-mug-curved':id];
  if(curvedMug)item={...item,
    steps:['Follow the open rim and outer curve. Look where the handle reaches the wall.',
      'Rebuild the curved handle. Leave space between its inner curve and the cup.',
      'Check that both ends enter the wall and preserve the opening.'],
    explanation:'The two ends enter the thickness of the cup wall. The upper end sits farther from the axis because the body widens upward.'};
  const projected=O.project(model,view);
  const points=locked&&variant<2?O.projectionPoints(O.models[id],view):projected.points;
  return {item,kind:'object',variant,view,model,frame:frameFor(points),groups:clean(projected.groups,model.omit)};
};
function clean(groups,omitted){
  const owners=new Map();
  const score=(line,group)=>Number(line.visible)*4+Number(!omitted.includes(group.id))*2+Number(line.contour);
  for(const group of groups)for(const line of group.runs){
    const [a,b]=line.points;
    // Subpixel fragments and identical joins do not create separate strokes.
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<.10)continue;
    const key=line.points.map(xy).sort().join('/');
    const rank=score(line,group), prior=owners.get(key);
    if(!prior||rank>prior.rank)owners.set(key,{line,rank});
  }
  const keep=new Set([...owners.values()].map(({line})=>line));
  return groups.map(group=>({...group,runs:group.runs.filter(line=>keep.has(line))}));
}
function pathMarkup(group,lines,phase,construction,omitted){
  const buckets=new Map();
  for(const line of lines){
    const key=line.chain?
      [line.chain,line.axis,line.visible,line.contour].join(':'):line.feature+':'+line.visible;
    if(!buckets.has(key))buckets.set(key,{line,paths:[]});
    buckets.get(key).paths.push(line.points.map(xy));
  }
  return [...buckets.values()].map(({line,paths})=>{
    const colored=construction&&line.axis!==null&&line.visible;
    const color=colored?palette[line.axis]:!line.visible?'#54625d':phase==='solution'&&omitted?'#8a4618':'#202822';
    const width=line.visible?(line.contour?3.05:1.85):1.1;
    const dash=line.visible?(colored?dashes[line.axis]:''):'4 5';
    let d='',last='';
    for(const [a,b] of paths){d+=(a===last?'':'M'+a)+'L'+b;last=b;}
    return '<path data-part="'+group.id+'" data-object-edge="'+(line.chain||line.feature)+'" data-visible="'+line.visible+
      '" d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"'+
      (dash?' stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round" stroke-linejoin="round"/>';
  }).join('');
}
function hintAnchor(c){
  const removed=c.groups.filter(g=>c.model.omit.includes(g.id));
  const lines=removed.flatMap(g=>g.runs.filter(r=>r.visible));
  const sorted=lines.map(line=>({line,len:Math.hypot(
    line.points[1][0]-line.points[0][0],line.points[1][1]-line.points[0][1]
  )})).sort((a,b)=>b.len-a.len);
  const samples=sorted.filter((_,i)=>i<2).map(({line})=>line.points[0]);
  return samples.map(p=>'<circle cx="'+n(p[0])+'" cy="'+n(p[1])+'" r="3.6" fill="#fffefa" stroke="#205c4b" stroke-width="2"/>').join('');
}
function art(c,phase,{stage=3,guides=true,hint=0}={}){
  const observe=phase==='observe', task=phase==='task', construction=observe&&stage===2;
  const paths=[];
  for(const group of c.groups){
    const omitted=c.model.omit.includes(group.id);
    if(task&&omitted)continue;
    if(observe&&stage===1&&!group.main)continue;
    paths.push(pathMarkup(group,group.runs.filter(line=>line.visible||guides&&!task),phase,construction,omitted));
    if(guides&&group.axis&&((observe&&stage>1)||task)){
      paths.push('<path data-object-guide d="M'+xy(group.axis[0])+'L'+xy(group.axis[1])+
        '" stroke="#14635b" stroke-width="1.35" stroke-dasharray="10 4 2 4" fill="none"/>');
    }
  }
  if(task&&hint>=3)paths.push('<g data-hint-landmarks>'+hintAnchor(c)+'</g>');
  return paths.join('');
}
function legend(phase,stage){
  if(phase===1)return [['visible','Dark · given contours'],['missing','Omitted · reconstruct these parts']];
  if(phase===2)return [['target','Amber · reconstructed parts'],['visible','Dark · visible'],['hidden','Fine dashes · hidden when guides are on']];
  if(stage===1)return [['visible','Dark · primary volume']];
  if(stage===2)return [['x','X · width'],['y','Y · height'],['z','Z · depth'],['wire','Dash-dot · auxiliary axis'],['hidden','Fine dashes · hidden']];
  return [['visible','Dark · visible contour'],['wire','Dash-dot · auxiliary axis'],['hidden','Fine dashes · hidden when guides are on']];
}
const api={lessons,create,art,legend,hintAnchor,O};
root.FormObjectLessons=api;
if(node)module.exports=api;
})(globalThis);
