type Note={id:string;title:string;body:string;updated:string;area?:string;projectId?:string;studyId?:string;space:string}
type Project={id:string;title:string;status:string}
type Study={id:string;title:string;status:string}
type Task={area:string;done:boolean}
type Goal={area:string;done:boolean}
type Props={today:string;notes:Note[];projects:Project[];study:Study[];tasks:Task[];goals:Goal[];onOpenNote:(id:string)=>void}

export default function MemoryResurfacing({today,notes,projects,study,tasks,goals,onOpenNote}:Props){
  const activeProjects=projects.filter(p=>p.status==='Active')
  const activeStudy=study.filter(s=>s.status!=='Completed')
  const activeAreas=new Set([...tasks.filter(t=>!t.done).map(t=>t.area),...goals.filter(g=>!g.done).map(g=>g.area)])
  const todayDate=new Date(today+'T12:00:00').getTime()
  const candidates=notes.map(note=>{
    const updatedAt=new Date(note.updated+'T12:00:00').getTime()
    const ageDays=Number.isFinite(updatedAt)?Math.max(0,Math.floor((todayDate-updatedAt)/86400000)):0
    const reasons:string[]=[]
    let score=0
    const project=activeProjects.find(p=>p.id===note.projectId)
    const learning=activeStudy.find(s=>s.id===note.studyId)
    if(project){reasons.push('Supports '+project.title);score+=5}
    if(learning){reasons.push('Connected to '+learning.title);score+=4}
    if(note.area&&activeAreas.has(note.area)){reasons.push('Relevant to '+note.area);score+=3}
    if(ageDays>=14&&!reasons.length){reasons.push('An older idea worth revisiting');score+=1}
    return {note,ageDays,reasons,score}
  }).filter(item=>item.ageDays>=7&&item.reasons.length>0)
    .sort((a,b)=>b.score-a.score||b.ageDays-a.ageDays)
    .slice(0,3)
  return <section className="forma-memory-resurfacing" aria-label="Resurfaced memories">
    <div className="forma-memory-head"><div><span className="ref-eyebrow">YOUR SECOND BRAIN / CONTEXTUAL MEMORY</span><h2>Worth bringing back.</h2><p>Older notes resurfaced because they connect to something active in your workspace.</p></div><span>{candidates.length.toString().padStart(2,'0')} / 03</span></div>
    {candidates.length?<div className="forma-memory-grid">{candidates.map(({note,ageDays,reasons})=><button type="button" key={note.id} className="forma-memory-card" onClick={()=>onOpenNote(note.id)}><span>{note.space.toUpperCase()} · {ageDays} DAYS AGO</span><b>{note.title||'Untitled note'}</b><p>{note.body||'A saved thought with more to explore.'}</p><small>{reasons[0]}</small><i>REOPEN NOTE ↗</i></button>)}</div>:<div className="forma-memory-empty"><span>◌</span><div><b>Your memory shelf is quiet.</b><p>As notes age and connect to active projects, learning or life areas, useful ideas will return here.</p></div></div>}
  </section>
}
