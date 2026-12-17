import {$} from './entry'
export const names=['Robot Anatomy','Kinematics Laboratory','Motion Control','Autonomous Warehouse','Multi-Robot Coordination','Electrical Energy','Research Experiments','Scenario Management','Blueprint Explorer','Simulation Replay','Engineering Documentation','Results Export','Challenge']
export function modules(open:(i:number)=>void){
 const group=$('#modules')
 names.slice(0,12).forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name+' ↗'
  b.onclick=()=>open(i)
  group.append(b)
 })
 return (p:number)=>{
  group.hidden=p<0
  Array.from(group.children).forEach((o,i)=>{
   const t=Math.min(1,Math.max(0,p*2.55-i*.12))
   const b=o as HTMLButtonElement
   b.style.transform='translateY('+(1-t)*46+'px)'
   b.style.opacity=String(.32+.68*t)
  })
 }
}
