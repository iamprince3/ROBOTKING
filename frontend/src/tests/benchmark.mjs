import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 await page.goto('http://127.0.0.1:8765/')
 await page.waitForSelector('main[data-progress]')
 const cdp=await page.context().newCDPSession(page)
 const frames=[]
 cdp.on('Tracing.dataCollected',({value})=>{
  for(const e of value)if(['DrawFrame','Display::DrawAndSwap','FramePresented','SubmitCompositorFrame'].includes(e.name))frames.push([e.name,e.ts,e.pid,e.tid])
 })
 await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark,viz',transferMode:'ReportEvents'})
 const result=await page.evaluate(async()=>{
  const gl=document.querySelector('canvas').getContext('webgl2')
  const adapter=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  const timestamps=[]
  const start=performance.now()
  let last=''
  while(performance.now()-start<12000){
   const t=await new Promise(requestAnimationFrame)
   const p=document.querySelector('main').dataset.progress
   if(p!==last)timestamps.push(t)
   last=p
   scrollTo(0,Math.round(Math.min(1,(t-start)/11900)*14400))
  }
  return {adapter,timestamps}
 })
 const ended=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve))
 await cdp.send('Tracing.end')
 await ended
 const streams={}
 for(const [name,t,pid,tid] of frames)(streams[name+'-'+pid+'-'+tid]??=[]).push(t/1000)
 function summary(series){
  const a=series.slice(1).map((v,i)=>v-series[i]).sort((a,b)=>a-b)
  return {n:a.length,median_ms:a[Math.floor(a.length/2)],p95_ms:a[Math.floor(.95*a.length)],rate:1000*a.length/(series.at(-1)-series[0])}
 }
 const report={adapter:result.adapter,raf:summary(result.timestamps)}
 for(const [k,v] of Object.entries(streams))if(v.length>30)report[k]=summary(v)
 console.log(report)
 await writeFile('../evidence/phase03_04/benchmarks/render.json',JSON.stringify({report,streams,raf:result.timestamps}))
}finally{await browser.close()}
