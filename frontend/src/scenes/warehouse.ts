import * as T from 'three'
import type {Lab,Kit} from './kit'
import scenarios from '../../../scenarios/warehouse-v1.json'
export function warehouse(l:Lab,k:Kit){
 const data=scenarios.cases.find(c=>c.id==='lanes')!
 const {place,amber,wall,alloy,dark,shell,copper,warm,teal,disk,box,metal}=l
 const {group,batch,sign,ink}=k
 const hub=group(l.scene,0,0,-12)
 const fixed=group(hub)
 const {block:b,finish}=batch(fixed)
 const sand=metal(0xc99462,.05,.68)
 const tile=metal(0xbec3bf,.15,.42)
 const markings=l.glow(0x175356)
 b(wall,20,.18,15,0,-.54,0)
 for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++)b(tile,.989,.024,.989,i,-.447,j)
 for(let i=-4;i<=3;i++)b(markings,.018,.012,5,i+.5,-.432,0)
 for(let j=-3;j<=2;j++)b(markings,7,.01,.018,0,-.432,j+.5)
 for(const s of [-1,1]){
  b(tile,.32,12,15,8*s,5,0)
  b(dark,2,10,.25,6.9*s,4,-6)
  for(let i=-5;i<=5;i++){
   b(alloy,.35,10,.15,s*7.76,4.5,i)
   b(warm,.05,6,.045,s*7.56,3,i)
   b(amber,.2,.01,.06,s*3.8,-.428,i*.44,0,.65)
  }
  for(let i=-3;i<=3;i++){
   b(wall,16,.32,.21,0,10.4,i*1.8)
   b(warm,4.8,.045,.15,s*3,10.21,i*1.8)
  }
 }
 for(let row=0;row<data.rows.length;row++)for(let col=0;col<data.rows[row].length;col++){
  if(data.rows[row][col]!=='#')continue
  const x=col-3,z=row-2
  for(const s of [-1,1])for(const t of [-1,1])b(dark,.044,1.66,.048,x+s*.463,.39,z+t*.37)
  for(let level=0;level<3;level++){
   const y=-.26+level*.54
   b(copper,.99,.069,.8,x,y,z)
   for(const side of [-1,1]){
    if((col+level)%4===0&&side===1)continue
    const px=x+side*.22
    b((col+level)%3?sand:shell,.396,.375,.62,px,y+.229,z)
    b(wall,.045,.38,.632,px,y+.23,z)
    b(shell,.098,.07,.641,px+.1,y+.23,z)
   }
  }
 }
 for(let i=0;i<3;i++){
  const z=i*2-2,s=i===1?-1:1
  b(i===0?amber:markings,6,.013,.048,0,-.42,z)
  for(let x=-2;x<=2;x++)for(const t of [-1,1])b(i===0?amber:markings,.18,.013,.036,x,-.42,z+t*.05,0,s*t*.57)
  b(ink,.36,1.02,.81,-4*s,.07,z)
  b(teal,.38,.065,.67,-4*s,.43,z)
  b(amber,.94,.02,.84,s*3,-.421,z)
  b(wall,.56,.34,.82,s*4,-.25,z)
  for(let j=0;j<6;j++)b(alloy,.055,.08,.8,s*4-.22+j*.09,-.05,z)
 }
 sign(hub,'05    /    LOGISTICS',5,0,6.2,-5.8,'#101419')
 b(shell,11,1.25,.3,0,6.2,-6)
 finish()
 const robots=data.jobs.map((job,i)=>{
  const robot=group(hub,0,-.408,Number(job[1])-2)
  box(robot,dark,.72,.14,.64,0,.127,0,.057)
  box(robot,i===0?copper:shell,.78,.21,.67,0,.259,0,.069)
  box(robot,k.carbon,.66,.04,.57,0,.369,0,.02)
  const shadow=disk(robot,new T.MeshBasicMaterial({color:0x090b0f,transparent:true,opacity:.27,depthWrite:false}),.45,.001,-.004)
  shadow.scale.z=.85
  disk(robot,alloy,.18,.043,.404)
  disk(robot,teal,.148,.027,.433)
  const wheels:T.Mesh[]=[]
  robot.userData.wheels=wheels
  const cargo=box(robot,sand,.44,.25,.39,0,.594,0,.018)
  robot.userData.cargo=cargo
  const band=box(robot,dark,.058,.26,.398,0,.594,0)
  robot.userData.band=band
  for(const s of [-1,1]){
   box(robot,dark,.4,.122,.023,0,.224,.335*s,.009)
   box(robot,teal,.26,.033,.026,0,.24,.34*s)
   for(const t of [-1,1]){
    const wheel=place(robot,new T.Mesh(new T.CylinderGeometry(.11,.11,.056,20),dark),t*.23,.11,.29*s)
    wheel.rotation.x=Math.PI/2
    wheels.push(wheel)
    box(wheel,alloy,.11,.012,.02,0,.031*s,.04)
   }
  }
  sign(robot,'R'+(i+1),.84,0,.248,.359)
  const id=sign(robot,'R'+(i+1),1.65,0,.47,0,'#101419')
  id.rotation.x=-Math.PI/2
  return robot
 })
 const map=group(hub)
 const palette=[amber,teal,l.glow(0xbd9aff)]
 let last:any
 function grid(run:any){
  map.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  map.clear()
  const rows:string[]=run.case.rows
  const {block,finish}=batch(map)
  const w=rows[0].length,h=rows.length
  block(dark,w+1,.12,h+1,0,-.51,0)
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
   const x=i-(w-1)/2,z=j-(h-1)/2
   block(tile,.97,.02,.97,x,-.446,z)
   if(c==='#'){
    block(wall,.92,.83,.88,x,-.01,z)
    block(copper,.95,.05,.9,x,.41,z)
    block(sand,.64,.2,.68,x,.54,z)
    block(ink,.08,.22,.69,x,.54,z)
   }
  }))
  run.case.jobs.forEach(([a,b,,u,v]:any[],i:number)=>{
   const X=(x:number)=>x-(w-1)/2,Z=(z:number)=>z-(h-1)/2
   const mat=palette[i]
   for(const s of [-1,1]){
    block(mat,.06,.016,.9,X(u)+.42*s,-.42,Z(v))
    block(mat,.9,.016,.06,X(u),-.42,Z(v)+.42*s)
   }
   block(teal,.48,.017,.48,X(a),-.419,Z(b))
   block(ink,.36,.02,.36,X(a),-.414,Z(b))
   const ticks=run.robots[i]?.ticks??[]
   for(let k=1;k<ticks.length;k++){
    const prev=ticks[k-1],now=ticks[k]
    block(mat,.06+Math.abs(now.x-prev.x),.015,.06+Math.abs(now.y-prev.y),
     X((now.x+prev.x)/2)+i*.065-.065,-.41+i*.004,Z((now.y+prev.y)/2)+i*.065-.065)
   }
  })
  finish()
  last=run
 }
 return Object.assign((p:number,run?:any,time=0)=>{
  hub.visible=p>.49&&p<.84
  fixed.visible=!run;map.visible=!!run
  if(run&&last!==run)grid(run)
  const t=T.MathUtils.smoothstep(p,.616,.696)
  robots.forEach((o,i)=>{
   let travel=6*t,load=Math.min(1,t*12,(1-t)*12)
   const j=data.jobs[i]
   o.position.set(T.MathUtils.lerp(Number(j[0]),Number(j[3]),t)-3,-.408,Number(j[1])-2)
   o.rotation.y=i===1?Math.PI:0
   if(run){
    const [a,b,initial]=run.case.jobs[i],ticks=run.robots[i]?.ticks
    const at=(n:number)=>ticks?.[Math.min(n,ticks.length-1)]??{x:a,y:b,heading:'NESW'.indexOf(initial)}
    const n=Math.floor(time),f=time-n,start=at(n),end=at(n+1)
    const lerp=(key:string)=>T.MathUtils.lerp(start[key],end[key],f)
    o.position.x=lerp('x')-(run.case.rows[0].length-1)/2
    o.position.z=lerp('y')-(run.case.rows.length-1)/2
    const direction=(end.heading-start.heading+6)%4-2
    o.rotation.y=(1-start.heading-direction*f)*Math.PI/2
    travel=0
    for(let k=0;k<=n;k++)travel+=(k<n?1:f)*Math.hypot(at(k+1).x-at(k).x,at(k+1).y-at(k).y)
    load=ticks?Math.max(0,Math.min(1,ticks.length-1-time)):0
   }
   o.userData.travel=travel
   o.userData.wheels.forEach((wheel:T.Mesh)=>wheel.rotation.y=-travel/.11)
   for(const obj of [o.userData.cargo,o.userData.band]){
    obj.visible=load>0
    obj.scale.y=load
    obj.position.y=.47+.124*load
   }
  })
  return robots.map(o=>o.position.x)
 },{robots})
}

