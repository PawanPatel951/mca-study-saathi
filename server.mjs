import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import tutor from './netlify/functions/tutor.mjs';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.pdf':'application/pdf','.svg':'image/svg+xml','.png':'image/png','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const port=Number(process.env.PORT)||5173;
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');if(url.pathname==='/.netlify/functions/tutor'){
   let bytes=0,parts=[];for await(const c of req){bytes+=c.length;if(bytes>70000){res.writeHead(413);res.end('Request too large');return}parts.push(c)}
   const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v);
   const r=await tutor(new Request('http://localhost'+url.pathname,{method:req.method,headers,...(req.method==='GET'||req.method==='HEAD'?{}:{body:Buffer.concat(parts)})}));res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  const name=decodeURIComponent(url.pathname)==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file=path.resolve(root,name);if(!file.startsWith(root)||file===root){res.writeHead(403);res.end();return}
  const info=await stat(file);if(!info.isFile())throw Error('Not file');const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};if(name==='sw.js')headers['Cache-Control']='no-cache';
  const m=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);if(m){const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),info.size-1):info.size-1;if(start>end||start>=info.size){res.writeHead(416,{'Content-Range':'bytes */'+info.size});res.end();return}res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':'bytes '+start+'-'+end+'/'+info.size});if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).pipe(res);return}
  res.writeHead(200,{...headers,'Content-Length':info.size});if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res)
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found')}
});
server.listen(port,'127.0.0.1',()=>console.log('MCA Study Saathi: http://localhost:'+port));
