(function(root){
'use strict';
const W=root.FormWorkbooks,A=root.FormInteractiveLessons;
const $=id=>document.getElementById(id);
const preferences={level:1,mode:'original',count:4,paper:'a4',solutions:true,guides:true,economy:true};
function render(workspace){
  workspace.lang='en';
  workspace.innerHTML='<div class="wb-shell">'+
    '<section class="wb-hero wb-screen"><p class="ia-caption">PRIMITIVE DRAWING</p><h1>Workbooks</h1>'+
    '<p>Take the Academy to paper. Build a practice book from a level, or open a collection below.</p></section>'+
    '<div class="wb-controls wb-screen"><form id="wbForm" class="wb-form" aria-labelledby="wbCreate" novalidate>'+
    '<h2 id="wbCreate">Build a workbook</h2><div class="wb-fields">'+
    '<label for="wbLevel">Academy level<select id="wbLevel">'+A.levels.map(l=>'<option value="'+l.number+'">'+l.number+' / '+l.title+'</option>').join('')+'</select></label>'+
    '<label for="wbVariations">Validated variations<select id="wbVariations"><option value="original">Original (A)</option><option value="alternates">Alternates (B and C)</option><option value="all">All validated variations</option></select></label>'+
    '<label for="wbCount">Exercises<input id="wbCount" type="number" min="1" step="1" aria-describedby="wbAvailability"></label>'+
    '<label for="wbPaper">Paper<select id="wbPaper"><option value="a4">A4</option><option value="letter">US Letter</option></select></label>'+
    '</div><p id="wbAvailability" role="status" class="wb-note"></p>'+
    '<p class="wb-note">Exercises follow the Academy sequence. Separate difficulty tiers are not yet validated.</p>'+
    '<details class="wb-choices"><summary>Choose individual exercises</summary><p class="wb-note">The workbook uses the first selected studies, up to your exercise count.</p>'+
    '<div id="wbChoiceList" role="group" aria-label="Available exercise variations"></div></details>'+
    '<fieldset class="wb-options"><legend>Print options</legend>'+
    '<label><input id="wbSolutions" type="checkbox"> Include solutions</label>'+
    '<label><input id="wbGuides" type="checkbox"> Include auxiliary lines</label>'+
    '<label><input id="wbEconomy" type="checkbox"> Black and white ink saver</label></fieldset>'+
    '<button class="ia-primary" id="wbGenerate">Generate workbook</button>'+
    '</form><section class="wb-library" aria-labelledby="wbLibrary"><h2 id="wbLibrary">Workbook library</h2>'+
    '<p class="wb-note">Collections use your selected paper and print options.</p>'+
    Object.entries(W.presets).map(([id,preset])=>'<article><p class="ia-caption">'+preset.series+'</p>'+
      '<h3>'+preset.title+'</h3><p>'+preset.studies.length+' exercises</p>'+
      '<button type="button" data-preset="'+id+'" aria-label="Open '+preset.title.replace(/&/g,'&amp;')+'">Open workbook</button></article>').join('')+
    '</section></div><p role="status" id="wbMessage" class="wb-screen"></p>'+
    '<section id="wbOutput" aria-labelledby="wbPreviewTitle" hidden>'+
    '<div class="wb-printbar wb-screen"><div><h2 id="wbPreviewTitle" tabindex="-1">Workbook preview</h2><p id="wbSummary" class="wb-note"></p></div>'+
    '<div class="wb-print-actions"><label for="wbPagePicker">Go to page <select id="wbPagePicker"></select></label>'+
    '<button type="button" class="ia-primary" id="wbPrint">Print or save PDF</button></div>'+
    '<p class="wb-note">In the print dialog, use the selected paper, actual size, and turn off headers and footers.</p>'+
    '</div><ol id="wbSheets" class="wb-pages"></ol></section></div>';

  const ids={level:'wbLevel',mode:'wbVariations',count:'wbCount',paper:'wbPaper',solutions:'wbSolutions',guides:'wbGuides',economy:'wbEconomy'};
  const checks=new Set(['solutions','guides','economy']);
  for(const [key,id] of Object.entries(ids)){
    if(checks.has(key))$(id).checked=preferences[key];
    else $(id).value=preferences[key];
  }
  const count=$('wbCount'),status=$('wbMessage'),choices=$('wbChoiceList');
  function read(key){
    const el=$(ids[key]);
    return checks.has(key)?el.checked:['level','count'].includes(key)?el.valueAsNumber||Number(el.value):el.value;
  }
  const selected=()=>[...choices.querySelectorAll('input:checked')].map(input=>input.value);
  function availability(reset){
    const length=selected().length;
    $('wbAvailability').textContent=length?
      length+' distinct exercise variations available in this selection.':choices.childElementCount?
      'Select at least one exercise variation.':'This level has no alternate variations. Choose Original or All validated.';
    count.max=length||1;
    count.disabled=$('wbGenerate').disabled=!length;
    if(reset&&length&&(!Number.isInteger(count.valueAsNumber)||count.valueAsNumber>length||count.valueAsNumber<1))
      count.value=Math.min(length,4);
  }
  function refreshChoices(){
    choices.innerHTML=W.available(Number($('wbLevel').value),$('wbVariations').value).map(({id,variant})=>
      '<label><input type="checkbox" checked value="'+id+'@'+variant+'"> '+A.lookup.get(id).title+
      ' / '+['A','B','C'][variant]+'</label>').join('');
    availability(true);
  }
  function show(preset){
    try{
      for(const key of Object.keys(ids))preferences[key]=read(key);
      const doc=W.make({...preferences,preset,selected:selected()}), sheets=W.pages(doc);
      document.body.setAttribute('data-workbook-paper',doc.config.paper);
      $('wbSheets').innerHTML=sheets.map(p=>'<li class="wb-sheet" id="wbPage'+p.number+
        '" aria-label="Page '+p.number+', '+p.label+'">'+p.svg+'</li>').join('');
      $('wbPagePicker').innerHTML=sheets.map(p=>'<option value="'+p.number+'">'+p.number+' / '+p.label+'</option>').join('');
      $('wbPreviewTitle').textContent=doc.title;
      $('wbSummary').textContent=doc.entries.length+' exercises / '+sheets.length+' pages / '+W.paper[doc.config.paper].label;
      $('wbOutput').hidden=false;
      status.textContent='Workbook ready.';
      $('wbPreviewTitle').focus();
    }catch(error){
      status.textContent=error.message;
      if(!preset)count.focus();
    }
  }
  for(const id of ['wbLevel','wbVariations'])$(id).onchange=refreshChoices;
  choices.onchange=()=>availability(true);
  $('wbForm').onsubmit=event=>{event.preventDefault();show();};
  for(const button of workspace.querySelectorAll('[data-preset]'))button.onclick=()=>show(button.dataset.preset);
  $('wbPagePicker').onchange=event=>$('wbPage'+event.target.value)?.scrollIntoView({block:'start'});
  $('wbPrint').onclick=()=>root.print();
  refreshChoices();
}
root.FormWorkbookUI={render};
})(globalThis);
