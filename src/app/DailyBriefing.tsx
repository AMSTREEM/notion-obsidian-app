type Task = { id:string; title:string; date:string; done:boolean; priority:'Low'|'Normal'|'High' }
type Assignment = { id:string; title:string; kind:'Assignment'|'Exam'; dueDate:string; course:string; status:'Upcoming'|'Completed' }
type Project = { id:string; title:string; next:string; status:'Planning'|'Active'|'Paused'|'Done' }
type ClassSession = { id:string; courseId:string; day:string; start:string; end:string; kind:string; room:string }
type StudySession = { id:string; date:string; start:string; end:string; topic:string; done:boolean; courseId:string }
type Course = { id:string; name:string }
type Props = { today:string; tasks:Task[]; assignments:Assignment[]; projects:Project[]; classes:ClassSession[]; studySessions:StudySession[]; courses:Course[]; onNavigate:(page:string)=>void }

export default function DailyBriefing({today,tasks,assignments,projects,classes,studySessions,courses,onNavigate}:Props) {
  const weekday = new Date(today+'T12:00:00').toLocaleDateString(undefined,{weekday:'long'})
  const overdue = tasks.filter(t=>!t.done&&t.date<today).sort((a,b)=>a.date.localeCompare(b.date))
  const todayTasks = tasks.filter(t=>!t.done&&t.date===today).sort((a,b)=>(a.priority==='High'?-1:b.priority==='High'?1:0))
  const weekLimit = new Date(today+'T12:00:00')
  weekLimit.setDate(weekLimit.getDate()+7)
  const weekLimitKey = [weekLimit.getFullYear(),String(weekLimit.getMonth()+1).padStart(2,'0'),String(weekLimit.getDate()).padStart(2,'0')].join('-')
  const nextAssessments = assignments.filter(a=>a.status==='Upcoming'&&a.dueDate>=today&&a.dueDate<=weekLimitKey).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
  const nextClass = classes.filter(c=>c.day===weekday).map(c=>({time:c.start,title:c.courseId?courses.find(x=>x.id===c.courseId)?.name||'Class session':'Class session',detail:c.kind+' · '+(c.room||'Room not set'),page:'Student'})).sort((a,b)=>a.time.localeCompare(b.time))[0]
  const nextStudy = studySessions.filter(s=>s.date===today&&!s.done).map(s=>({time:s.start,title:s.topic||'Study session',detail:courses.find(x=>x.id===s.courseId)?.name||'Independent study',page:'Student'})).sort((a,b)=>a.time.localeCompare(b.time))[0]
  const nextBlock = [nextClass,nextStudy].filter(Boolean).sort((a,b)=>a!.time.localeCompare(b!.time))[0]
  const activeProjects = projects.filter(p=>p.status==='Active')
  const projectWithoutNext = activeProjects.find(p=>!p.next.trim())
  const priority = overdue.length ? 'attention' : todayTasks.some(t=>t.priority==='High') ? 'priority' : nextAssessments.length ? 'deadline' : 'clear'
  const headline = priority==='attention' ? 'A few things need a decision.' : priority==='priority' ? 'Protect time for the important work.' : priority==='deadline' ? 'Keep the next deadline in view.' : 'Your day has room to take shape.'
  const summary = overdue.length ? overdue.length+' overdue '+(overdue.length===1?'item':'items')+' are waiting for a decision.' : todayTasks.length ? todayTasks.length+' open task'+(todayTasks.length===1?'':'s')+' planned for today.' : 'No overdue tasks or open personal tasks scheduled today.'
  return <section className="forma-daily-briefing" aria-label="Daily intelligence briefing">
    <div className="forma-briefing-head"><div><span className="ref-eyebrow">FORMA INTELLIGENCE / DAILY BRIEFING</span><h2>Start with the signal.</h2><p>Grounded in the commitments and information you've recorded — never invented.</p></div><span className="forma-briefing-date">{new Date(today+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span></div>
    <div className="forma-briefing-lead"><div><span className={'forma-briefing-indicator '+priority}/><div><small>YOUR DAY, IN CONTEXT</small><h3>{headline}</h3><p>{summary}</p></div></div><div className="forma-briefing-actions"><button type="button" onClick={()=>onNavigate('Planner')}>Review planner ↗</button><button type="button" onClick={()=>onNavigate('Focus Room')}>Enter Focus Room ◉</button></div></div>
    <div className="forma-briefing-grid">
      <button type="button" className="forma-briefing-card" onClick={()=>onNavigate('Planner')}><span>01 / NEEDS ATTENTION</span><b>{overdue.length.toString().padStart(2,'0')}</b><strong>{overdue[0]?.title||'Nothing overdue'}</strong><small>{overdue[0]? 'Oldest open item · '+overdue[0].date : 'Your backlog is clear'}</small></button>
      <button type="button" className="forma-briefing-card" onClick={()=>onNavigate('Student')}><span>02 / NEXT DEADLINE</span><b>{nextAssessments.length.toString().padStart(2,'0')}</b><strong>{nextAssessments[0]?.title||'No near deadline'}</strong><small>{nextAssessments[0]?nextAssessments[0].kind+' · '+nextAssessments[0].dueDate:'No assessment due in the next seven days'}</small></button>
      <button type="button" className="forma-briefing-card" onClick={()=>onNavigate(nextBlock?.page||'Student')}><span>03 / ON YOUR TIMETABLE</span><b>{nextBlock?.time||'—'}</b><strong>{nextBlock?.title||'No scheduled block'}</strong><small>{nextBlock?.detail||'No class or study block recorded for today'}</small></button>
      <button type="button" className="forma-briefing-card" onClick={()=>onNavigate('Workroom')}><span>04 / PROJECT MOMENTUM</span><b>{activeProjects.length.toString().padStart(2,'0')}</b><strong>{projectWithoutNext?.title||activeProjects[0]?.title||'No active project'}</strong><small>{projectWithoutNext?'Needs a defined next action':activeProjects[0]?.next||'Start or activate a project when ready'}</small></button>
    </div>
  </section>
}
