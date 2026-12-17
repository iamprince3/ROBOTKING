export const chapters=[
 ['Arrival','The arrival','Beyond Machines. Beyond Imagination.'],
 ['Genesis','Genesis Chamber','RK-03 is an educational arm. Watch the base turn and the two links unfold.'],
 ['Anatomy','Robot anatomy','Explore the conceptual layers inside the arm. Select a component to inspect it.'],
 ['Motion','Motion laboratory','Follow the wrist through a scripted pose sequence. The envelope illustrates reach.'],
 ['Warehouse','Autonomous warehouse','Three carriers trace the lanes fixture. Routes are scripted for this demonstration.'],
 ['Research','Research centre','How does coordination affect time, estimated energy and conflicts?'],
 ['Command','Command centre','Open a numerical laboratory, compare planners or inspect your latest results.']
]
export const cuts=[0,.12,.27,.42,.57,.73,.88,1]
export const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!
const dialog=$<HTMLDialogElement>('dialog')
let go:undefined|((i:number)=>void)
const media=matchMedia('(prefers-reduced-motion: reduce)')
function quick(){
 $('canvas').style.visibility='hidden'
 dialog.showModal()
}
dialog.onclose=()=>{$('canvas').style.visibility='visible';if(!go)void load()}
$('#quick').onclick=quick
$('#close').onclick=()=>dialog.close()
$('#home').onclick=()=>go?.(0)
chapters.forEach(([name,title,body],i)=>{
 for(const selector of ['nav','#contents']){
   const b=document.createElement('button')
   b.dataset.n='0'+(i+1)
   b.setAttribute('aria-label',title)
   b.innerHTML=selector==='nav'?name:b.dataset.n+' &nbsp; '+title+'<span>'+body+'</span>'
   b.onclick=async()=>{if(!go)await load();if(go){dialog.close();go(i)}}
   $(selector).append(b)
 }
})
let loading:Promise<void>|undefined
function load(){
 return loading??=import('./director').then(({direct})=>{go=direct()}).catch(e=>{
   console.warn('3D unavailable',e)
   $('#notice').textContent='3D unavailable. The chapter summaries remain available.'
   $('#close').hidden=true
   dialog.oncancel=ev=>ev.preventDefault()
   quick()
 })
}
$('#notice').textContent='Read the summaries here or choose a chapter to open its 3D view.'
if(media.matches||location.hash==='#quick')quick()
else void load()
