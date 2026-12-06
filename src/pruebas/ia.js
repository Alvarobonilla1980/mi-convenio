// Prueba la búsqueda inteligente en un navegador de verdad, sirviendo el programa y el modelo desde este ordenador
// (la app los pide a cdn.jsdelivr.net y huggingface.co; aquí se redirigen a src/ia/node_modules y src/ia/models).
// Uso: node src/pruebas/ia.js "pregunta 1" "pregunta 2" ...   (antes: npm install en src/ia y src/ia/modelo.sh)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(__dirname,'../..'),IA=ROOT+'/src/ia';
const ct=f=>f.endsWith('.wasm')?'application/wasm':/\.m?js$/.test(f)?'text/javascript':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':'application/octet-stream';
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=u.startsWith('/_f/')?u.slice(3):path.join(ROOT,u==='/'?'index.html':u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ct(f),'access-control-allow-origin':'*','content-length':fs.statSync(f).size});fs.createReadStream(f).pipe(r)}).listen(8765);
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:900},serviceWorkers:'block'});pg.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('CONSOLA',m.text().slice(0,200))});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(/^https:\/\/(cdn\.jsdelivr\.net|huggingface\.co)\//,rt=>{const u=rt.request().url();let m,f=null;
 if(m=u.match(/@huggingface\/transformers@[^/]+\/dist\/(.*)$/))f=IA+'/node_modules/@huggingface/transformers/dist/'+m[1];
 else if(m=u.match(/onnxruntime-web@[^/]+\/dist\/(.*)$/))f=IA+'/node_modules/onnxruntime-web/dist/'+m[1];
 else if(m=u.match(/multilingual-e5-small\/resolve\/main\/(.*)$/))f=IA+'/models/Xenova/multilingual-e5-small/'+m[1];
 if(f&&fs.existsSync(f))return rt.fulfill({status:302,headers:{location:'http://localhost:8765/_f'+f,'access-control-allow-origin':'*'}});
 console.log('FALTA',u);rt.fulfill({status:404,body:''})});
await pg.goto('http://localhost:8765/#convenio');await pg.waitForTimeout(800);await pg.evaluate(()=>document.getElementById('ps').classList.remove('on'));
await pg.click('#v-convenio [data-ai=on]');
for(let i=0;i<120;i++){await pg.waitForTimeout(1000);if((await pg.evaluate(()=>SEM.st))!=='loading')break}
const st=await pg.evaluate(()=>SEM.st+' '+SEM.msg);console.log('Estado IA:',st);
if(st.startsWith('on')){await pg.goto('http://localhost:8765/#chat');await pg.waitForTimeout(3000);
 for(const q of process.argv.slice(2)){await pg.fill('#q',q);await pg.press('#q','Enter');await pg.waitForTimeout(1500);
  console.log('P:',q,'\n  ',(await pg.$$eval('.m.b',e=>e.at(-1).innerText)).replace(/\s+/g,' ').slice(0,250))}}
console.log(errs.length?'ERRORES: '+errs.join(' | '):'Sin errores de JavaScript');await b.close();srv.close();process.exit(st.startsWith('on')&&!errs.length?0:1)})();
