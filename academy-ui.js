(function (root) {
'use strict';

const L=root.FormInteractiveLessons, N=root.FormNotebook, P=root.FormInteractivePad;
const $=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const phases=['Observe','Draw','Compare'];
const compareViews=['Overlay','Drawing','Reference'];
const states=new Map(), variants=new Map(), editors=new Map();
let notebook, pad, backupUrl;
function store() {
  if(!notebook){
    let storage;
    try{storage=root.localStorage;}catch{}
    notebook=N.create(storage||{getItem(){throw Error('Browser storage is unavailable.');}});
  }
  return notebook;
}
function stateFor(key,record,object) {
  if(!states.has(key))states.set(key,{
    phase:0, medium:'screen', guides:object?null:true, step:3, compare:'Overlay', opacity:55, hint:0, orbit:null,
    width:4,dashed:false,eraser:false,note:record?.note||'',difficulties:record?.difficulties.slice()||[]
  });
  return states.get(key);
}
function leave() {
  if(pad){pad.destroy();pad=null;}
  if(backupUrl){URL.revokeObjectURL(backupUrl);backupUrl=null;}
}
function status(message){const el=$('academyStatus');if(el)el.textContent=message;}
function storageStatus(){
  if($('academyStorage'))$('academyStorage').textContent=store().persistent()?'Saved on this device':'Temporary in this tab · export a backup';
}
function confirmAction(title,description,action) {
  const dialog=$('academyConfirm'), form=dialog.querySelector('form');
  $('confirmTitle').textContent=title;
  $('confirmDescription').textContent=description;
  form.onsubmit=event=>{
    event.preventDefault();
    const ok=event.submitter?.value==='accept';
    dialog.close();
    if(ok)try {action();}catch(error){status(error.message);storageStatus();}
  };
  dialog.showModal();
}
const confirmDialog='<dialog id="academyConfirm" aria-labelledby="confirmTitle" aria-describedby="confirmDescription"><form method="dialog"><h2 id="confirmTitle"></h2><p id="confirmDescription"></p><div class="ia-actions"><button value="cancel" autofocus>Cancel</button><button class="ia-primary" value="accept">Confirm</button></div></form></dialog>';
const statusBar='<div class="ia-save"><span id="academyStorage"></span><span id="academyStatus" role="status"></span></div>';
function svg(frame,art,label,attrs='') {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+frame.join(' ')+'" '+attrs+' aria-label="'+esc(label)+'"><title>'+esc(label)+'</title>'+art+'</svg>';
}
function levelCard(level,done,next){
  const group=L.lessons.filter(l=>l.level===level.number);
  const reviewed=group.filter(l=>done.has(l.id)).length;
  const image=L.hero(level.number);
  return '<article class="ia-level'+(level.available?'':' ia-planned')+'">'+
    '<div class="ia-level-art" aria-hidden="true">'+svg(image.frame,image.art,'')+'</div>'+
    '<div class="ia-card"><div class="ia-caption"><span>Level '+level.number+'</span><span>'+
    (level.available?reviewed+' / '+group.length+' reviewed':'Planned')+'</span></div><h2>'+level.title+'</h2><p>'+level.description+'</p>'+
    (level.available?'<progress value="'+reviewed+'" max="'+group.length+'" aria-label="'+level.title+' progress"></progress><ol>'+
    group.map(l=>'<li><a href="#academy/'+l.id+'"'+(l===next?' class="ia-recommended"':'')+'><span>'+esc(l.title)+'</span><small>'+
      (l===next?'Next':done.has(l.id)?'Reviewed':l.minutes+' min')+'</small></a></li>').join('')+'</ol>':'')+
    (level.number===7?'<details class="ia-advanced" id="advancedPreview"><summary>Preview · Rotated blocks</summary><div id="advancedBody"></div></details>':'')+
    '</div></article>';
}
function overview(workspace){
  const data=store().get(), done=new Set(data.reviews.map(r=>r.id));
  const next=L.lessons.find(l=>!done.has(l.id));
  const recommended=next||L.lessons[0];
  const sample=L.create(L.lookup.get('box-structure'));
  workspace.innerHTML='<section class="ia-hero"><div class="ia-hero-copy"><p class="ia-caption">Interactive Academy</p>'+
    '<h1>See the form.<br>Draw the structure.</h1><p>Build everyday objects and solve intersections from simple forms. Draw against a fixed geometric view and compare your construction.</p>'+
    '<div class="ia-actions"><a class="ia-primary" href="#academy/'+recommended.id+'">'+(next?(done.size?'Continue':'Start Level 1'):'Revisit the foundations')+' <span aria-hidden="true">→</span></a>'+
    '<a class="ia-secondary" href="#academy/confident-lines">Quick Practice <small>4 min</small></a></div>'+
    '<div class="ia-next"><strong>'+(next?'Next lesson':'Suggested review')+'</strong> '+esc(recommended.title)+'</div></div>'+
    '<div class="ia-hero-art" aria-hidden="true">'+svg(sample.frame,L.art(sample,'solution'),'')+
    '<div class="ia-caption"><span>Box construction</span><span>Width · Height · Depth</span></div></div></section>'+
    '<details class="ia-demo" id="objectDemo"><summary>Rotate a 3D camera model</summary><div id="demoBody"></div></details>'+
    '<section class="ia-path" aria-labelledby="pathTitle"><div class="ia-path-head"><h2 id="pathTitle">Learning path</h2><div>'+
    '<label for="academyProgress">'+done.size+' of '+L.lessons.length+' lessons reviewed</label>'+
    '<progress id="academyProgress" value="'+done.size+'" max="'+L.lessons.length+'"></progress></div></div>'+
    '<div class="ia-grid">'+L.levels.map(level=>levelCard(level,done,next)).join('')+'</div></section>'+
    '<details class="ia-notebook" id="notebook"><summary>Your notebook <span>'+Object.keys(data.drawings).length+' saved drawings</span></summary>'+
    '<p>Keep a local copy of your progress. Drawings and reflection notes stay in this browser unless you export them.</p>'+
    '<div class="ia-backup-grid"><section><h3>Export</h3><label><input id="exportDrawings" type="checkbox"> Include my drawings</label>'+
    '<p class="muted">Your lesson reflections are included in the progress backup.</p>'+
    '<button id="makeBackup">Prepare backup</button> <a class="ia-button" id="downloadBackup" hidden download="primitive-drawing-notebook.json">Download JSON</a>'+
    '<label id="backupLabel" for="backupOutput" hidden>Copyable backup</label><textarea id="backupOutput" rows="3" readonly hidden></textarea></section>'+
    '<section><h3>Import</h3><label for="backupFile">Choose a notebook or v0.3 progress file</label><input id="backupFile" type="file" accept=".json,application/json">'+
    '<label for="backupInput">Or paste backup text</label><textarea id="backupInput" rows="3" spellcheck="false"></textarea>'+
    '<button id="previewImport">Review import</button><div id="importSummary"></div></section></div>'+
    '<button id="resetNotebook">Reset this notebook</button>'+statusBar+'</details>'+confirmDialog;
  $('objectDemo').ontoggle=event=>{
    const body=$('demoBody');
    if(!event.target.open||body.firstElementChild)return;
    const c=L.create(L.lookup.get('object-camera'));
    body.innerHTML='<div class="ia-demo-drawing">'+svg(c.frame,L.art(c,'observe',{guides:false}),'Rotatable 3D camera drawing','role="img" id="demoCanvas"')+
      '</div>'+orbitControls('demo',c,null,'The drawing is projected from a model of boxes and faceted cylinders.');
    bindOrbit('demo',c,$('demoCanvas'),{guides:false,stage:3},null);
  };
  $('advancedPreview').ontoggle=event=>{
    const body=$('advancedBody');
    if(!event.target.open||body.firstElementChild)return;
    body.innerHTML='<p>These blocks rotate around the same vertical direction. Amber marks their shared volume.</p>'+
      '<div class="ia-actions" role="group" aria-label="Block setup">'+buttons(['Setup A','Setup B'],'Setup A','data-advanced')+'</div>'+
      '<div class="ia-advanced-art" id="advancedArt"></div><p id="advancedMeasure" role="status"></p>';
    function renderSetup(variant){
      const drawing=root.FormAdvancedPreview.diagram(variant);
      $('advancedArt').innerHTML=svg(drawing.frame,drawing.art,'The exact overlap of two upright blocks','role="img"');
      $('advancedMeasure').textContent='Shared volume: '+drawing.volume.toFixed(3)+' cubic units (rounded).';
      body.querySelectorAll('[data-advanced]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===variant)));
    }
    body.querySelectorAll('[data-advanced]').forEach((button,i)=>button.onclick=()=>renderSetup(i));
    renderSetup(0);
  };
  storageStatus();
  $('exportDrawings').onchange=()=>{
    if(backupUrl){URL.revokeObjectURL(backupUrl);backupUrl=null;}
    $('downloadBackup').hidden=$('backupLabel').hidden=$('backupOutput').hidden=true;
    $('downloadBackup').removeAttribute('href');
    $('backupOutput').value='';
  };
  $('makeBackup').onclick=()=>{
    if(backupUrl)URL.revokeObjectURL(backupUrl);
    const data=store().encode($('exportDrawings').checked);
    backupUrl=URL.createObjectURL(N.backupBlob(data));
    $('downloadBackup').href=backupUrl;
    $('backupOutput').value=data;
    $('downloadBackup').hidden=$('backupLabel').hidden=$('backupOutput').hidden=false;
    status('Backup ready. Download it or copy the text.');
    $('downloadBackup').focus();
  };
  let pending=null, request=0;
  function clearPreview(){
    pending=null;
    $('importSummary').replaceChildren();
  }
  function preview(data){
    pending=data;
    const count=N.conflicts(store().get(),pending);
    $('importSummary').innerHTML='<p>'+pending.reviews.length+' lesson records · '+Object.keys(pending.drawings).length+
      ' drawings. '+(count.reviews+count.drawings?'Matching records are kept by default.':'Ready to merge.')+'</p>'+
      '<div class="ia-actions"><button id="mergeBackup">Import and keep existing</button>'+
      (count.reviews+count.drawings?'<button id="replaceBackup">Replace matching items…</button>':'')+'</div>';
    $('mergeBackup').onclick=()=>apply(false);
    if($('replaceBackup'))$('replaceBackup').onclick=()=>confirmAction('Replace matching items?','Only matching lesson records and drawings will be replaced. Export your current notebook first if you need a copy.',()=>apply(true));
    $('mergeBackup').focus();
  }
  $('backupInput').oninput=()=>{request++;clearPreview();};
  $('previewImport').onclick=()=>{
    request++;clearPreview();
    try {preview(N.decode($('backupInput').value));}catch(error){status(error.message);}
  };
  $('backupFile').onchange=async event=>{
    const file=event.target.files[0], ticket=++request;
    if(!file)return;
    clearPreview();
    try {
      const data=await N.readBackupFile(file);
      if(ticket===request&&$('backupFile')===event.target)preview(data);
    }catch(error){if(ticket===request&&$('backupFile')===event.target)status(error.message);}
    finally {event.target.value='';}
  };
  function refresh(message){
    leave();overview(workspace);$('notebook').open=true;
    status(message);$('notebook').querySelector('summary').focus();
  }
  function apply(replace){
    if(!pending)return;
    try{
      const saved=store().import(pending,replace);
      states.clear();editors.clear();
      refresh(saved?'Notebook imported.':'Imported into this tab only. Export before leaving.');
    }catch(error){status(error.message);}
  }
  $('resetNotebook').onclick=()=>confirmAction('Reset this notebook?','This removes all Interactive Academy drawings and reflections from this browser. Export a backup first if you want to keep them.',()=>{
    store().reset();states.clear();editors.clear();refresh('Notebook reset.');
  });
}
function buttons(items,active,attr){
  return items.map((label,i)=>'<button type="button" '+attr+'="'+i+'" aria-pressed="'+(label===active)+'">'+label+'</button>').join('');
}
function reviewed(data,lesson){return data.reviews.find(r=>r.id===lesson.id);}
function getEditor(key){
  if(!editors.has(key))editors.set(key,P.editor(store().drawing(key),strokes=>{
    const saved=store().saveDrawing(key,strokes);
    if(!saved)status('Drawing is in this tab only. Export a backup before closing or reloading.');
    storageStatus();
  }));
  return editors.get(key);
}
const ink='<g data-ink fill="none" stroke="#183a73" stroke-linecap="round" stroke-linejoin="round"></g>';
function showGuides(s){
  return s.guides??(s.phase===1||(s.phase===0&&s.step<3));
}
function workspaceArt(c,s) {
  const opts={guides:showGuides(s),stage:s.phase===0?s.step:3,hint:s.hint};
  if(s.phase===0)return L.art(c,'observe',opts);
  if(s.phase===1)return L.art(c,'task',opts)+(s.medium==='screen'?ink:'');
  if(s.medium==='paper')return L.art(c,'solution',opts);
  const reference='<g id="solutionOverlay" opacity="'+(s.compare==='Reference'?1:s.opacity/100)+'">'+L.art(c,'solution',opts)+'</g>';
  return (s.compare!=='Drawing'?reference:'')+(s.compare!=='Reference'?ink:'');
}
function drawingSheet([x,y,w,h]){
  return '<rect class="ia-sheet" x="'+(x+.5)+'" y="'+(y+.5)+'" width="'+(w-1)+'" height="'+(h-1)+'"/>';
}
function legend(c,s) {
  return L.legend(c,s.phase,s.step).map(([klass,label])=>'<li><i class="ia-key ia-key-'+klass+'" aria-hidden="true"></i>'+label+'</li>').join('');
}
const spatial=c=>c.kind==='object'||c.kind==='advanced';
function constructionControls(c,s){
  if(s.phase!==0)return '';
  let names, values=[1,2,3];
  if(c.kind==='object')names=['Primary solids','Construction','Final contour'];
  else if(c.kind==='advanced')names=['First solid','Input construction','Result'];
  else if(c.edges)names=['First family','Visible structure','Complete construction'];
  else if(c.parts){names=['Starting volumes','Target construction'];values=[1,3];}
  else return '';
  return '<div class="ia-construction'+(spatial(c)?' ia-object-stages':'')+'" role="group" aria-label="Construction steps">'+names.map((name,i)=>
    '<button data-build="'+values[i]+'" aria-pressed="'+(s.step===values[i])+'"><span class="ia-step-number">'+
      (i+1)+'</span> '+name+'</button>').join('')+'</div>';
}
function hintControls(c,s){
  if(s.phase!==1)return '';
  const tips=hints(c);
  return '<div class="ia-hints"><div id="hintList" role="status">'+hintList(tips,s.hint)+
    '</div><button id="nextHint" aria-controls="hintList" aria-disabled="'+(s.hint>=tips.length)+'">'+
    (s.hint>=tips.length?'All hints shown':s.hint?'Next hint':'Show a hint')+'</button></div>';
}
function hints(c){
  const tips=c.item.hints||[c.item.goal,c.item.steps[2]];
  return spatial(c)?[...tips,'The green dots mark two landmarks on the missing construction.']:tips;
}
function hintList(tips,count){
  return count?'<ol>'+tips.slice(0,count).map(tip=>'<li>'+esc(tip)+'</li>').join('')+'</ol>':'';
}
function orbitControls(prefix,c,angles,description){
  const {yaw,pitch}=angles||c.view;
  return '<fieldset class="ia-orbit"><legend>Rotate reference</legend><p>'+description+'</p>'+
    '<label for="'+prefix+'Yaw">Turn left or right <output id="'+prefix+'YawValue">'+yaw+'°</output></label>'+
    '<input id="'+prefix+'Yaw" type="range" min="-75" max="75" value="'+yaw+'">'+
    '<label for="'+prefix+'Pitch">Tilt up or down <output id="'+prefix+'PitchValue">'+pitch+'°</output></label>'+
    '<input id="'+prefix+'Pitch" type="range" min="-60" max="40" value="'+pitch+'">'+
    '<button id="'+prefix+'Reset">Restore original view</button></fieldset>';
}
function bindOrbit(prefix,c,canvas,options,onRotate){
  const yaw=$(prefix+'Yaw'),pitch=$(prefix+'Pitch'), reset=$(prefix+'Reset');
  let scheduled=false;
  function display(angles){
    if(!canvas.isConnected)return;
    const ref=angles?L.orbit(c,angles.yaw,angles.pitch):c;
    canvas.setAttribute('viewBox',ref.frame.join(' '));
    canvas.innerHTML='<title>'+esc(canvas.getAttribute('aria-label'))+'</title>'+drawingSheet(ref.frame)+L.art(ref,'observe',options);
  }
  function update(){
    const angles={yaw:Number(yaw.value),pitch:Number(pitch.value)};
    for(const [id,angle] of [['Yaw',angles.yaw],['Pitch',angles.pitch]])$(prefix+id+'Value').value=angle+'°';
    const neutral=angles.yaw===c.view.yaw&&angles.pitch===c.view.pitch;
    onRotate?.(neutral?null:angles);
    return neutral?null:angles;
  }
  yaw.oninput=pitch.oninput=()=>{
    update();
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      if(canvas.isConnected)display(update());
    });
  };
  reset.onclick=()=>{
    yaw.value=c.view.yaw; pitch.value=c.view.pitch;
    display(update());
  };
}
function geometryNotes(c,s) {
  if(c.kind==='perspective'&&s.guides&&s.phase!==1){
    const [x,y,w,h]=c.frame;
    return '<ul class="ia-legend" aria-label="Vanishing directions">'+c.guides.axes.map(a=>{
      const inside=a.point&&a.point[0]>=x&&a.point[0]<=x+w&&a.point[1]>=y&&a.point[1]<=y+h;
      return '<li>'+a.axis+' · '+(a.infinite?'parallel in the image':inside?'finite point in frame':'finite point beyond frame')+'</li>';
    }).join('')+'</ul>';
  }
  if(c.kind==='intersection'&&s.phase===2){
    return '<ul class="ia-legend" aria-label="Overlap bounds in model units">'+c.parts.target[0].map((n,i)=>
      '<li>'+'XYZ'[i]+' · '+n+' to '+c.parts.target[1][i]+'</li>').join('')+'</ul>';
  }
  return '';
}
function reviewForm(lesson,s,record) {
  return '<form id="reflectionForm"><fieldset><legend>What was difficult? <small>Optional</small></legend>'+
    lesson.checks.map((check,i)=>'<label><input type="checkbox" value="'+i+'"'+(s.difficulties.includes(i)?' checked':'')+'> '+
      esc(check.replace(/^I (?:looked for|compared|checked|identified|chose|used|followed|found|kept|noticed|separated|distinguished|treated) /,'').replace(/\.$/,'').replace(/^./,c=>c.toUpperCase()))+'</label>').join('')+
    '</fieldset><label for="reflectionNote">What will you try next?</label><textarea id="reflectionNote" rows="2" maxlength="400">'+esc(s.note)+'</textarea>'+
    '<button class="ia-primary" type="submit">'+(record?'Update reflection':'Record self-review')+'</button></form>';
}
function drawTools(s) {
  return '<div class="ia-toolbar" role="group" aria-label="Drawing tools">'+
    '<button id="undoInk" title="Undo last drawing change">Undo</button><button id="redoInk" title="Redo last drawing change">Redo</button>'+
    '<button id="eraser" aria-pressed="'+s.eraser+'" title="Erase entire strokes">Eraser</button>'+
    '<label for="penWidth">Width <select id="penWidth">'+N.widths.map((w,i)=>'<option value="'+w+'"'+(w===s.width?' selected':'')+'>'+['Thin','Medium','Thick'][i]+'</option>').join('')+
    '</select></label><label for="penDash">Line <select id="penDash"><option value="solid"'+(!s.dashed?' selected':'')+'>Solid</option><option value="dash"'+(s.dashed?' selected':'')+'>Dashed</option></select></label>'+
    '<button id="clearDrawing">Clear…</button></div>';
}
function renderLesson(workspace,lesson,focus,notice) {
  leave();
  const data=store().get(),record=reviewed(data,lesson);
  const variant=variants.get(lesson.id)||0, key=N.instance(lesson.id,variant);
  const c=L.create(lesson,variant), modelView=spatial(c);
  const s=stateFor(key,record,modelView), model=getEditor(key);
  const index=L.lessons.indexOf(lesson), next=L.lessons[index+1], previous=L.lessons[index-1];
  const current=phases[s.phase], level=L.levels[lesson.level-1], drawing=s.phase===1&&s.medium==='screen';
  const stageLabel=(s.phase===2?'Comparison':current)+' diagram: '+lesson.title;
  const shown=s.phase===0&&s.orbit?L.orbit(c,s.orbit.yaw,s.orbit.pitch):c;
  const legendItems=legend(c,s);
  const guideHelp=s.phase===0&&c.edges?(s.step===1?'Start with one family.':s.step===2?'Add the other visible directions.':'Read hidden edges and construction lines.'):'';
  workspace.innerHTML='<article class="ia-lesson"><nav class="ia-breadcrumb" aria-label="Lesson location"><a href="#academy">← Learning path</a><span>Level '+lesson.level+' · '+level.title+'</span></nav>'+
    '<div class="ia-heading"><div><h1>'+esc(lesson.title)+'</h1><p>'+lesson.minutes+' min'+(record?' · Reviewed':'')+'</p></div>'+
    (lesson.variants>1?'<label for="variation">Variation <select id="variation">'+Array.from({length:lesson.variants},(_,i)=>
      '<option value="'+i+'"'+(variant===i?' selected':'')+'>'+['A','B','C · Curved handle'][i]+'</option>').join('')+'</select></label>':'')+'</div>'+
    '<div class="ia-phase" role="group" aria-label="Exercise stage">'+buttons(phases,current,'data-phase')+'</div>'+
    '<div class="ia-work"><section class="ia-board" aria-label="'+esc(stageLabel)+'"><div class="ia-board-head">'+
    '<p>'+esc(c.item.steps[s.phase])+'</p><div class="ia-actions ia-view-tools">'+
    (s.phase!==0?'<div class="ia-segment" role="group" aria-label="Practice medium">'+buttons(['Screen','Paper'],s.medium==='paper'?'Paper':'Screen','data-medium')+'</div>':'')+
    '<button id="guideToggle" aria-pressed="'+showGuides(s)+'">Guides</button></div></div>'+
    (modelView?constructionControls(c,s):'')+
    (drawing?drawTools(s):'')+
    (s.phase===2&&s.medium==='screen'?'<div class="ia-toolbar"><div class="ia-segment" role="group" aria-label="Comparison view">'+
    buttons(compareViews,s.compare,'data-compare')+'</div>'+(s.compare==='Overlay'?'<label for="solutionOpacity">Solution opacity <input id="solutionOpacity" type="range" min="0" max="100" value="'+s.opacity+'"> <output id="opacityValue" for="solutionOpacity">'+s.opacity+'%</output></label>':'')+'</div>':'')+
    '<div class="ia-stage'+(drawing?' ia-drawing':'')+'">'+svg(shown.frame,drawingSheet(shown.frame)+workspaceArt(shown,s),stageLabel,'id="academyCanvas" role="'+(drawing?'group':'img')+'"')+
    (s.phase===1&&c.kind==='memory'?'<span class="ia-cover">Reference covered</span>':'')+'</div>'+
    '<div class="ia-board-foot">'+(s.medium==='paper'&&s.phase!==0?'<button id="printStudy">Print diagram</button>':
    drawing?'<span>Draw inside the board. The eraser removes whole strokes.</span>':'<span>'+esc(guideHelp)+'</span>')+statusBar+'</div></section>'+
    '<aside class="ia-sidebar" aria-label="'+current+' instructions">'+
    (modelView?'':constructionControls(c,s))+hintControls(c,s)+
    (s.phase===2?'<p class="ia-explanation">'+esc(c.item.explanation)+'</p>'+reviewForm(lesson,s,record):'')+
    geometryNotes(c,s)+
    (legendItems?'<ul class="ia-legend" aria-label="Diagram legend">'+legendItems+'</ul>':'')+
    (s.phase===0&&modelView?orbitControls('lessonOrbit',c,s.orbit,'Explore any angle here. Draw and Compare keep the selected exercise view.'):'')+
    (s.phase<2?'<button id="advancePhase" class="ia-primary">'+(s.phase===0?'Start drawing':'Compare with solution')+' <span aria-hidden="true">→</span></button>':'')+
    '</aside></div><div class="ia-lesson-nav">'+(previous?'<a href="#academy/'+previous.id+'">← Previous lesson</a>':'<span></span>')+
    '<a href="#academy'+(next?'/'+next.id:'')+'">'+(next?'Next lesson':'Learning path')+' →</a></div></article>'+confirmDialog;
  const rerender=(target,message)=>renderLesson(workspace,lesson,target,message);
  function phase(n){s.phase=n;rerender('[data-phase="'+n+'"]');}
  for(const b of workspace.querySelectorAll('[data-phase]'))b.onclick=()=>phase(Number(b.dataset.phase));
  if($('advancePhase'))$('advancePhase').onclick=()=>phase(s.phase+1);
  for(const b of workspace.querySelectorAll('[data-medium]'))b.onclick=()=>{
    s.medium=Number(b.dataset.medium)?'paper':'screen';rerender('[data-medium="'+b.dataset.medium+'"]');
  };
  for(const b of workspace.querySelectorAll('[data-compare]'))b.onclick=()=>{
    s.compare=compareViews[Number(b.dataset.compare)];rerender('[data-compare="'+b.dataset.compare+'"]');
  };
  $('guideToggle').onclick=()=>{s.guides=!showGuides(s);rerender('#guideToggle');};
  if($('variation'))$('variation').onchange=event=>{
    variants.set(lesson.id,Number(event.target.value));
    rerender('#variation','This variation has its own drawing.');
  };
  for(const b of workspace.querySelectorAll('[data-build]'))b.onclick=()=>{
    s.step=Number(b.dataset.build);rerender('[data-build="'+s.step+'"]');
  };
  if($('lessonOrbitYaw'))bindOrbit('lessonOrbit',c,$('academyCanvas'),{guides:showGuides(s),stage:s.step},angles=>{s.orbit=angles;});
  if($('nextHint'))$('nextHint').onclick=()=>{
    const button=$('nextHint'), tips=hints(c);
    if(s.hint>=tips.length)return;
    s.hint++;
    $('hintList').innerHTML=hintList(tips,s.hint);
    button.textContent=s.hint===tips.length?'All hints shown':'Next hint';
    button.setAttribute('aria-disabled',String(s.hint===tips.length));
    if(modelView&&s.hint===3)$('academyCanvas').insertAdjacentHTML('beforeend','<g data-hint-landmarks>'+L.hintAnchor(c)+'</g>');
  };
  if($('printStudy'))$('printStudy').onclick=()=>root.print();
  if($('solutionOpacity'))$('solutionOpacity').oninput=event=>{
    s.opacity=Number(event.target.value);
    $('solutionOverlay').setAttribute('opacity',s.opacity/100);
    $('opacityValue').textContent=s.opacity+'%';
  };
  if($('reflectionForm')){
    const form=$('reflectionForm');
    form.oninput=()=>{
      s.note=$('reflectionNote').value;
      s.difficulties=[...form.querySelectorAll('input:checked')].map(input=>Number(input.value));
    };
    form.onsubmit=event=>{
      event.preventDefault();
      try{
        const saved=store().review({id:lesson.id,date:root.FormPractice.dateKey(),difficulties:s.difficulties,note:s.note});
        rerender('#reflectionForm button',saved?'Self-review saved.':'Self-review is in this tab only. Export before closing.');
      }catch(error){status(error.message);}
    };
  }
  if(drawing){
    const update=()=>{
      $('undoInk').disabled=!model.canUndo();
      $('redoInk').disabled=!model.canRedo();
      $('clearDrawing').disabled=!model.get().length;
    };
    pad=P.attach($('academyCanvas'),c.frame,model,()=>({width:s.width,dashed:s.dashed,eraser:s.eraser}),update,status);
    function edit(action){try{action();pad.refresh();}catch(error){status(error.message);}}
    $('undoInk').onclick=()=>edit(()=>model.undo());
    $('redoInk').onclick=()=>edit(()=>model.redo());
    $('clearDrawing').onclick=()=>confirmAction('Clear this drawing?','This clears the strokes for this variation. You can undo the clear while this tab stays open.',()=>edit(()=>model.commit([])));
    $('eraser').onclick=()=>{
      s.eraser=!s.eraser;
      $('eraser').setAttribute('aria-pressed',s.eraser);
      $('academyCanvas').classList.toggle('ia-erasing',s.eraser);
    };
    $('academyCanvas').classList.toggle('ia-erasing',s.eraser);
    $('penWidth').onchange=event=>{s.width=Number(event.target.value);};
    $('penDash').onchange=event=>{s.dashed=event.target.value==='dash';};
    update();
  }else if(s.phase===2&&s.medium==='screen'&&s.compare!=='Reference'){
    P.draw($('academyCanvas').querySelector('[data-ink]'),model.get());
  }
  storageStatus();
  if(notice)status(notice);
  if(focus)workspace.querySelector(focus)?.focus({preventScroll:true});
}
function render(workspace,hash){
  leave();workspace.lang='en';
  const id=hash.split('/')[1], lesson=L.lookup.get(id);
  if(id&&!lesson){
    workspace.innerHTML='<div class="notice"><h1>Lesson not found</h1><a href="#academy">Return to the learning path →</a></div>';
  }else if(lesson) renderLesson(workspace,lesson);
  else overview(workspace);
}
root.FormAcademyUI={render,leave};
})(globalThis);
