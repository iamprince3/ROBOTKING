import * as T from 'three'
import type {Lab,Kit} from './kit'

export function anatomy(l:Lab,k:Kit){
 const {base,shoulder,elbow,wrist,renderer,alloy,copper,dark,teal,disk,box,place}=l
 const {group,ring}=k
 renderer.localClippingEnabled=true
 const plane=new T.Plane(new T.Vector3(-1,0,0),1)
 const housings=new Map<T.Material,T.MeshStandardMaterial>()
 const moves:{o:T.Object3D,home:number,offset:number,axis:'y'|'z'}[]=[]
 function explode(o:T.Object3D,offset:number,axis:'y'|'z'='y'){
  moves.push({o,home:o.position[axis],offset,axis})
 }
 function housing(o:T.Object3D){
  if(!(o instanceof T.Mesh))return
  const mat=o.material as T.MeshStandardMaterial
  if(!housings.has(mat)){
   const m=mat.clone()
   m.clippingPlanes=[plane]
   m.transparent=true
   housings.set(mat,m)
  }
  o.material=housings.get(mat)
 }
 const components=new Map<string,T.Object3D>([['Base',base],['Shoulder',shoulder],['Elbow',elbow],['Tool',wrist]])
 const internals: T.Group[]=[]
 for(const joint of [shoulder,elbow,wrist]){
  const axle=joint.children.find(o=>o instanceof T.Group&&o.rotation.x>1)!
  const r=joint===shoulder?.31:joint===elbow?.263:.185
  const children=[...axle.children]
  children.forEach((part,i)=>{
    const s=Math.sign(part.position.y)
    if(!i||Math.abs(part.position.y)===.26)housing(part)
    if(i)explode(part,s*((i-1)%11<5?.89+((i-1)%11)*.045:1.16)*(joint===elbow?1:.47))
  })
  const inner=group(axle)
  internals.push(inner)
  const travel=joint===elbow?1:.47
  const motor=group(inner,0,.13)
  disk(motor,dark,r*.65,.23,0)
  for(let i=0;i<7;i++)ring(motor,copper,r*.69,.028*i-.085,.013)
  explode(motor,.23*travel)
  const gears=group(inner,0,.17)
  disk(gears,alloy,r*.63,.055,0)
  const {block,finish}=k.batch(gears)
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10
   block(alloy,r*.16,.055,r*.25,r*.67*Math.sin(a),0,r*.67*Math.cos(a),0,a)
  }
  finish()
  explode(gears,.45*travel)
  const bearing=group(inner,0,.19)
  ring(bearing,alloy,r*.75,0,.026)
  ring(bearing,copper,r*.53,0,.014)
  explode(bearing,.68*travel)
  const sensor=group(inner,0,-.13)
  disk(sensor,teal,r*.52,.032,0)
  disk(sensor,dark,r*.34,.04,0)
  explode(sensor,-.47*travel)
  if(joint===elbow){
   components.set('Motor',motor);components.set('Gearbox',gears)
   components.set('Bearing',bearing);components.set('Sensor',sensor)
  }
  if(joint===wrist)continue
  const wiring=group(joint)
  internals.push(wiring)
  const length=joint===shoulder?1.22:1.04
  for(const x of [-.055,0,.055]){
   const path=new T.CatmullRomCurve3([new T.Vector3(x,0,.08),new T.Vector3(x-.03,length*.32,.19),new T.Vector3(x+.045,length*.74,.19),new T.Vector3(x,length,.08)])
   place(wiring,new T.Mesh(new T.TubeGeometry(path,18,.014,6,false),x?copper:teal))
  }
  if(joint===shoulder)components.set('Wiring',wiring.children[1])
  for(const part of joint.children){
   if(!(part instanceof T.Mesh))continue
   if(part.material===l.shell||!part.position.z)housing(part)
   if(part.position.z)explode(part,Math.sign(part.position.z)*.29,'z')
   if(part.material===housings.get(l.shell)&&part.position.z>0&&joint===elbow)components.set('Link',part)
  }
 }
 const tool=group(wrist)
 for(const part of [...wrist.children])if(part instanceof T.Mesh)tool.add(part)
 explode(tool,.32)
 components.set('Tool',tool.children[1])
 const cursor=place(l.scene,new T.Mesh(new T.TorusGeometry(.31,.009,6,60),l.amber))
 const focus=new T.Vector3()
 const target=(o:T.Object3D)=>new T.Box3().setFromObject(o).getCenter(new T.Vector3())
 function update(amount:number,xray:number,selected:string,wire:number){
   for(const {o,home,offset,axis} of moves)o.position[axis]=home+amount*offset
   internals.forEach(o=>o.visible=amount>0||xray>0)
   plane.constant=2.5-2.25*xray
   housings.forEach((m,source)=>{
    m.opacity=1-.82*xray
    m.depthWrite=xray<.05
    m.wireframe=wire>.48
    m.color.copy((source as T.MeshStandardMaterial).color).lerp(new T.Color(0x40bfb3),wire)
   })
   const node=components.get(selected)
   cursor.visible=!!node
   if(node){
    focus.copy(['Base','Shoulder','Elbow'].includes(selected)?node.getWorldPosition(new T.Vector3()):target(node))
    cursor.position.copy(focus)
    cursor.quaternion.copy(l.camera.quaternion)
   }
   return focus
 }
 return {components,update,target,moves}
}
