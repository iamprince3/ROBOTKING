import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='../evidence/screenshots';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
await page.waitForSelector('main[data-progress]');
const cuts=[0,.12,.27,.42,.57,.73,.88,1];
const names=['arrival','genesis','anatomy','motion','warehouse','research','command'];
const shots=[];
for(let i=0;i<7;i++){
 const target=(cuts[i]+cuts[i+1])/2;
 await page.evaluate(p=>scrollTo(0,Math.round(p*Math.round(innerHeight*18/400)*400)),target);
 await page.waitForFunction(p=>Math.abs(+document.querySelector('main').dataset.progress-p)<.001,target);
 await page.waitForTimeout(350);
 const chapter=await page.locator('main').getAttribute('data-chapter');
 const name=String(i+1).padStart(2,'0')+'-'+names[i]+'.png';
 await page.screenshot({path:dir+'/'+name});
 shots.push({chapter,name,progress:target});
}
const api=await page.request.get('http://127.0.0.1:8765/api/config');
if(!api.ok()||errors.length)throw new Error(JSON.stringify({status:api.status(),errors}));
await writeFile('../evidence/runtime-check.json',JSON.stringify({browser:browser.version(),shots,apiConfigStatus:api.status(),errors},null,2));
console.log(shots);
}finally{await browser.close()}
