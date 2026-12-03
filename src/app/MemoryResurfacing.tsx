import { selectResurfacedMemories, type MemoryNote, type MemoryProject, type MemoryStudy, type MemoryTask, type MemoryGoal } from '../lib/memory-resurfacing'
type Props={today:string;notes:MemoryNote[];projects:MemoryProject[];study:MemoryStudy[];tasks:MemoryTask[];goals:MemoryGoal[];onOpenNote:(id:string)=>void}

export default function MemoryResurfacing({today,notes,projects,study,tasks,goals,onOpenNote}:Props){
  const candidates=selectResurfacedMemories(today,notes,projects,study,tasks,goals)
  return <section className="forma-memory-resurfacing" aria-label="Resurfaced memories">
    <div className="forma-memory-head"><div><span className="ref-eyebrow">YOUR SECOND BRAIN / CONTEXTUAL MEMORY</span><h2>Worth bringing back.</h2><p>Older notes resurfaced because they connect to something active in your workspace.</p></div><span>{candidates.length.toString().padStart(2,'0')} / 03</span></div>
    {candidates.length?<div className="forma-memory-grid">{candidates.map(({note,ageDays,reasons})=><button type="button" key={note.id} className="forma-memory-card" onClick={()=>onOpenNote(note.id)}><span>{note.space.toUpperCase()} · {ageDays} DAYS AGO</span><b>{note.title||'Untitled note'}</b><p>{note.body||'A saved thought with more to explore.'}</p><small>{reasons[0]}</small><i>REOPEN NOTE ↗</i></button>)}</div>:<div className="forma-memory-empty"><span>◌</span><div><b>Your memory shelf is quiet.</b><p>As notes age and connect to active projects, learning or life areas, useful ideas will return here.</p></div></div>}
  </section>
}
