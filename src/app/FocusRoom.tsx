import { useEffect, useRef, useState } from 'react'
import { elapsedFocusMinutes, formatFocusTime, remainingFocusSeconds } from '../lib/focus-timer'

export type FocusSession = {
  id:string
  startedAt:string
  completedAt:string
  plannedMinutes:number
  actualMinutes:number
  completed:boolean
  intention:string
}
type Props={active:boolean;onClose:()=>void;sessions:FocusSession[];onSaveSession:(session:FocusSession)=>void}

const presets=[25,45,60,90]
const focusTimerKey='forma.v3.focus-timer'
type FocusTimerState={duration:number;remaining:number;running:boolean;startedAt:string|null;intention:string;endsAt:number|null}
function readFocusTimer():FocusTimerState{
  const fallback:FocusTimerState={duration:45,remaining:45*60,running:false,startedAt:null,intention:'',endsAt:null}
  try{
    const saved=JSON.parse(localStorage.getItem(focusTimerKey)||'null') as Partial<FocusTimerState>|null
    if(!saved)return fallback
    const duration=presets.includes(Number(saved.duration))?Number(saved.duration):45
    const wasRunning=Boolean(saved.running&&saved.endsAt)
    const remaining=Math.min(duration*60,remainingFocusSeconds(Number(saved.remaining)||0,wasRunning,wasRunning?Number(saved.endsAt):null))
    return {duration,remaining,running:wasRunning,startedAt:typeof saved.startedAt==='string'?saved.startedAt:null,intention:typeof saved.intention==='string'?saved.intention:'',endsAt:wasRunning?Number(saved.endsAt):null}
  }catch{return fallback}
}

export default function FocusRoom({active,onClose,sessions,onSaveSession}:Props){
  const [restored]=useState(readFocusTimer)
  const [duration,setDuration]=useState(restored.duration)
  const [remaining,setRemaining]=useState(restored.remaining)
  const [running,setRunning]=useState(restored.running)
  const [startedAt,setStartedAt]=useState<string|null>(restored.startedAt)
  const [intention,setIntention]=useState(restored.intention)
  const previousRunning=useRef(restored.running)
  const [showHistory,setShowHistory]=useState(false)
  const [completedPulse,setCompletedPulse]=useState(false)


  useEffect(()=>{
    const snapshot:FocusTimerState={duration,remaining,running,startedAt,intention,endsAt:running?Date.now()+remaining*1000:null}
    try{localStorage.setItem(focusTimerKey,JSON.stringify(snapshot))}catch{/* The in-memory timer remains usable if storage is unavailable. */}
  },[duration,remaining,running,startedAt,intention])

  useEffect(()=>{
    if(previousRunning.current!==running){
      previousRunning.current=running
      window.dispatchEvent(new Event('forma:local-change'))
    }
  },[running])

  useEffect(()=>{
    if(!running)return
    const timer=window.setInterval(()=>setRemaining(value=>Math.max(0,value-1)),1000)
    return ()=>window.clearInterval(timer)
  },[running])

  useEffect(()=>{
    if(!running||remaining!==0||!startedAt)return
    setRunning(false)
    setCompletedPulse(true)
    onSaveSession({id:crypto.randomUUID(),startedAt,completedAt:new Date().toISOString(),plannedMinutes:duration,actualMinutes:duration,completed:true,intention:intention.trim()})
    setStartedAt(null)
  },[remaining,running,startedAt,duration,intention,onSaveSession])

  const start=()=>{
    if(remaining===0)setRemaining(duration*60)
    setStartedAt(value=>value||new Date().toISOString())
    setCompletedPulse(false)
    setRunning(true)
  }
  const reset=()=>{setRunning(false);setStartedAt(null);setRemaining(duration*60);setCompletedPulse(false);window.dispatchEvent(new Event('forma:local-change'))}
  const finish=()=>{
    if(!startedAt)return
    const actualMinutes=elapsedFocusMinutes(duration,remaining)
    if(actualMinutes>=1)onSaveSession({id:crypto.randomUUID(),startedAt,completedAt:new Date().toISOString(),plannedMinutes:duration,actualMinutes,completed:remaining===0,intention:intention.trim()})
    setRunning(false);setStartedAt(null);setRemaining(duration*60);setCompletedPulse(false);window.dispatchEvent(new Event('forma:local-change'))
  }
  const chooseDuration=(minutes:number)=>{if(running||startedAt)return;setDuration(minutes);setRemaining(minutes*60);setCompletedPulse(false);window.dispatchEvent(new Event('forma:local-change'))}
  const totalMinutes=sessions.reduce((sum,session)=>sum+session.actualMinutes,0)
  const progress=duration>0?Math.min(100,Math.max(0,(duration*60-remaining)/(duration*60)*100)):0

  if(!active)return null
  return <div className="forma-focus-room" role="dialog" aria-modal="true" aria-label="Immersive focus room" onKeyDown={event=>{if(event.key==='Escape'){onClose();return}if(event.key==='Tab'){const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled])'));const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}}}>
    <div className="forma-focus-atmosphere"><i/><i/><i/></div>
    <header className="forma-focus-top"><button type="button" className="forma-focus-wordmark" onClick={onClose}>FORMA <span>/ FOCUS ROOM</span></button><div><span className="forma-focus-live"><i/>{running?'SESSION IN PROGRESS':startedAt?'SESSION PAUSED':'READY WHEN YOU ARE'}</span><button type="button" onClick={()=>setShowHistory(value=>!value)} aria-expanded={showHistory}>SESSION LOG ↗</button><button type="button" className="forma-focus-exit" onClick={onClose} aria-label="Close focus room">×</button></div></header>
    <main className="forma-focus-main">
      <div className="forma-focus-eyebrow">A LITTLE SPACE FOR DEEP WORK</div>
      <h1>{completedPulse?'You made space.':running?'Stay with the work.':startedAt?'Take your time.':'Enter the quiet.'}</h1>
      <p className="forma-focus-subtitle">{completedPulse?'Your focus session has been recorded.':'One intention. One session. No need to rush.'}</p>
      <label className="forma-focus-intention"><span>WHAT DESERVES YOUR ATTENTION?</span><input autoFocus value={intention} onChange={event=>{setIntention(event.target.value);window.dispatchEvent(new Event('forma:local-change'))}} placeholder="Name the work you want to give your attention to…" maxLength={100}/></label>
      <div className={'forma-focus-clock '+(running?'is-running':'')}><div className="forma-focus-clock-ring" style={{'--focus-progress':progress+'%'} as React.CSSProperties}><div className="forma-focus-clock-inner"><span>{formatFocusTime(remaining)}</span><small>{running?'FOCUSING':startedAt?'PAUSED':'MINUTES OF QUIET'}</small></div></div></div>
      <div className="forma-focus-presets" aria-label="Choose session length">{presets.map(minutes=><button key={minutes} type="button" disabled={Boolean(startedAt)} className={duration===minutes?'active':''} onClick={()=>chooseDuration(minutes)}>{minutes}<small>MIN</small></button>)}</div>
      <div className="forma-focus-controls">{!running?<button type="button" className="forma-focus-primary" onClick={start}>{startedAt?'RESUME SESSION':'BEGIN FOCUS'} <span>↗</span></button>:<button type="button" className="forma-focus-primary" onClick={()=>setRunning(false)}>PAUSE SESSION <span>Ⅱ</span></button>}{startedAt&&<button type="button" className="forma-focus-secondary" onClick={finish}>FINISH EARLY</button>}{(running||startedAt)&&<button type="button" className="forma-focus-secondary" onClick={reset}>RESET</button>}</div>
      <div className="forma-focus-footnote">NO STREAKS. NO PRESSURE. JUST THE WORK IN FRONT OF YOU.</div>
    </main>
    <footer className="forma-focus-footer"><span>{sessions.length} SESSIONS RECORDED</span><span>{Math.floor(totalMinutes/60)}H {totalMinutes%60}M OF FOCUSED TIME</span><span>PRIVATE BY DESIGN</span></footer>
    {showHistory&&<aside className="forma-focus-history"><div><b>Recent sessions</b><button type="button" onClick={()=>setShowHistory(false)} aria-label="Close session history">×</button></div>{sessions.slice(0,8).map(session=><article key={session.id}><span>{new Date(session.completedAt).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span><b>{session.intention||'Focused work'}</b><small>{session.actualMinutes} min · {session.completed?'Completed':'Ended early'}</small></article>)}{!sessions.length&&<p>Your completed focus sessions will appear here.</p>}</aside>}
  </div>
}
