// Pregunta al asistente (sin IA) y muestra la respuesta. Uso: node src/pruebas/asistente.js "pregunta 1" "pregunta 2" ...
// Las preguntas van seguidas en la misma conversación (sirve para probar «¿y si es mi abuelo?»).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+path.resolve(__dirname,'../../index.html')+'#chat');await pg.waitForTimeout(400);
for(const q of process.argv.slice(2)){await pg.fill('#q',q);await pg.press('#q','Enter');await pg.waitForTimeout(300);
 const t=await pg.$$eval('.m.b',e=>e.at(-1).innerText.replace(/\n+/g,' ⏎ ').slice(0,300));console.log('P:',q,'\n  ',t)}
console.log(errs.length?'ERRORES: '+errs.join(' | '):'Sin errores de JavaScript');await b.close();process.exit(errs.length?1:0)})();
