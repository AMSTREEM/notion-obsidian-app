import { useEffect, useMemo, useState } from 'react'

type Entry = { id: string; title: string; detail: string; area: string; done: boolean; date: string }
type Note = { id: string; title: string; body: string; tag: string; date: string }
type Review = { continue: string; change: string; next: string }
const seed: Entry[] = [
  { id:'e1', title:'Read 20 pages', detail:'Deepen the ideas you are carrying.', area:'Mind', done:false, date:'Today' },
  { id:'e2', title:'Build the first FORMA prototype', detail:'Turn one clear idea into something usable.', area:'Work', done:false, date:'Today' },
  { id:'e3', title:'Strength session', detail:'Train with patience and intention.', area:'Body', done:true, date:'Today' },
]
const areas = [{name:'Mind',sub:'Learning & ideas',n:'01'},{name:'Body',sub:'Health & energy',n:'02'},{name:'Work',sub:'Craft & enterprise',n:'03'},{name:'Money',sub:'Financial wellbeing',n:'04'},{name:'People',sub:'Relationships',n:'05'},{name:'Direction',sub:'Values & inner life',n:'06'}]
const initialNotes: Note[] = [{id:'n1',title:'A note on becoming',body:'Growth is not a performance. It is the quiet accumulation of choices that begin to agree with the person you want to become.',tag:'Reflection',date:'DEC 02'}]
const emptyReview: Review = { continue: '', change: '', next: '' }
const today = new Intl.DateTimeFormat('en', { weekday:'long', month:'long', day:'numeric' }).format(new Date())
const read = <T,>(key:string, fallback:T):T => { try { const raw=localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback } catch { return fallback } }

function migrateLegacyEntries(): Entry[] {
  const legacy = read<unknown>('forma.tasks', [])
  if (!Array.isArray(legacy)) return seed
  const migrated = legacy.flatMap((item): Entry[] => {
    if (!item || typeof item !== 'object') return []
    const task = item as Record<string, unknown>
    if (typeof task.title !== 'string' || !task.title.trim()) return []
    const rawArea = typeof task.area === 'string' ? task.area.toLowerCase() : ''
    const area = rawArea.includes('learn') || rawArea.includes('study') ? 'Mind'
      : rawArea.includes('health') || rawArea.includes('body') ? 'Body'
      : rawArea.includes('work') || rawArea.includes('project') ? 'Work'
      : rawArea.includes('money') || rawArea.includes('finance') ? 'Money'
      : rawArea.includes('people') || rawArea.includes('relationship') ? 'People' : 'Direction'
    return [{
      id: typeof task.id === 'string' ? task.id : crypto.randomUUID(),
      title: task.title,
      detail: typeof task.priority === 'string' ? task.priority + ' priority' : 'Carried over from your previous workspace',
      area,
      done: task.done === true,
      date: typeof task.dueDate === 'string' ? task.dueDate : 'Today'
    }]
  })
  return migrated.length ? migrated : seed
}
function migrateLegacyNotes(): Note[] {
  const legacy = read<unknown>('forma.notes', [])
  if (!Array.isArray(legacy)) return initialNotes
  const migrated = legacy.flatMap((item): Note[] => {
    if (!item || typeof item !== 'object') return []
    const note = item as Record<string, unknown>
    if (typeof note.text !== 'string' || !note.text.trim()) return []
    return [{
      id: typeof note.id === 'string' ? note.id : crypto.randomUUID(),
      title: note.text.trim().split(/\\s+/).slice(0, 7).join(' '),
      body: note.text,
      tag: 'Carried over',
      date: typeof note.createdAt === 'string' ? new Date(note.createdAt).toLocaleDateString('en', {month:'short',day:'2-digit'}).toUpperCase() : 'SAVED'
    }]
  })
  return migrated.length ? migrated : initialNotes
}

type AppProps = { accountEmail: string; syncState: 'saved'|'saving'|'offline'|'error'|'conflict'; hasConflict: boolean; onReloadCloud: () => void; onDownloadLocalCopy: () => void; onSignOut: () => void }

export default function App({ accountEmail, syncState, hasConflict, onReloadCloud, onDownloadLocalCopy, onSignOut }: AppProps) {
  const [page,setPage]=useState('Today')
  const [entries,setEntries]=useState<Entry[]>(()=>read('forma.v2.entries',migrateLegacyEntries()))
  const [notes,setNotes]=useState<Note[]>(()=>read('forma.v2.notes',migrateLegacyNotes()))
  const [review,setReview]=useState<Review>(()=>read('forma.v2.review',emptyReview))
  const [capture,setCapture]=useState('')
  const [noteTitle,setNoteTitle]=useState('')
  const [noteBody,setNoteBody]=useState('')
  const [filter,setFilter]=useState('All')
  useEffect(()=>{localStorage.setItem('forma.v2.entries',JSON.stringify(entries));window.dispatchEvent(new Event('forma:local-change'))},[entries])
  useEffect(()=>{localStorage.setItem('forma.v2.notes',JSON.stringify(notes));window.dispatchEvent(new Event('forma:local-change'))},[notes])
  useEffect(()=>{localStorage.setItem('forma.v2.review',JSON.stringify(review));window.dispatchEvent(new Event('forma:local-change'))},[review])
  const completed=entries.filter(x=>x.done).length
  const progress=entries.length?Math.round(completed/entries.length*100):0
  const visible=useMemo(()=>entries.filter(x=>filter==='All'||x.area===filter),[entries,filter])
  const addEntry=()=>{const title=capture.trim();if(!title)return;setEntries(v=>[{id:crypto.randomUUID(),title,detail:'Captured just now',area:'Direction',done:false,date:'Today'},...v]);setCapture('')}
  const nav=['Today','Life','Notebook','Learning','Workroom','Review']
  return <div className="forma-shell">
    <header className="masthead"><button className="wordmark" onClick={()=>setPage('Today')} aria-label="FORMA home">FORMA<span>®</span></button><div className="mast-meta"><span>AN OPERATING SYSTEM FOR BECOMING</span><span className="live-dot">● PRIVATE SPACE</span></div><div className="account-tools"><span className="sync-indicator">{syncState.toUpperCase()}</span><button className="capture-trigger" onClick={()=>document.getElementById('quick-capture')?.focus()}>＋ <span>Capture</span></button><button className="account-exit" title={accountEmail} onClick={onSignOut}>↗</button></div></header>{hasConflict&&<div className="conflict-strip">A newer cloud version exists. <button onClick={onDownloadLocalCopy}>SAVE LOCAL COPY</button><button onClick={onReloadCloud}>LOAD CLOUD VERSION</button></div>}
    <nav className="top-nav" aria-label="Main navigation">{nav.map((item,i)=><button key={item} className={page===item?'nav-active':''} onClick={()=>setPage(item)}><small>0{i+1}</small>{item}</button>)}</nav>
    <main>
      {page==='Today'&&<><section className="opening"><div className="eyebrow">{today.toUpperCase()} <i> / </i> YOUR DAILY EDITION</div><h1>Make room<br/><em>to become.</em></h1><div className="opening-aside"><span className="aside-index">01 — THE PRESENT</span><p>A considered place for the things you are building, learning, practising and becoming.</p><button onClick={()=>setPage('Review')}>A moment to reflect ↗</button></div></section>
        <section className="today-grid"><div className="section-heading"><span>THE DAY, IN VIEW</span><span>ISSUE Nº 001</span></div><div className="day-feature"><div className="day-feature-main"><div className="eyebrow">YOUR ATTENTION, TODAY</div><h2>{completed===entries.length?'A day well considered.':'Choose what deserves your attention.'}</h2><p>Progress is not a number. It is the evidence left by what you choose to do.</p><div className="progress-line"><span style={{width:progress+'%'}}/></div><div className="progress-caption"><span>{completed} OF {entries.length} COMMITMENTS COMPLETE</span><span>{progress}%</span></div></div><div className="day-feature-side"><span className="large-number">{String(completed).padStart(2,'0')}<sup>/{String(entries.length).padStart(2,'0')}</sup></span><span className="side-label">KEPT PROMISES</span><span className="side-note">A small record of follow-through.</span></div></div>
        <div className="workline"><div className="section-heading"><span>THE SHORT LIST</span><button onClick={()=>setPage('Life')}>OPEN ALL COMMITMENTS ↗</button></div><div className="filter-row">{['All','Mind','Body','Work','Money','People','Direction'].map(x=><button className={filter===x?'filter-active':''} key={x} onClick={()=>setFilter(x)}>{x}</button>)}</div><div className="commitments">{visible.map((e,i)=><div className={'commitment '+(e.done?'is-done':'')} key={e.id}><button className="checkmark" aria-label={e.done?'Mark incomplete':'Mark complete'} onClick={()=>setEntries(v=>v.map(x=>x.id===e.id?{...x,done:!x.done}:x))}>{e.done?'✓':''}</button><span className="commit-index">{String(i+1).padStart(2,'0')}</span><div className="commit-copy"><strong>{e.title}</strong><small>{e.detail}</small></div><span className="commit-area">{e.area}</span><span className="commit-arrow">↗</span></div>)}</div><div className="inline-capture"><span>＋</span><input id="quick-capture" value={capture} onChange={e=>setCapture(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addEntry()} placeholder="Add a commitment to the day…" /><button onClick={addEntry}>ADD TO LIST ↗</button></div></div></section>
        <section className="dimensions"><div className="section-heading"><span>SIX DIMENSIONS, ONE LIFE</span><span>AN OPEN FRAMEWORK</span></div><div className="dimension-grid">{areas.map(a=><button className="dimension" key={a.name} onClick={()=>{setFilter(a.name);setPage('Life')}}><span className="dimension-no">{a.n}</span><strong>{a.name}</strong><small>{a.sub}</small><span className="dimension-link">↗</span></button>)}</div></section>
      </>}
      {page==='Life'&&<section className="subpage"><div className="eyebrow">THE WHOLE PICTURE / 02</div><h1>Life, in<br/><em>six dimensions.</em></h1><p className="sub-intro">A flexible map of the areas that make a life. Not a scorecard. A place to notice what is receiving attention — and what is not.</p><div className="dimension-list">{areas.map(a=><article key={a.name}><span>{a.n}</span><div><h2>{a.name}</h2><p>{a.sub}</p></div><button onClick={()=>{setFilter(a.name);setPage('Today')}}>VIEW COMMITMENTS ↗</button></article>)}</div></section>}
      {page==='Notebook'&&<section className="subpage"><div className="eyebrow">THE NOTEBOOK / 03</div><h1>Keep what<br/><em>matters.</em></h1><p className="sub-intro">Ideas, observations and fragments worth returning to. Your second brain begins with paying attention.</p><div className="note-composer"><input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="A title for this thought"/><textarea value={noteBody} onChange={e=>setNoteBody(e.target.value)} placeholder="Write without organising it yet…"/><button onClick={()=>{if(noteTitle.trim()||noteBody.trim()){setNotes(v=>[{id:crypto.randomUUID(),title:noteTitle||'Untitled thought',body:noteBody,tag:'Unsorted',date:'JUST NOW'},...v]);setNoteTitle('');setNoteBody('')}}}>SAVE TO NOTEBOOK ↗</button></div><div className="notes-grid">{notes.map(n=><article className="note-card" key={n.id}><div className="eyebrow">{n.tag} <i> / </i> {n.date}</div><h2>{n.title}</h2><p>{n.body}</p></article>)}</div></section>}
      {page==='Learning'&&<section className="subpage"><div className="eyebrow">THE LEARNING ROOM / 04</div><h1>Study with<br/><em>intention.</em></h1><p className="sub-intro">A place for courses, reading, active recall and the slow work of understanding. Build knowledge you can actually use.</p><div className="manifesto-panel"><span>01 / PRINCIPLE</span><h2>Understanding over completion.</h2><p>Track what you can explain, practise what you cannot yet do, and return to the ideas that change how you think.</p></div><button className="text-action" onClick={()=>setPage('Notebook')}>CAPTURE A QUESTION IN YOUR NOTEBOOK ↗</button></section>}
      {page==='Workroom'&&<section className="subpage"><div className="eyebrow">THE WORKROOM / 05</div><h1>Make something<br/><em>real.</em></h1><p className="sub-intro">Projects, clients, experiments and the craft of turning intention into useful work.</p><div className="manifesto-panel"><span>01 / PRINCIPLE</span><h2>Make the work visible.</h2><p>Give every meaningful project a clear next action. Separate motion from progress. Keep the promise to ship.</p></div><button className="text-action" onClick={()=>{setPage('Today');setFilter('Work')}}>SEE TODAY'S WORK COMMITMENTS ↗</button></section>}
      {page==='Review'&&<section className="subpage"><div className="eyebrow">THE REVIEW / 06</div><h1>Look back.<br/><em>Look forward.</em></h1><p className="sub-intro">Reflection turns experience into direction. Take a moment to notice what happened without turning your life into a performance metric.</p><div className="review-sheet"><span>THIS MOMENT, THIS SEASON</span><h2>What deserves to continue?</h2><textarea value={review.continue} onChange={e=>setReview(v=>({...v,continue:e.target.value}))} placeholder="What worked, and why?"/><h2>What needs to change?</h2><textarea value={review.change} onChange={e=>setReview(v=>({...v,change:e.target.value}))} placeholder="What did you learn?"/><h2>What matters next?</h2><textarea value={review.next} onChange={e=>setReview(v=>({...v,next:e.target.value}))} placeholder="One honest next step…"/></div></section>}
    </main>
    <footer className="footer"><span>FORMA® — YOUR LIFE, IN FORMATION</span><span>QUIET CONSISTENCY. CONSIDERED GROWTH.</span><span>V.02 / PRIVATE BY DESIGN</span></footer>
  </div>
}
