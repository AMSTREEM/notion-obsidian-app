import { useState, type FormEvent } from 'react'
import { Check, Plus, X } from 'lucide-react'

type Milestone={id:string;title:string;done:boolean}
type Goal={id:string;milestones?:Milestone[]}
type Props={goal:Goal;onChange:(milestones:Milestone[])=>void}

export default function GoalMilestones({goal,onChange}:Props){
 const [draft,setDraft]=useState('')
 const milestones=goal.milestones||[]
 const add=(event:FormEvent)=>{
  event.preventDefault()
  const title=draft.trim()
  if(!title)return
  onChange([...milestones,{id:crypto.randomUUID(),title,done:false}])
  setDraft('')
 }
 return <div className="kn-goal-milestones">
  <div className="kn-goal-milestones-head"><span>GOAL MILESTONES</span><small>{milestones.filter(item=>item.done).length}/{milestones.length} complete</small></div>
  {milestones.map(item=><div className="kn-goal-milestone" key={item.id}>
   <button type="button" className={item.done?'is-done':''} aria-label={(item.done?'Reopen ':'Complete ')+item.title} aria-pressed={item.done} onClick={()=>onChange(milestones.map(value=>value.id===item.id?{...value,done:!value.done}:value))}>{item.done?<Check size={12}/>:null}</button>
   <span className={item.done?'is-done':''}>{item.title}</span>
   <button type="button" className="remove" aria-label={'Remove milestone '+item.title} onClick={()=>onChange(milestones.filter(value=>value.id!==item.id))}><X size={12}/></button>
  </div>)}
  <form onSubmit={add}><input aria-label="New goal milestone" value={draft} onChange={event=>setDraft(event.target.value)} placeholder="Add a measurable step…"/><button type="submit" disabled={!draft.trim()} aria-label="Add goal milestone"><Plus size={14}/></button></form>
 </div>
}
