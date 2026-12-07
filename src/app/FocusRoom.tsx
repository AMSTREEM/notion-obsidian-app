import { useEffect, useState } from 'react'
import { elapsedFocusMinutes, formatFocusTime, remainingFocusSeconds } from '../lib/focus-timer'

export type FocusTask = { id:string; title:string; area:string; projectId?:string }
export type FocusProject = { id:string; title:string; area?:string }
export type FocusSession = {
  id:string
  startedAt:string
  completedAt:string
  plannedMinutes:number
  actualMinutes:number
  completed:boolean
  intention:string
  taskId?:string
  projectId?:string
  area?:string
}
type Props={
  active:boolean
  onClose:()=>void
  sessions:FocusSession[]
  tasks:FocusTask[]
  projects:FocusProject[]
  onSaveSession:(session:FocusSession)=>void
}

const presets=[25,45,60,90]
const focusTimerKey='forma.v3.focus-timer'
type FocusTimerState={duration:number;remaining:number;running:boolean;startedAt:string|null;intention:string;endsAt:number|null;taskId:string;projectId:string}
function readFocusTimer():FocusTimerState{
  const fallback:FocusTimerState={duration:45,remaining:45*60,running:false,startedAt:null,intention:'',endsAt:null,taskId:'',projectId:''}
  try{
    const saved=JSON.parse(localStorage.getItem(focusTimerKey)||'null') as Partial<FocusTimerState>|null
    if(!saved)return fallback
    const duration=presets.includes(Number(saved.duration))?Number(saved.duration):45
    const hasValidDeadline=saved.endsAt!==null&&saved.endsAt!==undefined&&Number.isFinite(Number(saved.endsAt))
    const wasRunning=Boolean(saved.running&&hasValidDeadline)
    const endsAt=wasRunning?Number(saved.endsAt):null
    const remaining=remainingFocusSeconds(Number(saved.remaining)||0,wasRunning,endsAt)
    return {
      duration,remaining,running:wasRunning,startedAt:typeof saved.startedAt==='string'?saved.startedAt:null,
      intention:typeof saved.intention==='string'?saved.intention:'',endsAt,
      taskId:typeof saved.taskId==='string'?saved.taskId:'',projectId:typeof saved.projectId==='string'?saved.projectId:'',
    }
  }catch{return fallback}
}

export default function FocusRoom({active,onClose,sessions,tasks,projects,onSaveSession}:Props){
  const [restored]=useState(readFocusTimer)
  const [duration,setDuration]=useState(restored.duration)
  const [remaining,setRemaining]=useState(restored.remaining)
  const [running,setRunning]=useState(restored.running)
  const [startedAt,setStartedAt]=useState<string|null>(restored.startedAt)
  const [intention,setIntention]=useState(restored.intention)
  const [endsAt,setEndsAt]=useState<number|null>(restored.endsAt)
  const [taskId,setTaskId]=useState(restored.taskId)
  const [projectId,setProjectId]=useState(restored.projectId)
  const [showHistory,setShowHistory]=useState(false)
  const [completedPulse,setCompletedPulse]=useState(false)

  const selectedTask=tasks.find(task=>task.id===taskId)
  const activeProjectId=selectedTask?.projectId||projectId
  const activeProject=projects.find(project=>project.id===activeProjectId)

  useEffect(()=>{
    const snapshot:FocusTimerState={duration,remaining,running,startedAt,intention,endsAt:running?endsAt:null,taskId,projectId}
    try{localStorage.setItem(focusTimerKey,JSON.stringify(snapshot))}catch{/* Keep the in-memory timer usable when storage is unavailable. */}
  },[duration,remaining,running,startedAt,intention,endsAt,taskId,projectId])

  // Sync meaningful timer changes, but not the half-second countdown ticks.
  // Pausing captures the latest remaining time because `running` changes here.
  useEffect(()=>{
    window.dispatchEvent(new Event('forma:local-change'))
  },[duration,running,startedAt,intention,endsAt,taskId,projectId])

  useEffect(()=>{
    if(!running||endsAt===null)return
    const tick=()=>setRemaining(remainingFocusSeconds(remaining,true,endsAt))
    tick()
    const timer=window.setInterval(tick,500)
    return ()=>window.clearInterval(timer)
  },[running,endsAt,remaining])

  useEffect(()=>{
    if(!running||remaining!==0||!startedAt)return
    setRunning(false)
    setEndsAt(null)
    setCompletedPulse(true)
    onSaveSession({
      id:crypto.randomUUID(),startedAt,completedAt:new Date().toISOString(),plannedMinutes:duration,
      actualMinutes:duration,completed:true,intention:intention.trim(),taskId:taskId||undefined,
      projectId:activeProjectId||undefined,area:selectedTask?.area||activeProject?.area,
    })
    setStartedAt(null)
  },[remaining,running,startedAt,duration,intention,taskId,activeProjectId,selectedTask,activeProject,onSaveSession])

  const start=()=>{
    const isFreshSession=remaining===0
    const nextRemaining=isFreshSession?duration*60:remaining
    setRemaining(nextRemaining)
    setStartedAt(value=>isFreshSession||!value?new Date().toISOString():value)
    setEndsAt(Date.now()+nextRemaining*1000)
    setCompletedPulse(false)
    setRunning(true)
  }
  const pause=()=>{
    const nextRemaining=remainingFocusSeconds(remaining,true,endsAt)
    setRemaining(nextRemaining)
    setEndsAt(null)
    setRunning(false)
    if(nextRemaining===0&&startedAt){
      onSaveSession({
        id:crypto.randomUUID(),startedAt,completedAt:new Date().toISOString(),plannedMinutes:duration,
        actualMinutes:duration,completed:true,intention:intention.trim(),taskId:taskId||undefined,
        projectId:activeProjectId||undefined,area:selectedTask?.area||activeProject?.area,
      })
      setStartedAt(null)
      setCompletedPulse(true)
    }
  }
  const reset=()=>{
    setRunning(false);setEndsAt(null);setStartedAt(null);setRemaining(duration*60);setCompletedPulse(false)
    window.dispatchEvent(new Event('forma:local-change'))
  }
  const finish=()=>{
    if(!startedAt)return
    const actualMinutes=elapsedFocusMinutes(duration,remainingFocusSeconds(remaining,running,endsAt))
    if(actualMinutes>=1)onSaveSession({
      id:crypto.randomUUID(),startedAt,completedAt:new Date().toISOString(),plannedMinutes:duration,
      actualMinutes,completed:remainingFocusSeconds(remaining,running,endsAt)===0,intention:intention.trim(),
      taskId:taskId||undefined,projectId:activeProjectId||undefined,area:selectedTask?.area||activeProject?.area,
    })
    setRunning(false);setEndsAt(null);setStartedAt(null);setRemaining(duration*60);setCompletedPulse(false)
    window.dispatchEvent(new Event('forma:local-change'))
  }
  const chooseDuration=(minutes:number)=>{
    if(running||startedAt)return
    setDuration(minutes);setRemaining(minutes*60);setCompletedPulse(false)
    window.dispatchEvent(new Event('forma:local-change'))
  }
  const totalMinutes=sessions.reduce((sum,session)=>sum+session.actualMinutes,0)
  const progress=duration>0?Math.min(100,Math.max(0,(duration*60-remaining)/(duration*60)*100)):0

  if(!active)return null
  return <div className="forma-focus-room" role="dialog" aria-modal="true" aria-label="Sith Mode mission control" onKeyDown={event=>{if(event.key==='Escape'){onClose();return}if(event.key==='Tab'){const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled])'));const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}}}>
    <div className="forma-focus-atmosphere"><i/><i/><i/></div>
    <header className="forma-focus-top"><button type="button" className="forma-focus-wordmark" onClick={onClose}>KNIGHTFALL <span>/ SITH MODE</span></button><div><span className="forma-focus-live"><i/>{running?'SESSION IN PROGRESS':startedAt?'SESSION PAUSED':'READY WHEN YOU ARE'}</span><button type="button" onClick={()=>setShowHistory(value=>!value)} aria-expanded={showHistory}>SESSION LOG ↗</button><button type="button" className="forma-focus-exit" onClick={onClose} aria-label="Close focus room">×</button></div></header>
    <main className="forma-focus-main">
      <div className="forma-focus-eyebrow">SITH MODE / MISSION CONTROL</div>
      <h1>{completedPulse?'You made space.':running?'Stay with the work.':startedAt?'Take your time.' :'Choose your mission.'}</h1>
      <p className="forma-focus-subtitle">{completedPulse?'Your focus session has been recorded.':'One mission. One deliberate session. Keep your attention on the work.'}</p>
      <div className="forma-focus-context">
        <label><span>ANCHOR THIS SESSION TO A TASK</span><select value={taskId} disabled={Boolean(startedAt)} onChange={event=>{const next=tasks.find(task=>task.id===event.target.value);setTaskId(event.target.value);setProjectId(next?.projectId||'');if(next&&!intention.trim())setIntention(next.title)}}><option value="">Independent focus</option>{tasks.map(task=><option key={task.id} value={task.id}>{task.title}</option>)}</select></label>
        <label><span>PROJECT</span><select value={activeProjectId} disabled={Boolean(startedAt)} onChange={event=>setProjectId(event.target.value)}><option value="">No project</option>{projects.map(project=><option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
      </div>
      <label className="forma-focus-intention"><span>WHAT DESERVES YOUR ATTENTION?</span><input autoFocus value={intention} disabled={Boolean(startedAt)} onChange={event=>{setIntention(event.target.value);window.dispatchEvent(new Event('forma:local-change'))}} placeholder="Name the work you want to give your attention to…" maxLength={100}/></label>
      <div className={'forma-focus-clock '+(running?'is-running':'')}><div className="forma-focus-clock-ring" style={{'--focus-progress':progress+'%'} as React.CSSProperties}><div className="forma-focus-clock-inner"><span>{formatFocusTime(remaining)}</span><small>{running?'FOCUSING':startedAt?'PAUSED':'MINUTES OF QUIET'}</small></div></div></div>
      <div className="forma-focus-presets" aria-label="Choose session length">{presets.map(minutes=><button key={minutes} type="button" disabled={Boolean(startedAt)} className={duration===minutes?'active':''} onClick={()=>chooseDuration(minutes)}>{minutes}<small>MIN</small></button>)}</div>
      <div className="forma-focus-controls">{!running?<button type="button" className="forma-focus-primary" onClick={start}>{startedAt?'RESUME SESSION':'BEGIN FOCUS'} <span>↗</span></button>:<button type="button" className="forma-focus-primary" onClick={pause}>PAUSE SESSION <span>Ⅱ</span></button>}{startedAt&&<button type="button" className="forma-focus-secondary" onClick={finish}>FINISH EARLY</button>}{(running||startedAt)&&<button type="button" className="forma-focus-secondary" onClick={reset}>RESET</button>}</div>
      <div className="forma-focus-footnote">NO STREAKS. NO PRESSURE. JUST THE WORK IN FRONT OF YOU.</div>
    </main>
    <footer className="forma-focus-footer"><span>{sessions.length} SESSIONS RECORDED</span><span>{Math.floor(totalMinutes/60)}H {totalMinutes%60}M OF FOCUSED TIME</span><span>PRIVATE BY DESIGN</span></footer>
    {showHistory&&<aside className="forma-focus-history"><div><b>Recent sessions</b><button type="button" onClick={()=>setShowHistory(false)} aria-label="Close session history">×</button></div>{sessions.slice(0,8).map(session=><article key={session.id}><span>{new Date(session.completedAt).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span><b>{session.intention||'Focused work'}</b><small>{session.actualMinutes} min · {session.completed?'Completed':'Ended early'}{session.taskId?' · '+(tasks.find(task=>task.id===session.taskId)?.title||'Task archived'):''}{session.projectId?' · '+(projects.find(project=>project.id===session.projectId)?.title||'Project archived'):''}</small></article>)}{!sessions.length&&<p>Your completed focus sessions will appear here.</p>}</aside>}
  </div>
}
