import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const dir='../evidence/phase03_04/'
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const seek=async p=>{
 await page.evaluate(p=>scrollTo(0,Math.round(p*14400)),p)
 await page.waitForFunction(p=>Math.abs(Number(document.querySelector('#stage').dataset.progress)-p)<.0001,p)
}
const read=()=>page.evaluate(()=>{
 const s=window.rkSound
 const a=new Float32Array(s.analyser.fftSize)
 s.analyser.getFloatTimeDomainData(a)
 return {time:s.ctx.currentTime,levels:s.channels.map(ch=>ch.gain.value),rms:Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length),
  voices:Object.fromEntries([...s.voices].map(([k,v])=>[k,{gain:v.gain.gain.value,active:v.active,pitch:v.filters[0].frequency.value,
    position:[v.pan.positionX.value,v.pan.positionY.value,v.pan.positionZ.value]}])),events:s.events.slice()}
})
const nap=t=>page.waitForTimeout(t)
const result={errors}
try{
 await page.goto('http://127.0.0.1:8765/?capture=1')
 await page.waitForSelector('#enable')
 assert.ok(await page.evaluate(()=>!window.rkSound))
 await page.evaluate(()=>{
  window.addEventListener('rk-output',e=>{
   const rec=window.rec=new MediaRecorder(e.detail,{mimeType:'audio/webm;codecs=opus'})
   window.parts=[]
   rec.ondataavailable=e=>parts.push(e.data)
   rec.start()
  })
 })
 await page.click('#enable')
 await nap(430)
 for(const p of [.024,.032,.04,.05,.06,.07,.081]){await seek(p);await nap(55)}
 result.door=await read()
 await nap(660)
 result.idle=await read()
 assert.ok(result.door.voices.door.gain>.015&&result.idle.voices.door.gain<.001)
 assert.ok(result.door.rms>0&&result.idle.rms>0)
 for(const p of [.069,.05,.03,.015]){await seek(p);await nap(38)}
 await nap(470)
 result.reverse=await read()
 assert.ok(result.reverse.events.some(e=>e.key==='door-return'))
 assert.ok(result.reverse.events.some(e=>e.key==='door-closed-lock'))
 await seek(.145)
 await nap(360)
 await seek(.187)
 await nap(45)
 result.servo=await read()
 assert.ok(result.servo.voices.shoulder.gain>.01)
 await seek(.337);await nap(50)
 result.anatomy=await read()
 assert.ok(result.anatomy.voices.anatomy.gain>.01)
 await seek(.59);await nap(370)
 await seek(.649);await nap(60)
 result.fleet=await read()
 const carriers=['R1','R2','R3'].map(k=>result.fleet.voices[k])
 assert.ok(carriers.every(v=>v.gain>.01))
 assert.equal(new Set(carriers.map(v=>v.position.join(','))).size,3)
 await page.locator('#audio summary').click()
 await page.getByLabel('Master',{exact:true}).fill('32')
 await nap(300)
 result.mix=await read()
 assert.ok(Math.abs(result.mix.levels[0]-.32)<.001)
 await page.screenshot({path:dir+'screenshots/sound.png'})
 await page.locator('#audio summary').click()
 await page.evaluate(async()=>{for(let i=0;i<23;i++){scrollTo(0,i%2?350:12000);await new Promise(requestAnimationFrame)}})
 await nap(750)
 result.fast=await read()
 const events=result.fast.events
 assert.ok(events.every((e,i)=>i<4||e.time-events[i-4].time>=.0999))
 assert.ok(Object.values(result.fast.voices).every(v=>v.gain<.001))
 await page.click('#enable');await nap(420)
 result.mute=await read()
 assert.ok(result.mute.rms<.0001)
 const bytes=await page.evaluate(()=>new Promise(resolve=>{
  rec.onstop=async()=>resolve([...new Uint8Array(await new Blob(parts).arrayBuffer())])
  rec.stop()
 }))
 await writeFile(dir+'audio/actions.webm',Buffer.from(bytes))
 assert.deepEqual(errors,[])
 console.log('audio passed',bytes.length)
}finally{
 await writeFile(dir+'audio/validation.json',JSON.stringify(result,null,2))
 await browser.close()
}
