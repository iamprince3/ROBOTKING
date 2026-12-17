import type {Lab,Kit} from './kit'
export function command(l:Lab,k:Kit){
 const {scene,wall,dark,alloy,warm,amber,teal}=l
 const {group,sign,ring,batch,ink}=k
 const centre=group(scene,0,0,-32)
 const {block:b,finish}=batch(centre)
 b(ink,18,.13,13,0,-.5,0)
 b(wall,18,8,.3,0,3,-4)
 b(ink,9,4,.4,0,2,-3.76)
 sign(centre,'R O B O T K I N G',7,0,2.9,-3.53)
 sign(centre,'RESEARCH    /    HQ',4,0,1.86,-3.52,'#ffb454')
 for(let i=-16;i<=16;i++){
  b(alloy,.045,6,.05,i*.51,2,-3.81)
  b(dark,.45,.14,12,i*.51,5,0)
 }
 for(const s of [-1,1]){
  b(dark,.21,8,12,s*6,3,0)
  for(let j=0;j<6;j++){
   b(warm,.075,6,.09,s*5.8,2.5,j*1.44-3)
   b(wall,1.95,.12,.88,s*3.84,.61,j*1.26-2.5)
   b(ink,1.58,.75,.1,s*3.84,1.09,j*1.26-2.7,0,-s*.31)
   b(amber,1.28,.025,.025,s*3.84,1.28,j*1.26-2.55,0,-s*.31)
  }
 }
 for(const r of [1.2,1.4,2.8,3.1]){
  ring(centre,alloy,r,4.61,.096)
  ring(centre,warm,r,4.52,.024)
 }
 l.disk(centre,dark,1.65,.92,.018)
 l.disk(centre,teal,1.68,.035,.49)
 l.disk(centre,alloy,1.7,.078,.55)
 finish()
 const leaves=[-1,1].map(s=>{
  const panel=group(centre)
  l.box(panel,ink,1.49,1.64,.11,0,0,0,.08)
  for(let i=0;i<10;i++){
   l.box(panel,i%3===0?amber:teal,.7+.37*Math.cos(i*4),.016,.03,0,.43-i*.1,.061)
  }
  sign(panel,s===1?'ROUTES':'KINEMATICS',1.2,0,.65,.068)
  return panel
 })
 return (p:number)=>{
  centre.visible=p>=0
  leaves.forEach((o,i)=>{
   o.position.set((2*i-1)*(2.1-.75*p),.31+1.29*p,0)
   o.rotation.y=(1-2*i)*.42*p
  })
  return leaves[0].position.y
 }
}
