import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {writeFile,readFile,mkdir} from 'node:fs/promises'
const server=await preview({preview:{host:'127.0.0.1',port:4196,strictPort:true}})
const browser=await chromium.launch({channel:'chrome'})
const url='http://127.0.0.1:4196/',dir='../evidence/phase03_04/baseline/'
const errors=[],checks=[],samples=[],comparisons=[]
const cuts=[0,.12,.27,.42,.57,.73,.88,1]
const report={chrome:browser.version(),errors,checks,samples,comparisons}
for(const sub of ['forward','reverse','mobile','modes'])await mkdir(dir+sub,{recursive:true})
function watch(page){
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.setDefaultTimeout(10000)
}
const read=page=>page.evaluate(()=>({
 p:Number(document.querySelector('main').dataset.progress),
 pose:JSON.parse(document.querySelector('canvas').dataset.pose),
 stats:JSON.parse(document.querySelector('main').dataset.stats),
 chapter:document.querySelector('main').dataset.chapter,scroll:scrollY
}))
async function seek(page,p){
 await page.evaluate(p=>scrollTo(0,Math.round(p*Math.round(innerHeight*18/400)*400)),p)
 await page.waitForFunction(p=>Math.abs(+document.querySelector('main').dataset.progress-p)<.00009,p)
}
async function measure(page){
 return page.evaluate(async()=>{
  const c=document.querySelector('canvas'),gl=c.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
  const ticks=[],resources=[],stats=[]
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const m=document.querySelector('main')
  for(let pass=0;pass<3;pass++){
   for(let i=0;i<=120;i++){
    const target=Math.round(i/120*Math.round(innerHeight*18/400)*400)
    const start=performance.now()
    scrollTo(0,target)
    do{await frame()}while(Math.abs(+m.dataset.progress-i/120)>.0001)
    if(pass&&i>0)ticks.push(performance.now()-start)
    if(pass===2)stats.push(JSON.parse(m.dataset.stats))
   }
   resources.push(JSON.parse(m.dataset.stats))
  }
  ticks.sort((a,b)=>a-b)
  return {renderer,viewport:[innerWidth,innerHeight],pixels:[c.width,c.height],steps:ticks.length,meanStepsPerSec:1000*ticks.length/ticks.reduce((a,b)=>a+b,0),medianMs:ticks[120],p95Ms:ticks[228],resources,maxCalls:Math.max(...stats.map(s=>s.calls)),maxTriangles:Math.max(...stats.map(s=>s.triangles))}
 })
}
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 watch(page)
 await page.goto(url)
 await page.waitForSelector('main[data-progress]')
 if(!process.env.INTERACTIONS_ONLY){
 const points=[]
 for(let i=0;i<7;i++)for(let j=0;j<=4;j++)points.push({chapter:i+1,local:j*25,p:cuts[i]+(cuts[i+1]-cuts[i])*j/4})
 for(const direction of ['forward','reverse']){
  for(const point of direction==='forward'?points:points.slice().reverse()){
   const {chapter,local,p}=point
   await seek(page,p)
   const s=await read(page)
   await page.waitForTimeout(115)
   const final=await read(page)
   assert.deepEqual(s.pose,final.pose)
   assert.ok(s.pose.every(Number.isFinite)&&Math.abs(s.p-p)<.000002)
   const name=chapter+'-'+local+'.png'
   const png=await page.screenshot({path:dir+direction+'/'+name})
   if(direction==='reverse'){
    const old=samples.find(o=>o.chapter===chapter&&o.local===local)
    const delta=Math.max(...s.pose.map((v,i)=>Math.abs(v-old.pose[i])))
    const identical=png.equals(await readFile(dir+'forward/'+name))
    assert.ok(delta<1e-6,'delta '+delta+' '+name)
    comparisons.push({name,delta,identical})
   }
   samples.push({direction,...point,pose:s.pose,stats:s.stats,actual:s.p,y:s.scroll})
   if(local===50)console.log(direction,chapter)
  }
 }
 checks.push('70 settled stops and 35 reverse comparisons')
 const seams=[]
 for(const p of cuts.slice(1,-1)){
  await seek(page,p-1/14400)
  const a=(await read(page)).pose
  await seek(page,p+1/14400)
  const b=(await read(page)).pose
  const d=Math.hypot(...a.slice(0,3).map((v,i)=>b[i]-v))
  const dot=a.slice(3,7).reduce((s,v,i)=>s+v*b[i+3],0)
  const angle=2*Math.acos(Math.min(1,Math.abs(dot)))
  seams.push({p,d,angle})
  assert.ok(d<.05&&angle<.02)
 }
 report.seams=seams
 checks.push('six continuous camera boundaries')
 }
 await seek(page,0)
 await page.mouse.wheel(0,4600)
 await page.waitForFunction(()=>scrollY>4000)
 await page.mouse.wheel(0,-4600)
 await page.waitForFunction(()=>scrollY===0)
 for(const key of ['PageDown','End','Home']){
  await page.keyboard.press(key)
  await page.waitForTimeout(850)
  const y=await page.evaluate(()=>scrollY)
  assert.ok(key==='PageDown'?y>0:key==='End'?y===14400:y===0)
 }
 checks.push('fast wheel and keyboard')
 for(let i=0;i<7;i++){
  await page.locator('nav button').nth(i).click()
  await page.waitForFunction(i=>+document.querySelector('main').dataset.chapter===i+1,i)
 }
 checks.push('direct chapter navigation')
 for(const i of [3,4,6,7]){
  await page.locator('#modules button').nth(i).click()
  await page.waitForSelector('#manual[open]')
  assert.ok((await page.locator('#manual pre').textContent()).length>40)
  await page.keyboard.press('Escape')
 }
 for(const i of [0,1,2,5]){
  await page.locator('#modules button').nth(i).click()
  await page.waitForTimeout(400)
  assert.equal((await read(page)).chapter,['3','4','5','','','4'][i])
  await page.locator('nav button').last().click()
  await page.waitForSelector('main[data-chapter="7"]')
 }
 checks.push('eight command entries')
 await seek(page,.195)
 const before=await read(page)
 const mode=v=>page.selectOption('#mode',{label:v})
 await mode('Explorer')
 const start=await read(page)
 await page.mouse.move(862,451);await page.mouse.down();await page.mouse.move(454,360,{steps:8});await page.mouse.up()
 assert.notDeepEqual(start.pose,(await read(page)).pose)
 await page.screenshot({path:dir+'modes/explorer.png'})
 await mode('Cinematic')
 assert.deepEqual(before,await read(page))
 checks.push('pointer orbit and complete cinematic restoration')
 await mode('Anatomy')
 await page.locator('#spread').fill('100')
 await page.locator('#xray').fill('0')
 await page.screenshot({path:dir+'modes/exploded.png'})
 await page.locator('#xray').fill('100')
 assert.equal((await read(page)).pose[14],1)
 await page.screenshot({path:dir+'modes/xray.png'})
 await page.locator('#parts button',{hasText:'Motor'}).click()
 await page.getByRole('heading',{name:'Motor'}).waitFor()
 await page.screenshot({path:dir+'modes/motor.png'})
 await mode('Blueprint')
 assert.equal((await read(page)).pose[15],1)
 await page.screenshot({path:dir+'modes/blueprint.png'})
 await mode('Cinematic')
 checks.push('explosion, X-ray, focus and blueprint')
 await page.locator('#quick').click()
 await page.locator('#contents button').nth(4).click()
 await page.waitForSelector('main[data-chapter="5"]')
 await seek(page,.709)
 await page.screenshot({path:dir+'warehouse-overview.png'})
 await page.setViewportSize({width:900,height:680})
 await page.waitForTimeout(650)
 assert.equal(await page.locator('canvas').evaluate(c=>c.width),900)
 checks.push('quick view navigation and resize')
 await page.setViewportSize({width:1280,height:800})
 await page.waitForTimeout(650)
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 watch(mobile)
 await mobile.goto(url)
 await mobile.waitForSelector('main[data-progress]')
 const cdp=await mobile.context().newCDPSession(mobile)
 for(const y of [688,613,543,463,378,286,154]){
  await cdp.send('Input.dispatchTouchEvent',{type:y===688?'touchStart':'touchMove',touchPoints:[{x:220,y}]})
  await mobile.waitForTimeout(45)
 }
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await mobile.waitForFunction(()=>scrollY>100)
 await mobile.waitForTimeout(1200)
 for(let i=0;i<7;i++){
  await mobile.locator('nav button').nth(i).tap()
  await mobile.waitForFunction(i=>+document.querySelector('main').dataset.chapter===i+1,i)
  await mobile.screenshot({path:dir+'mobile/'+(i+1)+'.png'})
 }
 checks.push('touch swipe, seven mobile destinations')
 const reduced=await browser.newPage({reducedMotion:'reduce'})
 watch(reduced)
 await reduced.goto(url)
 await reduced.waitForSelector('dialog[open]')
 assert.equal(await reduced.locator('.pin-spacer').count(),0)
 report.quickScripts=await reduced.evaluate(()=>performance.getEntriesByType('resource').filter(o=>o.name.endsWith('.js')).map(o=>[o.name.split('/').pop(),o.encodedBodySize]))
 await reduced.locator('#contents button').nth(3).click()
 await reduced.waitForSelector('main[data-chapter="4"]')
 assert.equal(await reduced.locator('.pin-spacer').count(),0)
 checks.push('reduced motion opens lightweight index and static chapter')
 await reduced.close()
 const fallback=await browser.newPage()
 await fallback.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await fallback.goto(url)
 await fallback.getByText('3D unavailable',{exact:false}).waitFor()
 await fallback.close()
 checks.push('simulated WebGL failure')
 assert.deepEqual(errors,[])
 console.log(checks)
 if(!process.env.INTERACTIONS_ONLY){
  for(const [name,view] of [['mobile',mobile],['desktop',page]]){
   await view.bringToFront()
   report[name]=await measure(view)
   console.log(name,report[name])
   const [a,b,c]=report[name].resources
   assert.deepEqual(b,c)
  }
  checks.push('stable warmed renderer counts')
  assert.deepEqual(errors,[])
  await writeFile(dir+'browser.json',JSON.stringify(report,null,2))
 }
}finally{
 console.log('Completed',checks.length,errors)
 await browser.close();await server.close()
}

