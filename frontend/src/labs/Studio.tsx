import {createRoot} from 'react-dom/client'
import {useState,useEffect,useMemo,useRef} from 'react'
import {names} from '../story/modules'
import {Chart,csv,save,type Series} from './Chart'
import type {View} from './visual'
import manual from '../../../docs/MATHEMATICAL_MODELS.md?raw'
import './studio.css'

type Data=Record<string,any>
type Props={start:number,present:(v:View|null)=>void,close:(next?:number)=>void}
const rad=(d:number)=>d*Math.PI/180
const deg=(v:number)=>v*180/Math.PI
const round=(n:number)=>n==null?'—':+n.toFixed(4)
const statuses=['A0','A1','A2']
const initial=[0,60,-90]
const api=async(endpoint:string,body?:unknown)=>{
 const response=await fetch('/api/'+endpoint,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 if(!response.headers.get('content-type')?.includes('json'))throw Error('Start the local Python application to use this laboratory.')
 const data=await response.json()
 if(!response.ok)throw Error(typeof data.detail==='string'?data.detail:data.detail?.[0]?.msg||'Check input units and limits.')
 return data
}
const cue=(name:string)=>window.dispatchEvent(new CustomEvent('rk-cue',{detail:name}))
const cache:Data={}
function Num({label,v,change,step=1,min,max}:{label:string,v:number,change:(n:number)=>void,step?:number,min?:number,max?:number}){
 const [draft,setDraft]=useState(String(v))
 useEffect(()=>{if(Number(draft)!==v||draft==='')setDraft(String(v))},[v])
 return <label>{label}<input type="number" step={step} min={min} max={max} value={draft} onChange={e=>{setDraft(e.target.value);if(e.target.value!=='')change(+e.target.value)}} onBlur={()=>setDraft(String(v))}/></label>
}
function Triple({v,change,labels,step=1}:{v:number[],change:(v:number[])=>void,labels:string[],step?:number}){
 return <div className="row">{labels.map((s,i)=><Num key={s} label={s} v={v[i]} step={step} change={n=>change(v.map((x,k)=>i===k?n:x))}/>)}</div>
}
function lines(label:string,x:string,names:string[],values:(number|null)[][]):Series{return {label,x,names,values}}
function Studio({start,present,close}:Props){
 const [tab,setTab]=useState(start),[data,setData]=useState<Data>(cache),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const put=(patch:Data)=>{Object.assign(cache,patch);setData({...cache})}
 const [q,Q]=useState<number[]>(cache.pose?.q.map(deg)??initial),[target,T]=useState([1.5,0,1.8]),[end,E]=useState([65,105,-115])
 const [duration,D]=useState(5),[gains,G]=useState([15,6,4]),[reference,R]=useState(1)
 const [showCloud,cloud]=useState(false),[grip,setGrip]=useState(0),[azimuth,A]=useState(15)
 const [tick,seek]=useState(0),[playing,play]=useState(false),[plot,plotIndex]=useState(0)
 const [n,N]=useState(104),[seed,S]=useState(17),[choice,choose]=useState(0),[answer,answerTo]=useState('')
 const [strategy,strat]=useState(cache.run?.strategy??'A1')
 const {cases,fixture,settings,pose,track,control,run,study}=data
 const side=useRef<HTMLDivElement>(null)
 const ticket=useRef(0)
 function reset(){play(false);seek(0);plotIndex(0)}
 function navigate(i:number){
  if(i===0||i===8){close(i);return}
  reset();setError('');setTab(i);cue('switch');side.current?.scrollTo(0,0)
 }
 async function task(action:()=>Promise<Data>){
  if(busy)return
  const id=++ticket.current
  setBusy(true);setError('');play(false)
  try{
   const patch=await action()
   if(id===ticket.current){put(patch);reset()}
  }catch(e){setError(String(e))}
  finally{setBusy(false)}
 }
 useEffect(()=>{
  if(!cases)void task(async()=>{
   const [config,pose]=await Promise.all([api('config'),api('arm',{q:q.map(rad)})])
   const run=await api('plan',{case:config.cases[1],strategy:'A1',settings:config.settings})
   return {...config,fixture:config.cases[1],pose,run,replay:'fleet'}
  })
  return ()=>{ticket.current++}
 },[])
 useEffect(()=>{
  const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')close()}
  document.addEventListener('keydown',esc)
  return ()=>document.removeEventListener('keydown',esc)
 },[])
 const ware=[3,4,5,7].includes(tab)||tab===9&&data.replay==='fleet'
 const replay=ware?run:track
 const total=ware?(run?.metrics?.completion??0):(track?.duration??0)
 const t=Math.min(total,tick)
 const frame=track?.frames[Math.round((track.frames.length-1)*t/track.duration)]??pose
 useEffect(()=>{
  if(!playing)return
  const begin=performance.now()-tick*1000
  let id=0
  function loop(now:number){
   const next=Math.min(total,Math.max(0,(now-begin)/1000))
   seek(next)
   if(next>=total){play(false);cue('complete')}else id=requestAnimationFrame(loop)
  }
  id=requestAnimationFrame(loop)
  return ()=>cancelAnimationFrame(id)
 },[playing,total])
 const path=useMemo(()=>track?.frames.map((f:Data)=>f.p),[track])
 useEffect(()=>{
  if(!pose)return
  const armView={q:frame?.q??pose.q,cloud:showCloud?data.workspace?.points:undefined,path,azimuth:rad(azimuth),grip}
  const inspect=tab===6?(study?.runs[choice]??run):null
  present(inspect?{run:inspect,t:0}:ware&&run?{run,t}:armView)
 },[pose,ware,run,t,track,showCloud,data.workspace,azimuth,grip,tab,study,choice])
 function calculate(){
  void task(async()=>({pose:await api('arm',{q:q.map(rad)}),solutions:null,track:null}))
 }
 function inverse(){
  void task(async()=>{
   const res=await api('arm',{q:q.map(rad),target})
   Q(res.solutions[0].q.map(deg))
   return {pose:res.solutions[0],solutions:res.solutions,track:null}
  })
 }
 function plan(){
  cue('start')
  void task(async()=>{
   const result=await api('plan',{case:fixture,settings,strategy})
   cue(result.success?'complete':'alert')
   return {run:result,replay:'fleet'}
  })
 }
 function experiment(){
  cue('start')
  void task(async()=>{
   const study=await api('study',{count:n,seed,settings})
   cue('complete');choose(0)
   return {study}
  })
 }
 function changeSettings(key:string,v:number){put({settings:{...settings,[key]:v}})}
 const series=useMemo(()=>{
  const out:Series[]=[]
  if(tab===6&&study){
   const runs:Data[]=study.runs
   const indices=Array.from({length:study.count},(_,i)=>i+1)
   for(const [key,label] of Object.entries({energy_J:'Estimated fleet energy · J',distance:'Distance · m',wait:'Waiting · s',completion:'Completion · s',conflicts:'Conflict count',runtime_ms:'Planning · ms',tasks:'Successful tasks',success:'Cumulative success · %'})){
    out.push(lines(label,'Case',statuses,[indices,...statuses.map(s=>{
     let ok=0
     return runs.filter(r=>r.strategy===s).map((r,i)=>{
      if(r.success)ok++
      if(key==='success')return 100*ok/(i+1)
      if(key==='runtime_ms')return r.runtime_ms
      if(!r.metrics)return null
      if(key==='conflicts')return r.metrics.vertex+r.metrics.swap
      return r.success||key==='tasks'?r.metrics[key]:null
     })
    })]))
   }
  }else if(tab===2&&control){
   const models=data.previous?[control,data.previous]:[control]
   for(const field of ['x','error','v'])out.push(lines(({x:'Response · rad',error:'Tracking error · rad',v:'Velocity · rad/s'} as Data)[field],'t · s',
    [...models.map((_,i)=>i?'Previous':'Current'),...(field==='x'?['Ref']:[])],
    [control.frames.map((f:Data)=>f.t),...models.map(m=>m.frames.map((f:Data)=>f[field])),...(field==='x'?[control.frames.map(()=>control.reference)]:[])]))
  }else if(ware&&run?.metrics){
   const rs:Data[]=run.robots
   const times=Array.from({length:run.metrics.completion+1},(_,i)=>i)
   for(const [key,label] of Object.entries({soc:'Battery · %',power_W:'Power · W',used_J:'Estimated energy · J',x:'Grid column · m',y:'Grid row · m'})){
    out.push(lines(label,'t · s',['R1','R2','R3'],[times,...rs.map(r=>times.map(i=>r.ticks[i]?.[key]??(key==='power_W'?0:r.ticks.at(-1)[key])))]))
   }
  }else if(track){
   for(const [key,label] of Object.entries({q:'Joint position · rad',p:'Wrist position · m',dq:'Joint velocity · rad/s',velocity:'Wrist velocity · m/s',ddq:'Acceleration · rad/s²'})){
    out.push(lines(label,'t · s',key==='p'||key==='velocity'?['X','Y','Z']:['Yaw','Shoulder','Elbow'],
     [track.frames.map((f:Data)=>f.t),...[0,1,2].map(i=>track.frames.map((f:Data)=>f[key][i]))]))
   }
  }
  return out
 },[tab,study,control,ware,run,track])
 const chart=series[plot]??series[0]
 const exportData={schema:1,comparison:data.comparison,workspace:data.workspace,units:'SI, angles rad, energy J, battery Wh',pose,track,control,previous:data.previous,run,study,fixture,settings}
 const json=()=>save('results.json',JSON.stringify(exportData))
 const angles=['Yaw °','Shoulder °','Elbow °']
 const transport=<div className="transport">
  <button disabled={!total} onClick={()=>{if(t>=total)seek(0);play(!playing);cue(playing?'pause':'start')}}>{playing?'Pause':t>=total?'Replay':t?'Resume':'Play'}</button>
  <button onClick={reset}>Reset</button>
  <input aria-label="Replay time" type="range" min={0} max={total||1} step=".01" value={t} onChange={e=>{play(false);seek(+e.target.value)}}/>
  <b>{t.toFixed(2)} / {total} s</b></div>
 const settingsPanel=settings&&<details open={tab===5||tab===7}><summary>Battery, horizon &amp; synthetic coefficients</summary>
 <div className="row">{[['capacity_Wh','Capacity Wh'],['soc','Initial %'],['horizon','Ticks']].map(([key,label])=><Num key={key} label={label} v={settings[key]} step={key==='capacity_Wh'?.01:1} change={v=>changeSettings(key,v)}/>)}</div>
 <Triple labels={['Idle W','Move J','Turn J']} v={Object.values(settings.energy)} change={([a,b,c])=>put({settings:{...settings,energy:{idle_W:a,move_J:b,quarter_turn_J:c}}})}/>
 <button onClick={()=>{changeSettings('soc',100);cue('charge')}}>Charge before run · 100%</button></details>
 const armControls=pose&&<>
 <p>Position only · three revolute joints. Angles in degrees at input. Wrist coordinates in metres.</p>
 <Triple labels={angles} v={q.map(a=>+a.toFixed(5))} change={Q}/>
 <button className="primary" onClick={calculate}>Compute FK</button>
 <button onClick={()=>{Q(initial);E([65,105,-115]);D(5);T([1.5,0,1.8]);setGrip(0);cloud(false);void task(async()=>({pose:await api('arm',{q:initial.map(rad)}),track:null,solutions:null}))}}>Reset pose</button>
 <button onClick={()=>{setGrip(1-grip);cue(grip?'release':'grip')}}>{grip?'Release block':'Grip block'}</button>
 <Triple labels={['X m','Y m','Z m']} v={target} change={T} step={.1}/>
 <button onClick={inverse}>Solve IK</button>
 {data.solutions?.map((s:Data,i:number)=><button key={i} onClick={()=>{put({pose:s,track:null});Q(s.q.map(deg));reset()}}>Branch {i+1}</button>)}
 <button onClick={()=>{if(!data.workspace)void task(async()=>({workspace:await api('workspace')}));cloud(!showCloud)}}>{showCloud?'Hide':'Sample'} workspace</button>
 {showCloud&&data.workspace&&<p>{data.workspace.voxels} occupied voxels · showing every eighth sample.</p>}
 <div className="result">Wrist XYZ · {frame?.p.map(round).join(' / ')} m<br/>{pose.singular?'Near singular at input pose':'Regular input pose'} {pose.residual_m!=null&&' · residual '+pose.residual_m.toExponential(2)+' m'}</div>
 <details><summary>Position Jacobian and transform at input</summary><pre>{[pose.J,pose.frames[3]].map(mat=>mat.map((r:number[])=>r.map(x=>x.toFixed(4).padStart(8)).join(' ')).join('\n')).join('\n\n')}</pre></details>
 <h3>Quintic motion · destination</h3>
 <Triple labels={angles.map(x=>'End '+x)} v={end} change={E}/>
 <Num label="Duration s" v={duration} step={.5} change={D}/>
 <button className="primary" onClick={()=>void task(async()=>({pose:await api('arm',{q:q.map(rad)}),track:await api('arm',{q:q.map(rad),end:end.map(rad),duration}),solutions:null,replay:'arm'}))}>Generate trajectory</button>
 {track&&transport}
 <label>View angle<input aria-label="View angle" type="range" min="-180" max="180" value={azimuth} onChange={e=>A(+e.target.value)}/></label></>
 function results(r:Data){
  const m=r.metrics
  const tick=Math.floor(t)
  const done=r.robots.filter((b:Data,i:number)=>b.arrival<=t&&b.deficit_J<=1e-8&&!r.events.some((e:number[])=>[e[1],e[2]].includes(i+1))).length
  return <><div className="result">{r.case.id} · {r.strategy} · {r.status} · {round(r.runtime_ms)} ms
  {!r.success&&<p>{m?'Infeasible proposal only.':'Planning stopped at R'+r.failed_robot+'. No complete trace.'}</p>}
  {m&&<><br/>{m.distance} m · {m.wait} s waiting · {m.completion} s total<br/>{m.energy_J} J / {round(m.energy_J/3600)} Wh · {done}/3 valid arrivals<br/>{m.vertex} vertex · {m.swap} swaps</>}</div>
  {m&&transport}
  {m&&<><table><thead><tr>{['ID','State','J/task','W','SOC %'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{r.robots.map((b:Data,i:number)=>{
   const sample=b.ticks[Math.min(tick,b.arrival)]
   return <tr key={i}><td>R{i+1}</td><td>{sample.empty?'Empty':tick>=b.arrival?'Arrived':b.ticks[tick+1].power_W===r.settings.energy.idle_W?'Wait':'Drive'}</td><td>{b.energy_J}</td><td>{tick>b.arrival?0:sample.power_W}</td><td>{sample.soc.toFixed(1)}</td></tr>
  })}</tbody></table>
  {r.robots.map((b:Data,i:number)=>{
   const point=b.ticks[Math.min(tick,b.arrival)],power=tick<=b.arrival?point.power_W:0
   return <div className="flow" key={i}><span>R{i+1}</span><meter max={100} value={point.soc}/><span>{power} W</span><i style={{backgroundPosition:(t*power)+'px'}}/><span>Drive</span></div>
  })}
  {r.events.map((e:any[],i:number)=><p key={i}>Tick {e[0]} · R{e[1]} and R{e[2]} · {e[3]} at {e[4].join(', ')}</p>)}
  <details><summary>Energy ledger · synthetic J</summary>{r.robots.map((b:Data,i:number)=><p key={i}>R{i+1} · base {b.base_J} + travel {b.drive_J} + turns {b.turn_J} · deficit {round(b.deficit_J)}</p>)}</details></>}</>
 }
 const current=study?.runs[choice]
 const fleetControls=cases&&<>
 <p>Three loaded carriers · 1 m cells · 1 s ticks. Teal pads mark starts. Outlined cells mark goals.</p>
 <div className="row"><label>Scenario<select id="case" value={fixture.id} onChange={e=>put({fixture:cases.find((c:Data)=>c.id===e.target.value)})}>{cases.map((c:Data)=><option key={c.id}>{c.id}</option>)}</select></label>
 <label>Planner<select id="planner" value={strategy} onChange={e=>strat(e.target.value)}>{['Independent','Reserved','Energy aware'].map((s,i)=><option key={s} value={'A'+i}>A{i} · {s}</option>)}</select></label></div>
 {tab===7&&<><p>Edit a copy. Use . for free space and # for racks. Each job is [x, y, heading, goal x, goal y].</p>
 <form key={fixture.id} onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget)
 void task(async()=>{
  const custom={id:'custom',rows:String(form.get('rows')).trim().split(/\s+/),jobs:JSON.parse(String(form.get('jobs')))}
  const result=await api('plan',{case:custom,strategy,settings})
  return {fixture:custom,cases:[...cases.filter((c:Data)=>c.id!=='custom'),custom],run:result,replay:'fleet'}
 })}}>
 <textarea aria-label="Rows" name="rows" rows={5} defaultValue={fixture.rows.join('\n')}/><textarea aria-label="Jobs" name="jobs" rows={3} defaultValue={JSON.stringify(fixture.jobs)}/><button>Validate and save copy</button></form></>}
 {settingsPanel}
 <button className="primary" onClick={plan}>Plan routes</button>
 <button onClick={()=>void task(async()=>{
  const results=await Promise.all(statuses.map(s=>api('plan',{case:fixture,strategy:s,settings})))
  return {comparison:results,run:results[statuses.indexOf(strategy)],replay:'fleet'}
 })}>Compare A0–A2</button>
 {data.comparison&&<details open><summary>Last comparison · {data.comparison[0].case.id}</summary>{data.comparison.map((r:Data)=><button key={r.strategy} onClick={()=>{reset();put({run:r});strat(r.strategy)}}>{r.strategy} · {r.status} · {r.metrics?.energy_J??'—'} J</button>)}</details>}
 {run&&JSON.stringify(settings)!==JSON.stringify(run.settings)&&<p>Settings changed. Plan again to apply them.</p>}{run?results(run):<p>Plan a route to render the numerical warehouse.</p>}</>
 return <div className="lab">
 <div className="bar"><b>RK / LAB</b><select id="lab-tab" aria-label="Laboratory" value={tab} onChange={e=>navigate(+e.target.value)}>{[...names,'Command'].map((name,i)=><option key={name} value={i}>{name}</option>)}</select>
 <button onClick={json}>Export JSON</button><button onClick={()=>close()}>Exit ×</button></div>
 <div className="side" ref={side}>
 <small>ROBOTKING / {String(tab+1).padStart(2,'0')} · V1.0</small>
 <h2>{names[tab]??'Command Centre'}</h2>
 {busy&&<div role="status">Computing locally…</div>}{error&&<div role="alert">{error} · Last valid output retained.</div>}
 {pose&&<fieldset disabled={busy}>
 {tab===13&&<><p>{track?'Motion ready':'Arm connected'} · {run?run.case.id+' / '+run.status:'No plan'} · {study?study.count+' cases':'No study'}</p><div className="destinations">{names.map((name,i)=><button key={i} onClick={()=>navigate(i)}>{name} ↗</button>)}</div></>}
 {tab===1&&armControls}
 {tab===2&&<><p>Unit inertia · viscous damping 2 · spring 1. Compare the last two virtual step responses.</p><Num label="Reference rad" v={reference} change={R} step={.1}/><Triple labels={['Kp','Ki','Kd']} v={gains} change={G} step={.5}/>
 <button className="primary" onClick={()=>void task(async()=>({previous:control,control:{...await api('control',{reference,kp:gains[0],ki:gains[1],kd:gains[2]}),reference}}))}>Run PID</button>
 {[control,data.previous].filter(Boolean).map((r,i)=><div key={i} className="result">{i?'Previous':'Current'} · {r.gains.join(' / ')} · step {r.reference} rad<br/>Overshoot {round(r.overshoot_pct)}% · settling {round(r.settling_s)} s<br/>Steady error {round(r.steady_error)} rad · final {round(r.final_error)} rad</div>)}</>}
 {[3,4,5,7].includes(tab)&&fleetControls}
 {tab===6&&<><p>First four cases are the fixed fixtures. Further cases use seeded jobs. Efficiency plots leave failed runs blank.</p>
 <div className="row"><Num label="Cases" v={n} change={N}/><Num label="Seed" v={seed} change={S}/></div>{settingsPanel}
 <button className="primary" onClick={experiment}>Run experiment</button>
 {study&&<><h3>Seed {study.seed} · {study.count} matched cases</h3>
 <table><thead><tr><th>Plan</th><th>Success</th><th>Failures</th><th>Median J</th></tr></thead><tbody>{statuses.map(s=><tr key={s}><td>{s}</td><td>{study.summary[s].rate.toFixed(1)}%</td><td>{study.summary[s].failures}</td><td>{study.summary[s].energy_J?.median??'—'}</td></tr>)}</tbody></table>
 <p>A2 − A1 · {study.paired.energy_J.stats?.n??0} valid pairs · {study.paired.energy_J.stats?.median??'—'} J median.</p>
 <label>Trace<select aria-label="Trace" value={choice} onChange={e=>choose(+e.target.value)}>{study.runs.map((o:Data,i:number)=><option key={i} value={i}>{i+1} · {o.case.id} / {o.strategy} / {o.status}</option>)}</select></label>
 <button onClick={()=>{put({run:current,replay:'fleet'});navigate(9)}}>Inspect trace</button>
 <details><summary>Distribution and failure counts</summary><pre>{JSON.stringify(study.summary,null,2)}</pre></details>
 <small>SHA-256 · {study.trace_hash.slice(0,20)}…</small></>}</>}
 {tab===9&&<><button onClick={()=>{put({replay:'arm'});reset()}}>Arm</button><button onClick={()=>{put({replay:'fleet'});reset()}}>Fleet</button>
 {replay?ware?results(run):transport:<button onClick={()=>navigate(ware?3:1)}>Create a trace ↗</button>}</>}
 {tab===10&&<><p>Compute FK before inspecting the input transform. Generate a trajectory before replay. In Warehouse select a fixture and plan routes. Conflicting and depleted proposals are for diagnosis only. Research compares matched cases. Use the plot selector for metrics and drag across a chart to zoom.</p><pre>{manual}</pre></>}
 {tab===11&&<><p>Download computed results, settings, raw paths and available experiment data for this session.</p><button className="primary" onClick={json}>Download archive</button><button onClick={()=>save('scenario.json',JSON.stringify(fixture,null,2))}>Save scenario</button><p>CSV is available beside each active chart.</p></>}
 {tab===12&&<><p>Predict the outcome, then check against the solver.</p>
 {['Can the wrist reach (1.5, 0, 1.8) m?','Does A0 avoid all conflicts in cross?','Can R1 finish lanes with 100 J?'].map((question,i)=><div key={i}><p>{question}</p>{[true,false].map(guess=><button key={String(guess)} onClick={()=>void task(async()=>{
 let yes=false,why=''
 if(!i){const r=await api('arm',{q:[0,0,0],target:[1.5,0,1.8]});yes=r.solutions.length>0;why=r.solutions.length+' verified branches.'}
 else{const cfg=await api('config');const r=await api('plan',{case:cfg.cases[i===1?1:0],strategy:'A0',settings:cfg.settings})
 yes=i===1?r.success:r.robots[0].energy_J<=100;why=i===1?r.events.length+' conflict(s).':r.robots[0].energy_J+' J required.'}
 answerTo((guess===yes?'Correct · ':'Try again · ')+why);return {}
 })}>{guess?'Yes':'No'}</button>)}</div>)}<div role="status">{answer}</div></>}
 </fieldset>}
 </div>
 {chart&&<div className="plots"><div><select aria-label="Plot" value={plot} onChange={e=>plotIndex(+e.target.value)}>{series.map((s,i)=><option key={s.label} value={i}>{s.label}</option>)}</select><button onClick={()=>csv(chart)}>CSV ↓</button></div><Chart s={chart}/></div>}
 </div>
}

export function launch(start:number,present:Props['present'],open:(n:number)=>void){
 const node=document.querySelector<HTMLElement>('#studio')!
 const root=createRoot(node)
 document.body.classList.add('working')
 const close=(next?:number)=>{
  root.unmount()
  document.body.classList.remove('working')
  present(null)
  if(next!=null)open(next)
  else document.querySelector<HTMLElement>('#console')?.focus({preventScroll:true})
 }
 root.render(<Studio start={start} present={present} close={close}/>)
 requestAnimationFrame(()=>document.getElementById('lab-tab')?.focus({preventScroll:true}))
}
