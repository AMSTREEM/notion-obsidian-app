import { useState } from 'react'
import { SECTORS, type KnightfallWorkspace, type SectorId } from '../../knightfall'

type Props={workspace:KnightfallWorkspace;setWorkspace:React.Dispatch<React.SetStateAction<KnightfallWorkspace>>;navigate:(view:string,sectorId?:SectorId)=>void}
const dateKey=(d:Date)=>{const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return y+'-'+m+'-'+day}
const todayKey=()=>dateKey(new Date())
const uid=()=>crypto.randomUUID()
const sectorName=(id:SectorId)=>SECTORS.find(s=>s.id===id)?.name||id
const money=(n:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n)
function Panel({eyebrow,title,children,action}:{eyebrow:string;title:string;children:React.ReactNode;action?:React.ReactNode}){return <section className="kf-panel kf-module"><div className="kf-section-head"><div><span className="kf-eyebrow">{eyebrow}</span><h2>{title}</h2></div>{action}</div>{children}</section>}
function TaskOrders({workspace,setWorkspace}:{workspace:KnightfallWorkspace;setWorkspace:Props['setWorkspace']}) {
 const [draft,setDraft]=useState('')
 const today=todayKey()
 const tasks=workspace.tasks.filter(t=>!t.completed&&(t.dueDate<=today)).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
 const toggle=(id:string)=>setWorkspace(w=>({...w,tasks:w.tasks.map(t=>t.id===id?{...t,completed:!t.completed}:t)}))
 const add=()=>{if(!draft.trim())return;setWorkspace(w=>({...w,tasks:[{id:uid(),title:draft.trim(),sectorId:'personal-development',priority:'MEDIUM',dueDate:today,completed:false,createdAt:today},...w.tasks]}));setDraft('')}
 return <Panel eyebrow="EXECUTION // PRIORITY QUEUE" title="Priority orders" action={<span className="kf-module-count">{tasks.length} OPEN</span>}>
 {tasks.map(t=><div className="kf-order-row" key={t.id}><button className="kf-square-check" aria-label={'Complete '+t.title} onClick={()=>toggle(t.id)}></button><div className="kf-order-main"><b>{t.title}</b><small>{sectorName(t.sectorId)} · {t.dueDate<today?'OVERDUE':'DUE TODAY'}</small></div><span className={'kf-priority kf-priority-'+t.priority.toLowerCase()}>{t.priority}</span></div>)}
 {!tasks.length&&<p className="kf-empty">No open directives due today or earlier.</p>}
 <form className="kf-inline-add" onSubmit={e=>{e.preventDefault();add()}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Add a directive for today…"/><button type="submit">ADD +</button></form>
 </Panel>
}
function HabitProtocol({workspace,setWorkspace}:{workspace:KnightfallWorkspace;setWorkspace:Props['setWorkspace']}) {
 const today=todayKey(),active=workspace.habits.filter(h=>h.active)
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return dateKey(d)})
 const done=(id:string,date:string)=>workspace.habitLogs.some(l=>l.habitId===id&&l.date===date&&l.completed)
 const toggle=(id:string)=>setWorkspace(w=>{const found=w.habitLogs.find(l=>l.habitId===id&&l.date===today);return {...w,habitLogs:found?w.habitLogs.map(l=>l.id===found.id?{...l,completed:!l.completed}:l):[...w.habitLogs,{id:uid(),habitId:id,date:today,completed:true}]}})
 const streak=(id:string)=>{let n=0,d=new Date();if(!done(id,today))d.setDate(d.getDate()-1);while(done(id,dateKey(d))&&n<365){n++;d.setDate(d.getDate()-1)}return n}
 return <Panel eyebrow="DISCIPLINE // DAILY PROTOCOL" title="Habit matrix" action={<span className="kf-module-count">{active.filter(h=>done(h.id,today)).length}/{active.length} TODAY</span>}>
 {active.map(h=><div className="kf-habit-row" key={h.id}><button className={'kf-square-check '+(done(h.id,today)?'checked':'')} aria-label={'Toggle '+h.title} onClick={()=>toggle(h.id)}>{done(h.id,today)?'✓':''}</button><div className="kf-habit-main"><b>{h.title}</b><div className="kf-week-dots">{days.map(day=><i key={day} title={day} className={done(h.id,day)?'done':''}/>)}</div></div><span className="kf-streak">{streak(h.id)}D</span></div>)}
 {!active.length&&<p className="kf-empty">No active habits configured.</p>}
 </Panel>
}
function IntelInbox({workspace,setWorkspace}:{workspace:KnightfallWorkspace;setWorkspace:Props['setWorkspace']}) {
 const [draft,setDraft]=useState(''),today=todayKey()
 const inbox=workspace.notes.filter(n=>n.type==='INBOX').slice(0,5)
 const add=()=>{if(!draft.trim())return;setWorkspace(w=>({...w,notes:[{id:uid(),title:draft.trim(),content:'',type:'INBOX',tags:[],createdAt:today,updatedAt:today},...w.notes]}));setDraft('')}
 const update=(id:string,kind:'NOTE'|'TASK'|'DELETE')=>setWorkspace(w=>kind==='DELETE'?({...w,notes:w.notes.filter(n=>n.id!==id)}):kind==='NOTE'?({...w,notes:w.notes.map(n=>n.id===id?{...n,type:'NOTE',updatedAt:today}:n)}):(()=>{const n=w.notes.find(x=>x.id===id);return {...w,notes:w.notes.filter(x=>x.id!==id),tasks:n?[{id:uid(),title:n.title,sectorId:n.sectorId||'personal-development',priority:'MEDIUM',dueDate:today,completed:false,createdAt:today},...w.tasks]:w.tasks}})())
 return <Panel eyebrow="SECOND BRAIN // INTAKE" title="Unprocessed intel" action={<span className="kf-module-count kf-cyan">{inbox.length} INBOX</span>}>
 <form className="kf-inline-add" onSubmit={e=>{e.preventDefault();add()}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Capture a thought or incoming intel…"/><button type="submit">CAPTURE +</button></form>
 {inbox.map(n=><div className="kf-intel-row" key={n.id}><div><b>{n.title}</b><small>{n.createdAt}</small></div><div className="kf-intel-actions"><button onClick={()=>update(n.id,'NOTE')}>FILE TO NOTE</button><button onClick={()=>update(n.id,'TASK')}>TO TASK</button><button className="danger" onClick={()=>update(n.id,'DELETE')}>×</button></div></div>)}
 {!inbox.length&&<p className="kf-empty">Inbox clear. Capture new intel above.</p>}
 </Panel>
}
function SectorGrid({workspace,navigate}:{workspace:KnightfallWorkspace;navigate:Props['navigate']}) {
 return <Panel eyebrow="WHEEL OF LIFE // SECTOR CONTROL" title="Seven sectors"><div className="kf-sector-grid">{SECTORS.map((s,i)=>{const goals=workspace.goals.filter(g=>g.sectorId===s.id),progress=goals.length?Math.round(goals.reduce((a,g)=>a+g.progress,0)/goals.length):0,tasks=workspace.tasks.filter(t=>t.sectorId===s.id&&!t.completed).length,projects=workspace.projects.filter(p=>p.sectorId===s.id&&p.status!=='Completed').length;return <button className="kf-sector-card" key={s.id} onClick={()=>navigate(s.name,s.id)}><span>SEC-{String(i+1).padStart(2,'0')}</span><b>{s.name}</b><div className="kf-sector-progress"><i style={{width:progress+'%'}}/></div><small>{progress}% GOALS <em>{tasks} TASKS / {projects} PROJECTS</em></small></button>})}</div></Panel>
}
function WeekStrip({workspace}:{workspace:KnightfallWorkspace}) {
 const start=new Date(),day=(start.getDay()+6)%7;start.setDate(start.getDate()-day)
 const days=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d})
 return <Panel eyebrow="OPERATIONS // SEVEN-DAY WINDOW" title="This week"><div className="kf-week-strip">{days.map(d=>{const key=dateKey(d),items=workspace.tasks.filter(t=>t.dueDate===key&&!t.completed);return <div className={'kf-week-day '+(key===todayKey()?'current':'')} key={key}><span>{['MON','TUE','WED','THU','FRI','SAT','SUN'][((d.getDay()+6)%7)]}</span><b>{d.getDate()}</b><small>{items.length?items.length+' ORDERS':'—'}</small>{items.slice(0,3).map(t=><i key={t.id} title={t.title}>{t.title}</i>)}</div>})}</div></Panel>
}
function Treasury({workspace}:{workspace:KnightfallWorkspace}) {
 const now=new Date(),month=now.getMonth(),year=now.getFullYear(),monthly=workspace.transactions.filter(t=>{const d=new Date(t.date+'T00:00:00');return d.getMonth()===month&&d.getFullYear()===year}),income=monthly.filter(t=>t.type==='INCOME').reduce((a,t)=>a+t.amount,0),expenses=monthly.filter(t=>t.type!=='INCOME').reduce((a,t)=>a+t.amount,0),balance=workspace.accounts.reduce((a,acc)=>a+acc.openingBalance+workspace.transactions.filter(t=>t.accountId===acc.id).reduce((v,t)=>v+(t.type==='INCOME'?t.amount:-t.amount),0),0)
 return <Panel eyebrow="TREASURY // FINANCIAL POSITION" title="Treasury snapshot"><div className="kf-treasury-grid"><div><small>NET BALANCE</small><b>{money(balance)}</b></div><div><small>MONTHLY INCOME</small><b className="positive">{money(income)}</b></div><div><small>MONTHLY EXPENSES</small><b>{money(expenses)}</b></div></div></Panel>
}
function AfterAction({workspace,setWorkspace}:{workspace:KnightfallWorkspace;setWorkspace:Props['setWorkspace']}) {
 const today=todayKey(),entry=workspace.journal.find(j=>j.date===today)
 const [values,setValues]=useState({highlight:entry?.highlight||'',lesson:entry?.lesson||'',adjustment:entry?.adjustment||''})
 const save=(key:keyof typeof values,value:string)=>{const next={...values,[key]:value};setValues(next);setWorkspace(w=>{const old=w.journal.find(j=>j.date===today);const record={id:old?.id||'journal-'+today,date:today,highlight:next.highlight,lesson:next.lesson,adjustment:next.adjustment};return {...w,journal:old?w.journal.map(j=>j.date===today?record:j):[record,...w.journal]}})}
 return <Panel eyebrow="DEBRIEF // DAILY RECORD" title="After-action log" action={<span className="kf-module-count">AUTO-SAVE</span>}><div className="kf-aar-form"><label>PRIMARY OBJECTIVE<input value={values.highlight} onChange={e=>save('highlight',e.target.value)} placeholder="What mattered most today?"/></label><label>FRICTION ENCOUNTERED<textarea rows={2} value={values.lesson} onChange={e=>save('lesson',e.target.value)} placeholder="What created resistance or slowed progress?"/></label><label>TACTICAL ADJUSTMENT<textarea rows={2} value={values.adjustment} onChange={e=>save('adjustment',e.target.value)} placeholder="What will change tomorrow?"/></label></div></Panel>
}
export default function CommandBridge({workspace,setWorkspace,navigate}:Props) {
 const today=todayKey(),overdue=workspace.tasks.filter(t=>!t.completed&&t.dueDate<today),todayTasks=workspace.tasks.filter(t=>t.dueDate===today),completedTasks=todayTasks.filter(t=>t.completed).length,habits=workspace.habits.filter(h=>h.active),completedHabits=workspace.habitLogs.filter(l=>l.date===today&&l.completed&&habits.some(h=>h.id===l.habitId)).length,total=todayTasks.length+habits.length,readiness=total?Math.round((completedTasks+completedHabits)/total*100):0
 const moveAll=()=>setWorkspace(w=>({...w,tasks:w.tasks.map(t=>!t.completed&&t.dueDate<today?{...t,dueDate:today}:t)}))
 return <div className="kf-command-bridge"><section className="kf-readiness"><div><span className="kf-eyebrow">DAILY READINESS // LIVE</span><b>{readiness}%</b><small>{completedTasks} TASKS + {completedHabits}/{habits.length} HABITS COMPLETE</small></div><div className="kf-readiness-track"><i style={{width:readiness+'%'}}/></div></section>
 {overdue.length>0&&<div className="kf-overdue-strip"><div><b>OVERDUE DIRECTIVES</b><span>{overdue.length} unresolved orders require reassignment</span></div><button onClick={moveAll}>MOVE ALL TO TODAY ↗</button></div>}
 <div className="kf-module-grid"><TaskOrders workspace={workspace} setWorkspace={setWorkspace}/><HabitProtocol workspace={workspace} setWorkspace={setWorkspace}/><IntelInbox workspace={workspace} setWorkspace={setWorkspace}/><SectorGrid workspace={workspace} navigate={navigate}/><WeekStrip workspace={workspace}/><Treasury workspace={workspace}/><AfterAction workspace={workspace} setWorkspace={setWorkspace}/></div>
 </div>
}
