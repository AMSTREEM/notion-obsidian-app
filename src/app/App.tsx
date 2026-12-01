import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, BookOpen, CalendarDays, Check,
  Circle, Command, Compass, FileText, FolderKanban, Goal, Grid2X2,
  Moon, Plus, Search, Settings2, Sparkles, Sun, Target, X, Zap
} from 'lucide-react'

type Task = { id: string; title: string; area: string; done: boolean; priority: 'High' | 'Normal' }
type Habit = { id: string; title: string; detail: string; done: boolean }
type Note = { id: string; text: string; createdAt: string }

const seedTasks: Task[] = [
  { id: 't1', title: 'Review weekly direction', area: 'Personal · 25 min', done: false, priority: 'High' },
  { id: 't2', title: 'Finish the project outline', area: 'Work · 45 min', done: false, priority: 'Normal' },
  { id: 't3', title: 'Read and capture key ideas', area: 'Learning · 30 min', done: true, priority: 'Normal' },
]
const seedHabits: Habit[] = [
  { id: 'h1', title: 'Read', detail: '20 minutes', done: true },
  { id: 'h2', title: 'Plan the day', detail: 'Daily reset', done: true },
  { id: 'h3', title: 'Focused work', detail: 'One deep-work block', done: false },
  { id: 'h4', title: 'Reflect', detail: 'Evening journal', done: false },
]
const places = [
  { name: 'Tasks', note: 'Things that move', icon: Check, x: '17%', y: '24%', tone: 'ochre' },
  { name: 'Projects', note: 'Work in progress', icon: FolderKanban, x: '72%', y: '18%', tone: 'moss' },
  { name: 'Goals', note: 'Where you are going', icon: Target, x: '79%', y: '63%', tone: 'clay' },
  { name: 'Habits', note: 'What shapes your days', icon: Activity, x: '18%', y: '70%', tone: 'blue' },
  { name: 'Knowledge', note: 'Ideas worth keeping', icon: BookOpen, x: '48%', y: '87%', tone: 'violet' },
  { name: 'Journal', note: 'A record of becoming', icon: FileText, x: '88%', y: '88%', tone: 'sand' },
] as const

function readStored<T,>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}

export default function App() {
  const [active, setActive] = useState('Atlas')
  const [dark, setDark] = useState(false)
  const [tasks, setTasks] = useState<Task[]>(() => readStored('forma.tasks', seedTasks))
  const [habits, setHabits] = useState<Habit[]>(() => readStored('forma.habits', seedHabits))
  const [notes, setNotes] = useState<Note[]>(() => readStored('forma.notes', []))
  const [modal, setModal] = useState<'capture' | 'task' | null>(null)
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)

  useEffect(() => { localStorage.setItem('forma.tasks', JSON.stringify(tasks)) }, [tasks])
  useEffect(() => { localStorage.setItem('forma.habits', JSON.stringify(habits)) }, [habits])
  useEffect(() => { localStorage.setItem('forma.notes', JSON.stringify(notes)) }, [notes])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setShowSearch(v => !v) }
      if (event.key === 'Escape') { setShowSearch(false); setModal(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const openTasks = tasks.filter(t => !t.done)
  const completedHabits = habits.filter(h => h.done).length
  const visibleTasks = useMemo(() => tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase())), [tasks, search])

  function addItem() {
    const value = draft.trim()
    if (!value) return
    if (modal === 'task') setTasks(current => [{ id: crypto.randomUUID(), title: value, area: 'Personal', done: false, priority: 'Normal' }, ...current])
    else setNotes(current => [{ id: crypto.randomUUID(), text: value, createdAt: new Date().toISOString() }, ...current])
    setDraft('')
    setModal(null)
  }

  const activePlace = places.find(p => p.name === active)

  return <div className={`forma-app ${dark ? 'night' : ''}`}>
    <aside className="icon-rail">
      <button className="forma-symbol" onClick={() => setActive('Atlas')} aria-label="FORMA home">f.</button>
      <div className="rail-rule" />
      <button className={active === 'Atlas' ? 'rail-button active' : 'rail-button'} onClick={() => setActive('Atlas')} aria-label="Life atlas"><Compass size={19}/></button>
      <button className={active === 'Calendar' ? 'rail-button active' : 'rail-button'} onClick={() => setActive('Calendar')} aria-label="Calendar"><CalendarDays size={18}/></button>
      <button className={active === 'Workspace' ? 'rail-button active' : 'rail-button'} onClick={() => setActive('Workspace')} aria-label="Workspace"><Grid2X2 size={18}/></button>
      <button className={active === 'Knowledge' ? 'rail-button active' : 'rail-button'} onClick={() => setActive('Knowledge')} aria-label="Knowledge"><BookOpen size={18}/></button>
      <div className="rail-spacer" />
      <button className="rail-button" onClick={() => setDark(v => !v)} aria-label="Toggle appearance">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
      <button className="rail-button" aria-label="Settings"><Settings2 size={18}/></button>
      <div className="rail-avatar">A</div>
    </aside>

    <main className="atlas-main">
      <header className="atlas-header">
        <div className="header-brand"><span>FORMA</span><i>PERSONAL SYSTEM / 01</i></div>
        <div className="header-center"><span className="status-pip"/> YOUR SPACE <span className="header-slash">/</span> {active.toUpperCase()}</div>
        <div className="header-tools">
          <button className="search-trigger" onClick={() => setShowSearch(true)}><Search size={15}/><span>Find anything</span><kbd>⌘ K</kbd></button>
          <button className="header-add" onClick={() => { setModal('task'); setDraft('') }}><Plus size={15}/><span>New</span></button>
        </div>
      </header>

      {active === 'Atlas' ? <div className="atlas-content">
        <section className="atlas-intro">
          <div>
            <div className="date-line">{today.toUpperCase()} <span>—</span> A MOMENT TO BEGIN</div>
            <h1>Your life,<br/><em>in perspective.</em></h1>
            <p>One place for everything you’re building, learning and becoming.</p>
          </div>
          <div className="intro-index"><span>ATLAS</span><b>001</b><i>THE PERSONAL EDITION</i></div>
        </section>

        <section className="map-section">
          <div className="map-heading"><span>01 / YOUR WORLD</span><span>SELECT A TERRITORY <ArrowDownRight size={13}/></span></div>
          <div className="life-map">
            <svg className="map-lines" viewBox="0 0 1000 510" preserveAspectRatio="none" aria-hidden="true">
              <path d="M500 245 L170 115 M500 245 L750 95 M500 245 L800 335 M500 245 L180 360 M500 245 L500 445 M500 245 L900 450"/>
              <path d="M170 115 Q440 -5 750 95 M180 360 Q430 500 500 445" className="line-secondary"/>
              <circle cx="500" cy="245" r="4"/><circle cx="170" cy="115" r="3"/><circle cx="750" cy="95" r="3"/><circle cx="800" cy="335" r="3"/><circle cx="180" cy="360" r="3"/><circle cx="500" cy="445" r="3"/><circle cx="900" cy="450" r="3"/>
            </svg>
            <div className="map-center">
              <div className="center-orbit orbit-a"/><div className="center-orbit orbit-b"/>
              <div className="center-core"><span>F</span></div>
              <small>THE WHOLE<br/>OF YOU</small>
            </div>
            {places.map(place => {
              const Icon = place.icon
              return <button key={place.name} className={`map-node node-${place.tone}`} style={{ left: place.x, top: place.y }} onClick={() => setActive(place.name)}>
                <span className="node-icon"><Icon size={17}/></span><span className="node-label">{place.name}</span><span className="node-note">{place.note}</span><ArrowUpRight className="node-arrow" size={13}/>
              </button>
            })}
            <div className="map-caption">A connected system <span>·</span> many ways to move</div>
          </div>
        </section>

        <section className="field-notes">
          <div className="field-title"><span>02 / IN THE FIELD</span><span>RIGHT NOW</span></div>
          <div className="field-grid">
            <div className="field-block focus-block">
              <div className="field-kicker"><Zap size={13}/> THE NEXT FEW THINGS</div>
              <div className="focus-count">{String(openTasks.length).padStart(2, '0')}<span> OPEN</span></div>
              <div className="field-description">Keep your attention on what can move today.</div>
              <div className="mini-task-list">{tasks.filter(t => !t.done).slice(0, 3).map(task => <button key={task.id} className="mini-task" onClick={() => setActive('Tasks')}><Circle size={12}/><span>{task.title}</span><ArrowUpRight size={12}/></button>)}</div>
              <button className="text-action" onClick={() => { setModal('task'); setDraft('') }}>Add something to the list <Plus size={13}/></button>
            </div>
            <div className="field-block rhythm-block">
              <div className="field-kicker"><Activity size={13}/> DAILY RHYTHM</div>
              <div className="rhythm-number">{completedHabits}<span> / {habits.length}</span></div>
              <div className="field-description">Small actions, repeated with intention.</div>
              <div className="rhythm-track">{habits.map(h => <button key={h.id} title={h.title} aria-label={`Toggle ${h.title}`} className={h.done ? 'rhythm-mark done' : 'rhythm-mark'} onClick={() => setHabits(list => list.map(item => item.id === h.id ? { ...item, done: !item.done } : item))}/>)}</div>
              <div className="rhythm-foot"><span>{completedHabits} completed</span><button onClick={() => setActive('Habits')}>View rhythm <ArrowUpRight size={12}/></button></div>
            </div>
            <div className="field-block capture-block">
              <div className="field-kicker"><Sparkles size={13}/> A THOUGHT TO KEEP</div>
              {notes.length ? <><blockquote>{notes[0].text}</blockquote><small className="capture-meta">LATEST CAPTURE</small></> : <><blockquote className="empty-thought">An idea, a question, a thing you don’t want to lose.</blockquote><small className="capture-meta">YOUR KNOWLEDGE SPACE</small></>}
              <button className="text-action" onClick={() => { setModal('capture'); setDraft('') }}>Capture a thought <ArrowUpRight size={13}/></button>
            </div>
          </div>
        </section>
        <footer className="atlas-footer"><span>FORMA <i>—</i> BUILT AROUND YOUR LIFE</span><span>MAKE SPACE FOR WHAT MATTERS.</span></footer>
      </div> : <section className="territory-view">
        <div className="territory-back" onClick={() => setActive('Atlas')}>← BACK TO YOUR WORLD</div>
        <div className="territory-index">TERRITORY / {String(places.findIndex(p => p.name === active) + 1).padStart(2, '0')}</div>
        <h1>{activePlace?.name ?? active}<em>.</em></h1>
        <p>{activePlace?.note ?? 'A space for your life to take shape.'}</p>
        <div className="territory-placeholder"><Compass size={24}/><b>This territory is taking shape.</b><span>Its tools will connect to the same living system as the rest of your world.</span><button onClick={() => setActive('Atlas')}>Return to the atlas <ArrowUpRight size={14}/></button></div>
      </section>}
    </main>

    {modal && <div className="forma-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}><section className="forma-modal"><div className="modal-overline">{modal === 'task' ? 'ADD TO YOUR WORLD / TASK' : 'SAVE TO YOUR WORLD / NOTE'}</div><div className="modal-title">{modal === 'task' ? 'What needs doing?' : 'What’s on your mind?'}</div><textarea autoFocus value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addItem() }} placeholder={modal === 'task' ? 'Give it a name…' : 'Start anywhere…'}/><div className="modal-actions"><span>LOCAL PREVIEW · ⌘ ENTER TO SAVE</span><button disabled={!draft.trim()} onClick={addItem}>Save <ArrowUpRight size={14}/></button></div></section></div>}
    {showSearch && <div className="forma-overlay search-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setShowSearch(false) }}><section className="forma-search"><Search size={18}/><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your tasks…"/><button onClick={() => setShowSearch(false)}><X size={17}/></button><div className="search-results">{visibleTasks.slice(0, 6).map(task => <button key={task.id} onClick={() => { setShowSearch(false); setActive('Tasks') }}><span>{task.title}</span><small>TASK</small></button>)}{!visibleTasks.length && <p>No matching tasks yet.</p>}</div></section></div>}
  </div>
}
