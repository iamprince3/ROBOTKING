import {build} from 'vite'
import {chromium} from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const dir='../evidence/phase03_04/browser/'
const read=path=>readFile(path,'utf8')
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const proof of [true,false]){
  const result=await build({configFile:false,build:{write:false,rolldownOptions:{
   input:proof?'src/story/main.ts':'src/story/entry.ts',
   output:{format:'esm',codeSplitting:false}
  }}})
  const code=result.output.find(o=>o.type==='chunk').code
  const css=await read(proof?'src/style.css':'src/universe.css')
  const html=(await read(proof?'proof.html':'index.html'))
   .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
   .replace(/<script type="module"[^>]+><\/script>/,()=>'<script type="module">'+code.replaceAll('</script','<\\/script')+'</script>')
  const out=dir+(proof?'proof.html':'ROBOTKING.html')
  await writeFile(out,html)
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
  await page.goto(pathToFileURL(out).href)
  await page.waitForSelector('.pin-spacer',{timeout:8000})
  if(!proof){
   for(let i=0;i<7;i++){
    await page.locator('nav button').nth(i).click()
    await page.waitForSelector('main[data-chapter="'+(i+1)+'"]',{timeout:4000})
   }
   await page.locator('#modules button').last().click()
   await page.waitForSelector('#manual[open]')
  }
  assert.deepEqual(errors,[])
  console.log('Verified local file',out)
  await page.close()
 }
 const gallery=await browser.newPage()
 await gallery.goto(pathToFileURL(dir+'index.html').href)
 await gallery.locator('nav button').nth(3).click()
 await gallery.selectOption('select','75')
 await gallery.waitForFunction(()=>[...document.images].every(im=>im.naturalWidth>0))
 console.log('Evidence viewer passed')
}finally{await browser.close()}

