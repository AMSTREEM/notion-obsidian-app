import { useState, type ReactNode } from 'react'
import { DndContext, KeyboardSensor, PointerSensor, closestCorners, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'

type Status='Planning'|'Active'|'Paused'|'Done'
type Project={id:string;title:string;area?:string;context:string;next:string;status:Status;goalId?:string;milestones?:{id:string;title:string;done:boolean}[]}
type Goal={id:string;title:string;done:boolean}
type Props={projects:Project[];goals:Goal[];milestoneDrafts:Record<string,string>;onDraftChange:(id:string,value:string)=>void;onAddMilestone:(id:string)=>void;onToggleMilestone:(projectId:string,milestoneId:string)=>void;onRemoveMilestone:(projectId:string,milestoneId:string)=>void;onStatusChange:(projectId:string,status:Status)=>void;onOpen:(id:string)=>void;onRemove:(id:string)=>void;onMove:(id:string,status:Status)=>void}
const statuses:Status[]=['Planning','Active','Paused','Done']
function DropColumn({status,projects,children}:{status:Status;projects:Project[];children:ReactNode}){
 const {setNodeRef,isOver}=useDroppable({id:status})
 return <div ref={setNodeRef} role="group" aria-label={status+" projects"} className="ref-work-column" data-forma-drop-status={status} data-dnd-over={isOver?'true':'false'}><div className="ref-work-column-head"><span>{String(statuses.indexOf(status)+1).padStart(2,'0')} / {status.toUpperCase()}</span><b>{projects.length}</b></div>{children}{!projects.length&&<p className="ref-empty">Drop a project here, or move one with its status control.</p>}</div>
}
function ProjectCard({project,goalTitle,draft,onDraftChange,onAddMilestone,onToggleMilestone,onRemoveMilestone,onStatusChange,onOpen,onRemove}:{project:Project;goalTitle?:string;draft:string;onDraftChange:(value:string)=>void;onAddMilestone:()=>void;onToggleMilestone:(id:string)=>void;onRemoveMilestone:(id:string)=>void;onStatusChange:(status:Status)=>void;onOpen:()=>void;onRemove:()=>void}){
 const {attributes,listeners,setNodeRef,transform,isDragging}=useDraggable({id:project.id})
 const milestones=project.milestones||[],finished=milestones.filter(m=>m.done).length
 return <article ref={setNodeRef} className="ref-project-card" style={{transform:CSS.Transform.toString(transform),opacity:isDragging ? 0.55 : 1,zIndex:isDragging?3:1}}>
  <div className="ref-project-card-kicker"><span>{project.area||'UNASSIGNED AREA'} / {project.context||'PERSONAL PROJECT'}</span><button type="button" className="ref-project-drag-handle" {...attributes} {...listeners} aria-label={'Drag '+project.title+' to another project stage'} aria-describedby="project-drag-instructions" title="Drag to change stage"><GripVertical size={14}/></button></div>
  <h3>{project.title}</h3>{goalTitle&&<div className="project-goal-link">ADVANCES GOAL · {goalTitle}</div>}<button type="button" className="project-open-space" onClick={onOpen} aria-label={"Open project space for "+project.title}>OPEN PROJECT SPACE ↗</button><p>{project.next||'No next action defined yet.'}</p>
  <div className="project-progress-meta"><span>PROJECT MILESTONES</span><b>{finished}/{milestones.length}</b></div><div className="project-progress-track"><i style={{width:(milestones.length?finished/milestones.length*100:0)+'%'}}/></div>
  {milestones.length>0&&<div className="project-milestone-list">{milestones.map(m=><div className="project-milestone-item" key={m.id}><label><input type="checkbox" checked={m.done} onChange={()=>onToggleMilestone(m.id)}/><span className={m.done?'is-done':''}>{m.title}</span></label><button type="button" aria-label={'Remove milestone '+m.title} onClick={()=>onRemoveMilestone(m.id)}>×</button></div>)}</div>}
  <form className="project-milestone-add" onSubmit={e=>{e.preventDefault();onAddMilestone()}}><input value={draft} onChange={e=>onDraftChange(e.target.value)} placeholder="Add a milestone…"/><button type="submit" aria-label="Add milestone" disabled={!draft.trim()}>＋</button></form>
  <div className="ref-project-card-actions"><select aria-label={'Project status for '+project.title} value={project.status} onChange={e=>onStatusChange(e.target.value as Status)}>{statuses.map(x=><option key={x}>{x}</option>)}</select><button type="button" className="ref-remove" onClick={onRemove}>REMOVE ×</button></div>
 </article>
}
export default function ProjectBoard({projects,goals,milestoneDrafts,onDraftChange,onAddMilestone,onToggleMilestone,onStatusChange,onOpen,onRemove,onMove}:Props){
 const [announcement,setAnnouncement]=useState('')
 const sensors=useSensors(useSensor(PointerSensor,{activationConstraint:{distance:6}}),useSensor(KeyboardSensor))
 const handleDragEnd=(event:DragEndEvent)=>{const id=String(event.active.id),status=String(event.over?.id||'');if(statuses.includes(status as Status)){const project=projects.find(p=>p.id===id);onMove(id,status as Status);setAnnouncement((project?.title||'Project')+' moved to '+status)}}
 return <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}><div className="forma-sr-only" id="project-drag-instructions">Press Space to pick up a project, use arrow keys to move it between stages, Space to drop, or Escape to cancel. You can also use the status selector.</div><div className="forma-sr-only" aria-live="polite" aria-atomic="true">{announcement}</div><section className="ref-work-board">{statuses.map(status=><DropColumn key={status} status={status} projects={projects.filter(p=>p.status===status)}>{projects.filter(p=>p.status===status).map(p=><ProjectCard key={p.id} project={p} goalTitle={goals.find(g=>g.id===p.goalId)?.title} draft={milestoneDrafts[p.id]||''} onDraftChange={value=>onDraftChange(p.id,value)} onAddMilestone={()=>onAddMilestone(p.id)} onToggleMilestone={id=>onToggleMilestone(p.id,id)} onRemoveMilestone={id=>onRemoveMilestone(p.id,id)} onStatusChange={value=>onStatusChange(p.id,value)} onOpen={()=>onOpen(p.id)} onRemove={()=>onRemove(p.id)}/>)}</DropColumn>)}</section></DndContext>
}
