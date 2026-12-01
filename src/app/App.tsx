import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowUpRight, Bell, BookOpen, CalendarDays, Check, ChevronDown,
  FileText, FolderKanban, LayoutDashboard, Menu, Moon, Plus, Search, Settings2,
  Sparkles, Sun, Target, X, Command, CircleHelp, Inbox, PanelLeftClose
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
const navigation = [
  { title: 'PERSONAL', items: [['Overview', LayoutDashboard], ['Tasks', Check], ['Calendar', CalendarDays], ['Goals', Target], ['Habits', Activity], ['Projects', FolderKanban]] },
  { title: 'YOUR SPACE', items: [['Workspace', PanelLeftClose], ['Knowledge', BookOpen], ['Journal', FileText]] },
] as const

function readStored<T,>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}

export default function App() {
  const [active, setActive] = useState('Overview')
  const [dark, setDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [tasks, setTasks] = useState<Task[]>(() => readStored('forma.tasks', seedTasks))
  const [habits, setHabits] = useState<Habit[]>(() => readStored('forma.habits', seedHabits))
  const [notes, setNotes] = useState<Note[]>(() => readStored('forma.notes', []))
  const [modal, setModal] = useState<'capture' | 'task' | null>(null)
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => { localStorage.setItem('forma.tasks', JSON.stringify(tasks)) }, [tasks])
  useEffect(() => { localStorage.setItem('forma.habits', JSON.stringify(habits)) }, [habits])
  useEffect(() => { localStorage.setItem('forma.notes', JSON.stringify(notes)) }, [notes])

  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const completed = habits.filter(h => h.done).length
  const visibleTasks = useMemo(() => tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase())), [tasks, search])

  function addItem() {
    const value = draft.trim()
    if (!value) return
    if (modal === 'task') setTasks(current => [{ id: crypto.randomUUID(), title: value, area: 'Personal', done: false, priority: 'Normal' }, ...current])
    else setNotes(current => [{ id: crypto.randomUUID(), text: value, createdAt: new Date().toISOString() }, ...current])
    setDraft('')
    setModal(null)
  }

  return <div className={`app-shell ${dark ? 'dark' : 'light'}`}>
    {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">F</div><span>forma</span><button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={17}/></button></div>
      <button className="space-switch"><span className="space-avatar">P</span><span><b>Personal space</b><small>Free workspace</small></span><ChevronDown size={15}/></button>
      <label className="search-box"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /><kbd><Command size={10}/> K</kbd></label>
      <nav>{navigation.map(group => <div className="nav-group" key={group.title}><div className="nav-label">{group.title}</div>{group.items.map(([label, Icon]) => <button key={label} onClick={() => { setActive(label); setMenuOpen(false) }} className={`nav-item ${active === label ? 'selected' : ''}`}><Icon size={17}/><span>{label}</span>{label === 'Tasks' && <small>{tasks.filter(t => !t.done).length}</small>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-quote"><Sparkles size={15}/><span>Make room for what matters.</span></div><button className="nav-item"><Settings2 size={17}/><span>Settings</span></button><div className="profile"><div className="profile-avatar">P</div><span><b>Your account</b><small>Local preview · not synced</small></span><CircleHelp size={16}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb"><button className="icon-button mobile-toggle" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><span>Personal space</span><i>/</i><b>{active}</b></div><div className="top-actions"><span className="save-state"><i/>Saved on this device</span><button className="icon-button" aria-label="Notifications"><Bell size={17}/></button><button className="icon-button" aria-label="Toggle theme" onClick={() => setDark(v => !v)}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</button><button className="primary-button" onClick={() => { setModal('task'); setDraft('') }}><Plus size={16}/> New task</button></div></header>
      <div className="content">
        {active === 'Overview' ? <>
          <div className="welcome"><div><div className="eyebrow">{today}</div><h1>A little more <em>intentional.</em></h1><p>A clear space to think, make progress, and keep life moving.</p></div><div className="edition"><span>◈</span> YOUR SPACE<br/><b>NO. 001</b></div></div>
          <section className="direction"><div className="direction-copy"><div className="eyebrow">YOUR DAILY DIRECTION <i className="live-dot"/></div><h2>What deserves your attention today?</h2><p>Start with one meaningful thing. The rest can find its place.</p><button className="inline-action" onClick={() => { setModal('capture'); setDraft('') }}>Capture an intention <ArrowUpRight size={15}/></button></div><div className="orbit-art"><div className="orbit o1"/><div className="orbit o2"/><div className="orbit-center">F</div><small>BEGIN<br/>WHERE YOU ARE</small></div></section>
          <div className="grid">
            <section className="panel"><div className="panel-heading"><div><div className="eyebrow">MAKE IT COUNT</div><h2>Today's priorities</h2></div><button className="quiet-button" onClick={() => setActive('Tasks')}>View all</button></div>
              <div className="task-list">{visibleTasks.slice(0,5).map(task => <div className={`task-row ${task.done ? 'done' : ''}`} key={task.id}><span className="task-time">{task.priority === 'High' ? 'HIGH' : 'TODAY'}</span><button className={`check ${task.done ? 'checked' : ''}`} aria-label={task.done ? 'Mark incomplete' : 'Mark complete'} onClick={() => setTasks(list => list.map(t => t.id === task.id ? { ...t, done: !t.done } : t))}>{task.done && <Check size={12}/>}</button><span className="task-copy"><b>{task.title}</b><small>{task.area}</small></span></div>)}</div>
              <button className="add-line" onClick={() => { setModal('task'); setDraft('') }}><Plus size={14}/> Add a task</button>
            </section>
            <section className="panel"><div className="panel-heading"><div><div className="eyebrow">SMALL, REPEATED</div><h2>Daily rhythm</h2></div><button className="quiet-button" onClick={() => setActive('Habits')}>All habits</button></div>
              <div className="habit-total"><strong>{completed}<span> / {habits.length}</span></strong><small>completed today</small><div className="progress"><i style={{ width: habits.length ? `${completed / habits.length * 100}%` : '0%' }}/></div></div>
              <div className="habit-list">{habits.map(habit => <button className="habit-row" key={habit.id} onClick={() => setHabits(list => list.map(h => h.id === habit.id ? { ...h, done: !h.done } : h))}><span className={`check ${habit.done ? 'checked' : ''}`}>{habit.done && <Check size={12}/>}</span><span className="task-copy"><b>{habit.title}</b><small>{habit.detail}</small></span><small className={habit.done ? 'habit-done' : 'habit-pending'}>{habit.done ? 'Done' : 'To do'}</small></button>)}</div>
            </section>
          </div>
          <div className="grid lower"><section className="panel"><div className="panel-heading"><div><div className="eyebrow">IN MOTION</div><h2>Active projects</h2></div><button className="quiet-button" onClick={() => setActive('Projects')}>All projects</button></div><div className="empty-row"><span className="empty-icon"><FolderKanban size={18}/></span><div><b>Your next chapter starts here.</b><p>Projects give your bigger ideas a place to move forward.</p></div></div></section>
            <section className="panel"><div className="panel-heading"><div><div className="eyebrow">THOUGHTS & IDEAS</div><h2>Quick capture</h2></div><button className="quiet-button" onClick={() => setActive('Knowledge')}>Knowledge</button></div>{notes.length ? <div className="note-list">{notes.slice(0,3).map(n => <div className="note-row" key={n.id}><FileText size={15}/><span>{n.text}</span></div>)}</div> : <div className="empty-row"><span className="empty-icon"><Inbox size={18}/></span><div><b>Catch a thought before it disappears.</b><p>Your notes stay on this device in this preview.</p></div></div>}<button className="add-line" onClick={() => { setModal('capture'); setDraft('') }}><Plus size={14}/> Capture a thought</button></section></div>
        </> : <section className="module-panel"><div className="eyebrow">FORMA / {active.toUpperCase()}</div><h1>{active}</h1><p>This space is part of the FORMA foundation. Its full workspace is being built next.</p><div className="module-placeholder"><Sparkles size={20}/><b>Designed to connect with the rest of your life.</b><span>Pages, records, relationships and views will share one underlying system.</span></div><button className="primary-button" onClick={() => setActive('Overview')}>Back to overview</button></section>}
        <footer className="footer"><span>FORMA <i>·</i> A SPACE TO BECOME</span><span>FOUNDATION PREVIEW</span></footer>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}><section className="modal"><div className="modal-head"><div><div className="eyebrow">{modal === 'task' ? 'MAKE IT COUNT' : 'QUICK CAPTURE'}</div><h2>{modal === 'task' ? 'Add a task' : 'Save a thought'}</h2></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Close"><X size={17}/></button></div><textarea autoFocus value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addItem() }} placeholder={modal === 'task' ? 'What needs to get done?' : 'Write it down while it is here...'} /><div className="modal-foot"><span>Saved locally · Ctrl/⌘ + Enter</span><button className="primary-button" disabled={!draft.trim()} onClick={addItem}><Plus size={14}/> Save</button></div></section></div>}
    <div className="sr-only" aria-live="polite">{tasks.filter(t => !t.done).length} tasks remaining</div>
  </div>
}