import * as T from 'three'
import type {Lab,Kit} from './kit'
export function research(l:Lab,k:Kit){
 const {scene,place,wall,alloy,amber,dark,teal,warm,metal}=l
 const {group,ring,sign,batch,ink}=k
 const gallery=group(scene,0,0,-22)
 const {block:b,finish}=batch(gallery)
 const ivory=metal(0xf4f1ea,.08,.61)
 b(alloy,18,.16,11,0,-.55,.1)
 for(let i=-6;i<=6;i++)b(ivory,.993,.09,10,i,-.48,0)
 for(const s of [-1,1]){
  b(ivory,.25,8,11,s*6.1,3,0)
  for(let i=-4;i<=4;i++){
   b(alloy,.32,8,.11,s*5.91,3,i)
   b(warm,.09,6,.06,s*5.72,2.67,i)
   b(wall,12,.2,.13,0,6,i)
   b(warm,3.6,.04,.12,s*2.5,5.87,i+.2)
  }
  b(ink,3.9,6,.2,s*4,2.5,-4.35)
  b(teal,.04,4,.04,s*2.04,1.58,-4.21)
 }
 b(ink,12,2,.23,0,4.6,-4.35)
 sign(gallery,'06     /     RESEARCH',6.25,0,4.52,-4.17)
 const stand=group(gallery)
 l.disk(stand,ink,1.48,.4,-.2)
 ring(stand,teal,1.49,-.08)
 const rotor=group(stand,0,1.4)
 const paint=metal(0xadb9bc,.8,.26)
 const core=place(rotor,new T.Mesh(new T.TorusKnotGeometry(.55,.13,96,10,2,3),paint))
 const axes=new T.AxesHelper(1.36)
 rotor.add(axes)
 for(let i=0;i<3;i++){
  const arc=ring(rotor,[teal,alloy,amber][i],1.12+i*.07,0,.014)
  arc.rotation.set(i===0?Math.PI/2:0,i===1?Math.PI/2:0,0)
 }
 function diagram(name:string,lines:string[],x:number,kind:number){
  const panel=group(gallery,x,1.6,-.65)
  panel.rotation.y=-Math.sign(x)*.44
  l.box(panel,ink,2.36,2.72,.12,0,0,0,.052)
  const c=document.createElement('canvas')
  c.width=512;c.height=600
  const ctx=c.getContext('2d')!
  ctx.fillStyle='#101419';ctx.fillRect(0,0,512,600)
  ctx.fillStyle='#ffb454';ctx.font='bold 29px Arial';ctx.fillText(name,32,57)
  ctx.font='24px Consolas, monospace';ctx.fillStyle='#f4f1ea'
  lines.forEach((s,i)=>ctx.fillText(s,32,404+i*45,450))
  ctx.strokeStyle='#38505b'
  for(let i=0;i<10;i++)for(let j=0;j<6;j++)ctx.strokeRect(34+44*i,88+44*j,44,44)
  function path(points:number[][],colour:string){
   ctx.beginPath();ctx.strokeStyle=colour;ctx.lineWidth=5
   for(const [x,y] of points)ctx.lineTo(56+x*44,110+y*44)
   ctx.stroke()
   for(const [x,y] of points){
    ctx.beginPath();ctx.arc(56+x*44,110+y*44,8,0,7);ctx.fillStyle=colour;ctx.fill()
   }
  }
  if(kind===0){
   path([[1,5],[4,1],[8,3]],'#ffb454')
   path([[1,5],[1,1]],'#40bfb3')
   path([[1,5],[7,5]],'#f4f1ea')
  }else{
   path([[0,1],[5,1],[5,4],[9,4]],'#40bfb3')
   path([[1,5],[3,5],[3,2],[8,2],[8,0]],'#ffb454')
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;k.textures.push(map)
  place(panel,new T.Mesh(new T.PlaneGeometry(2.22,2.58),new T.MeshBasicMaterial({map,toneMapped:false})),0,0,.064)
  return panel
 }
 const left=diagram('01    /    TRANSFORMS',['T = [ R   t ]','    [ 0   1 ]','q = 0  →  (2.26, 0, 0.58) m','Check FK against reference'], -2.66,0)
 const right=diagram('02    /    GRID SEARCH',['A0   Independent A*','A1   Reserve cell + time','A2   Add turn energy','Audit vertices and swaps'],2.66,1)
 finish()
 return (p:number)=>{
  gallery.visible=p>.565
  const t=T.MathUtils.smoothstep(p,.742,.85)
  rotor.rotation.y=t*4.4
  core.rotation.x=t*1.8
  paint.wireframe=t>.32&&t<.93
  paint.color.setHex(paint.wireframe?0x40bfb3:0xa5afb8)
  left.position.y=1.58+.29*t;right.position.y=1.86-.29*t
  return [rotor.rotation.y,core.rotation.x,left.position.y,Number(paint.wireframe)]
 }
}
