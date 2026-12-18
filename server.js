// Trading City server. No dependencies. Needs Node 18+.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8399,HOST=process.env.HOST||'127.0.0.1',PASS=process.env.CITY_PASSWORD||'';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const cache={};
const PUBLIC_FILES=new Set(['index.html','engine.js','city.js']); // only these are served, so private.pem, license.key and server.js are never downloadable
function body(req){return new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>1e6)req.destroy()});req.on('end',()=>r(d))})}
async function model(provider,key){const k=provider+key.slice(-6);if(cache[k]&&Date.now()-cache[k].t<6e5)return cache[k].m;let m;
 if(provider==='gemini'){const j=await(await fetch('https://generativelanguage.googleapis.com/v1beta/models?key='+key)).json();
  const l=(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')&&/flash/.test(x.name)&&!/(preview|exp|thinking|image|tts)/.test(x.name));m=(l[0]||{}).name}
 else{const j=await(await fetch('https://openrouter.ai/api/v1/models')).json();const l=(j.data||[]).filter(x=>/:free$/.test(x.id));m=(l[0]||{}).id}
 if(!m)throw new Error('No available model found for '+provider);console.log('AI model for',provider,':',m);cache[k]={m,t:Date.now()};return m}
async function ai(b){const {provider,key,prompt}=JSON.parse(b),m=await model(provider,key);
 if(provider==='gemini'){const j=await(await fetch(`https://generativelanguage.googleapis.com/v1beta/${m}:generateContent?key=${key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})})).json();
  return{text:(((j.candidates||[])[0]||{}).content||{parts:[{text:''}]}).parts[0].text||''}}
 const j=await(await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({model:m,messages:[{role:'user',content:prompt}]})})).json();
 return{text:(((j.choices||[])[0]||{}).message||{}).content||''}}
const crypto=require('crypto'),PUB=path.join(__dirname,'public.pem'),GATED=fs.existsSync(PUB);
function licensed(){if(!GATED)return{name:'dev (no public.pem)'};try{const[p,s]=fs.readFileSync(path.join(__dirname,'license.key'),'utf8').trim().split('.');if(!crypto.verify(null,Buffer.from(p,'base64'),fs.readFileSync(PUB),Buffer.from(s,'base64')))return null;const d=JSON.parse(Buffer.from(p,'base64').toString());return d.exp&&new Date(d.exp)<new Date()?null:d}catch(e){return null}}
http.createServer(async(req,res)=>{try{
 if(PASS){const a=(req.headers.authorization||'').split(' ')[1]||'';if(Buffer.from(a,'base64').toString().split(':').slice(1).join(':')!==PASS){res.writeHead(401,{'WWW-Authenticate':'Basic realm="Trading City"'});return res.end('Login required')}}
 if(req.url==='/api/license'){res.writeHead(200,{'Content-Type':'application/json'});const l=licensed();return res.end(JSON.stringify({licensed:!!l,name:l&&l.name}))}
 if(req.url.startsWith('/api/')&&!licensed()){res.writeHead(402,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Unlicensed: AI, Alpaca, MT5 and alerts are disabled. Add license.key',text:''}))}
 if(req.url==='/api/notify'&&req.method==='POST'){const o=JSON.parse(await body(req));const r=await fetch(`https://api.telegram.org/bot${o.token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:o.chat,text:o.text})});res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text())}
 if(req.url==='/api/ai'&&req.method==='POST'){const o=await ai(await body(req));res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify(o))}
 if(req.url.startsWith('/api/alpaca/')){const p=req.url.slice(11),live=req.headers['x-live']==='1';let host,tail;
  if(p.startsWith('/data/')){host='data.alpaca.markets';tail=p.slice(5)+(p.includes('?')?'&':'?')+'feed=iex'}else{host=live?'api.alpaca.markets':'paper-api.alpaca.markets';tail=p.slice(8)}
  const r=await fetch('https://'+host+tail,{method:req.method,headers:{'APCA-API-KEY-ID':req.headers['x-key']||'','APCA-API-SECRET-KEY':req.headers['x-secret']||'','Content-Type':'application/json'},body:req.method==='POST'?await body(req):undefined});
  res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text())}
 if(req.url.startsWith('/api/mt5/')){const r=await fetch('http://127.0.0.1:8500'+req.url.slice(8),{method:req.method,headers:{'Content-Type':'application/json'},body:req.method==='POST'?await body(req):undefined});res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text())}
 const rel=req.url==='/'?'index.html':decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/,'');
 if(!PUBLIC_FILES.has(rel)){res.writeHead(404);return res.end('Not found')}
 let f=path.join(__dirname,rel);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
 res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)
}catch(e){res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message,text:''}))}}).listen(PORT,HOST,()=>console.log(`Trading City: http://${HOST}:${PORT}`+(PASS?' (password protected)':'')));
