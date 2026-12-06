import { useEffect,useMemo,useState } from 'react'
import type { KnightfallWorkspace } from '../../knightfall'
type Props={workspace:KnightfallWorkspace;setWorkspace:React.Dispatch<React.SetStateAction<KnightfallWorkspace>>}
const today=()=>{const d=new Date(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return d.getFullYear()+'-'+m+'-'+day}
export default function FocusChamber({workspace,setWorkspace}:Props) {
 const task=useMemo(()=>workspace.tasks.filter(t=>!t.completed).sort((a,b)=>({CRITICAL:0,HIGH:1,MEDIUM:2}[a.priority]-({CRITICAL:0,HIGH:1,MEDIUM:2}[b.priority])||a.dueDate.localeCompare(b.dueDate))[0],[workspace.tasks])
 const [duration,setDuration]=useState(25),[seconds,setSeconds]=useState(1500),[running,setRunning]=useState(false)
 useEffect(()=>{if(!running)return;const id=window.setInterval(()=>setSeconds(s=>{if(s<=1){setRunning(false);return 0}return s-1}),1000);return()=>window.clearInterval(id)},[running])
 const select=(n:number)=>{setDuration(n);setSeconds(n*60);setRunning(false)}
 const complete=()=>{if(!task)return;setWorkspace(w=>({...w,tasks:w.tasks.map(t=>t.id===task.id?{...t,completed:true}:t)}));setRunning(false);setSeconds(duration*60)}
 return <div className="kf-focus-chamber"><div className="kf-focus-top"><span>KNIGHTFALL <i>// FOCUS CHAMBER</i></span><span>DISTRACTION-FREE MODE / ACTIVE</span></div><div className="kf-focus-center"><span className="kf-eyebrow">CURRENT DIRECTIVE // LOCKED TARGET</span><h1>{task?.title||'NO ACTIVE DIRECTIVE'}</h1><p>{task?'Stay with one meaningful action. Everything else can wait.':'Capture a task in the Command Bridge to begin.'}</p><div className="kf-focus-clock">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</div><div className="kf-focus-durations">{[25,45,60].map(n=><button key={n} className={duration===n?'active':''} onClick={()=>select(n)}>{n} MIN</button>)}</div><div className="kf-focus-controls"><button onClick={()=>setRunning(v=>!v)} disabled={!task||seconds===0}>{running?'PAUSE':'START SESSION'}</button><button onClick={()=>{setRunning(false);setSeconds(duration*60)}}>RESET</button></div>{task&&<button className="kf-focus-complete" onClick={complete}>MARK DIRECTIVE COMPLETE ↗</button>}</div><div className="kf-focus-bottom"><span>ONE TARGET. ONE SESSION.</span><span>{today()}</span></div></div>
}
