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
 return <motion.div className="forma-home-desk" initial={reduceMotion?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:reduceMotion?0:.24,ease:"easeOut"}}>
  <header className="fh-welcome fh-welcome-command">
   <div className="fh-welcome-copy"><span className="fh-eyebrow">KNIGHTFALL / PERSONAL COMMAND CENTRE</span><h1>Your life, <em>in command.</em></h1><p>{dateText(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}<span>·</span> Deen → Physique → Wealth → University</p><small>DISCIPLINE / PURPOSE / EXECUTION</small></div>
   <div className="fh-welcome-actions"><button className="fh-presence-launch" onClick={()=>onPresence?.()}><Sparkles size={16}/> Speak with Presence <span>↗</span></button><button className="fh-capture" onClick={onCapture}><Plus size={15}/> Capture <kbd>⌘ K</kbd></button></div>
  </header>
  <nav className="kn-four-c" aria-label="The four C workflow">
   <div className="kn-four-c-heading"><span className="fh-eyebrow">THE OPERATING CYCLE / 4C</span><small>FROM RAW INPUT TO MEANINGFUL OUTPUT</small></div>
   <div className="kn-four-c-grid">
    <button type="button" onClick={onCapture}><span className="kn-four-c-index">01 / INTAKE</span><b>Capture</b><small>Get it out of your head.</small><ArrowUpRight size={15}/></button>
    <button type="button" onClick={()=>onNavigate('Second Brain')}><span className="kn-four-c-index">02 / DECISION</span><b>Clarify</b><small>Decide what it means.</small><ArrowUpRight size={15}/></button>
    <button type="button" onClick={()=>onNavigate('Growth')}><span className="kn-four-c-index">03 / CONTEXT</span><b>Connect</b><small>Link it to what matters.</small><ArrowUpRight size={15}/></button>
    <button type="button" onClick={()=>onNavigate('Workroom')}><span className="kn-four-c-index">04 / OUTPUT</span><b>Create</b><small>Turn intent into action.</small><ArrowUpRight size={15}/></button>
   </div>
  </nav>
  <section className="fh-signal-line" aria-label="Daily status">
   <div><span>OPEN THIS WEEK</span><b>{String(weekCount).padStart(2,'0')}</b></div>
   <div><span>PRACTICES COMPLETED</span><b>{todayHabits.length}<i> / {habits.length}</i></b></div>
   <div><span>INBOX TO CLARIFY</span><b>{inbox.length.toString().padStart(2,'0')}</b></div>
   <div><span>ACTIVE PROJECTS</span><b>{activeProjects.length.toString().padStart(2,'0')}</b></div>
   <button onClick={()=>onNavigate('Insights & Review')}>Today's completion <strong>{completion}%</strong><ArrowUpRight size={13}/></button>
  </section>
  <section className="kn-life-intel" aria-label="Life balance assessment"><LifeField /></section>
  <section className="kn-intelligence-brief" aria-label="Personal intelligence briefing">
   <header><div><span className="fh-eyebrow">KNIGHTFALL / CROSS-SYSTEM INTELLIGENCE</span><h2>Signals worth your attention.</h2><p>Useful connections drawn from the records you have actually saved.</p></div><button type="button" onClick={()=>onNavigate('Insights & Review')}>Open full intelligence <ArrowUpRight size={14}/></button></header>
   {insights.length?<div className="kn-intelligence-signals">{insights.slice(0,3).map((insight,index)=><article key={insight.id} className={'kn-intelligence-signal priority-'+(insight.priority>=85?'high':insight.priority>=60?'medium':'low')}><span className="kn-intelligence-index">{String(index+1).padStart(2,'0')}</span><div><small>{insight.kind.toUpperCase()} · {insight.priority>=85?'NEEDS ATTENTION':insight.priority>=60?'WORTH REVIEWING':'PATTERN TO NOTICE'}</small><b>{insight.title}</b><p>{insight.message}</p><span className="kn-intelligence-evidence">{insight.evidence}</span></div><button type="button" onClick={()=>insight.taskDraft&&onCreateTaskFromInsight?onCreateTaskFromInsight(insight):onNavigate(insight.destination)}>{insight.action}<ArrowUpRight size={13}/></button></article>)}</div>:<div className="kn-intelligence-clear"><Sparkles size={16}/><span>No cross-system signals need your attention right now. As you record real activity, this briefing will surface useful next steps.</span></div>}
   <footer><span>EXPLAINABLE BY DESIGN</span><span>{insights.length} signals · Based on saved workspace records</span></footer>
  </section>
  <section className="kn-telemetry" aria-label="Performance telemetry">
   <header className="kn-telemetry-heading"><div><span className="fh-eyebrow">KNIGHTFALL / PERFORMANCE TELEMETRY</span><h2>Progress is built, not announced.</h2></div><button type="button" onClick={()=>onNavigate('Insights & Review')}>Open full intelligence <ArrowUpRight size={14}/></button></header>
   <div className="kn-telemetry-grid">
    <article className="kn-telemetry-chart kn-activity-chart"><div className="kn-chart-top"><div><span>EXECUTION / 07 DAYS</span><b>Activity rhythm</b></div><strong>{tasks.filter(t=>t.done&&t.date>=week[0]&&t.date<=week[6]).length}<small> TASKS CLOSED</small></strong></div>
     <div className="kn-bar-chart" role="img" aria-label="Completed tasks by day this week">{week.map(day=>{const count=tasks.filter(t=>t.done&&t.date===day).length;const max=Math.max(1,...week.map(d=>tasks.filter(t=>t.done&&t.date===d).length));return <div className="kn-bar-column" key={day}><span>{count||''}</span><i style={{height:(count?Math.max(8,count/max*100):3)+'%'}}/><small>{dateText(day,{weekday:'short'}).slice(0,2).toUpperCase()}</small></div>})}</div>
    </article>
    <article className="kn-telemetry-chart kn-habit-chart"><div className="kn-chart-top"><div><span>CONSISTENCY / TODAY</span><b>Daily practices</b></div><strong>{todayHabits.length}<small> ACTIVE</small></strong></div>
     <div className="kn-habit-orbit"><div className="kn-orbit-ring"><svg viewBox="0 0 120 120" role="img" aria-label={habits.length?Math.round(habits.filter(x=>x.days.includes(today)).length/habits.length*100)+' percent of habits completed today':'No habits recorded'}><circle cx="60" cy="60" r="48" className="kn-orbit-track"/><circle cx="60" cy="60" r="48" className="kn-orbit-progress" strokeDasharray={String(2*Math.PI*48)} strokeDashoffset={String(2*Math.PI*48*(1-(habits.length?habits.filter(x=>x.days.includes(today)).length/habits.length:0)))} /></svg><div><b>{habits.length?Math.round(habits.filter(x=>x.days.includes(today)).length/habits.length*100):0}%</b><small>COMPLETE</small></div></div><p>{habits.length?habits.filter(x=>x.days.includes(today)).length+' of '+habits.length+' practices checked in':'Add a practice to begin tracking consistency.'}</p></div>
    </article>
    <article className="kn-telemetry-chart kn-project-chart"><div className="kn-chart-top"><div><span>LONG HORIZON / ACTIVE</span><b>Project portfolio</b></div><strong>{activeProjects.length.toString().padStart(2,'0')}<small> IN MOTION</small></strong></div>
     <div className="kn-project-metrics">{activeProjects.length?activeProjects.map(p=><button type="button" key={p.id} onClick={()=>onNavigate('Workroom')}><span>{p.title}</span><small>{p.status.toUpperCase()} · {p.next||p.context||"NEXT STEP NOT SET"}</small></button>):<p>No active projects. Choose one meaningful outcome to build.</p>}</div>
    </article>
   </div>
  </section>
  <section className="fh-force-entry" aria-label="The Force intelligence presence">
   <div className="fh-force-orbit" aria-hidden="true"><span className="fh-force-ring fh-force-ring-one"/><span className="fh-force-ring fh-force-ring-two"/><span className="fh-force-core"><i/></span><span className="fh-force-spark fh-force-spark-one"/><span className="fh-force-spark fh-force-spark-two"/></div>
   <div className="fh-force-copy"><span className="fh-eyebrow">KNIGHTFALL / PERSONAL INTELLIGENCE</span><h2>Not another assistant.<br/><em>A presence within your system.</em></h2><p>Your memories, commitments and direction belong together. Use your connected system to think clearly, plan deliberately and turn decisions into action.</p><div className="fh-force-capabilities"><span>REMEMBERS</span><i/><span>CONNECTS</span><i/><span>GUIDES</span></div></div>
   <button type="button" className="fh-force-open" onClick={()=>onPresence?.()}><Sparkles size={15}/> Enter the Force <ArrowUpRight size={14}/></button>
  </section>
  <nav className="fh-pillars" aria-label="Your six life pillars">
   <div className="fh-pillars-heading"><span className="fh-eyebrow">THE SIX PILLARS / YOUR LIFE IN FULL</span><p>Your priorities across six pillars.</p></div>
   <div className="fh-pillars-grid">{pillars.map(({number,name,line,page:target,Icon})=><button type="button" key={name} className="fh-pillar-tile" data-pillar={name.toLowerCase()} onClick={()=>onNavigate(target)} aria-label={`Open ${name}`}>
    <span className="fh-pillar-number">{number} <ArrowUpRight size={13}/></span>
    <span className="fh-pillar-art" aria-hidden="true"><Icon size={25} strokeWidth={1.35}/></span>
    <span className="fh-pillar-copy"><b>{name}</b><small>{line}</small></span>
   </button>)}</div>
  </nav>
  <div className="fh-today-grid">
   <section className="fh-next-move fh-card fh-span-8">
    <div className="fh-next-label"><span>01 / THE NEXT MOVE</span><span>{leadTask?'RECOMMENDED PRIORITY':'CLEAR RUNWAY'}</span></div>
    {leadTask?<div className="fh-next-content"><div><span className="fh-eyebrow">{leadTask.area||'PERSONAL'} · {leadTask.priority.toUpperCase()} PRIORITY</span><h2>{leadTask.title}</h2><p>{leadTask.date<today?'Overdue':leadTask.date===today?'Scheduled for today':'Coming up'} · {dateText(leadTask.date,{weekday:'short',month:'short',day:'numeric'})}</p></div><button aria-label={'Complete '+leadTask.title} onClick={()=>onToggleTask(leadTask)}><Check size={17}/> Mark complete</button></div>:<div className="fh-next-content"><div><h2>Your runway is clear.</h2><p>Capture a task or choose a meaningful next step.</p></div><button onClick={onCapture}><Plus size={15}/> Add a task</button></div>}
   </section>
   <section className="fh-panel fh-schedule fh-card fh-span-4"><header><div><span className="fh-eyebrow">02 / YOUR TIME</span><h2>Today's timetable</h2><p>Classes and planned study blocks.</p></div><button onClick={()=>onNavigate('Student')}>Student <ArrowUpRight size={13}/></button></header>
    {timeline.map(item=><article className="fh-schedule-row" key={item.id}><time>{item.start}<small>{item.end}</small></time><div><b>{item.title}</b><small>{item.meta}</small></div></article>)}
    {!timeline.length&&<div className="fh-empty">No classes or study blocks scheduled today.</div>}
    {due.length>0&&<div className="fh-deadline-group"><span className="fh-eyebrow">UPCOMING ASSESSMENTS</span>{due.map(a=><article className="fh-deadline" key={a.id}><CalendarDays size={14}/><div><b>{a.title}</b><small>{a.course} · {a.kind}</small></div><time>{dateText(a.dueDate,{month:'short',day:'numeric'})}</time></article>)}</div>}
   </section>
   <section className="fh-panel fh-priorities fh-card fh-span-7"><header><div><span className="fh-eyebrow">03 / EXECUTION QUEUE</span><h2>Coming up</h2><p>Open work due within the next seven days.</p></div><button onClick={()=>onNavigate('Planner')}>Open planner <ArrowUpRight size={13}/></button></header>
    {remainingTasks.length?remainingTasks.map(t=><article className="fh-task-row" key={t.id}><button aria-label={'Complete '+t.title} onClick={()=>onToggleTask(t)}><Circle size={17}/></button><div><b>{t.title}</b><small>{t.area||'Unassigned'}</small></div><span className={'fh-priority '+t.priority.toLowerCase()}>{t.priority}</span><time>{dateText(t.date,{month:'short',day:'numeric'})}</time></article>):<div className="fh-empty">No other tasks in the near-term queue. Keep the space clear.</div>}
    <button className="fh-add-line" onClick={onCapture}><Plus size={14}/> Capture a next action</button>
   </section>
   <section className="fh-panel fh-habits fh-card fh-span-5"><header><div><span className="fh-eyebrow">04 / DAILY PRACTICE</span><h2>Keep your rhythm</h2><p>Check in when a practice is complete.</p></div><button onClick={()=>onNavigate('Growth')}>Habits <ArrowUpRight size={13}/></button></header>
    {habits.slice(0,6).map(h=><button className={'fh-habit-row '+(h.days.includes(today)?'done':'')} key={h.id} onClick={()=>onToggleHabit(h.id)}><span>{h.days.includes(today)?<Check size={14}/>:<Circle size={14}/>}</span><b>{h.title}</b><small>{h.area}</small></button>)}
    {!habits.length&&<div className="fh-empty">Add practices in Growth to build a rhythm.</div>}
   </section>
   <section className="fh-panel fh-inbox fh-card fh-span-6"><header><div><span className="fh-eyebrow">05 / SECOND BRAIN</span><h2>Waiting to be clarified</h2><p>Ideas and references captured but not yet processed.</p></div><button onClick={()=>onNavigate('Second Brain')}>Open Second Brain <ArrowUpRight size={13}/></button></header>
    {inbox.length?inbox.map(n=><button className="fh-note-row" key={n.id} onClick={()=>onNavigate('Second Brain')}><Inbox size={15}/><span><b>{n.title}</b><small>{n.space} · {dateText(n.updated,{month:'short',day:'numeric'})}</small></span><ArrowUpRight size={13}/></button>):<div className="fh-empty">Nothing waiting here. Your ideas are up to date.</div>}
    <button className="fh-add-line" onClick={onCapture}><Plus size={14}/> Capture an idea or reference</button>
   </section>
   <section className="fh-panel fh-projects fh-card fh-span-6"><header><div><span className="fh-eyebrow">06 / LONGER HORIZON</span><h2>Projects in motion</h2><p>Outcomes that need more than one session.</p></div><button onClick={()=>onNavigate('Workroom')}>Projects <ArrowUpRight size={13}/></button></header>
    {activeProjects.length?activeProjects.map(p=><article className="fh-project-row" key={p.id}><div><b>{p.title}</b><small>{p.next||p.context||'Next action not defined'}</small></div><span>{p.status}</span></article>):<div className="fh-empty">No active projects yet.</div>}
    <div className="fh-goals-strip"><span>GOALS TO KEEP IN VIEW</span>{goals.filter(g=>!g.done).slice(0,3).map(g=><div key={g.id}><b>{g.title}</b><small>{g.area}</small></div>)}{!goals.some(g=>!g.done)&&<small>No active goals recorded.</small>}</div>
   </section>
  </div>
  <section className="fh-week-rail"><div><span className="fh-eyebrow">THE WEEK AHEAD</span><h2>See the shape of your week.</h2></div><div className="fh-week-strip">{week.map(d=>{const count=tasks.filter(t=>t.date===d&&!t.done).length;return <button key={d} className={d===today?'is-today':''} onClick={()=>onNavigate('Planner')}><small>{dateText(d,{weekday:'short'}).toUpperCase()}</small><b>{dateText(d,{day:'2-digit'})}</b><i className={count?'has-work':''}>{count?count+' open':'Clear'}</i></button>})}</div><button className="fh-week-link" onClick={()=>onNavigate('Planner')}>Plan the week <ArrowUpRight size={13}/></button></section>
  <footer className="fh-footer"><span><Sparkles size={13}/> Quiet consistency. Unreasonable standards.</span><span>{weekCount} open items across the week <button onClick={()=>onNavigate('Planner')}>Review the plan <ArrowUpRight size={12}/></button></span></footer>
 </motion.div>
}
