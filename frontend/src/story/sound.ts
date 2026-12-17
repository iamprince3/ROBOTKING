import type {PerspectiveCamera} from 'three'

type Position=[number,number,number]
type Movement={key:string,amount:number,world:Position}
type Voice={pan:PannerNode,gain:GainNode,filters:OscillatorNode[],noise:BiquadFilterNode,last:number,at:number,timer:number,direction:number,active:boolean}
const names=['Master','Ambience','Mechanics','Interface']
export class Sound {
 ctx?:AudioContext
 channels:GainNode[]=[]
 voices=new Map<string,Voice>()
 clicks=new Map<string,number>()
 events:{key:string,time:number}[]=[]
 muted=true
 buffer?:AudioBuffer
 analyser?:AnalyserNode
 vent?:BiquadFilterNode
 status=document.createElement('span')
 volumes=[.55,.34,.61,.36]
 constructor(){
  const box=document.createElement('div')
  box.id='audio'
  box.innerHTML='<button id="enable">Enable sound</button><details><summary aria-label="Audio settings">Mix</summary><div>'+names.map((name,i)=>'<label>'+name+' <input type="range" min="0" max="100" value="'+thisCandidate(i)+'"></label>').join('')+'</div></details>'
  function thisCandidate(i:number){return [55,34,61,36][i]}
  box.append(this.status)
  document.body.append(box)
  const button=box.querySelector('button')!
  button.onclick=async()=>{
   if(!window.AudioContext){button.textContent='Audio unavailable';return}
   if(!this.ctx)this.init()
   await this.ctx!.resume()
   this.muted=!this.muted
   this.level(0)
   button.textContent=this.muted?'Enable sound':'Mute'
   if(!this.muted)this.event('power')
   else this.status.textContent=''
  }
  box.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{this.volumes[i]=+el.value/100;this.level(i)})
  window.addEventListener('rk-cue',e=>this.event((e as CustomEvent).detail))
  document.addEventListener('visibilitychange',()=>{if(document.hidden)void this.ctx?.suspend();else if(!this.muted)void this.ctx?.resume()})
  window.addEventListener('pagehide',e=>{
   if(e.persisted)return
   this.voices.forEach(v=>clearTimeout(v.timer))
   void this.ctx?.close()
  })
 }
 level(i:number){
  if(this.ctx)this.channels[i].gain.setTargetAtTime(this.muted&&!i?0:this.volumes[i],this.ctx.currentTime,.016)
 }
 init(){
  const ctx=this.ctx=new AudioContext()
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-15
  limiter.ratio.value=6
  limiter.attack.value=.004
  const master=ctx.createGain()
  master.gain.value=0
  master.connect(limiter)
  this.analyser=ctx.createAnalyser()
  limiter.connect(this.analyser).connect(ctx.destination)
  this.channels=[master,...[1,2,3].map(()=>{const n=ctx.createGain();n.connect(master);return n})]
  this.channels.forEach((_,i)=>this.level(i))
  const noise=this.buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  const d=noise.getChannelData(0)
  let seed=97
  for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1}
  this.vent=this.air(this.channels[1],260,.12)
  this.tone(this.channels[1],57,.024)
  this.tone(this.channels[1],117,.011)
  if(location.search.includes('capture')){
   Object.assign(window,{rkSound:this})
   const recorder=ctx.createMediaStreamDestination()
   limiter.connect(recorder)
   window.dispatchEvent(new CustomEvent('rk-output',{detail:recorder.stream}))
  }
 }
 tone(out:AudioNode,hz:number,volume:number){
  const c=this.ctx!,osc=c.createOscillator(),amp=c.createGain()
  osc.frequency.value=hz;amp.gain.value=volume
  osc.connect(amp).connect(out);osc.start()
  return osc
 }
 air(out:AudioNode,hz:number,volume:number){
  const c=this.ctx!,source=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain()
  source.buffer=this.buffer!;source.loop=true
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.85
  amp.gain.value=volume
  source.connect(filter).connect(amp).connect(out)
  source.start(0,(this.voices.size*.43)%3)
  return filter
 }
 event(key:string,out?:AudioNode){
  const c=this.ctx
  if(!c||this.muted)return
  const t=c.currentTime
  if(t-(this.clicks.get(key)??-1)<.17||this.events.filter(e=>t-e.time<.1).length>=4)return
  this.events.push({key,time:t});if(this.events.length>100)this.events.shift()
  this.clicks.set(key,t)
  const stop=/lock|stop|grip|load|charge|contact|pause/.test(key)
  const hz=/door/.test(key)?(stop?64:102):/anatomy|release|contact/.test(key)?340:/R[123]/.test(key)?135:stop?156:230
  const route=out??this.channels[/charge|grip|release/.test(key)?2:3]
  const env=c.createGain()
  env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(.32,t+.005)
  env.gain.exponentialRampToValueAtTime(.0001,t+(stop?.39:.21))
  env.connect(route)
  for(const [ratio,amp] of [[1,.5],[2.61,.18],[5.13,.09]]){
   const osc=this.tone(env,hz*ratio,amp)
   osc.frequency.exponentialRampToValueAtTime(hz*ratio*.78,t+.095);osc.stop(t+.45)
  }
  const hit=c.createBufferSource(),band=c.createBiquadFilter()
  hit.buffer=this.buffer!;band.type='bandpass';band.frequency.value=hz*6
  hit.connect(band).connect(env);hit.start();hit.stop(t+.065)
 }
 voice(){
  const c=this.ctx!,gain=c.createGain(),pan=c.createPanner()
  pan.panningModel='equalpower';pan.distanceModel='inverse';pan.refDistance=3;pan.rolloffFactor=.62
  gain.gain.value=0
  gain.connect(pan).connect(this.channels[2])
  return {pan,gain,filters:[this.tone(gain,86,.32),this.tone(gain,340,.105),this.tone(gain,750,.044)],
   noise:this.air(gain,460,.7),last:NaN,at:c.currentTime,timer:0,direction:0,active:false}
 }
 update(camera:PerspectiveCamera,p:number,moves:Movement[]){
  const c=this.ctx
  if(!c)return
  const now=c.currentTime,ear=c.listener
  const forward=camera.getWorldDirection(camera.position.clone())
  if(ear.positionX){
   const up=camera.up.clone().applyQuaternion(camera.quaternion)
   ;[ear.positionX,ear.positionY,ear.positionZ,ear.forwardX,ear.forwardY,ear.forwardZ,ear.upX,ear.upY,ear.upZ].forEach((a,i)=>a.value=[...camera.position.toArray(),...forward.toArray(),...up.toArray()][i])
  }
  this.vent?.frequency.setTargetAtTime(p>.57&&p<.73?460:p<.1?155:260,now,.14)
  for(const {key,amount,world} of moves){
   if(!this.voices.has(key))this.voices.set(key,this.voice())
   const v=this.voices.get(key)!
   if(v.pan.positionX)[v.pan.positionX,v.pan.positionY,v.pan.positionZ].forEach((param,i)=>param.value=world[i])
   const delta=amount-v.last,dt=Math.max(.012,Math.min(.12,now-v.at))
   v.last=amount;v.at=now
   if(!Number.isFinite(delta)||Math.abs(delta)<.00002||this.muted)continue
   const dir=Math.sign(delta),speed=Math.min(1,Math.abs(delta)/dt*(key==='door'?.45:.62))
   const drive=key.startsWith('R'),door=key==='door',split=key==='anatomy'
   if(!v.active||dir!==v.direction){
    this.event(key+(dir<0?'-return':'-engage'),v.pan)
    v.direction=dir
   }
   v.active=true
   const pitch=(drive?60:door?47:split?114:92)*(dir<0?.86:1)*(1+speed*1.56)
   v.filters.forEach((o,i)=>o.frequency.setTargetAtTime(pitch*[1,3.12,6.07][i],now,.047))
   v.noise.frequency.setTargetAtTime((door?185:drive?315:590)+speed*420,now,.04)
   v.gain.gain.setTargetAtTime((door?.43:.22)*(.16+.84*speed),now,.026)
   if(split&&Math.floor(amount*5)!==Math.floor((amount-delta)*5))this.event(dir>0?'release':'contact',v.pan)
   if(door&&Math.floor(amount*8)!==Math.floor((amount-delta)*8))this.event('rail',v.pan)
   clearTimeout(v.timer)
   v.timer=window.setTimeout(()=>{
    v.active=false
    v.gain.gain.setTargetAtTime(0,c.currentTime,.042)
    this.event(key+(door?(dir>0?'-open-lock':'-closed-lock'):split?(dir<0?'-contact':'-release'):drive?'-stop-load':'-stop'),v.pan)
    this.indicate()
   },105)
  }
  this.indicate()
 }
 indicate(){
  this.status.textContent=this.muted?'':[...this.voices].filter(([,v])=>v.active).map(([k])=>k).join(' · ')
 }
}
export const sound=new Sound()
