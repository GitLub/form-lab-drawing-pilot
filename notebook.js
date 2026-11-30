(function (root) {
'use strict';

const node = typeof module === 'object' && module.exports;
const L = node ? require('./interactive-lessons.js') : root.FormInteractiveLessons;
const legacy = node ? require('./academy.js') : root.FormAcademy;
const key = 'formlab.v06.notebook';
const previousKeys = ['formlab.v05.notebook','formlab.v04.notebook'];
const maxSize = 1900000;
const maxStrokes = 150;
const maxPoints = 8000;
const maxStrokePoints = 1200;
const widths = [2,4,7];
const empty = ()=>({schema:2,reviews:[],drawings:{}});
const isObject = value=>value && typeof value==='object' && !Array.isArray(value);
const copy = obj=>JSON.parse(JSON.stringify(obj));

function instance(id,variant) { return id+'@'+variant; }
function validInstance(k) {
  const [id, num, ...extra] = k.split('@');
  const lesson = L.lookup.get(id);
  return !!lesson&&!extra.length&&/^[0-9]$/.test(num||'')&&Number(num)<lesson.variants;
}
function validPoint(p) {
  return Array.isArray(p) && p.length===2 && p.every((n,i)=>Number.isFinite(n) && n>=0 && n<=[800,560][i]);
}
function cleanDrawing(strokes) {
  if (!Array.isArray(strokes)||strokes.length>maxStrokes) throw Error('A drawing has too many strokes or has an invalid format.');
  let total=0;
  return strokes.map(s=>{
    if(!isObject(s)||!widths.includes(s.width)||typeof s.dashed!=='boolean'||!Array.isArray(s.points)||
       !s.points.length||s.points.length>maxStrokePoints||!s.points.every(validPoint)) throw Error('A drawing contains an invalid stroke.');
    total+=s.points.length;
    if(total>maxPoints)throw Error('A drawing exceeds the point limit.');
    return {width:s.width,dashed:s.dashed,points:s.points.map(p=>p.map(n=>Math.round(n*10)/10))};
  });
}
function reviewEntry(r) {
  if(!isObject(r)||!L.lookup.has(r.id)||!legacy.validDate(r.date))throw Error('A lesson record is invalid.');
  const lesson=L.lookup.get(r.id);
  const difficulties=Array.isArray(r.difficulties)?
    [...new Set(r.difficulties.filter(n=>Number.isInteger(n)&&n>=0&&n<lesson.checks.length))]:[];
  const note=typeof r.note==='string'?r.note.trim().slice(0,400):'';
  if(note || difficulties.length)return {id:r.id,date:r.date,difficulties,note};
  return {id:r.id,date:r.date,difficulties:[],note:''};
}
function fromLegacy(raw) {
  return {...empty(),reviews:legacy.normalize(raw).completed.map(reviewEntry)};
}
function normalize(raw) {
  if (raw?.schema===1&&Array.isArray(raw.completed))return fromLegacy(raw);
  if (!isObject(raw)||raw.schema!==2||!Array.isArray(raw.reviews)||!isObject(raw.drawings))
    throw Error('Choose an Academy notebook or v0.3 progress file.');
  if(raw.reviews.length>100||Object.keys(raw.drawings).length>L.lessons.reduce((sum,lesson)=>sum+lesson.variants,0))
    throw Error('This notebook exceeds the record limit.');
  const reviews=new Map();
  for(const r of raw.reviews)reviews.set(r.id,reviewEntry(r));
  const drawings={};
  for(const [k,strokes] of Object.entries(raw.drawings)){
    if(!validInstance(k))throw Error('A drawing refers to an unknown lesson or variation.');
    const clean=cleanDrawing(strokes);
    if(clean.length)drawings[k]=clean;
  }
  return {schema:2,reviews:[...reviews.values()],drawings};
}
function decode(text) {
  if(typeof text!=='string'||text.length>maxSize)throw Error('Choose a notebook smaller than 1.9 MB of text.');
  let raw;
  try {raw=JSON.parse(text);}catch{throw Error('This backup is not valid JSON.');}
  return normalize(raw);
}
function backupBlob(text){return new Blob([text],{type:'application/json'});}
async function readBackupFile(file){
  if(file.size>maxSize*4)throw Error('This file exceeds the notebook size limit.');
  return decode(await file.text());
}
function conflicts(current,incoming){
  const ids=new Set(current.reviews.map(r=>r.id));
  return {
    reviews:incoming.reviews.filter(r=>ids.has(r.id)).length,
    drawings:Object.keys(incoming.drawings).filter(k=>Object.hasOwn(current.drawings,k)).length
  };
}
function merge(current,incoming,replace=false) {
  const [first,preferred]=replace?[current,incoming]:[incoming,current];
  return {
    schema:2,
    reviews:[...new Map([...first.reviews,...preferred.reviews].map(r=>[r.id,r])).values()],
    drawings:{...first.drawings,...preferred.drawings}
  };
}
function create(storage) {
  let data = empty(), available = true, prior = null;
  try {
    prior=storage.getItem(key);
    let previous=null;
    if(prior===null)for(const oldKey of previousKeys){
      previous=storage.getItem(oldKey);
      if(previous!==null)break;
    }
    data=prior!==null?decode(prior):previous!==null?decode(previous):fromLegacy(JSON.parse(storage.getItem(legacy.key)||'null'));
  } catch { available=false; }
  function update(build, rejectOnFailure=false) {
    const next=build(data);
    const serialized=JSON.stringify(next);
    if(serialized.length>maxSize)throw Error('The notebook is full. Export a backup, then clear an older drawing.');
    try {
      if(storage.getItem(key)!==prior)throw Error('Notebook changed in another tab. Export this tab before reloading.');
      storage.setItem(key,serialized);
      prior=serialized;available=true;
    } catch (error) {
      available=false;
      if(rejectOnFailure)throw Error(error.message||'Could not store the notebook.');
    }
    data=next;
    return available;
  }
  return {
    get:()=>copy(data), persistent:()=>available,
    drawing:k=>copy(data.drawings[k]||[]),
    review(r){
      const record=reviewEntry(r);
      return update(d=>({...d,reviews:d.reviews.filter(x=>x.id!==r.id).concat(record)}));
    },
    saveDrawing(k,strokes){
      if(!validInstance(k))throw Error('Unknown drawing.');
      const clean=cleanDrawing(strokes);
      return update(d=>{
        const drawings={...d.drawings};
        if(clean.length)drawings[k]=clean;
        else delete drawings[k];
        return {...d,drawings};
      });
    },
    import(incoming,replace){return update(d=>merge(d,normalize(incoming),replace));},
    reset(){return update(empty,true);},
    encode(includeDrawings){return JSON.stringify({...data,drawings:includeDrawings?data.drawings:{}});}
  };
}
const api={key,empty,instance,validInstance,decode,normalize,merge,conflicts,create,backupBlob,readBackupFile,widths,maxStrokes,maxPoints,maxStrokePoints,maxSize};
root.FormNotebook=api;
if(node)module.exports=api;
})(globalThis);
