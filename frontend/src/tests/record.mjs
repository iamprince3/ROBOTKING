import {preview} from 'vite'
import {chromium} from 'playwright'
import {rename} from 'node:fs/promises'
const server=await preview({preview:{host:'127.0.0.1',port:4198,strictPort:true}})
const browser=await chromium.launch({channel:'chrome'})
const dir='../evidence/phase03_04/browser/'
try{
 const size={width:1280,height:720}
 const context=await browser.newContext({viewport:size,recordVideo:{dir,size}})
 const page=await context.newPage()
 const video=page.video()
 await page.goto('http://127.0.0.1:4198')
 await page.waitForSelector('main[data-progress]')
 await page.waitForTimeout(1700)
 const result=await page.evaluate(async()=>{
  const frame=()=>new Promise(r=>requestAnimationFrame(r))
  const begin=performance.now()
  let frames=0
  while(true){
   const p=Math.min(1,(performance.now()-begin)/56000)
   scrollTo(0,Math.round(12800*p))
   frames++
   await frame()
   if(p===1)break
  }
  return {frames,seconds:(performance.now()-begin)/1000}
 })
 await page.waitForSelector('main[data-progress="1"]')
 await page.waitForTimeout(2600)
 await context.close()
 await rename(await video.path(),dir+'cinematic.webm')
 console.log(result)
}finally{await browser.close();await server.close()}
