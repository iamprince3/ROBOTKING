import * as T from 'three'
import type {Lab,Kit} from './kit'
export function motion(l:Lab,k:Kit){
 const {place,amber,teal,base,shoulder,elbow,wrist}=l
 const group=k.group()
 const axes=new T.AxesHelper(2.25)
 axes.setColors(0xffb454,0x40bfb3,0xf4f1ea)
 group.add(axes)
 const grid=new T.GridHelper(6,24,0xf4f1ea,0x40bfb3)
 grid.position.y=.017
 group.add(grid)
 const markers=[['X',2.25,.14,0],['Z',0,2.44,0],['Y',0,.14,-2.25]] as const
 const signs=markers.map(([name,x,y,z])=>k.sign(group,name,1.45,x,y,z,'#ffb454'))
 const envelope=place(group,new T.Mesh(new T.SphereGeometry(2.26,24,13,0,2*Math.PI,0,Math.PI*.54),
  new T.MeshBasicMaterial({wireframe:true,color:0x40bfb3,transparent:true,opacity:.14,depthWrite:false})),0,.58)
 const marker=place(group,new T.Mesh(new T.SphereGeometry(.082,16,10),amber))
 function pose(t:number){
  return [.31-1.68*t,.26-.52*t,-1.65+.68*t]
 }
 const path=Array.from({length:61},(_,i)=>{
   const [a,b,c]=pose(i/60)
   const r=-1.22*Math.sin(b)-1.04*Math.sin(b+c)
   return new T.Vector3(r*Math.cos(a),.58+1.22*Math.cos(b)+1.04*Math.cos(b+c),-r*Math.sin(a))
 })
 place(group,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),64,.014,6,false),amber))
 const arc=place(group,new T.Mesh(new T.TorusGeometry(.46,.012,6,56,2.3),teal),0,.58)
 const other=arc.clone()
 group.add(other)
 return (p:number,wire:number)=>{
  group.visible=p>.422&&p<.551
  if(p<=.422)return ''
  const t=T.MathUtils.smoothstep(p,.424,.542)
  const [a,b,c]=pose(t)
  base.rotation.y=a;shoulder.rotation.z=b;elbow.rotation.z=c;wrist.rotation.z=-Math.PI-b-c
  if(!group.visible)return ''
  wrist.getWorldPosition(marker.position)
  elbow.getWorldPosition(other.position)
  arc.rotation.set(0,a,b,'YXZ')
  other.rotation.set(0,a,b+c,'YXZ')
  signs.forEach(s=>s.quaternion.copy(l.camera.quaternion))
  envelope.material.opacity=.05+.14*wire
  return 'p = (r cos a, r sin a, h + v)\n'+[a,b+Math.PI/2,c].map((q,i)=>'abc'[i]+' '+Math.round(q*180/Math.PI)+'°').join('  /  ')+'\nWrist centre · outer radius 2.26 m'
 }
}
