// Calcula ../../vectores.bin: vectores (int8, 384 por fila) de los ejemplos de cada tema del asistente
// (script #topx de index.html, prefijo "query: ") y de los trozos del convenio (función chunks() de la app, prefijo "passage: ").
// Hay que volver a ejecutarlo siempre que cambien los temas (#topx) o el texto del convenio.
// Uso: node src/ia/indice.mjs   (antes: npm install en src/ia y src/ia/modelo.sh)
import {pipeline,env} from '@huggingface/transformers';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(D,'..','..');
env.allowRemoteModels=false;env.localModelPath=path.join(D,'models')+'/';
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const A=JSON.parse(html.match(/<script type="application\/json" id="artdata">([\s\S]*?)<\/script>/)[1].replace(/<\\\//g,'</'));
const TOPX=JSON.parse(html.match(/<script type="application\/json" id="topx">([\s\S]*?)<\/script>/)[1]);
const chunks=new Function(html.match(/function chunks\(A\)\{[\s\S]*?return out\}/)[0]+';return chunks')();
const TT=[];TOPX.forEach(([,,...ex])=>ex.forEach(q=>TT.push('query: '+q)));
const C=chunks(A);const all=TT.concat(C.map(c=>'passage: '+c.t));
const ext=await pipeline('feature-extraction','Xenova/multilingual-e5-small',{dtype:'q8'});
const V=new Int8Array(all.length*384);
for(let i=0;i<all.length;i+=8){const o=await ext(all.slice(i,i+8),{pooling:'mean',normalize:true});const d=o.data;for(let j=0;j<d.length;j++)V[i*384+j]=Math.max(-127,Math.min(127,Math.round(d[j]*508)))}
fs.writeFileSync(path.join(ROOT,'vectores.bin'),Buffer.from(V.buffer));
console.log(`vectores.bin: ${TT.length} ejemplos de temas + ${C.length} trozos del convenio`);
