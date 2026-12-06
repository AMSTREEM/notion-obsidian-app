import { useMemo } from 'react'
import LifeField from './LifeField'
import type { PersonalInsight } from '../lib/personal-intelligence'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, CalendarDays, Check, Circle, Inbox, Plus, Sparkles, BookOpen, Dumbbell, Brain, BriefcaseBusiness, Wallet, ShieldCheck } from 'lucide-react'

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
 today:string; tasks:Task[]; goals:Goal[]; habits:Habit[]; notes:Note[]; projects:Project[]; insights:PersonalInsight[];
 assignments:Assignment[]; courses:Course[]; classes:ClassSession[]; studySessions:Session[];
 onNavigate:(page:string)=>void; onToggleTask:(task:Task)=>void; onToggleHabit:(id:string)=>void; onCapture:()=>void; onPresence?:()=>void; onCreateTaskFromInsight?:(insight:PersonalInsight)=>void;
}
const shift=(date:string,days:number)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dateText=(date:string,opts:Intl.DateTimeFormatOptions)=>new Date(date+'T12:00:00').toLocaleDateString(undefined,opts)
const pillars=[
 {number:'01',name:'Deen',line:'Faith, worship & remembrance',page:'Deen',Icon:BookOpen},
 {number:'02',name:'Physique',line:'Strength, size & recovery',page:'Physique',Icon:Dumbbell},
 {number:'03',name:'Intellect',line:'Learning, thought & mastery',page:'Student',Icon:Brain},
 {number:'04',name:'Agency',line:'Skills, creation & execution',page:'Workroom',Icon:BriefcaseBusiness},
 {number:'05',name:'Wealth',line:'Enterprise, capital & freedom',page:'Finance',Icon:Wallet},
 {number:'06',name:'Character',line:'Self-command, integrity & presence',page:'Growth',Icon:ShieldCheck},
]
export default function HomeDashboard({today,tasks,goals,habits,notes,projects,assignments,courses,classes,studySessions,onNavigate,onToggleTask,onToggleHabit,onCapture,onPresence,onCreateTaskFromInsight,insights}:Props){
 const reduceMotion=useReducedMotion()
 const week=useMemo(()=>Array.from({length:7},(_,i)=>shift(today,i-((new Date(today+'T12:00:00').getDay()+6)%7))),[today])
 const openTasks=tasks.filter(t=>!t.done&&t.date<=shift(today,7)).sort((a,b)=>(a.priority==='High'?-1:b.priority==='High'?1:0)||a.date.localeCompare(b.date)).slice(0,7)
 const leadTask=openTasks[0], remainingTasks=leadTask?openTasks.slice(1):[]
 const inbox=notes.filter(n=>n.space==='Inbox'||!n.processed).slice(0,4)
 const activeProjects=projects.filter(p=>p.status==='Active'||p.status==='Planning').slice(0,3)
 const due=assignments.filter(a=>a.status==='Upcoming').sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,4)
 const todayHabits=habits.filter(h=>h.days.includes(today))
 const weekCount=week.reduce((n,d)=>n+tasks.filter(t=>t.date===d&&!t.done).length,0)
 const todayClasses=classes.filter(c=>c.day===dateText(today,{weekday:'long'})).sort((a,b)=>a.start.localeCompare(b.start))
 const todayStudy=studySessions.filter(s=>s.date===today).sort((a,b)=>a.start.localeCompare(b.start))
 const timeline=[...todayClasses.map(c=>({id:c.id,start:c.start,end:c.end,title:courses.find(x=>x.id===c.courseId)?.name||'Class session',meta:c.kind+' · '+(c.room||'Room not set')})),...todayStudy.map(s=>({id:s.id,start:s.start,end:s.end,title:s.topic||'Study session',meta:courses.find(x=>x.id===s.courseId)?.code||'Independent study'}))].sort((a,b)=>a.start.localeCompare(b.start))
 const todayTasks=tasks.filter(t=>t.date===today), completion=todayTasks.length?Math.round(todayTasks.filter(t=>t.done).length/todayTasks.length*100):0
 return <motion.div className="forma-home-desk kf-home" initial={false}>
  <header className="kf-home-header">
   <div><span className="kf-eyebrow">KNIGHTFALL / COMMAND BRIDGE</span><h1>Today, <em>under control.</em></h1><p>{dateText(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})} <span>·</span> Your life, in one place.</p></div>
   <div className="kf-home-actions"><button type="button" className="kf-primary-action" onClick={onCapture}><Plus size={15}/> Quick capture</button><button type="button" onClick={()=>onNavigate('Planner')}>Plan the week <ArrowUpRight size={14}/></button></div>
  </header>

  <section className="kf-quick-cycle" aria-label="Capture clarify connect create">
   <span className="kf-eyebrow">THE 4C METHOD</span>
   <button onClick={onCapture}><b>01</b> Capture</button><i/>
   <button onClick={()=>onNavigate('Second Brain')}><b>02</b> Clarify</button><i/>
   <button onClick={()=>onNavigate('Growth')}><b>03</b> Connect</button><i/>
   <button onClick={()=>onNavigate('Workroom')}><b>04</b> Create</button>
  </section>

  <section className="kf-status-row" aria-label="Current status">
   <div><span>OPEN THIS WEEK</span><b>{String(weekCount).padStart(2,'0')}</b></div>
   <div><span>TODAY'S TASKS</span><b>{todayTasks.filter(t=>!t.done).length}<small> / {todayTasks.length}</small></b></div>
   <div><span>HABITS CHECKED</span><b>{todayHabits.length}<small> / {habits.length}</small></b></div>
   <div><span>INBOX</span><b>{String(inbox.length).padStart(2,'0')}</b></div>
   <div><span>DAILY PROGRESS</span><b>{completion}%</b></div>
  </section>

  <div className="kf-main-grid">
   <section className="kf-panel kf-today-panel">
    <header><div><span className="kf-eyebrow">01 / EXECUTION</span><h2>Today's priorities</h2><p>Only what needs your attention today.</p></div><button onClick={()=>onNavigate('Planner')}>All tasks <ArrowUpRight size={13}/></button></header>
    {todayTasks.length?todayTasks.slice(0,8).map(t=><article className={'kf-task '+(t.done?'is-done':'')} key={t.id}><button aria-label={(t.done?'Reopen ':'Complete ')+t.title} onClick={()=>onToggleTask(t)}>{t.done?<Check size={15}/>:<Circle size={15}/>}</button><div><b>{t.title}</b><small>{t.area||'Unassigned'} · {t.priority} priority</small></div>{t.done&&<span>DONE</span>}</article>):<div className="kf-empty">Nothing scheduled for today. Capture a task or keep the space clear.</div>}
    <button className="kf-text-action" onClick={onCapture}><Plus size={14}/> Add a task</button>
   </section>

   <section className="kf-panel kf-time-panel">
    <header><div><span className="kf-eyebrow">02 / TIME & STUDY</span><h2>Today's timetable</h2><p>Classes and planned study sessions.</p></div><button onClick={()=>onNavigate('Student')}>Study hub <ArrowUpRight size={13}/></button></header>
    {timeline.length?timeline.map(item=><article className="kf-timeline-row" key={item.id}><time>{item.start}<small>{item.end}</small></time><div><b>{item.title}</b><small>{item.meta}</small></div></article>):<div className="kf-empty">No sessions planned today.</div>}
    {due.length>0&&<div className="kf-upcoming"><span className="kf-eyebrow">UPCOMING ASSESSMENTS</span>{due.map(a=><article key={a.id}><CalendarDays size={14}/><div><b>{a.title}</b><small>{a.course} · {dateText(a.dueDate,{month:'short',day:'numeric'})}</small></div></article>)}</div>}
   </section>

   <section className="kf-panel">
    <header><div><span className="kf-eyebrow">03 / DISCIPLINE</span><h2>Daily practices</h2><p>Simple habits, checked off as you go.</p></div><button onClick={()=>onNavigate('Growth')}>Habit system <ArrowUpRight size={13}/></button></header>
    {habits.slice(0,6).map(h=><button className={'kf-habit '+(h.days.includes(today)?'is-done':'')} key={h.id} onClick={()=>onToggleHabit(h.id)}><span>{h.days.includes(today)?<Check size={14}/>:<Circle size={14}/>}</span><b>{h.title}</b><small>{h.area}</small></button>)}
    {!habits.length&&<div className="kf-empty">Add a few keystone habits in Character.</div>}
   </section>

   <section className="kf-panel">
    <header><div><span className="kf-eyebrow">04 / SECOND BRAIN</span><h2>Inbox to clarify</h2><p>Capture first. Organise during your review.</p></div><button onClick={()=>onNavigate('Second Brain')}>Open vault <ArrowUpRight size={13}/></button></header>
    {inbox.length?inbox.map(n=><button className="kf-note" key={n.id} onClick={()=>onNavigate('Second Brain')}><Inbox size={14}/><span><b>{n.title}</b><small>{n.space} · {dateText(n.updated,{month:'short',day:'numeric'})}</small></span><ArrowUpRight size={13}/></button>):<div className="kf-empty">Your inbox is clear.</div>}
    <button className="kf-text-action" onClick={onCapture}><Plus size={14}/> Capture a thought</button>
   </section>

   <section className="kf-panel">
    <header><div><span className="kf-eyebrow">05 / PROJECTS & GOALS</span><h2>Work in motion</h2><p>Active outcomes and their next actions.</p></div><button onClick={()=>onNavigate('Workroom')}>Workroom <ArrowUpRight size={13}/></button></header>
    {activeProjects.length?activeProjects.map(p=><article className="kf-project" key={p.id}><b>{p.title}</b><small>{p.next||p.context||'Next action not defined'}</small></article>):<div className="kf-empty">No active projects. Keep your commitments intentional.</div>}
    {goals.filter(g=>!g.done).slice(0,2).map(g=><article className="kf-project kf-goal" key={g.id}><b>{g.title}</b><small>GOAL · {g.area}</small></article>)}
   </section>

   <section className="kf-panel kf-week-panel">
    <header><div><span className="kf-eyebrow">06 / WEEKLY VIEW</span><h2>This week</h2><p>See upcoming commitments at a glance.</p></div><button onClick={()=>onNavigate('Planner')}>Open planner <ArrowUpRight size={13}/></button></header>
    <div className="kf-week-strip">{week.map(d=>{const count=tasks.filter(t=>t.date===d&&!t.done).length;return <button key={d} className={d===today?'is-today':''} onClick={()=>onNavigate('Planner')}><small>{dateText(d,{weekday:'short'}).toUpperCase()}</small><b>{dateText(d,{day:'2-digit'})}</b><i>{count?count+' open':'—'}</i></button>})}</div>
   </section>
  </div>

  <section className="kf-life-areas">
   <header><div><span className="kf-eyebrow">YOUR LIFE / SIX AREAS</span><h2>Choose where to work.</h2></div><span>One home. Connected systems.</span></header>
   <div className="kf-area-grid">{pillars.map(({number,name,line,page:target,Icon})=><button type="button" key={name} onClick={()=>onNavigate(target)}><span>{number}</span><Icon size={19} strokeWidth={1.6}/><b>{name}</b><small>{line}</small><ArrowUpRight size={13}/></button>)}</div>
  </section>

  <footer className="kf-home-footer"><span><Sparkles size={13}/> Quiet consistency. Unreasonable standards.</span><button onClick={()=>onNavigate('Insights & Review')}>Weekly review <ArrowUpRight size={13}/></button></footer>
 </motion.div>
}
