import {MathUtils} from 'three'
export function typeset(node:HTMLElement,text:string,p:number,reduced=false){
 const phase=reduced?1:Math.round(p*240)/240
 if(node.dataset.copy===text&&node.dataset.phase===String(phase))return
 node.dataset.phase=String(phase)
 if(node.dataset.copy!==text){
  node.dataset.copy=text
  node.setAttribute('aria-label',text)
  node.replaceChildren()
  for(const word of text.split(' ')){
   const wrap=document.createElement('span')
   wrap.className='mask'
   for(const letter of word){
    const part=document.createElement('i')
    part.textContent=letter
    wrap.append(part)
   }
   node.append(wrap,document.createTextNode(' '))
  }
  node.lastChild?.remove()
 }
 const chars=node.querySelectorAll('i')
 chars.forEach((c,i)=>{
  const weight=reduced?1:MathUtils.smoothstep(phase,i/chars.length*.45,.55+i/chars.length*.45)
  c.style.transform=weight===1?'none':'translate3d(0,'+((1-weight)*86)+'%,'+((weight-1)*80)+'px) rotateX('+((1-weight)*56)+'deg)'
  c.style.opacity=String(.26+.74*weight)
 })
}
