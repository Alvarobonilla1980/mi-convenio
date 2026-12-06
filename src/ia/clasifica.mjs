// Prueba rápida del clasificador de temas sin navegador: node src/ia/clasifica.mjs "frase 1" "frase 2" ...
// Muestra los 3 temas más parecidos. La app responde directamente si el 1.º >= 0.895 y saca 0.008 al 2.º;
// si el 1.º >= 0.883 ofrece botones «¿Te refieres a…?»; por debajo, no usa la IA.
import {pipeline,env} from '@huggingface/transformers';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(D,'..','..');
env.allowRemoteModels=false;env.localModelPath=path.join(D,'models')+'/';
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const TOPX=JSON.parse(html.match(/<script type="application\/json" id="topx">([\s\S]*?)<\/script>/)[1]);
const ex=[];TOPX.forEach(([id,,...qs])=>qs.forEach(q=>ex.push([id,q])));
const ext=await pipeline('feature-extraction','Xenova/multilingual-e5-small',{dtype:'q8'});
const E=(await ext(ex.map(x=>'query: '+x[1]),{pooling:'mean',normalize:true})).tolist();
for(const q of process.argv.slice(2)){const v=(await ext(['query: '+q],{pooling:'mean',normalize:true})).tolist()[0];const best={};ex.forEach(([id],i)=>{const s=E[i].reduce((a,x,k)=>a+x*v[k],0);if(!(best[id]>s))best[id]=s});
 console.log(q.padEnd(50),Object.entries(best).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([i,s])=>i+' '+s.toFixed(3)).join('  '))}
