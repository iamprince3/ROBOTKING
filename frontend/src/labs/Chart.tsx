import {useEffect,useRef} from 'react'
import uPlot from 'uplot'
import 'uplot/dist/uPlot.min.css'
export type Series={label:string,x:string,names:string[],values:(number|null)[][]}
export function Chart({s}:{s:Series}){
 const node=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const root=node.current!
  const colors=['#ffb454','#40bfb3','#b9a1ff','#f4f1ea']
  const axis={stroke:'#a5afb8',grid:{stroke:'#29353e'},ticks:{stroke:'#425563'}}
  const plot=new uPlot({width:Math.max(260,root.clientWidth),height:Math.max(110,root.clientHeight-32),
   scales:{x:{time:false}},series:[{label:s.x},...s.names.map((label,i)=>({label,stroke:colors[i%4],width:1.8,points:{show:s.values[0].length<140,size:5}}))],
   axes:[axis,{...axis,size:58}],cursor:{drag:{x:true,y:false}}},s.values as uPlot.AlignedData,root)
  const observer=new ResizeObserver(()=>plot.setSize({width:Math.max(260,root.clientWidth),height:Math.max(110,root.clientHeight-32)}))
  observer.observe(root)
  return ()=>{observer.disconnect();plot.destroy()}
 },[s])
 return <div className="chart" aria-label={s.label} ref={node}/>
}
export function save(name:string,body:string,type='application/json'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([body],{type}))
 a.download='ROBOTKING-'+name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export function csv(s:Series){
 save('series.csv',[[s.x,...s.names].join(','),...s.values[0].map((_,i)=>s.values.map(col=>col[i]??'').join(','))].join('\n'),'text/csv')
}
