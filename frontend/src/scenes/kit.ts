import * as T from 'three'
import type {chamber} from './chamber'
export type Lab=ReturnType<typeof chamber>
export function kit(l:Lab){
 const {scene,place,metal}=l
 const unit=new T.BoxGeometry()
 const group=(p:T.Object3D=scene,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z)
 const glass=metal(0x639097,.36,.11)
 glass.transparent=true
 glass.opacity=.4
 glass.depthWrite=false
 const concrete=metal(0x98968d,.08,.87)
 const ink=metal(0x101419,.52,.29)
 const textures:T.Texture[]=[]
 // Deterministic microtextures, generated once per stage.
 function finishMap(weave:boolean){
   const c=document.createElement('canvas')
   c.width=c.height=128
   const ctx=c.getContext('2d')!
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const strand=((x>>3)+(y>>3))%2?x:y
    const value=weave?110+14*(strand%8):225+Math.floor(15*Math.sin(154*y)+12*Math.cos(533*y+x/14))
    ctx.fillStyle='rgb('+[value,value,value].join(',')+')'
    ctx.fillRect(x,y,1,1)
   }
   const map=new T.CanvasTexture(c)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.repeat.set(2,3)
   textures.push(map)
   return map
 }
 const carbon=metal(0x444a52,.46,.31)
 carbon.map=finishMap(true)
 const brushed=finishMap(false)
 l.alloy.map=brushed
 l.base.children[1] instanceof T.Mesh && (l.base.children[1].material=carbon)
 function batch(parent:T.Object3D){
   const bins=new Map<T.Material,T.Matrix4[]>()
   const dummy=new T.Object3D()
   function block(mat:T.Material,w:number,h:number,d:number,x:number,y:number,z:number,rz=0,ry=0,rx=0){
     dummy.position.set(x,y,z)
     dummy.rotation.set(rx,ry,rz)
     dummy.scale.set(w,h,d)
     dummy.updateMatrix()
     if(!bins.has(mat))bins.set(mat,[])
     bins.get(mat)!.push(dummy.matrix.clone())
   }
   function finish(){
    bins.forEach((ms,mat)=>{
     const mesh=new T.InstancedMesh(unit,mat,ms.length)
     ms.forEach((m,i)=>mesh.setMatrixAt(i,m))
     mesh.computeBoundingSphere()
     parent.add(mesh)
    })
   }
   return {block,finish}
 }
 function sign(parent:T.Object3D,text:string,w:number,x:number,y:number,z:number,color='#f4f1ea'){
  const c=document.createElement('canvas')
  c.width=1024;c.height=128
  const ctx=c.getContext('2d')!
  ctx.fillStyle=color;ctx.font='900 106px Arial';ctx.textAlign='center'
  ctx.fillText(text,512,101,1010)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  textures.push(map)
  return place(parent,new T.Mesh(new T.PlaneGeometry(w,w/8),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})),x,y,z)
 }
 function ring(parent:T.Object3D,m:T.Material,r:number,y:number,t=.012){
  const o=place(parent,new T.Mesh(new T.TorusGeometry(r,t,6,96),m),0,y)
  o.rotation.x=Math.PI/2
  return o
 }
 return {group,glass,concrete,ink,textures,batch,sign,ring,brushed,carbon}
}
export type Kit=ReturnType<typeof kit>
