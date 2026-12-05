import { useEffect, useState } from 'react'
type Workout = { id:string; date:string; exercise:string; sets:number; reps:number; load:number; notes:string }
type ReferenceData = { workouts?: Workout[]; [key:string]: unknown }
const KEY = 'forma.v3.reference-systems'
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') }
function readWorkouts(): Workout[] { try { const raw = localStorage.getItem(KEY); const data = raw ? JSON.parse(raw) as ReferenceData : {}; return Array.isArray(data.workouts) ? data.workouts : [] } catch { return [] } }
export default function PhysiqueWorkspace() {
  const [workouts,setWorkouts] = useState<Workout[]>(readWorkouts)
  const [date,setDate] = useState(today())
  const [exercise,setExercise] = useState('')
  const [sets,setSets] = useState('3')
  const [reps,setReps] = useState('5')
  const [load,setLoad] = useState('')
  const [notes,setNotes] = useState('')
  useEffect(() => { const current = (()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}') as ReferenceData}catch{return {}}})(); localStorage.setItem(KEY,JSON.stringify({...current,workouts})); window.dispatchEvent(new Event('forma:local-change')) },[workouts])
  const save = (event: React.FormEvent) => { event.preventDefault(); if(!exercise.trim()) return; setWorkouts(v=>[{id:crypto.randomUUID(),date,exercise:exercise.trim(),sets:Math.max(1,Number(sets)||1),reps:Math.max(1,Number(reps)||1),load:Math.max(0,Number(load)||0),notes:notes.trim()},...v]); setExercise('');setLoad('');setNotes('') }
  const recent = workouts.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12)
  const totalWorkingSets = workouts.reduce((sum, item) => sum + item.sets, 0)
  const totalVolume = workouts.reduce((sum, item) => sum + item.sets * item.reps * item.load, 0)
  const weekStart = new Date()
  weekStart.setHours(12,0,0,0)
  weekStart.setDate(weekStart.getDate() - 6)
  const weekStartKey = weekStart.getFullYear() + '-' + String(weekStart.getMonth()+1).padStart(2,'0') + '-' + String(weekStart.getDate()).padStart(2,'0')
  const recentTrainingDays = new Set(workouts.filter(item => item.date >= weekStartKey && item.date <= today()).map(item => item.date)).size
  const heaviestRecordedLoad = workouts.reduce((best, item) => Math.max(best, item.load), 0)
  const liftRecords = Array.from(workouts.reduce((records, item) => {
    const key = item.exercise.trim().toLocaleLowerCase()
    const current = records.get(key)
    if (!current || item.load > current.load || (item.load === current.load && item.reps > current.reps)) records.set(key, item)
    return records
  }, new Map<string, Workout>()).values()).sort((a,b) => b.load-a.load || b.date.localeCompare(a.date)).slice(0,6)
  const volumeLabel = totalVolume >= 100000 ? (totalVolume / 1000).toFixed(1) + 'k' : Math.round(totalVolume).toLocaleString()
  return <div className="pillar-workspace physique-workspace">
    <header className="pillar-hero">
      <div><span className="pillar-eyebrow">02 / PHYSIQUE · STRENGTH & SIZE</span><h1>Build <em>substance.</em></h1><p>Powerlifting strength and bodybuilding development, pursued together. Train progressively, recover properly and build a body that remains capable.</p></div>
      <div className="pillar-hero-mark"><span>PHYSIQUE</span><b>02</b></div>
    </header>
    <section className="physique-overview" aria-label="Training overview">
      <div className="physique-overview-heading"><span>THE TRAINING LEDGER</span><small>Progress is built across repeated sessions.</small></div>
      <div className="physique-metric-grid">
        <article><span>TRAINING DAYS · 7D</span><strong>{recentTrainingDays}<small>/ 7</small></strong><p>Days with a recorded session</p></article>
        <article><span>WORKING SETS</span><strong>{totalWorkingSets.toLocaleString()}</strong><p>{workouts.length} exercise entries logged</p></article>
        <article><span>RECORDED VOLUME</span><strong>{volumeLabel}<small> kg</small></strong><p>Sets × reps × load, across logged work</p></article>
        <article><span>HEAVIEST RECORDED LOAD</span><strong>{heaviestRecordedLoad ? heaviestRecordedLoad.toLocaleString() : '—'}<small>{heaviestRecordedLoad ? ' kg' : ''}</small></strong><p>Highest load in the training ledger</p></article>
      </div>
    </section>
    <section className="physique-records" aria-label="Best recorded lifts">
      <div className="physique-records-heading"><div><span>PROGRESSION / PERSONAL RECORDS</span><h2>Strength, recorded.</h2><p>Best logged load for each exercise. These are training records, not estimated one-rep maxes.</p></div><small>{liftRecords.length ? 'TOP '+liftRecords.length+' EXERCISES' : 'AWAITING BASELINES'}</small></div>
      {liftRecords.length ? <div className="physique-record-list">{liftRecords.map((item,index)=><article key={item.exercise.toLocaleLowerCase()}><span>{String(index+1).padStart(2,'0')}</span><div><b>{item.exercise}</b><small>{item.sets} sets × {item.reps} reps · {item.date}</small></div><strong>{item.load ? item.load.toLocaleString()+' kg' : 'Unweighted'}</strong></article>)}</div> : <p className="physique-record-empty">Log a few sessions and your strongest recorded sets will appear here.</p>}
    </section>
    <section className="physique-principles"><div><span>STRENGTH</span><h2>Squat · Bench · Deadlift</h2><p>Build measurable strength through consistent, technically sound training.</p></div><div><span>HYPERTROPHY</span><h2>Complete development</h2><p>Train every major muscle group with enough volume, effort and recovery.</p></div><div><span>RECOVERY</span><h2>Adaptation happens here</h2><p>Sleep, nutrition, mobility and sensible fatigue management support progress.</p></div></section>
    <section className="physique-log">
      <div className="pillar-section-heading"><div><span>TRAINING LOG</span><h2>Record the work.</h2><p>Log working sets as you train. The history belongs to you and stays editable through your training records.</p></div><span className="physique-log-count">{workouts.length.toString().padStart(2,'0')} ENTRIES</span></div>
      <form className="physique-entry-form" onSubmit={save}><label>Training date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="physique-exercise">Exercise<input required value={exercise} onChange={e=>setExercise(e.target.value)} placeholder="e.g. Barbell bench press"/></label><label>Sets<input type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></label><label>Reps<input type="number" min="1" value={reps} onChange={e=>setReps(e.target.value)}/></label><label>Load (kg)<input type="number" min="0" step="0.5" value={load} onChange={e=>setLoad(e.target.value)} placeholder="0"/></label><label className="physique-notes">Notes<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Technique, variation or context"/></label><button type="submit">Save training entry <span>↗</span></button></form>
      <div className="physique-history"><div className="physique-history-head"><span>RECENT TRAINING</span><span>EXERCISE · SETS × REPS · LOAD</span></div>{recent.map(item=><article key={item.id}><time>{item.date}</time><b>{item.exercise}</b><span>{item.sets} × {item.reps}</span><strong>{item.load?item.load+' kg':'Bodyweight / unweighted'}</strong><small>{item.notes}</small></article>)}{!recent.length&&<p>No training entries yet. Your first session will establish the baseline.</p>}</div>
    </section>
  </div>
}
