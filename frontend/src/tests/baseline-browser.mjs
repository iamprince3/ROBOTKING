import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { writeFile, readFile } from 'node:fs/promises'
const server=await preview({preview:{host:'127.0.0.1',port:4193,strictPort:true}})
const browser=await chromium.launch({channel:'chrome'})
try {
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[],samples=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 const url='http://127.0.0.1:4193/proof.html'
 await page.goto(url)
 await page.waitForSelector('.pin-spacer',{timeout:10000})
 const read=()=>page.evaluate(()=>({y:scrollY,top:document.querySelector('section').getBoundingClientRect().top,p:+document.querySelector('section').dataset.progress,pose:JSON.parse(document.querySelector('canvas').dataset.pose),label:document.querySelector('output').value}))
 async function sample(percent,name){
   await page.waitForFunction(v=>Math.abs(Number(document.querySelector('section').dataset.progress)-v)<.00001,percent/100)
   await page.waitForTimeout(250)
   const s=await read()
   assert.ok(Math.abs(s.top)<.01)
   assert.equal(s.y,percent*24)
   assert.equal(s.label,String(percent).padStart(3,'0')+'%')
   await page.waitForTimeout(260)
   assert.deepEqual(await read(),s)
   if(name==='reverse')assert.deepEqual(s.pose,samples[percent/25].pose)
   samples.push(s)
   const png=await page.screenshot({path:'../evidence/phase03_04/baseline/regression/screenshots/'+name+'-'+percent+'.png'})
   if(name==='reverse')assert.ok(png.equals(await readFile('../evidence/phase03_04/baseline/regression/screenshots/forward-'+percent+'.png')))
 }
 await sample(0,'forward')
 for(const step of [1,-1])for(let i=1;i<=4;i++){
   await page.mouse.wheel(0,step*600)
   await sample(step===1?25*i:100-25*i,step===1?'forward':'reverse')
 }
 assert.equal(new Set(samples.map(s=>JSON.stringify(s.pose))).size,5)
 await page.keyboard.press('PageDown')
 await page.waitForTimeout(850)
 console.log(await read())
 await page.waitForFunction(()=>scrollY>0)
 await page.keyboard.press('End')
 await page.waitForTimeout(850)
 console.log(await read())
 await page.waitForFunction(()=>scrollY===3200)
 await page.keyboard.press('Home')
 await page.waitForTimeout(850)
 console.log(await read())
 await page.waitForFunction(()=>scrollY===0)
 await page.locator('header a').click()
 await page.waitForFunction(()=>scrollY===3200)
 await page.locator('aside a').click()
 await page.waitForFunction(()=>scrollY===0)
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(700)
 await page.screenshot({path:'../evidence/phase03_04/baseline/regression/screenshots/portrait.png'})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.waitForFunction(()=>!document.querySelector('.pin-spacer')&&document.querySelector('section')?.dataset.progress==='0.5')
 assert.deepEqual(errors,[])
 const fallback=await browser.newPage()
 await fallback.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await fallback.goto(url)
 await fallback.getByText('3D unavailable',{exact:false}).waitFor()
 await fallback.locator('header a').click()
 assert.equal(new URL(fallback.url()).hash,'#notes')
 const result={browser:browser.version(),viewport:[1280,800],samples,checks:['wheel both directions','settled state','reverse PNG equality','PageDown','End','Home','notes and back','reduced motion unpinned','simulated canvas failure notes link'],errors}
 await writeFile('../evidence/phase03_04/baseline/regression/browser.json',JSON.stringify(result,null,2))
 console.log(result.checks)
} finally {await browser.close();await server.close()}





