import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chamber } from '../scenes/chamber'

gsap.registerPlugin(ScrollTrigger)
const canvas=document.querySelector('canvas')!
const panel=document.querySelector('section')!
const label=document.querySelector('output')!
const title=document.querySelector('h1')!
const message=document.querySelector('em')!
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function start(){
  let lab: ReturnType<typeof chamber>
  try { lab=chamber(canvas) } catch {
    message.textContent='3D unavailable · See design notes'
    document.querySelector('footer')!.hidden=true
    canvas.remove()
    return
  }
  function apply(p:number){
    lab.draw(p)
    panel.style.setProperty('--p',p*100+'%')
    title.style.transform='translateX('+(-1.2*p)+'vw)'
    label.value=String(Math.round(p*100)).padStart(3,'0')+'%'
    panel.dataset.progress=String(p)
  }
  const state={p:reduced.matches?.5:0}
  apply(state.p)
  const tween=reduced.matches?null:gsap.to(state,{p:1,ease:'none',onUpdate:()=>apply(state.p),
    scrollTrigger:{trigger:panel,start:'top top',end:()=>'+='+innerHeight*3,pin:true,scrub:true,invalidateOnRefresh:false,onRefresh:()=>apply(state.p)}})
  if(!tween)document.querySelector('footer')!.style.display='none'
  const resize=()=>apply(state.p)
  window.addEventListener('resize',resize)
  reduced.addEventListener('change',()=>location.reload())
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return
    tween?.scrollTrigger?.kill()
    tween?.kill()
    lab.dispose()
  })
}
start()
