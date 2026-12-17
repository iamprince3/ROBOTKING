import {chromium} from 'playwright'
import {writeFile,rename} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
const dir='../evidence/phase03_04/'
const size={width:1280,height:800}
const context=await browser.newContext({viewport:size,recordVideo:{dir:dir+'recordings/',size}})
try{
 const start=Date.now()
 const page=await context.newPage()
 const video=page.video()
 await page.goto('http://127.0.0.1:8765/?capture')
 await page.waitForSelector('#enable')
 await page.exposeFunction('appendAudio',async base64=>{await writeFile(dir+'audio/walkthrough.webm',Buffer.from(base64,'base64'))})
 await page.evaluate(()=>{
  window.addEventListener('rk-output',e=>{
   const recorder=window.rec=new MediaRecorder(e.detail,{mimeType:'audio/webm;codecs=opus'})
   window.parts=[]
   recorder.ondataavailable=e=>parts.push(e.data)
   window.audioStart=Date.now()
   recorder.start()
  })
 })
 await page.click('#enable')
 await page.waitForFunction(()=>window.audioStart)
 await page.waitForTimeout(1700)
 const times=await page.evaluate(async()=>{
  const frame=()=>new Promise(requestAnimationFrame)
  const time=performance.now()
  const opening=Date.now()
  let count=0
  while(true){
   const p=Math.min(1,(performance.now()-time)/63000)
   scrollTo(0,Math.round(14400*p));count++
   await frame()
   if(p===1)break
  }
  return {audioStart,opening,finish:Date.now(),count}
 })
 await page.waitForTimeout(2600)
 await page.evaluate(()=>new Promise(resolve=>{
  rec.onstop=()=>{
   const reader=new FileReader()
   reader.onload=async()=>{await appendAudio(reader.result.split(',')[1]);resolve()}
   reader.readAsDataURL(new Blob(parts))
  }
  rec.stop()
 }))
 await context.close()
 await rename(await video.path(),dir+'recordings/source.webm')
 await writeFile(dir+'recordings/timing.json',JSON.stringify({...times,start,offset_ms:times.audioStart-start},null,2))
}finally{await browser.close()}
