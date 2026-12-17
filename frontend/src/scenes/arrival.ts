import type {Lab,Kit} from './kit'
export function arrival(l:Lab,k:Kit){
 const {wall,alloy,dark,amber,warm,metal}=l
 const {group,batch,sign,concrete,glass,ink}=k
 const outside=group()
 const {block:b,finish}=batch(outside)
 const brushed=metal(0x798692,.75,.41)
 brushed.map=k.brushed
 const floor=metal(0x535b62,.44,.24)
 b(ink,50,.2,24,0,-.56,18)
 for(let i=-8;i<=8;i++)for(let j=0;j<10;j++)b(floor,1.987,.05,1.987,i*2,-.454,7+j*2)
 for(const s of [-1,1]){
  b(wall,11,10,.45,s*7.25,4.5,8)
  b(concrete,1.55,7,1.7,s*3.55,3,8.3)
  b(dark,.44,6,1,s*2.04,2.4,8.4)
  b(warm,.064,4.6,.08,s*1.78,1.82,8.84)
  b(amber,.035,.012,14,s*1.76,-.421,15)
  for(let i=0;i<22;i++){
   const x=s*(4.4+i*.48)
   b(glass,.45,8,.1,x,3.75,8.42)
   b(brushed,.08,8,.33,x,3.75,8.57)
   b(warm,.24,.06,.06,x,2.65,8.31)
  }
  for(let i=0;i<5;i++){
   const z=9.8+i*3.1
   b(ink,.54,8,.56,s*5.35,3.4,z)
   b(alloy,.18,7,.62,s*5.09,3.05,z)
   b(ink,1.5,.32,.56,s*4.97,6.4,z, s*.72)
   b(brushed,.25,.95,.25,s*3.1,.04,z)
   b(warm,.27,.06,.27,s*3.1,.41,z)
   b(dark,.35,.08,.35,s*3.1,-.39,z)
  }
  for(let i=0;i<32;i++)b(alloy,.17,.016,.044,s*2.3,-.419,8.5+i*.34,0,s*.42)
 }
 b(ink,30,3.7,1,0,5.45,8)
 b(brushed,9,.22,2.5,0,5.45,9)
 b(warm,8,.035,.065,0,5.31,10)
 for(let i=0;i<12;i++)b(alloy,23,.1,.25,0,5.78+i*.19,8.6)
 b(ink,11,.2,12,0,7,14)
 for(let i=0;i<15;i++)b(warm,9,.032,.047,0,6.87,9+i*.71)
 b(dark,5.7,.42,1.1,0,3.64,8.61)
 b(warm,4.2,.055,.08,0,3.41,9)
 b(ink,5.6,1.24,.5,0,4.47,9)
 sign(outside,'R O B O T K I N G',5.05,0,4.47,9.27)
 sign(outside,'01   /   HQ',2.6,3.52,2.62,9.16,'#101419')
 finish()
 const doors=[-1,1].map(s=>{
  const door=group(outside,0,0,8.38)
  const {block:b,finish}=batch(door)
  b(brushed,1.8,4,.21,s*.91,1.52,0)
  b(ink,.19,4,.26,s*.15,1.52,0)
  b(amber,.035,3.85,.015,s*.045,1.52,.14)
  for(let i=0;i<9;i++)b(wall,.022,4,.05,s*(.35+i*.16),1.52,.107)
  for(const y of [.06,2.91])b(dark,1.56,.046,.05,s*1.02,y,.12)
  b(glass,1.32,.45,.08,s*1.04,1.68,.14)
  b(ink,1.36,.52,.04,s*1.04,1.68,.11)
  finish()
  return door
 })
 return (d:number)=>{doors.forEach((door,i)=>door.position.x=(2*i-1)*d*1.86);return doors[1].position.x}
}
