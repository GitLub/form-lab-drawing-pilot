(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./geometry.js'):root.FormGeometry;
const H=typeof module!=='undefined'?require('./guides.js'):root.FormGuides;
const W=typeof module!=='undefined'?require('./warmup.js'):root.FormWarmup;
const view=(shape,extra={})=>({shape,yaw:32,pitch:-22,roll:0,fov:50,projection:'perspective',hidden:true,solid:false,...extra});
const lessons=[
 {id:'confident-lines',level:1,title:'Connect two points',minutes:4,visual:{kind:'warm',key:'lines'},
  goal:'Make one deliberate stroke instead of repairing a line with many short marks.',
  steps:['Mark each pair of endpoints. Rehearse the movement above the paper or screen.','Join the first pair with one continuous stroke. Lift before the next pair.','Repeat the three lines. Prioritize a smooth movement, then compare where you landed.'],
  checks:['I compared the start and end of each stroke.','I looked for a continuous line rather than several corrections.','I chose one adjustment for my next attempt.'],
  explanation:'The straight reference joins the marked endpoints exactly. Your stroke does not need to match it perfectly. Notice a consistent overshoot, undershoot or bend and change one thing on the next pass.'},
 {id:'continuous-curves',level:1,title:'Keep a curve flowing',minutes:4,visual:{kind:'warm',key:'curves'},
  goal:'Control a continuous C curve and an S curve without stopping at each change of direction.',
  steps:['Locate the start and end dots. Study the example before drawing.','Rehearse the whole curve, including the change in direction in the S.','Draw each curve in one movement. Leave your first attempt visible for comparison.'],
  checks:['I checked that the direction changes smoothly.','I compared the overall width and height.','I identified any stop or sharp corner in my stroke.'],
  explanation:'The C curve keeps turning in one direction. The S curve changes the direction of its bend smoothly. Compare the whole movement, not a small local wobble.'},
 {id:'balanced-circles',level:1,title:'Build a balanced circle',minutes:5,visual:{kind:'warm',key:'circles'},
  goal:'Use equal height and width to judge a circle before adding detail.',
  steps:['Use the square and center marks as a frame. Locate four equally distant extremes.','Rehearse a complete loop, then draw each circle once.','Compare the large and small circles. Repeat on a new sheet or clear the pad.'],
  checks:['I compared the circle’s height with its width.','I checked the four extremes against the center.','I looked for a smooth join where the stroke closes.'],
  explanation:'A circle has the same radius in every direction. The square’s sides touch its four extremes. An unequal width and height gives an ellipse, not a circle.'},
 {id:'ellipse-axes',level:1,title:'Balance an ellipse',minutes:5,visual:{kind:'warm',key:'ellipses'},
  goal:'Use two perpendicular axes to organize the symmetry of an ellipse.',
  steps:['Locate the major and minor axes and the four endpoints.','Rehearse the loop. Draw the ellipse through the four endpoints.','Compare opposite halves about both axes. Avoid pointed ends.'],
  checks:['I checked that both axes cross at the ellipse’s center.','I compared opposite halves for symmetry.','I looked for rounded ends and a continuous curve.'],
  explanation:'This flat ellipse is symmetric about its major and minor axes. These are guides for this diagram. In perspective, a projected circle’s center need not coincide with the center of its image ellipse.'},
 {id:'box-structure',level:2,title:'Read a box as three directions',minutes:6,visual:{kind:'solid',view:view('box')},
  goal:'Connect the corners of a box using three consistent families of edges.',
  steps:['Study the example. Find the three directions that meet at a corner.','Copy the visible clues and reconstruct the missing edges.','Use a dashed line for an edge behind the surface, then reveal and compare.'],
  checks:['I followed each edge to its two corners.','I compared edges in the same directional family.','I distinguished hidden edges from missing edges.'],
  explanation:'The thick lines are the reconstructed edges; dashes identify hidden portions. The corners come from one projected 3D box, so all edges in a family share the same vanishing direction.'},
 {id:'cylinder-axis',level:2,title:'Connect a cylinder’s bases',minutes:6,visual:{kind:'solid',view:view('cylinder',{projection:'orthographic'})},
  goal:'Connect two circular bases with tangent side contours and a shared axis.',
  steps:['Study the two bases in this orthographic view. Their projected sizes are equal.','Rebuild the missing base and side portions. Mark the centerline lightly.','Check where each side contour meets a base before revealing the construction.'],
  checks:['I compared the opening and size of both ellipses.','I checked that the sides meet the bases smoothly.','I used the centerline to relate the two base centers.'],
  explanation:'In this orthographic view, parallel circular bases project as equal ellipses. The centerline joins their centers. In perspective the far base can appear smaller, and a projected circle center is not generally the ellipse’s center.'},
 {id:'cone-tangency',level:2,title:'Locate a cone’s apex',minutes:6,visual:{kind:'solid',view:view('cone',{projection:'orthographic',yaw:25,pitch:-30})},
  goal:'Relate the apex, axis and circular base without inventing corners in the silhouette.',
  steps:['Locate the apex and the center of the base in the example.','Reconstruct the missing contours from the apex to the base.','Check the tangent joins. Do not assume they occur at the ellipse’s leftmost and rightmost points.'],
  checks:['I compared the apex position with the base.','I checked smooth tangent joins at the base.','I separated the hidden base arc from the visible contour.'],
  explanation:'The side contours are true tangent generators of this cone for the current view. The guide axis joins the apex to the center of the base; it is a construction aid, not a surface edge.'},
 {id:'sphere-orientation',level:2,title:'Separate contour from construction',minutes:5,visual:{kind:'solid',view:view('sphere',{projection:'orthographic',yaw:28,pitch:-25})},
  goal:'Keep the sphere’s circular silhouette while using internal circles to show orientation.',
  steps:['Observe the outer circle and the three perpendicular construction circles.','Draw the silhouette first. Rebuild the missing internal portions.','Use dashes where a construction circle passes behind the sphere.'],
  checks:['I kept the silhouette circular in this centered view.','I treated internal circles as guides, not sharp edges.','I compared visible and hidden portions consistently.'],
  explanation:'The sphere’s silhouette stays circular in this centered view. Its inner curves are circles on three perpendicular planes, projected by the same engine as the other forms. They are not seams or edges.'},
 {id:'one-point',level:3,title:'Find one vanishing point',minutes:7,visual:{kind:'perspective',view:view('cube',{yaw:0,pitch:0,fov:64}),offset:[1.15,-.7,0]},
  goal:'Distinguish parallel image directions from the family that converges in one-point perspective.',
  steps:['The box is off center so that its receding edges are visible. Copy it on paper or screen.','Extend the depth edges lightly. Keep horizontal and vertical families parallel.','Predict where the depth extensions meet, then reveal the guides.'],
  checks:['I found a common point for the depth family.','I kept the other two families parallel.','I distinguished the horizon guide from a box edge.'],
  explanation:'Only the Z family has a finite vanishing point here. X and Y are parallel to the image plane, so their vanishing points are at infinity. Moving the box off center changes its position, not those directions.'},
 {id:'two-point',level:3,title:'Follow two edge families',minutes:7,visual:{kind:'perspective',view:view('cube',{yaw:35,pitch:0,fov:76}),offset:[0,-.65,0]},
  goal:'Track two receding horizontal families while keeping verticals parallel.',
  steps:['Find the two families running away from the nearest vertical edge.','Copy the box and extend each family in its own direction. Use extra paper if a point is outside the frame.','Keep the vertical edges parallel, then reveal and compare.'],
  checks:['I did not mix the X and Z edge families.','I checked that their finite vanishing points share the horizon.','I kept the Y family parallel.'],
  explanation:'The X and Z vanishing points lie on the same vanishing line of the horizontal support plane. Y has its vanishing point at infinity. A point outside the frame is still valid; it is not moved to the edge of the picture.'},
 {id:'three-point',level:3,title:'Notice vertical convergence',minutes:7,visual:{kind:'perspective',view:view('cube',{yaw:35,pitch:-26,fov:76}),offset:[0,0,0]},
  goal:'Recognize how a tilted view adds a third finite vanishing point.',
  steps:['Copy the tilted box. Separate X, Y and Z families before extending any line.','Predict where the vertical family converges. The point may be beyond the drawing frame.','Reveal the guides and compare the direction of each family.'],
  checks:['I used a different vanishing direction for each family.','I noticed that vertical edges no longer stay parallel.','I checked that X and Z still share a support-plane vanishing line.'],
  explanation:'All three axis directions have finite vanishing points in this view. The Y point generally lies off screen. The displayed support-plane vanishing line belongs to XZ; it is not the edge of the object.'},
 {id:'projection-comparison',level:3,title:'Compare two projections',minutes:6,visual:{kind:'comparison',view:view('box',{yaw:30,pitch:-20})},
  goal:'Explain what changes between perspective and orthographic projection.',
  steps:['Study the same box orientation in both panels.','Draw both views and compare one matching family of edges.','Write or say one difference in convergence and one difference in apparent size before revealing the explanation.'],
  checks:['I compared matching edges, not different orientations.','I noticed convergence in perspective and parallel families in orthographic.','I did not mistake automatic framing for a change in the box dimensions.'],
  explanation:'Perspective divides image coordinates by camera depth, allowing convergence and size reduction with distance. Orthographic projection uses a constant scale, so a parallel edge family stays parallel. Each view is framed to fit; compare structure rather than pixel size.'}
];
const levels=[
 {number:1,title:'Line Control',description:'Build deliberate lines, circles and ellipses.',available:true},
 {number:2,title:'Primitive Forms',description:'Understand boxes, cylinders, cones and spheres.',available:true},
 {number:3,title:'Perspective',description:'Read convergence in one, two and three directions.',available:true},
 {number:4,title:'Spatial Thinking',description:'A future guided path through rotation, memory and reconstruction. Existing Challenges remain available.',available:false},
 {number:5,title:'Form Construction',description:'Planned: combine and divide volumes with consistent construction.',available:false},
 {number:6,title:'Object Drawing',description:'Planned: turn simple volumes into recognizable objects.',available:false},
 {number:7,title:'Advanced Construction',description:'Planned: verified intersections and complex spatial construction.',available:false}
];
const ids=new Set(lessons.map(l=>l.id)),key='formlab.v03.academy';
function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;}
function normalize(raw){const completed={};if(!raw||raw.schema!==1||!Array.isArray(raw.completed))return {schema:1,completed:[]};for(const x of raw.completed.slice(0,200))if(x&&ids.has(x.id)&&validDate(x.date))completed[x.id]={id:x.id,date:x.date};return {schema:1,completed:lessons.filter(l=>completed[l.id]).map(l=>completed[l.id])};}
function decode(text){if(typeof text!=='string'||text.length>16384)throw Error('Use an Academy progress file smaller than 16 KB.');let raw;try{raw=JSON.parse(text);}catch{throw Error('This file is not valid JSON.');}if(raw?.schema!==1||!Array.isArray(raw.completed))throw Error('This is not an Academy progress file.');return normalize(raw);}
function canComplete(lesson,state){return !!lesson&&state.revealed===true&&state.practiced===true&&Array.isArray(state.checks)&&lesson.checks.every((_,i)=>state.checks[i]===true);}
function complete(progress,id,state,date){const lesson=lessons.find(l=>l.id===id);if(!canComplete(lesson,state)||!validDate(date))return normalize(progress);return normalize({schema:1,completed:[...normalize(progress).completed,{id,date}]});}
function merge(a,b){return normalize({schema:1,completed:[...normalize(a).completed,...normalize(b).completed]});}
function summary(raw,level){const p=normalize(raw),set=new Set(p.completed.map(x=>x.id)),group=lessons.filter(l=>!level||l.level===level);return {done:group.filter(l=>set.has(l.id)).length,total:group.length,next:group.find(l=>!set.has(l.id))?.id||null};}
function createStore(storage){let progress={schema:1,completed:[]},persistent=true;try{progress=normalize(JSON.parse(storage.getItem(key)||'null'));}catch{persistent=false;}
 return {get:()=>normalize(progress),persistent:()=>persistent,save(p){progress=normalize(p);try{storage.setItem(key,JSON.stringify(progress));persistent=true;}catch{persistent=false;}return this.get();}};}
const num=n=>Number(n.toFixed(3)),pt=p=>p.slice(0,2).map(num).join(',');
const line=(a,b,attrs='')=>`<path d="M${pt(a)}L${pt(b)}" ${attrs}/>`;
function boxData(visual){const v=visual.view,offset=visual.offset||[0,0,0],guides=H.data(v);const edges=G.scene(v).features.map(f=>{const points=f.samples.map(s=>s.p.map((n,i)=>n+offset[i])),mid=points[0].map((n,i)=>(n+points[1][i])/2);return {id:f.id,axis:Number(f.id.split('-')[1]),world:points,points:points.map(p=>G.project(p,v)),visible:f.samples[0].n.some(n=>G.facing(mid,n,v))};});return {edges,guides};}
function warmDiagram(key,solved){const frames={lines:'<g fill="currentColor" stroke="none"><circle cx="20" cy="35" r="3"/><circle cx="245" cy="15" r="3"/><circle cx="20" cy="85" r="3"/><circle cx="245" cy="65" r="3"/><circle cx="20" cy="135" r="3"/><circle cx="245" cy="115" r="3"/></g>',circles:'<rect x="22" y="24" width="106" height="106"/><rect x="164" y="41" width="72" height="72"/><path d="M20 77H130M75 20V134"/>',ellipses:'<path d="M25 77H241M133 35V119"/><circle cx="25" cy="77" r="2"/><circle cx="241" cy="77" r="2"/><circle cx="133" cy="35" r="2"/><circle cx="133" cy="119" r="2"/>',curves:'<g fill="currentColor"><circle cx="30" cy="20" r="3"/><circle cx="30" cy="135" r="3"/><circle cx="230" cy="20" r="3"/><circle cx="35" cy="135" r="3"/></g>'};
 return `<g transform="translate(75 92) scale(2.4)" fill="none" stroke="currentColor" stroke-width="1.2"><g opacity=".65" stroke-dasharray="3 3">${frames[key]}</g>${solved?`<g stroke-width="1.6">${W.paths[key]}</g>`:''}</g>`;
}
function diagram(lesson,solved=false){const visual=lesson.visual,v=visual.view;if(visual.kind==='warm')return warmDiagram(visual.key,solved);
 if(visual.kind==='comparison')return ['perspective','orthographic'].map((projection,i)=>`<g transform="translate(${i*400} 90) scale(.5)">${solved?H.render({...v,projection}):''}${G.render({...v,projection})}</g><text x="${i*400+200}" y="510" text-anchor="middle" font-size="18">${projection==='perspective'?'Perspective':'Orthographic'}</text>`).join('');
 if(visual.kind==='solid'){let svg=G.render(v,{missing:G.chooseMissing(v),reveal:solved});if(solved&&['cone','cylinder'].includes(v.shape)){const h=G.defaults[v.shape][1]/2;svg+=`<g fill="none" stroke="#246d65" stroke-width="2" stroke-dasharray="8 5">${line(G.project([0,-h,0],v),G.project([0,h,0],v))}</g>`;}return svg;}
 const d=boxData(visual),colors=['#97631d','#725488','#246d65'];let svg='';
 if(solved){svg+=`<g fill="none" stroke="#72766f" stroke-width="1.4" stroke-dasharray="9 6">${d.guides.horizon.length?line(...d.guides.horizon):''}</g>`;for(const e of d.edges.filter(e=>e.visible)){const l=H.cross([...e.points[0].slice(0,2),1],[...e.points[1].slice(0,2),1]),seg=H.clip(l);if(seg.length)svg+=`<g fill="none" stroke="${colors[e.axis]}" opacity=".55" stroke-dasharray="4 5">${line(...seg)}</g>`;}}
 svg+=d.edges.map(e=>line(...e.points,`fill="none" stroke="${solved?colors[e.axis]:'#252825'}" stroke-width="2"${e.visible?'':' stroke-dasharray="5 6" opacity=".5"'}`)).join('');
 if(solved)svg+=d.guides.axes.map((a,i)=>a.point&&a.point[0]>=20&&a.point[0]<=780&&a.point[1]>=20&&a.point[1]<=540?`<circle cx="${num(a.point[0])}" cy="${num(a.point[1])}" r="5" fill="${colors[i]}"/><text x="${num(a.point[0])+9}" y="${num(a.point[1])-8}" font-size="17" fill="${colors[i]}">${a.axis}</text>`:'').join('');return svg;
}
function example(lesson){return lesson.visual.kind==='solid'?G.render(lesson.visual.view):diagram(lesson,true);}
function axisLabels(lesson){if(lesson.visual.kind!=='perspective')return [];return H.data(lesson.visual.view).axes.map(a=>`${a.axis}: ${a.infinite?'at infinity — parallel':a.point[0]>=20&&a.point[0]<=780&&a.point[1]>=20&&a.point[1]<=540?'finite point in frame':'finite point outside frame'}`);}
const api={levels,lessons,key,view,normalize,decode,complete,canComplete,merge,summary,createStore,validDate,boxData,diagram,example,axisLabels};root.FormAcademy=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
