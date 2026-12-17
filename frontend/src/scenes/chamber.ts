import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export function chamber(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  renderer.toneMapping = T.ACESFilmicToneMapping
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36,1,.05,60)
  const pm = new T.PMREMGenerator(renderer), room = new RoomEnvironment()
  const env = pm.fromScene(room,.04)
  scene.environment = env.texture
  scene.environmentIntensity = .7
  room.dispose()
  pm.dispose()
  scene.background = new T.Color(0x20282c)
  scene.fog = new T.FogExp2(0x30373c,.046)
  const metal=(color:number,m=.55,r=.34)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r})
  const dark=metal(0x181d22), wall=metal(0x343b40,.4,.6), alloy=metal(0xaaaaa6,.86), shell=metal(0xeee8dc,.28), copper=metal(0xff780b,.46)
  const glow=(color:number)=>new T.MeshBasicMaterial({color,toneMapped:false})
  const warm=glow(0xffddac), amber=glow(0xff9d32), teal=glow(0x79fff0)
  function place<O extends T.Object3D>(parent:T.Object3D,obj:O,x=0,y=0,z=0){
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  function box(p:T.Object3D,mat:T.Material,w:number,h:number,d:number,x:number,y:number,z:number,r=0){
    return place(p,new T.Mesh(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),mat),x,y,z)
  }
  function disk(p:T.Object3D,mat:T.Material,r:number,h:number,y:number){
    return place(p,new T.Mesh(new T.CylinderGeometry(r,r,h,64),mat),0,y)
  }
  const legacyStart=scene.children.length
  box(scene,dark,30,.1,30,0,-.53,0)
  for(let i=-7;i<=7;i++){
    box(scene,wall,1.96,8,.3,i*2,3,-4.5)
    box(scene,dark,.14,8,.48,i*2-1,3,-4.35)
    box(scene,warm,.038,4,.05,i*2-.86,2,-4.1)
    box(scene,dark,24,.24,.38,0,4,i*1.6)
    box(scene,warm,14,.04,.13,0,3.87,i*1.6)
    box(scene,wall,1.98,.05,16,i*2,-.46,0)
  }
  for(const y of [.1,.23,2.8,3])box(scene,alloy,28,.045,.12,0,y,-4)
  for(const sign of [-1,1]){
    box(scene,wall,.2,8,16,sign*6,3,0)
    for(let z=-4;z<=5;z+=2)box(scene,warm,.08,5,.08,sign*5.8,2,z)
  }
  const legacy=scene.children.slice(legacyStart)
  const deckStart=scene.children.length
  disk(scene,dark,1.88,.36,-.26)
  disk(scene,amber,1.866,.02,-.078)
  disk(scene,alloy,1.89,.04,-.05)
  disk(scene,wall,1.85,.04,-.025)
  disk(scene,dark,.71,.016,0)
  for(let i=0;i<72;i++){
    const tick=place(scene,new T.Group())
    tick.rotation.y=i*Math.PI/36
    box(tick,i%6?alloy:amber,.012,.007,i%6?.05:.14,0,0,1.67)
  }
  const deck=scene.children.slice(deckStart)
  const base=place(scene,new T.Group())
  disk(base,alloy,.49,.08,.05)
  disk(base,dark,.43,.22,.19)
  disk(base,amber,.425,.016,.23)
  disk(base,shell,.39,.16,.36)
  const shoulder=place(base,new T.Group(),0,.58)
  const elbow=place(shoulder,new T.Group(),0,1.22)
  const wrist=place(elbow,new T.Group(),0,1.04)
  function hinge(p:T.Group,r:number){
    const axle=place(p,new T.Group())
    axle.rotation.x=Math.PI/2
    disk(axle,dark,r,.49,0)
    for(const s of [-1,1]){
      disk(axle,alloy,r*.94,.052,.26*s)
      disk(axle,copper,r*.81,.04,.3*s)
      disk(axle,dark,r*.66,.045,.32*s)
      disk(axle,alloy,r*.38,.012,.347*s)
      disk(axle,dark,r*.3,.014,.355*s)
      for(let k=0;k<6;k++){
        const bolt=disk(axle,alloy,.013,.016,.346*s)
        bolt.position.x=r*.53*Math.sin(k*Math.PI/3)
        bolt.position.z=r*.53*Math.cos(k*Math.PI/3)
      }
    }
  }
  function link(p:T.Group,l:number,w:number){
    box(p,dark,w,l,.33,0,l/2,0,.07)
    for(const s of [-1,1]){
      box(p,shell,w+.05,l-.12,.12,0,l/2,s*.19,.058)
      box(p,alloy,.036,l*.47,.07,w*.54,l/2,s*.13,.012)
      box(p,dark,.07,l*.36,.014,-.06,l/2,s*.25,.006)
      box(p,teal,.018,.11,.018,-.06,l*.57,s*.253)
      for(let i=0;i<4;i++)box(p,wall,.065,.014,.014,.06,l*.38+i*.04,s*.25)
    }
  }
  link(shoulder,1.22,.4)
  link(elbow,1.04,.32)
  hinge(shoulder,.31)
  hinge(elbow,.263)
  hinge(wrist,.185)
  disk(wrist,dark,.13,.26,.16)
  disk(wrist,copper,.14,.065,.31)
  for(const s of [-1,1]){
    box(wrist,alloy,.06,.22,.105,s*.103,.43,0,.012)
    box(wrist,dark,.065,.09,.11,s*.085,.54,0)
  }
  const key=place(scene,new T.DirectionalLight(0xffe1bc,2.3),4,6,3)
  place(scene,new T.DirectionalLight(0xc9eaff,2),-4,3,-2)
  place(scene,new T.PointLight(0xff943d,16),1,2,-3)
  function draw(p:number){
    const {clientWidth:w,clientHeight:h}=canvas
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    const portrait=w<=h
    camera.fov=portrait?Math.max(48,2*Math.atan(.31*h/w)*180/Math.PI):36
    camera.setViewOffset(w,h,portrait?0:-w*.18,portrait?-h*.12:0,w,h)
    camera.position.set(2.5-4*p,2.45-.7*p,5.7-.8*p)
    camera.lookAt(.14+.18*p,1.14+.12*p,0)
    base.rotation.y=-.38+.69*p
    shoulder.rotation.z=.68-.42*p
    elbow.rotation.z=-2.22+.57*p
    wrist.rotation.z=-Math.PI-shoulder.rotation.z-elbow.rotation.z
    key.intensity=2.3+p
    renderer.render(scene,camera)
    canvas.dataset.pose=JSON.stringify([...camera.position.toArray(),...camera.quaternion.toArray(),base.rotation.y,shoulder.rotation.z,elbow.rotation.z,key.intensity])
  }
  return {scene,camera,renderer,legacy,deck,base,shoulder,elbow,wrist,key,box,place,disk,metal,glow,dark,wall,alloy,shell,copper,warm,amber,teal,draw,dispose(){
    scene.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();obj.material.dispose()}})
    env.dispose()
    renderer.dispose()
  }}
}

