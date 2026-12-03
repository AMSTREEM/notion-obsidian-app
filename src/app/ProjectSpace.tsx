import { useEffect, useState } from 'react'

type Project={id:string;title:string;area?:string;context:string;next:string;status:'Planning'|'Active'|'Paused'|'Done';milestones?:{id:string;title:string;done:boolean}[]}
type Note={id:string;title:string;body:string;updated:string;space:string}
type Props={areas:string[];active:boolean;project:Project|null;notes:Note[];onClose:()=>void;onUpdate:(patch:Partial<Project>)=>void;onToggleMilestone:(id:string)=>void;onAddMilestone:(title:string)=>void;onAddNote:(title:string,body:string)=>void;onOpenNote:(id:string)=>void}

export default function ProjectSpace({areas,active,project,notes,onClose,onUpdate,onToggleMilestone,onAddMilestone,onAddNote,onOpenNote}:Props){
  const [nextAction,setNextAction]=useState(project?.next||'')
  const [milestoneDraft,setMilestoneDraft]=useState('')
  const [noteTitle,setNoteTitle]=useState('')
  const [noteBody,setNoteBody]=useState('')
  useEffect(()=>{setNextAction(project?.next||'')},[project?.id,project?.next])
  if(!active||!project)return null
  const milestones=project.milestones||[]
  const complete=milestones.filter(item=>item.done).length
  const submitMilestone=(event:React.FormEvent)=>{event.preventDefault();if(milestoneDraft.trim()){onAddMilestone(milestoneDraft.trim());setMilestoneDraft('')}}
  const submitNote=(event:React.FormEvent)=>{event.preventDefault();if(noteTitle.trim()||noteBody.trim()){onAddNote(noteTitle.trim()||'Untitled project note',noteBody.trim());setNoteTitle('');setNoteBody('')}}
  return <div className="forma-project-space-overlay" role="dialog" aria-modal="true" aria-label={project.title+' project space'} onClick={event=>{if(event.target===event.currentTarget)onClose()}} onKeyDown={event=>{if(event.key==='Escape'){onClose();return}if(event.key==='Tab'){const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled])'));const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}}}>
    <section className="forma-project-space">
      <header className="forma-project-space-top"><div><span>FORMA / PROJECT STUDIO</span><small>PRIVATE PROJECT SPACE</small></div><button type="button" onClick={onClose} aria-label="Close project space">×</button></header>
      <main className="forma-project-space-body">
        <div className="forma-project-space-kicker">PROJECT / {project.status.toUpperCase()}</div>
        <div className="forma-project-space-title"><div><h1>{project.title}</h1><p>{project.context||'Personal initiative · Give this work a clear context.'}</p><label className="forma-project-area"><span>LIFE AREA</span><select aria-label="Project life area" value={project.area||''} onChange={event=>onUpdate({area:event.target.value||undefined})}><option value="">Unassigned</option>{areas.map(area=><option key={area}>{area}</option>)}</select></label></div><select aria-label="Project status" value={project.status} onChange={event=>onUpdate({status:event.target.value as Project['status']})}><option>Planning</option><option>Active</option><option>Paused</option><option>Done</option></select></div>
        <div className="forma-project-space-stats"><div><b>{milestones.length.toString().padStart(2,'0')}</b><span>MILESTONES</span></div><div><b>{complete.toString().padStart(2,'0')}</b><span>COMPLETED</span></div><div><b>{notes.length.toString().padStart(2,'0')}</b><span>LINKED NOTES</span></div><div><b>{milestones.length?Math.round(complete/milestones.length*100):0}%</b><span>PROJECT MOMENTUM</span></div></div>
        <section className="forma-project-next"><div><span>THE NEXT ACTION</span><p>Keep the project moving by making its next step explicit.</p></div><form onSubmit={event=>{event.preventDefault();onUpdate({next:nextAction.trim()})}}><input autoFocus value={nextAction} onChange={event=>setNextAction(event.target.value)} placeholder="What is the next concrete action?"/><button type="submit">SAVE NEXT ACTION ↗</button></form></section>
        <div className="forma-project-space-grid">
          <section className="forma-project-panel"><div className="forma-project-panel-head"><div><span>01 / DELIVERY</span><h2>Milestones</h2></div><b>{complete}/{milestones.length}</b></div><div className="forma-project-milestones">{milestones.map((item,index)=><label key={item.id} className={item.done?'is-done':''}><input type="checkbox" checked={item.done} onChange={()=>onToggleMilestone(item.id)}/><span>{String(index+1).padStart(2,'0')}</span><b>{item.title}</b><i>{item.done?'DONE':'OPEN'}</i></label>)}{!milestones.length&&<p className="forma-project-empty">Give the project a few meaningful checkpoints.</p>}</div><form className="forma-project-add-milestone" onSubmit={submitMilestone}><input value={milestoneDraft} onChange={event=>setMilestoneDraft(event.target.value)} placeholder="Add a milestone…"/><button type="submit" disabled={!milestoneDraft.trim()}>＋</button></form></section>
          <section className="forma-project-panel"><div className="forma-project-panel-head"><div><span>02 / KNOWLEDGE</span><h2>Project notes</h2></div><b>{notes.length.toString().padStart(2,'0')}</b></div><div className="forma-project-notes">{notes.slice(0,6).map(note=><button type="button" key={note.id} onClick={()=>onOpenNote(note.id)}><span>{note.updated}</span><b>{note.title||'Untitled note'}</b><small>{note.body||'Open this note to add more context.'}</small></button>)}{!notes.length&&<p className="forma-project-empty">Notes you link to this project will gather here, connected to your wider knowledge graph.</p>}</div><form className="forma-project-note-form" onSubmit={submitNote}><input value={noteTitle} onChange={event=>setNoteTitle(event.target.value)} placeholder="Note title"/><textarea value={noteBody} onChange={event=>setNoteBody(event.target.value)} placeholder="Capture a decision, idea or useful context…"/><button type="submit" disabled={!noteTitle.trim()&&!noteBody.trim()}>ADD PROJECT NOTE ＋</button></form></section>
        </div>
      </main>
      <footer className="forma-project-space-footer"><span>ONE PROJECT · ONE CLEAR NEXT STEP</span><span>YOUR WORK STAYS CONNECTED</span></footer>
    </section>
  </div>
}
