// Serve the exercise over loopback. No data leaves this machine.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const MIME={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.mp4':'video/mp4','.json':'application/json; charset=utf-8'};
MIME['.csv']='text/csv; charset=utf-8'
function serve(req,res){
 let rel=req.url.split('?')[0];
 if(rel==='/')rel='/reference/';
 if(rel.endsWith('/'))rel+='index.html';
 const ext=path.extname(rel);
 if(!/^(GET|HEAD)$/.test(req.method)||!/^\/(reference|starter|answer|shared|vendor|proof|brief|check)\/[\w.-]+$/.test(rel)||!MIME[ext]||rel.includes('..'))return res.writeHead(404).end();
 const f=path.join(__dirname,rel);
 fs.readFile(f,(error,d)=>{
  if(error)return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':MIME[ext],'Content-Length':d.length,'Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:d)
 })
}
if(require.main===module){
 const port=Number(process.argv[2]||8188);
 http.createServer(serve).listen(port,'127.0.0.1',()=>console.log('Reference: http://127.0.0.1:'+port+'/reference/\nStart: http://127.0.0.1:'+port+'/starter/'))
}
module.exports=serve;
