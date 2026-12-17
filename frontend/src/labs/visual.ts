import * as T from 'three'
import type {Lab} from '../scenes/kit'
export type View={q?:number[],grip?:number,run?:any,t?:number,cloud?:number[][],path?:number[][],azimuth?:number}
export function visuals(l:Lab){
 const {scene,base,shoulder,elbow,wrist,camera}=l
 const dots=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0x40bfb3,size:.028,transparent:true,opacity:.39,depthWrite:false}))
 const trail=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffb454}))
 const pin=l.place(scene,new T.Mesh(new T.SphereGeometry(.065),l.teal))
 const tool=wrist.children.at(-1)!
 const fingers=tool.children.filter(c=>Math.abs(c.position.x)>.01).map(o=>({o,x:o.position.x}))
 const item=l.box(tool,l.copper,.12,.15,.11,0,.53,0,.01)
 scene.add(dots,trail)
 function update(obj:T.Points|T.Line,points?:number[][]){
  obj.visible=!!points?.length
  if(points&&obj.userData.points!==points){
   obj.geometry.dispose()
   obj.geometry=new T.BufferGeometry().setFromPoints(points.map(([x,y,z])=>new T.Vector3(x,z,-y)))
   obj.userData.points=points
  }
 }
 return (view:View|null,w:number,h:number)=>{
  update(dots,view?.cloud);update(trail,view?.path)
  pin.visible=!!view?.q
  const grip=view?.grip??0
  fingers.forEach(({o,x})=>o.position.x=x-Math.sign(x)*grip*.02)
  item.visible=grip>.8
  if(!view)return
  camera.clearViewOffset()
  camera.aspect=w/h
  if(view.q){
   const [a,b,c]=view.q
   base.rotation.y=a;shoulder.rotation.z=b-Math.PI/2;elbow.rotation.z=c
   wrist.rotation.z=-Math.PI-shoulder.rotation.z-c
   wrist.getWorldPosition(pin.position)
  }
  const theta=view.azimuth??0
  if(view.run){
   const size=Math.max(view.run.case.rows[0].length/w*h,view.run.case.rows.length)
   camera.position.set(0,Math.max(6,size*.86),-11.68)
   camera.lookAt(0,0,-12)
   camera.fov=70
  }else{
   camera.position.set(6*Math.sin(theta),3.45,6*Math.cos(theta))
   camera.lookAt(0,1.1,0)
   camera.fov=Math.max(39,Math.atan(.45*h/w)*360/Math.PI)
  }
  camera.updateProjectionMatrix()
 }
}
