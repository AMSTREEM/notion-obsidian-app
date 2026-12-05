import { useEffect, useState } from 'react'
type Workout = { id:string; date:string; exercise:string; sets:number; reps:number; load:number; notes:string }
type RecoveryLog = { id:string; date:string; sleepHours:number; energy:number; soreness:number; notes:string }
type NutritionLog = { id:string; date:string; meal:string; protein:number; notes:string }
type ReferenceData = { workouts?: Workout[]; recovery?: RecoveryLog[]; nutrition?: NutritionLog[]; [key:string]: unknown }
const KEY = 'forma.v3.reference-systems'
const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') }
function readReferenceList<T>(field:'workouts'|'recovery'|'nutrition'): T[] { try { const raw = localStorage.getItem(KEY); const data = raw ? JSON.parse(raw) as ReferenceData : {}; const value = data[field]; return Array.isArray(value) ? value as T[] : [] } catch { return [] } }
export default function PhysiqueWorkspace() {
  const [workouts,setWorkouts] = useState<Workout[]>(()=>readReferenceList<Workout>('workouts'))
  const [recovery,setRecovery] = useState<RecoveryLog[]>(()=>readReferenceList<RecoveryLog>('recovery'))
  const [nutrition,setNutrition] = useState<NutritionLog[]>(()=>readReferenceList<NutritionLog>('nutrition'))
  const [date,setDate] = useState(today())
  const [exercise,setExercise] = useState('')
  const [sets,setSets] = useState('3')
  const [reps,setReps] = useState('5')
  const [load,setLoad] = useState('')
  const [notes,setNotes] = useState('')
  const [recoveryDate,setRecoveryDate] = useState(today())
  const [sleepHours,setSleepHours] = useState('8')
  const [energy,setEnergy] = useState('3')
  const [soreness,setSoreness] = useState('3')
  const [recoveryNotes,setRecoveryNotes] = useState('')
  const [nutritionDate,setNutritionDate] = useState(today())
  const [meal,setMeal] = useState('')
  const [protein,setProtein] = useState('')
  const [nutritionNotes,setNutritionNotes] = useState('')
  useEffect(() => { const current = (()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}') as ReferenceData}catch{return {}}})(); localStorage.setItem(KEY,JSON.stringify({...current,workouts,recovery,nutrition})); window.dispatchEvent(new Event('forma:local-change')) },[workouts,recovery,nutrition])
  const save = (event: React.FormEvent) => { event.preventDefault(); if(!exercise.trim()) return; setWorkouts(v=>[{id:crypto.randomUUID(),date,exercise:exercise.trim(),sets:Math.max(1,Number(sets)||1),reps:Math.max(1,Number(reps)||1),load:Math.max(0,Number(load)||0),notes:notes.trim()},...v]); setExercise('');setLoad('');setNotes('') }
  const saveRecovery = (event:React.FormEvent) => {
    event.preventDefault()
    setRecovery(v=>[{id:crypto.randomUUID(),date:recoveryDate,sleepHours:Math.max(0,Math.min(24,Number(sleepHours)||0)),energy:Math.max(1,Math.min(5,Number(energy)||3)),soreness:Math.max(1,Math.min(5,Number(soreness)||3)),notes:recoveryNotes.trim()},...v])
    setRecoveryNotes('')
  }
  const saveNutrition = (event:React.FormEvent) => {
    event.preventDefault()
    if(!meal.trim()) return
    setNutrition(v=>[{id:crypto.randomUUID(),date:nutritionDate,meal:meal.trim(),protein:Math.max(0,Number(protein)||0),notes:nutritionNotes.trim()},...v])
    setMeal('');setProtein('');setNutritionNotes('')
  }
  const recentRecovery = recovery.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5)
  const recentNutrition = nutrition.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5)
  const proteinToday = nutrition.filter(item=>item.date===today()).reduce((sum,item)=>sum+item.protein,0)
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
  const weeklyVolume = Array.from({length:8},(_,index)=>{
    const end=new Date();end.setHours(12,0,0,0);end.setDate(end.getDate()-(7-index)*7)
    const start=new Date(end);start.setDate(start.getDate()-6)
    const key=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
    const from=key(start),to=key(end)
    const value=workouts.filter(item=>item.date>=from&&item.date<=to).reduce((sum,item)=>sum+item.sets*item.reps*item.load,0)
    return {label:start.toLocaleDateString(undefined,{month:'short',day:'numeric'}),value}
  })
  const maxWeeklyVolume=Math.max(1,...weeklyVolume.map(item=>item.value))
  const hasWeeklyVolume=weeklyVolume.some(item=>item.value>0)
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
    <section className="physique-volume-field" aria-label="Eight week recorded training volume">
      <div className="physique-volume-heading"><div><span>TRAINING MOMENTUM / 08 WEEKS</span><h2>The work, over time.</h2><p>Weekly recorded volume · sets × reps × load. Empty weeks mean no entries were logged, not necessarily no training.</p></div><strong>{Math.round(weeklyVolume.reduce((sum,item)=>sum+item.value,0)).toLocaleString()} <small>kg / 8 WEEKS</small></strong></div>
      <div className="physique-volume-chart" role="img" aria-label={'Weekly recorded training volume: '+weeklyVolume.map(item=>item.label+' '+Math.round(item.value)+' kilograms').join(', ')}>
        {weeklyVolume.map((item,index)=><div className="physique-volume-column" key={item.label}><div className="physique-volume-bar-track"><div className="physique-volume-bar" style={{height:(item.value/maxWeeklyVolume*100)+'%'}} title={Math.round(item.value).toLocaleString()+' kg'} /></div><b>{item.value?Math.round(item.value).toLocaleString():'—'}</b><small>{item.label}</small></div>)}
      </div>
      {!hasWeeklyVolume&&<p className="physique-volume-empty">Your weekly trend will take shape as you log training sessions.</p>}
    </section>
    <section className="physique-records" aria-label="Best recorded lifts">
      <div className="physique-records-heading"><div><span>PROGRESSION / PERSONAL RECORDS</span><h2>Strength, recorded.</h2><p>Best logged load for each exercise. These are training records, not estimated one-rep maxes.</p></div><small>{liftRecords.length ? 'TOP '+liftRecords.length+' EXERCISES' : 'AWAITING BASELINES'}</small></div>
      {liftRecords.length ? <div className="physique-record-list">{liftRecords.map((item,index)=><article key={item.exercise.toLocaleLowerCase()}><span>{String(index+1).padStart(2,'0')}</span><div><b>{item.exercise}</b><small>{item.sets} sets × {item.reps} reps · {item.date}</small></div><strong>{item.load ? item.load.toLocaleString()+' kg' : 'Unweighted'}</strong></article>)}</div> : <p className="physique-record-empty">Log a few sessions and your strongest recorded sets will appear here.</p>}
    </section>
    <section className="physique-principles"><div><span>STRENGTH</span><h2>Squat · Bench · Deadlift</h2><p>Build measurable strength through consistent, technically sound training.</p></div><div><span>HYPERTROPHY</span><h2>Complete development</h2><p>Train every major muscle group with enough volume, effort and recovery.</p></div><div><span>RECOVERY</span><h2>Adaptation happens here</h2><p>Sleep, nutrition, mobility and sensible fatigue management support progress.</p></div></section>
    <section className="physique-recovery" aria-label="Recovery and nutrition">
      <div className="physique-records-heading"><div><span>RECOVERY & FUEL / SUPPORT THE WORK</span><h2>Build. Recover. Repeat.</h2><p>Notice how you are recovering and keep a simple record of meals. No forced calorie targets or rigid daily rules.</p></div></div>
      <div className="physique-wellness-grid">
        <article className="physique-wellness-panel">
          <div><span>01 / RECOVERY CHECK-IN</span><h3>How are you feeling?</h3><p>Use the check-in as information, not a score.</p></div>
          <form onSubmit={saveRecovery}>
            <label>Check-in date<input type="date" value={recoveryDate} onChange={e=>setRecoveryDate(e.target.value)}/></label>
            <label>Sleep (hours)<input type="number" min="0" max="24" step="0.5" value={sleepHours} onChange={e=>setSleepHours(e.target.value)}/></label>
            <label>Energy<select value={energy} onChange={e=>setEnergy(e.target.value)}><option value="1">1 · Very low</option><option value="2">2 · Low</option><option value="3">3 · Steady</option><option value="4">4 · Good</option><option value="5">5 · High</option></select></label>
            <label>Soreness<select value={soreness} onChange={e=>setSoreness(e.target.value)}><option value="1">1 · None</option><option value="2">2 · Mild</option><option value="3">3 · Moderate</option><option value="4">4 · High</option><option value="5">5 · Very high</option></select></label>
            <label className="physique-wellness-notes">Notes<input value={recoveryNotes} onChange={e=>setRecoveryNotes(e.target.value)} placeholder="Sleep quality, stress, aches or context"/></label>
            <button type="submit">Save recovery check-in ↗</button>
          </form>
          <div className="physique-wellness-history"><b>RECENT CHECK-INS</b>{recentRecovery.map(item=><article key={item.id}><time>{item.date}</time><span>{item.sleepHours}h sleep · Energy {item.energy}/5 · Soreness {item.soreness}/5</span>{item.notes&&<small>{item.notes}</small>}</article>)}{!recentRecovery.length&&<p>Your check-ins will build a useful recovery picture over time.</p>}</div>
        </article>
        <article className="physique-wellness-panel">
          <div><span>02 / NUTRITION JOURNAL</span><h3>Keep nourishment visible.</h3><p>Record meals and approximate protein when useful. These are notes, not dietary rules.</p></div>
          <div className="physique-protein-today"><strong>{Math.round(proteinToday)}<small> g</small></strong><span>PROTEIN LOGGED TODAY</span></div>
          <form onSubmit={saveNutrition}>
            <label>Meal date<input type="date" value={nutritionDate} onChange={e=>setNutritionDate(e.target.value)}/></label>
            <label>Meal or food<input required value={meal} onChange={e=>setMeal(e.target.value)} placeholder="e.g. Rice, beans and eggs"/></label>
            <label>Protein (approx. grams)<input type="number" min="0" step="1" value={protein} onChange={e=>setProtein(e.target.value)} placeholder="Optional estimate"/></label>
            <label className="physique-wellness-notes">Notes<input value={nutritionNotes} onChange={e=>setNutritionNotes(e.target.value)} placeholder="Portion, appetite or context"/></label>
            <button type="submit">Save meal ↗</button>
          </form>
          <div className="physique-wellness-history"><b>RECENT MEALS</b>{recentNutrition.map(item=><article key={item.id}><time>{item.date}</time><span>{item.meal} · {item.protein}g protein</span>{item.notes&&<small>{item.notes}</small>}</article>)}{!recentNutrition.length&&<p>Your meal notes will appear here.</p>}</div>
        </article>
      </div>
    </section>
    <section className="physique-log">
      <div className="pillar-section-heading"><div><span>TRAINING LOG</span><h2>Record the work.</h2><p>Log working sets as you train. The history belongs to you and stays editable through your training records.</p></div><span className="physique-log-count">{workouts.length.toString().padStart(2,'0')} ENTRIES</span></div>
      <form className="physique-entry-form" onSubmit={save}><label>Training date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="physique-exercise">Exercise<input required value={exercise} onChange={e=>setExercise(e.target.value)} placeholder="e.g. Barbell bench press"/></label><label>Sets<input type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></label><label>Reps<input type="number" min="1" value={reps} onChange={e=>setReps(e.target.value)}/></label><label>Load (kg)<input type="number" min="0" step="0.5" value={load} onChange={e=>setLoad(e.target.value)} placeholder="0"/></label><label className="physique-notes">Notes<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Technique, variation or context"/></label><button type="submit">Save training entry <span>↗</span></button></form>
      <div className="physique-history"><div className="physique-history-head"><span>RECENT TRAINING</span><span>EXERCISE · SETS × REPS · LOAD</span></div>{recent.map(item=><article key={item.id}><time>{item.date}</time><b>{item.exercise}</b><span>{item.sets} × {item.reps}</span><strong>{item.load?item.load+' kg':'Bodyweight / unweighted'}</strong><small>{item.notes}</small></article>)}{!recent.length&&<p>No training entries yet. Your first session will establish the baseline.</p>}</div>
    </section>
  </div>
}
