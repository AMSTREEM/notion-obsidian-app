import {useState} from 'react'
import {Check,ClipboardList,History,Plus,Save} from 'lucide-react'
import type {ReviewPeriod,ReviewSnapshot} from '../lib/review-cycle'
export type ReviewRecord={id:string;period:ReviewPeriod;start:string;end:string;savedAt:string;wins:string;lessons:string;next:string;snapshot:ReviewSnapshot}
type Props={snapshot:ReviewSnapshot;period:ReviewPeriod;onPeriodChange:(period:ReviewPeriod)=>void;records:ReviewRecord[];draft:{wins:string;lessons:string;next:string};onDraftChange:(draft:{wins:string;lessons:string;next:string})=>void;onSave:(record:ReviewRecord)=>void;onCreateTask:(title:string)=>void;onCreateNote:(title:string,body:string)=>void}
const dateLabel=(value:string)=>new Date(value+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})
const money=(value:number)=>new Intl.NumberFormat(undefined,{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(value)
export default function ReviewStudio({snapshot,period,onPeriodChange,records,draft,onDraftChange,onSave,onCreateTask,onCreateNote}:Props){
 const {wins,lessons,next}=draft
 const [savedId,setSavedId]=useState(''),[expandedId,setExpandedId]=useState('')
 const save=()=>{
  if(!wins.trim()&&!lessons.trim()&&!next.trim())return
  const record:ReviewRecord={id:crypto.randomUUID(),period,start:snapshot.start,end:snapshot.end,savedAt:new Date().toISOString(),wins:wins.trim(),lessons:lessons.trim(),next:next.trim(),snapshot}
  onSave(record);setSavedId(record.id)
 }
 return <div className="review-studio">
  <section className="review-studio-overview">
   <div className="review-studio-heading"><div><span className="ref-eyebrow">THE REVIEW ROOM / LOOK BACK WITH HONESTY</span><h2>Make meaning<br/><em>from the movement.</em></h2><p>Your records show what happened. Your reflection decides what it means.</p></div><div className="review-period-switch" aria-label="Review period">{(['Week','Month','Quarter'] as ReviewPeriod[]).map(item=><button type="button" key={item} className={period===item?'active':''} onClick={()=>onPeriodChange(item)}>{item}</button>)}</div></div>
   <div className="review-period-range"><span>{dateLabel(snapshot.start)} — {dateLabel(snapshot.end)}</span><span>FACTS FIRST · NO GENERATED CLAIMS</span></div>
   <div className="review-signal-grid">
    <div><span>HABIT CHECK-INS</span><b>{snapshot.habitCheckIns}</b><small>{snapshot.activePracticeDays} distinct practice days</small></div>
    <div><span>STUDY RECORDED</span><b>{Math.floor(snapshot.studyMinutes/60)}<small>h</small> {snapshot.studyMinutes%60}<small>m</small></b><small>Completed sessions only</small></div>
    <div><span>TASKS SCHEDULED</span><b>{snapshot.scheduledTasks}</b><small>{snapshot.currentlyCompletedTasks} currently complete · {snapshot.openTasks} open</small></div>
    <div><span>ASSESSMENTS</span><b>{snapshot.assessmentsCompleted}<small> / {snapshot.assessmentsDue}</small></b><small>Marked complete</small></div>
   </div>
   <div className="review-evidence"><div className="review-evidence-title"><span>WHAT THE RECORDS SAY</span><span>{snapshot.observations.length.toString().padStart(2,'0')} SIGNALS</span></div>{snapshot.observations.map((item,index)=><p key={index}><i>{String(index+1).padStart(2,'0')}</i>{item}</p>)}</div>
   <div className="review-context-line"><span>{snapshot.activeProjects} active projects · {snapshot.completedProjects} completed</span><span>{snapshot.goalsReached} goals reached · {snapshot.goalsInProgress} still in progress</span><span>Net flow {money(snapshot.netFlow)}</span></div>
  </section>
  <section className="review-reflection">
   <div className="review-reflection-title"><div><span className="ref-eyebrow">YOUR PRIVATE INTERPRETATION</span><h2>Turn activity into direction.</h2><p>Skip anything that does not feel useful. There is no perfect review.</p></div><span className="review-autosave-note">DRAFT AUTOSAVED</span></div>
   <div className="review-prompts">
    <label><span><i>01</i> What deserves to be remembered?</span><textarea value={wins} onChange={event=>onDraftChange({...draft,wins:event.target.value})} placeholder="A win, a moment of clarity, something you handled well…"/></label>
    <label><span><i>02</i> What did this period teach you?</span><textarea value={lessons} onChange={event=>onDraftChange({...draft,lessons:event.target.value})} placeholder="A pattern you noticed. Something you would approach differently…"/></label>
    <label><span><i>03</i> What is the next meaningful move?</span><textarea value={next} onChange={event=>onDraftChange({...draft,next:event.target.value})} placeholder="One commitment worth carrying into the next period…"/></label>
   </div>
   <div className="review-save-row"><button type="button" className="ref-action-button" onClick={save} disabled={!wins.trim()&&!lessons.trim()&&!next.trim()}><Save size={15}/> SAVE THIS REVIEW</button>{savedId&&<span><Check size={14}/> Review saved</span>}{next.trim()&&<button type="button" className="review-carry-forward" onClick={()=>onCreateTask(next.trim())}><Plus size={14}/> Carry next move into Planner</button>}{lessons.trim()&&<button type="button" className="review-carry-forward" onClick={()=>onCreateNote('Review lesson · '+dateLabel(snapshot.end),lessons.trim())}><Plus size={14}/> Keep lesson in Second Brain</button>}</div>
  </section>
  <section className="review-history">
   <div className="review-reflection-title"><div><span className="ref-eyebrow">YOUR PERSONAL RECORD</span><h2>Past reflections.</h2></div><span>{records.length.toString().padStart(2,'0')} SAVED</span></div>
   {records.length?records.slice(0,8).map(record=><article key={record.id}><div className="review-history-date"><b>{record.period}</b><span>{dateLabel(record.start)} — {dateLabel(record.end)}</span></div><div className="review-history-copy"><p>{record.wins||record.lessons||record.next||'Reflection saved.'}</p><small>{record.snapshot.habitCheckIns} habit check-ins · {Math.floor(record.snapshot.studyMinutes/60)}h study recorded</small><button type="button" className="review-history-open" aria-expanded={expandedId===record.id} onClick={()=>setExpandedId(value=>value===record.id?'':record.id)}>{expandedId===record.id?'CLOSE REFLECTION':'READ FULL REFLECTION'}</button>{expandedId===record.id&&<div className="review-history-detail">{record.wins&&<section><b>WHAT MATTERED</b><p>{record.wins}</p></section>}{record.lessons&&<section><b>WHAT I LEARNED</b><p>{record.lessons}</p></section>}{record.next&&<section><b>WHAT CAME NEXT</b><p>{record.next}</p></section>}</div>}</div><History size={16}/></article>):<div className="review-history-empty"><ClipboardList size={20}/><span>Your reviews will build a record of decisions, lessons and progress over time.</span></div>}
  </section>
 </div>
}
