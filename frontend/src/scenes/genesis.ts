import * as T from 'three'
import type {Lab,Kit} from './kit'
export function genesis(l:Lab,k:Kit){
 const {dark,alloy,amber,warm,teal,wall,metal,place,base,deck}=l
 const {group,batch,sign,ring,glass,ink}=k
 const hall=group()
 const {block:b,finish}=batch(hall)
 const floor=metal(0x555e65,.58,.22)
 b(dark,17,.1,17,0,-.52,.5)
 for(let x=-7;x<8;x++)for(let z=-6;z<=7;z++)b(floor,.99,.04,.99,x,-.45,z+.5)
 for(const s of [-1,1]){
  b(ink,.25,8,15,s*6,3,1)
  for(let i=0;i<12;i++){
   const z=-5+i*1.18
   b(wall,.46,6,.22,s*5.76,2.45,z)
   b(warm,.04,4,.09,s*5.5,2,z)
   b(glass,.08,4,.9,s*5.62,2,z+.56)
   b(dark,12,.2,.24,0,5.26,z)
  }
  b(wall,3.4,6,.22,s*4.9,2.55,-5)
  if(s<0)b(glass,1.45,5,.08,s*2.42,2,-5)
  for(let j=0;j<4;j++)b(warm,10,.025,.045,0,5.12,s*(1+j*.93))
  b(amber,.025,.012,5,s*1.69,-.424,5.5)
  const panel=group(hall,s*2.98,1.1,-1.8)
  panel.rotation.y=-s*.5
  l.box(panel,dark,1.63,1.05,.09,0,0,0,.04)
  sign(panel,s<0?'01  /  YAW':'RK—03    /    ARM',1.45,0,.32,.051)
  for(let j=0;j<6;j++)l.box(panel,j===2?amber:teal,.62+.37*Math.sin(4*j),.02,.02,-.15,.13-.09*j,.05)
  for(const x of [-.7,.7])l.box(panel,alloy,.04,1.5,.04,x,-.8,-.06)
 }
 b(wall,3.4,6,.25,0,2.54,-5)
 for(let i=-16;i<=16;i++)b(alloy,.021,5,.04,i*.1,2.13,-4.86)
 b(ink,6.5,1.5,.35,0,3,-4.61)
 sign(hall,'R O B O T K I N G',6.3,0,3,-4.41)
 for(let j=0;j<3;j++){
  ring(hall,dark,2.1+j*.23,4.14,.1)
  ring(hall,warm,2.1+j*.23,4.053,.028)
 }
 for(let i=0;i<72;i++){
  const a=i*Math.PI/36
  b(i%6?alloy:amber,.012,.007,i%6?.05:.14,1.67*Math.sin(a),0,1.67*Math.cos(a),0,a)
 }
 deck.slice(5).forEach(o=>o.visible=false)
 ring(hall,amber,2.18,-.417,.009)
 ring(hall,alloy,2.26,-.417,.014)
 const dim=place(hall,new T.PointLight(0xffc68e,10,7),0,3.9,1)
 const mat=new T.MeshBasicMaterial({color:0x08090b,transparent:true,opacity:.15,depthWrite:false})
 for(let i=0;i<7;i++){
  const shadow=l.disk(hall,mat,.78+i*.073,.001,.001+i*.0005)
  shadow.scale.z=.83
 }
 finish()
 return (p:number)=>{
  const active=p<.67
  hall.visible=base.visible=active
  deck.slice(0,5).forEach(o=>o.visible=active)
  dim.intensity=4+8*T.MathUtils.smoothstep(p,.04,.13)
 }
}
