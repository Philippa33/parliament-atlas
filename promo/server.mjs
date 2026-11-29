import{createServer}from'node:http';
import{readFile}from'node:fs/promises';
import{join,extname}from'node:path';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
createServer(async(req,res)=>{
  try{
    const path=join(process.cwd(),decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/,'')||'index.html');
    const data=await readFile(path);
    res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'});
    res.end(data);
  }catch{res.writeHead(404);res.end('nf');}
}).listen(8766,'127.0.0.1',()=>console.log('up'));
