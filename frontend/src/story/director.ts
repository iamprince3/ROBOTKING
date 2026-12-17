import * as T from 'three'
import {typeset} from './type'
import {sound} from './sound'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {chamber} from '../scenes/chamber'
import {kit} from '../scenes/kit'
import {arrival} from '../scenes/arrival'
import {genesis} from '../scenes/genesis'
import {anatomy} from '../scenes/anatomy'
import {motion} from '../scenes/motion'
import {warehouse} from '../scenes/warehouse'
import {research} from '../scenes/research'
import {command} from '../scenes/command'
import {visuals,type View} from '../labs/visual'
import {modules} from './modules'
import {$,chapters,cuts} from './entry'
gsap.registerPlugin(ScrollTrigger)
export const smooth=(a:number,b:number,x:number)=>T.MathUtils.smoothstep(x,a,b)
const shots=[
 [0,4.6,2,19,0,2.1,8,48],[.065,.8,1.56,12,0,1.42,8,51],[.12,0,1.6,6.4,0,1.1,0,42],
 [.185,2.7,2.8,5.2,0,1.16,0,38],[.27,-1.7,1.71,4.55,.28,1.25,0,38],
 [.345,-3.42,2.34,2.94,.04,1.36,0,39],[.42,-1.4,2.48,5.2,0,1.15,0,41],
 [.482,2.2,3.3,5.25,.4,1.12,0,44],[.535,4.2,2.4,1.36,.5,1.1,.45,53],
 [.554,3.6,2.6,-1,2.2,1.36,-6,56],[.57,2.45,2.9,-4.35,0,1,-12,54],
 [.593,4.75,5.35,-6.2,0,.15,-12,53],[.606,4.9,3.1,-13,0,.22,-14,50],
 [.62,-.7,.73,-15.21,-2.91,-.14,-14,46],[.65,1.24,.64,-15.45,-.24,-.14,-14,51],
 [.68,5,3.6,-16,1,0,-12.6,56],[.709,.01,8.4,-11.86,0,0,-12,48],
 [.73,0,5.2,-10,0,1,-20,49],
 [.752,-1,2.6,-17.65,-2.63,1.62,-22.5,43],[.78,0,2.3,-16,0,1.45,-22,46],
 [.812,1.3,2.18,-17.73,2.54,1.68,-22.43,42],[.846,4.8,2.68,-20.65,1.18,1.36,-22,51],
 [.865,4.62,2.2,-24.45,0,1.56,-27,54],[.88,0,1.65,-25.55,0,1.52,-30,47],
 [.943,-1.4,2.76,-26.47,0,1.44,-32,48],[1,0,1.69,-27.27,0,1.45,-32,44]
]
function shot(p:number){
 const j=shots.findIndex((s,i)=>i>0&&s[0]>=p)
 const a=shots[j-1],b=shots[j],t=smooth(a[0],b[0],p)
 return a.map((v,i)=>T.MathUtils.lerp(v,b[i],t))
}
export function direct(){
 const canvas=$<HTMLCanvasElement>('canvas'), panel=$('main'), mode=$<HTMLSelectElement>('#mode')
 const l=chamber(canvas), k=kit(l)
 const {renderer,scene,camera,key,base,shoulder,elbow,wrist}=l
 l.legacy.forEach(o=>scene.remove(o))
 renderer.shadowMap.enabled=innerWidth>850
 renderer.shadowMap.type=T.PCFShadowMap
 key.castShadow=renderer.shadowMap.enabled
 key.shadow.mapSize.set(512,512)
 Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.4,far:14})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.012
 base.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
 l.deck[3].receiveShadow=true
 const door=arrival(l,k), hall=genesis(l,k)
 const threshold=k.sign(scene,'G E N E S I S',3.3,0,2.54,7.7,'#ffb454')
 const formula=k.sign(scene,'v  =  J(q)  q̇',2.6,0,2.8,-1.48,'#94eee3')
 const routeTitle=k.sign(scene,'LOGISTICS',4.2,0,2.4,-12,'#ffb454')
 document.getElementById('enable')!.addEventListener('click',()=>setTimeout(draw,40))
 mode.addEventListener('change',()=>sound.event('switch'))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let depot:ReturnType<typeof warehouse>|undefined
 let gallery:ReturnType<typeof research>|undefined
 let closing:ReturnType<typeof command>|undefined
 const display=visuals(l)
 let view:View|null=null
 function present(v:View|null){view=v;draw()}
 async function open(i:number){
  selected=''
  if(i===0||i===8){
   mode.value=i?'Blueprint':'Anatomy'
   draw()
   return
  }
  mode.value='Cinematic'
  const {launch}=await import('../labs/Studio')
  launch(i,present,open)
 }
 const menu=modules(open)
 $('#console').onclick=()=>open(13)
 const state={p:0}
 const arm=anatomy(l,k), trace=motion(l,k)
 let selected='',angle=0,elevation=.32
 const parts=$('#parts')
 const labels=Array.from(arm.components,([name,o])=>{
   const button=document.createElement('button')
   button.textContent=name
   const label=button.cloneNode(true) as HTMLButtonElement
   for(const b of [button,label])b.onclick=()=>{
    if(mode.value!=='Anatomy'){mode.value='Anatomy';selected=''}
    selected=selected===name?'':name
    draw()
   }
   parts.append(button)
   $('#labels').append(label)
   return {name,o,button,label}
 })
 parts.insertAdjacentHTML('beforeend','<div><label>Separate <input id="spread" type="range" value="85"></label><label> X-ray <input id="xray" type="range" value="72"></label></div>')
 const slider=(id:string)=>$<HTMLInputElement>(id).valueAsNumber/100
 parts.oninput=draw
 mode.onchange=()=>{
  selected='';angle=0;elevation=.32
  const index=mode.selectedIndex
  if(index===8){mode.value='Cinematic';$('#quick').click()}
  else if(index>=4)void open([1,6,12,13][index-4])
  draw()
 }
 let drag=false
 canvas.onpointerdown=e=>{if(mode.value==='Explorer'||mode.value==='Anatomy'){drag=true;canvas.setPointerCapture(e.pointerId)}}
 canvas.onlostpointercapture=()=>drag=false
 canvas.onpointermove=e=>{
  if(!drag)return
  angle-=e.movementX*.012
  elevation=T.MathUtils.clamp(elevation+e.movementY*.009,-.08,1.35)
  draw()
 }
 let w=0,h=0
 function draw(){
  if(document.hidden||$('dialog').hasAttribute('open'))return
  const inspect=mode.value==='Anatomy', orbit=mode.value==='Explorer', blueprint=mode.value==='Blueprint'
  const depotOrbit=orbit&&state.p>=.57&&state.p<.73
  const p=view?(view.run?.709:.195):inspect?.345:blueprint?.495:orbit?(depotOrbit?.65:.195):state.p
  const index=cuts.slice(1).findIndex((end,i)=>p<end||i===6)
  const u=(p-cuts[index])/(cuts[index+1]-cuts[index])
  const [,title,body]=chapters[index]
  const small=innerWidth<=850||innerWidth<=innerHeight
  if(w!==canvas.clientWidth||h!==canvas.clientHeight){
   w=canvas.clientWidth;h=canvas.clientHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,small?1:1.35))
   renderer.setSize(w,h,false)
  }
  const [,x,y,z,tx,ty,tz,fov]=shot(p)
  camera.position.set(x,y,z)
  camera.lookAt(tx,ty,tz)
  if(p>=.535){
   const j=shots.findIndex((s,i)=>i>0&&s[0]>=p)
   const aim=([,x,y,z,a,b,c]:number[])=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(x,y,z),new T.Vector3(a,b,c),camera.up))
   camera.quaternion.slerpQuaternions(aim(shots[j-1]),aim(shots[j]),smooth(shots[j-1][0],shots[j][0],p))
  }
  const widen=smooth(.26,.335,p)*(1-smooth(.37,.425,p))
  camera.fov=small?Math.min(105,fov*(1.6+.32*widen)):fov+widen*3
  camera.setViewOffset(w,h,small?0:-w*.165,small?-h*.12:0,w,h)
  key.castShadow=renderer.shadowMap.enabled&&p>.08&&p<.55
  const open=smooth(.022,.081,p)
  const doorX=door(open)
  threshold.visible=p<.12
  threshold.scale.setScalar(.72+.28*open)
  threshold.position.y=2.42+.31*open
  formula.visible=p>.42&&p<.55
  formula.scale.setScalar(smooth(.42,.451,p)*(1-smooth(.521,.55,p)))
  routeTitle.visible=p>.565&&p<.609&&!view
  routeTitle.position.z=-13+2*smooth(.57,.6,p)
  routeTitle.scale.setScalar(smooth(.565,.578,p)*(1-smooth(.591,.607,p)))
  hall(p)
  if(p>.49&&!depot)depot=warehouse(l,k)
  const fleet=depot?.(p,view?.run,view?.t)??[-3,3,-3]
  if(p>.565&&!gallery)gallery=research(l,k)
  const exhibit=gallery?.(p)??[0,0,1.58,0]
  if(p>.71&&!closing)closing=command(l,k)
  const assembly=smooth(.88,1,p)
  const leaf=closing?.(p>.71?assembly:-1)??(.31-1.29)
  menu(index===6?u:-1)
  panel.dataset.chapter=String(index+1)
  key.intensity=1.65+open*1.1
  const g=smooth(.12,.27,p)
  base.rotation.y=-.38+.69*g
  shoulder.rotation.z=.68-.42*g
  elbow.rotation.z=-2.22+.57*g
  wrist.rotation.z=-Math.PI-shoulder.rotation.z-elbow.rotation.z
  const split=inspect?slider('#spread'):smooth(.27,.331,p)*(1-smooth(.366,.42,p))
  const ray=inspect?slider('#xray'):smooth(.285,.349,p)*(1-smooth(.369,.41,p))
  const wire=blueprint?1:smooth(.433,.476,p)*(1-smooth(.505,.542,p))
  let readout=trace(p,wire)
  if(index===4)readout=u>.8?'Can all three finish without conflicts?':'R1  →  Delivery    /    1 m grid\nAmber · loading    Teal · charging'
  scene.background=new T.Color(0x20282c).lerp(new T.Color(0x05263b),wire)
  if(index===5)readout=u<.33?'Rigid transform  /  p′ = Rp + t\nFK reference · zero pose':u<.68?'Synthetic step energy\n12 J + 18 J per move + 8 J per quarter turn':'Fixture → Plan → Audit → Compare\nRun a matched study in Labs'
  scene.environmentIntensity=.7-.48*wire
  key.intensity*=1-.64*wire
  const focus=arm.update(split,ray,selected,wire)
  if(orbit||inspect){
   const centre=depotOrbit?new T.Vector3(0,.12,-12):selected?focus:new T.Vector3(0,1.14,0)
   const radius=depotOrbit?6.2:selected?2.4:5.25
   const a=angle-(inspect?.88:0)
   camera.position.set(Math.sin(a)*Math.cos(elevation),Math.sin(elevation),Math.cos(a)*Math.cos(elevation)).multiplyScalar(radius).add(centre)
   camera.lookAt(centre)
   if(selected)arm.update(split,ray,selected,wire)
  }
  canvas.style.touchAction=orbit||inspect?'pan-y':'auto'
  canvas.style.cursor=orbit||inspect?'grab':'auto'
  parts.hidden=!inspect
  display(view,w,h)
  camera.updateMatrixWorld()
  const occupied:number[]=[]
  for(const {o,button,label,name} of labels){
   button.setAttribute('aria-pressed',String(selected===name))
   const allowed=index===1?['Shoulder','Elbow']:index===2?['Bearing','Sensor','Motor','Tool','Base']:[]
   label.hidden=true
   if(!allowed.includes(name)||selected||u<.12||u>.89)continue
   const v=o.getWorldPosition(new T.Vector3()).project(camera)
   const x=(1+v.x)*w/2,y=(1-v.y)*h/2
   if(x<(small?.04:.415)*w||x>w-130||y<h*.21||y>h*.84||occupied.some(oy=>Math.abs(oy-y)<36))continue
   occupied.push(y)
   label.hidden=false
   label.style.scale=String(.72+.28*(index===2?split:Math.min(1,u*3)))
   label.style.left=x+'px';label.style.top=y-16+'px'
  }
  const progress=index?Math.min(1,u*4+.51):.8+.2*open
  typeset($('h1'),selected||title,progress,reduced.matches||!!selected)
  const info=$('#readout')
  typeset(info,readout,Math.min(1,.52+u*3),reduced.matches)
  $('h1').style.transform='translateX('+Math.round(-u*w*.015)+'px) scale('+ (index===4?(.91+.09*u):1)+')'
  $('#kicker').textContent='0'+(index+1)+'  /  '+(index?chapters[index][0]:'Research headquarters')
  const notes:Record<string,string>={Base:'Supports the yaw joint at deck level.',Shoulder:'First pitch axis, 0.58 m above the deck.',Elbow:'Second pitch axis, 1.22 m from the shoulder.',Tool:'Decorative gripper beyond the wrist centre.',Motor:'Illustrative windings around the joint axis.',Gearbox:'Conceptual transmission between drive and joint.',Bearing:'Concentric rings support relative rotation.',Sensor:'Conceptual angular position reference.',Wiring:'Illustrative routing through the shoulder link.',Link:'Removable cover on the 1.04 m forearm.'}
  $('#description').textContent=selected?notes[selected]:body
  $('#counter').textContent='0'+(index+1)+' / 07'
  $('#hint').textContent=inspect||orbit?'↔ Drag to inspect · Cinematic to return':reduced.matches?'Choose a chapter':'↓  Scroll to explore'
  $('output').textContent=Math.round(p*100)+'%'
  document.querySelectorAll('nav button').forEach((el,i)=>{
    el.setAttribute('aria-pressed',String(i===index))
    ;(el as HTMLElement).style.setProperty('--fill',(i<index?100:i===index?u*100:0)+'%')
  })
  if(blueprint)$('#hint').textContent='Blueprint · Cinematic to return'
  const world=(o:T.Object3D)=>o.getWorldPosition(new T.Vector3()).toArray() as [number,number,number]
  sound.update(camera,p,[
   {key:'door',amount:doorX,world:[0,1,8.38]},
   {key:'base',amount:base.rotation.y,world:world(base)},
   {key:'shoulder',amount:shoulder.rotation.z,world:world(shoulder)},
   {key:'elbow',amount:elbow.rotation.z,world:world(elbow)},
   {key:'anatomy',amount:split,world:world(elbow)},
   {key:'panels',amount:assembly,world:[0,1,-32]},
   {key:'rotor',amount:exhibit[0],world:[0,1,-22]},
   ...(depot?.robots??[]).map((r,i)=>({key:'R'+(i+1),amount:r.userData.travel,world:world(r)}))
  ])
  renderer.render(scene,camera)
  const pose=[...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov,open,key.intensity,base.rotation.y,shoulder.rotation.z,elbow.rotation.z,split,ray,wire,...fleet,...exhibit,...arm.moves.map(m=>m.o.position[m.axis])]
  canvas.dataset.pose=JSON.stringify([...pose,leaf,assembly,doorX,...wrist.getWorldPosition(new T.Vector3()).toArray()])
  panel.dataset.progress=String(p)
  canvas.dataset.robots=JSON.stringify(depot?.robots.map(r=>[r.position.x,r.position.z])??[])
  panel.dataset.stats=JSON.stringify({...renderer.info.memory,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})
 }
 const distance=()=>Math.round(innerHeight*18/400)*400
 const tween=reduced.matches?null:gsap.to(state,{p:1,ease:'none',onUpdate:()=>{
   if(mode.value!=='Cinematic'){mode.value='Cinematic';selected=''}
   draw()
 },scrollTrigger:{trigger:panel,start:'top top',end:()=>'+='+distance(),pin:true,scrub:true,onRefresh:draw}})
 reduced.addEventListener('change',()=>location.reload())
 function go(i:number){
  mode.value='Cinematic';selected=''
  const p=i===6?1:i?(cuts[i]+cuts[i+1])/2:0
  if(tween)scrollTo(0,Math.round(distance()*p))
  else state.p=p
  draw()
 }
 window.addEventListener('resize',draw)
 document.addEventListener('visibilitychange',draw)
 $('dialog').addEventListener('close',draw)
 window.addEventListener('pagehide',e=>{
  if(e.persisted)return
  tween?.scrollTrigger?.kill();tween?.kill()
  scene.traverse(obj=>{
    if(obj instanceof T.InstancedMesh)obj.dispose()
    if(obj instanceof T.Line){obj.geometry.dispose();for(const mat of [obj.material].flat())mat.dispose()}
  })
  key.shadow.dispose()
  k.textures.forEach(t=>t.dispose())
  l.dispose()
 })
 draw()
 return go
}
