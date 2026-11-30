'use strict';
const fs=require('node:fs'),path=require('node:path');
const files=['index.html','warmup.js','academy.js','academy-ui.js','drawing-pad.js','object-geometry.js','object-lessons.js','advanced-preview.js','advanced-lessons.js','interactive-lessons.js','workbooks.js','workbook-ui.js','workbooks.css','notebook.js','interactive-pad.js','academy.css','style.css','app.js','geometry.js','guides.js','practice.js','content.js','icon.svg','privacy.html','terms.html','404.html','robots.txt','sitemap.xml','_headers'];
const dest=path.join(__dirname,'dist');fs.mkdirSync(dest,{recursive:true});
for(const f of fs.readdirSync(dest))if(!files.includes(f))throw Error('Unexpected file in dist: '+f);
for(const f of files)fs.copyFileSync(path.join(__dirname,f),path.join(dest,f));
console.log('Built '+files.length+' allowlisted static files; no dependencies.');
