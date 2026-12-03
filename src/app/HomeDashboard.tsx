import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, CalendarDays, Check, Circle, Inbox, Plus, Sparkles } from 'lucide-react'

type Task = { id:string; title:string; area:string; date:string; done:boolean; priority:'Low'|'Normal'|'High' }
type Goal = { id:string; title:string; area:string; target:string; done:boolean }
type Habit = { id:string; title:string; area:string; days:string[] }
type Note = { id:string; title:string; body:string; space:string; updated:string; area?:string; processed?:boolean }
type Project = { id:string; title:string; area?:string; context:string; next:string; status:string }
type Assignment = { id:string; title:string; course:string; kind:string; dueDate:string; status:string }
type Course = { id:string; name:string; code:string }
type Session = { id:string; courseId:string; date:string; start:string; end:string; topic:string; done:boolean }
type ClassSession = { id:string; courseId:string; day:string; start:string; end:string; room:string; kind:string }
type Props = {
 today:string; tasks:Task[]; goals:Goal[]; habits:Habit[]; notes:Note[]; projects:Project[]; areas:string[];
 assignments:Assignment[]; courses:Course[]; classes:ClassSession[]; studySessions:Session[];
 onNavigate:(page:string)=>void; onToggleTask:(task:Task)=>void; onToggleHabit:(id:string)=>void; onCapture:()=>void;
}
const shift=(date:string,days:number)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dateText=(date:string,opts:Intl.DateTimeFormatOptions)=>new Date(date+'T12:00:00').toLocaleDateString(undefined,opts)
export default function HomeDashboard({today,tasks,goals,habits,notes,projects,areas,assignments,courses,classes,studySessions,onNavigate,onToggleTask,onToggleHabit,onCapture}:Props){
 const reduceMotion=useReducedMotion()
 const week=useMemo(()=>Array.from({length:7},(_,i)=>shift(today,i-((new Date(today+'T12:00:00').getDay()+6)%7))),[today])
 const openTasks=tasks.filter(t=>!t.done&&t.date<=shift(today,7)).sort((a,b)=>(a.date.localeCompare(b.date))||(a.priority==='High'?-1:1)).slice(0,7)
 const inbox=notes.filter(n=>n.space==='Inbox'||!n.processed).slice(0,5)
 const activeProjects=projects.filter(p=>p.status==='Active'||p.status==='Planning').slice(0,4)
 const due=assignments.filter(a=>a.status==='Upcoming').sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,4)
 const completedToday=tasks.filter(t=>t.done&&t.date===today).length
 const todayHabits=habits.filter(h=>h.days.includes(today))
 const weekCount=week.reduce((n,d)=>n+tasks.filter(t=>t.date===d&&!t.done).length,0)
 const todayClasses=classes.filter(c=>c.day===dateText(today,{weekday:'long'})).sort((a,b)=>a.start.localeCompare(b.start))
 const todayStudy=studySessions.filter(s=>s.date===today).sort((a,b)=>a.start.localeCompare(b.start))
 const completion=tasks.filter(t=>t.date===today).length?Math.round(completedToday/tasks.filter(t=>t.date===today).length*100):0
 return <motion.div className="forma-home-desk" initial={reduceMotion?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:reduceMotion?0:.24,ease:"easeOut"}}>
  <header className="fh-welcome"><div><span className="fh-eyebrow">PERSONAL OPERATING SYSTEM / DAILY DESK</span><h1>Good work begins with <em>clarity.</em></h1><p>{dateText(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})} <span>·</span> A clear view of what matters now.</p></div><button className="fh-capture" onClick={onCapture}><Plus size={15}/> Quick capture <kbd>⌘ K</kbd></button></header>
  <section className="fh-overview">
   <div className="fh-overview-main"><div className="fh-section-line"><span>THE DAY, AT A GLANCE</span><button onClick={()=>onNavigate('Planner')}>Open planner <ArrowUpRight size={13}/></button></div><div className="fh-overview-title"><div><strong>{openTasks.length.toString().padStart(2,'0')}</strong><span>open priorities this week</span></div><div className="fh-completion"><b>{completion}%</b><span>today complete</span><i><u style={{width:completion+'%'}}/></i></div></div><div className="fh-week-strip">{week.map(d=>{const count=tasks.filter(t=>t.date===d&&!t.done).length;const selected=d===today;return <button key={d} className={selected?'is-today':''} onClick={()=>onNavigate('Planner')}><small>{dateText(d,{weekday:'short'}).toUpperCase()}</small><b>{dateText(d,{day:'2-digit'})}</b><i className={count?'has-work':''}>{count?count+' items':'—'}</i></button>})}</div></div>
   <aside className="fh-overview-side"><span className="fh-eyebrow">YOUR MOMENTUM</span><div className="fh-momentum-number">{todayHabits.length}<small> / {habits.length}</small></div><b>Practices completed today</b><p>Consistency is built by returning to the things that matter.</p><button onClick={()=>onNavigate('Growth')}>Review your habits <ArrowUpRight size={13}/></button></aside>
  </section>
  <div className="fh-main-grid">
   <section className="fh-panel fh-priorities"><header><div><span className="fh-eyebrow">01 / EXECUTION</span><h2>Today's priorities</h2><p>Work that deserves your attention first.</p></div><button onClick={()=>onNavigate('Planner')}>All tasks <ArrowUpRight size={13}/></button></header>
    {openTasks.length?openTasks.map(t=><article className="fh-task-row" key={t.id}><button aria-label={'Complete '+t.title} onClick={()=>onToggleTask(t)}><Circle size={17}/></button><div><b>{t.title}</b><small>{t.area}</small></div><span className={'fh-priority '+t.priority.toLowerCase()}>{t.priority}</span><time>{dateText(t.date,{month:'short',day:'numeric'})}</time></article>):<div className="fh-empty">Your task list is clear. Capture the next action when one appears.</div>}
    <button className="fh-add-line" onClick={onCapture}><Plus size={14}/> Add a task or idea</button>
   </section>
   <section className="fh-panel fh-schedule"><header><div><span className="fh-eyebrow">02 / TIME & LEARNING</span><h2>On the timetable</h2><p>Classes, study blocks and deadlines.</p></div><button onClick={()=>onNavigate('Student')}>Study desk <ArrowUpRight size={13}/></button></header>
    {[...todayClasses.map(c=>({id:c.id,start:c.start,end:c.end,title:courses.find(x=>x.id===c.courseId)?.name||'Class session',meta:c.kind+' · '+(c.room||'Room not set')})),...todayStudy.map(s=>({id:s.id,start:s.start,end:s.end,title:s.topic||'Study session',meta:courses.find(x=>x.id===s.courseId)?.code||'Independent study'}))].sort((a,b)=>a.start.localeCompare(b.start)).map(item=><article className="fh-schedule-row" key={item.id}><time>{item.start}<small>{item.end}</small></time><div><b>{item.title}</b><small>{item.meta}</small></div></article>)}
    {due.map(a=><article className="fh-deadline" key={a.id}><CalendarDays size={14}/><div><b>{a.title}</b><small>{a.course} · {a.kind}</small></div><time>{dateText(a.dueDate,{month:'short',day:'numeric'})}</time></article>)}
    {!todayClasses.length&&!todayStudy.length&&!due.length&&<div className="fh-empty">No classes, study blocks or upcoming deadlines recorded.</div>}
   </section>
   <section className="fh-panel fh-inbox"><header><div><span className="fh-eyebrow">03 / CAPTURE & CLARIFY</span><h2>Daily inbox</h2><p>Unprocessed thoughts and saved knowledge.</p></div><button onClick={()=>onNavigate('Second Brain')}>Open library <ArrowUpRight size={13}/></button></header>
    {inbox.length?inbox.map(n=><button className="fh-note-row" key={n.id} onClick={()=>onNavigate('Second Brain')}><Inbox size={15}/><span><b>{n.title}</b><small>{n.space} · {dateText(n.updated,{month:'short',day:'numeric'})}</small></span><ArrowUpRight size={13}/></button>):<div className="fh-empty">Nothing waiting in your inbox. Save an idea, link or reference.</div>}
    <button className="fh-add-line" onClick={onCapture}><Plus size={14}/> Capture something</button>
   </section>
   <section className="fh-panel fh-projects"><header><div><span className="fh-eyebrow">04 / BUILD</span><h2>Projects in motion</h2><p>Keep the next meaningful outcome visible.</p></div><button onClick={()=>onNavigate('Workroom')}>All projects <ArrowUpRight size={13}/></button></header>
    {activeProjects.length?activeProjects.map(p=><article className="fh-project-row" key={p.id}><div><b>{p.title}</b><small>{p.next||p.context||'Next action not defined'}</small></div><span>{p.status}</span></article>):<div className="fh-empty">No active projects yet. Give an important outcome a home.</div>}
    <div className="fh-goals-strip"><span>ACTIVE GOALS</span>{goals.filter(g=>!g.done).slice(0,3).map(g=><div key={g.id}><b>{g.title}</b><small>{g.area}</small></div>)}{!goals.some(g=>!g.done)&&<small>No active goals recorded.</small>}</div>
   </section>
   <section className="fh-panel fh-habits"><header><div><span className="fh-eyebrow">05 / DAILY PRACTICE</span><h2>Show up, again</h2><p>Check in as you complete each practice.</p></div><button onClick={()=>onNavigate('Growth')}>Growth <ArrowUpRight size={13}/></button></header>
    {habits.slice(0,7).map(h=><button className={'fh-habit-row '+(h.days.includes(today)?'done':'')} key={h.id} onClick={()=>onToggleHabit(h.id)}><span>{h.days.includes(today)?<Check size={14}/>:<Circle size={14}/>}</span><b>{h.title}</b><small>{h.area}</small></button>)}
    {!habits.length&&<div className="fh-empty">Add a daily practice in Growth to build your rhythm.</div>}
   </section>
   <section className="fh-panel fh-life-areas"><header><div><span className="fh-eyebrow">06 / LIFE ARCHITECTURE</span><h2>Areas of your life</h2><p>Keep ongoing responsibilities visible beyond today's task list.</p></div><button onClick={()=>onNavigate('Life & Work')}>Life systems <ArrowUpRight size={13}/></button></header><div className="fh-life-area-grid">{areas.map(area=>{const taskCount=tasks.filter(t=>t.area===area&&!t.done).length,goalCount=goals.filter(g=>g.area===area&&!g.done).length,habitCount=habits.filter(h=>h.area===area).length,noteCount=notes.filter(n=>n.area===area).length,projectCount=projects.filter(p=>p.area===area&&p.status!=='Done').length;return <button key={area} onClick={()=>onNavigate('Life & Work')}><b>{area}</b><span>{taskCount} open tasks · {goalCount} goals</span><small>{habitCount} practices · {noteCount} notes · {projectCount} projects</small></button>})}</div></section>
  </div>
  <footer className="fh-footer"><span><Sparkles size={13}/> Quiet consistency. Unreasonable standards.</span><span>{weekCount} open items across the week <button onClick={()=>onNavigate('Planner')}>Plan the week <ArrowUpRight size={12}/></button></span></footer>
 </motion.div>
}}
