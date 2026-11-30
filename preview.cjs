'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'dist'),types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const headers={};for(const line of fs.readFileSync(path.join(root,'_headers'),'utf8').split(/\r?\n/)){const m=line.match(/^\s+([^:]+): (.+)$/);if(m)headers[m[1]]=m[2];}
http.createServer((req,res)=>{let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
if(name==='/')name='/index.html';const target=path.resolve(root,'.'+name),rel=path.relative(root,target);
const allowed=target.startsWith(root+path.sep)&&!rel.includes(path.sep)&&!rel.startsWith('_')&&fs.existsSync(target)&&fs.statSync(target).isFile();
res.writeHead(allowed?200:404,{...headers,'Content-Type':allowed?(types[path.extname(target)]||'application/octet-stream'):'text/html; charset=utf-8'});res.end(fs.readFileSync(allowed?target:path.join(root,'404.html')));
}).listen(Number(process.env.FORM_LAB_PORT||4183),'127.0.0.1',()=>console.log('Primitive Drawing Academy: http://127.0.0.1:'+(process.env.FORM_LAB_PORT||4183)));
