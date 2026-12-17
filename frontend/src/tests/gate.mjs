import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({server:{host:'127.0.0.1',port:5197,strictPort:true}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1100,height:720}})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,350))})
 await page.goto('http://127.0.0.1:5197')
 await page.waitForSelector('main[data-progress]',{timeout:12000})
 const i=Number(process.argv[2]),cut=[0,.12,.27,.42,.57,.73,.88,1]
 const frames=[]
 for(const u of [0,.5,1,.5,0]){
  const p=cut[i-1]+(cut[i]-cut[i-1])*u
  await page.evaluate(p=>scrollTo(0,Math.round(12800*p)),p)
  await page.waitForFunction(p=>Math.abs(+document.querySelector('main').dataset.progress-p)<.00001,p,{timeout:5000})
  frames.push(await page.locator('canvas').getAttribute('data-pose'))
  if(frames.length===2||frames.length===1&&i===1)await page.screenshot({path:'../evidence/phase03_04/browser/gate-'+i+'-'+u+'.png'})
 }
 assert.equal(frames[0],frames[4]);assert.equal(frames[1],frames[3]);assert.notEqual(frames[0],frames[1])
 console.log('chapter',i,'passed',await page.locator('main').getAttribute('data-stats'))
}finally{await browser.close();await server.close()}
