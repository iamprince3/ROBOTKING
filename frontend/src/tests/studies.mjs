import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='../evidence/phase03_04/'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1440,height:960}})
const errors=[],plots=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
const wait=ms=>page.waitForTimeout(ms)
const click=async name=>{await page.getByRole('button',{name,exact:true}).click();await wait(260)}
const tab=async n=>{await page.selectOption('#lab-tab',String(n));await wait(230)}
async function charts(prefix){
 const select=page.locator('.plots select')
 await select.waitFor()
 for(const item of await select.locator('option').all()){
  const name=await item.innerText(),i=await item.getAttribute('value')
  await select.selectOption(i)
  await wait(150)
  await page.locator('.plots').screenshot({path:dir+'graphs/'+prefix+'-'+i+'.png'})
  plots.push(name)
 }
}
try{
 await page.goto('http://127.0.0.1:8765/?capture')
 await click('Enable sound')
 await page.selectOption('#mode','Simulation')
 await page.waitForSelector('fieldset');await wait(500)
 await click('Grip block');await click('Release block')
 console.log(await page.evaluate(()=>window.rkSound.events.map(e=>e.key)))
 await click('Generate trajectory')
 await click('Play');await wait(330);await click('Pause')
 await charts('arm')
 await tab(2);await click('Run PID');await charts('control')
 await tab(5);await click('Charge before run · 100%')
 await click('Plan routes');await click('Play');await wait(510);await click('Pause')
 await page.locator('.flow').first().scrollIntoViewIfNeeded()
 await page.screenshot({path:dir+'screenshots/energy-flow.png'})
 await charts('fleet')
 await tab(6);await click('Run experiment');await page.waitForSelector('[aria-label="Trace"]')
 await charts('research')
 const events=await page.evaluate(()=>window.rkSound.events)
 console.log(events.map(e=>e.key))
 for(const cue of ['grip','release','charge','start','complete','pause'])assert.ok(events.some(e=>e.key===cue),cue)
 assert.equal(plots.length,21)
 assert.deepEqual(errors,[])
 await writeFile(dir+'browser/studies.json',JSON.stringify({plots,events,errors},null,2))
 console.log('Verified',plots.length,'plots and lab cues')
}finally{await browser.close()}
