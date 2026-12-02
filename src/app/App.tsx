import { useEffect, useMemo, useState } from 'react'
import StudentOS, { type StudentData, type StudentAssignment } from './StudentOS'
import {
  Activity, ArrowUpRight, BookOpen, CalendarDays, Check, GraduationCap,
  Circle, Compass, FileText, FolderKanban, Grid2X2, Moon, Plus, Search,
  Settings2, Sparkles, Sun, Target, X, Trash2, NotebookPen, Network, BriefcaseBusiness, BrainCircuit
} from 'lucide-react'

type Project = { id: string; title: string; description: string; status: 'Planning' | 'Active' | 'Paused' | 'Complete'; dueDate: string; clientId?: string }
type Goal = { id: string; title: string; description: string; progress: number; target: number; unit: string; dueDate: string }
type Task = { id: string; title: string; area: string; done: boolean; priority: 'High' | 'Normal'; projectId?: string; dueDate?: string; startTime?: string; durationMinutes?: number }
type Habit = { id: string; title: string; detail: string; done: boolean; kind?: 'good' | 'bad'; history?: Record<string, boolean | 'done' | 'missed' | 'slip'>; slips?: Record<string, number>; lastCheckInDate?: string }
type Note = { id: string; text: string; createdAt: string }
type KnowledgeSource = { id: string; title: string; url: string; kind: 'Article' | 'Video' | 'Book' | 'Course' | 'Paper' | 'Website' | 'Other'; topic: string; status: 'Inbox' | 'Reading' | 'Processed' | 'Archived'; pageId?: string; projectId?: string; note: string; createdAt: string }
type Block = { id: string; type: 'text' | 'heading' | 'bullet' | 'todo' | 'callout' | 'divider'; content: string; checked?: boolean }
type Page = { id: string; title: string; blocks: Block[]; linkedPageIds: string[]; updatedAt: string }
type Property = { id: string; name: string; type: 'text' | 'number' | 'select' | 'checkbox' | 'date' | 'page' | 'task'; options?: string[] }
type DatabaseRecord = { id: string; title: string; values: Record<string, string | number | boolean> }
type DatabaseView = 'table' | 'board' | 'list' | 'calendar'
type Database = { id: string; title: string; properties: Property[]; records: DatabaseRecord[]; view?: DatabaseView; filterPropertyId?: string; filterValue?: string; sortPropertyId?: string; sortDirection?: 'asc' | 'desc'; updatedAt: string }
type Profile = { name: string; focus: string[]; companion: boolean }
type MoneyEntry = { id: string; title: string; amount: number; type: 'Income' | 'Expense'; category: string; date: string }
type WorkClient = { id: string; name: string; organisation: string; email: string; status: 'Lead' | 'Active' | 'Past' }
type WorkDeliverable = { id: string; title: string; clientId?: string; projectId?: string; dueDate: string; status: 'Not started' | 'In progress' | 'In review' | 'Delivered' }
type ContentItem = { id: string; title: string; channel: string; publishDate: string; status: 'Idea' | 'Drafting' | 'Ready' | 'Published' }
type DialogField = { id: string; label: string; type?: 'text' | 'select'; value?: string; placeholder?: string; options?: string[]; optionLabels?: Record<string,string> }
type WorkspaceDialog = { title: string; description: string; confirmLabel: string; fields: DialogField[]; onConfirm: (values: Record<string, string>) => void }

const places = [
  { name: 'Tasks', note: 'Things that move', icon: Check, x: '17%', y: '24%', tone: 'ochre' },
  { name: 'Projects', note: 'Work in progress', icon: FolderKanban, x: '72%', y: '18%', tone: 'moss' },
  { name: 'Goals', note: 'Where you are going', icon: Target, x: '79%', y: '63%', tone: 'clay' },
  { name: 'Habits', note: 'What shapes your days', icon: Activity, x: '18%', y: '70%', tone: 'blue' },
  { name: 'Knowledge', note: 'Ideas worth keeping', icon: BookOpen, x: '48%', y: '87%', tone: 'violet' },
  { name: 'Journal', note: 'A record of becoming', icon: FileText, x: '88%', y: '88%', tone: 'sand' },
] as const

function dateKey(date: Date) { const y=date.getFullYear(); const m=String(date.getMonth()+1).padStart(2,'0'); const d=String(date.getDate()).padStart(2,'0'); return `${y}-${m}-${d}` }

function readStored<T,>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}

type AppProps = { accountEmail?: string; syncState?: 'saved'|'saving'|'offline'|'error'|'conflict'; hasConflict?: boolean; onReloadCloud?: () => void; onDownloadLocalCopy?: () => void; onSignOut?: () => void }

export default function App({ accountEmail, syncState = 'saved', hasConflict = false, onReloadCloud, onDownloadLocalCopy, onSignOut }: AppProps) {
  const [active, setActive] = useState('Atlas')
  const [studentData, setStudentData] = useState<StudentData>(() => readStored<StudentData>('forma.student', { courses:[], assignments:[], exams:[], sessions:[], schedule:[] }))
  const appearanceOptions = ['obsidian-gold','midnight-amber','shadow-forest','abyssal-crimson','espresso-copper'] as const
  type AppearancePreset = typeof appearanceOptions[number]
  const [appearancePreset, setAppearancePreset] = useState<AppearancePreset>(() => { const saved = readStored<string>('forma.appearance.preset', 'obsidian-gold'); return (appearanceOptions as readonly string[]).includes(saved) ? saved as AppearancePreset : 'obsidian-gold' })
  const dark = true
  const [profile, setProfile] = useState<Profile | null>(() => readStored<Profile | null>('forma.profile', null))
  const [showSetup, setShowSetup] = useState(() => !readStored<Profile | null>('forma.profile', null))
  const [setupName, setSetupName] = useState('')
  const [setupFocus, setSetupFocus] = useState<string[]>([])
  const [setupCompanion, setSetupCompanion] = useState(false)
  const [tasks, setTasks] = useState<Task[]>(() => readStored<Task[]>('forma.tasks', []).filter(task => !['t1','t2','t3'].includes(task.id)))
  const [projects, setProjects] = useState<Project[]>(() => readStored('forma.projects', []))
  const [workClients, setWorkClients] = useState<WorkClient[]>(() => readStored('forma.work.clients', []))
  const [workDeliverables, setWorkDeliverables] = useState<WorkDeliverable[]>(() => readStored('forma.work.deliverables', []))
  const [contentPipeline, setContentPipeline] = useState<ContentItem[]>(() => readStored('forma.work.content', []))
  const [goals, setGoals] = useState<Goal[]>(() => readStored('forma.goals', []))
  const [moneyEntries, setMoneyEntries] = useState<MoneyEntry[]>(() => readStored('forma.money.entries', []))
  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => readStored('forma.money.budget', 0))
  const [moneyDraft, setMoneyDraft] = useState({ title: '', amount: '', type: 'Expense' as 'Income' | 'Expense', category: 'Food', date: dateKey(new Date()) })
  const [habits, setHabits] = useState<Habit[]>(() => readStored<Habit[]>('forma.habits', []).filter(habit => !['h1','h2','h3','h4'].includes(habit.id)))
  const [notes, setNotes] = useState<Note[]>(() => readStored('forma.notes', []))
  const [knowledgeSources, setKnowledgeSources] = useState<KnowledgeSource[]>(() => readStored('forma.knowledge.sources', []))
  const [sourceFilter, setSourceFilter] = useState<'All' | KnowledgeSource['status']>('All')
  const [pages, setPages] = useState<Page[]>(() => readStored('forma.pages', []))
  const [databases, setDatabases] = useState<Database[]>(() => readStored('forma.databases', []))
  const [selectedDatabaseId, setSelectedDatabaseId] = useState<string | null>(null)
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)
  const [modal, setModal] = useState<'capture' | 'task' | 'habit' | null>(null)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [workspaceDialog, setWorkspaceDialog] = useState<WorkspaceDialog | null>(null)
  const [dialogValues, setDialogValues] = useState<Record<string, string>>({})
  const [draft, setDraft] = useState('')
  const [detail, setDetail] = useState('')
  const [habitKind, setHabitKind] = useState<'good' | 'bad'>('good')
  const [priority, setPriority] = useState<'High' | 'Normal'>('Normal')
  const [taskProjectId, setTaskProjectId] = useState('')
  const [taskDueDate, setTaskDueDate] = useState('')
  const [taskStartTime, setTaskStartTime] = useState('')
  const [taskDuration, setTaskDuration] = useState(60)
  const [calendarDate, setCalendarDate] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) })
  const [calendarMode, setCalendarMode] = useState<'day' | 'week' | 'month'>('month')
  const [calendarLayout, setCalendarLayout] = useState<'block' | 'scroll'>(() => readStored('forma.calendar.layout', 'block'))
  const [filter, setFilter] = useState<'All' | 'Open' | 'Done'>('Open')
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [showWalkthrough, setShowWalkthrough] = useState(false)
  const [walkthroughStep, setWalkthroughStep] = useState(0)
  const [graphFilter, setGraphFilter] = useState<'All' | 'Pages' | 'Life' | 'Knowledge'>('All')
  const [selectedGraphNodeId, setSelectedGraphNodeId] = useState<string | null>(null)
  const [knowledgeQuery, setKnowledgeQuery] = useState('')

  useEffect(() => { localStorage.setItem('forma.appearance.preset', JSON.stringify(appearancePreset)); localStorage.setItem('forma.appearance.dark', JSON.stringify(dark)); window.dispatchEvent(new Event('forma:local-change')) }, [appearancePreset, dark])
  useEffect(() => { localStorage.setItem('forma.calendar.layout', JSON.stringify(calendarLayout)); window.dispatchEvent(new Event('forma:local-change')) }, [calendarLayout])
  useEffect(() => { localStorage.setItem('forma.money.entries', JSON.stringify(moneyEntries)); window.dispatchEvent(new Event('forma:local-change')) }, [moneyEntries])
  useEffect(() => { localStorage.setItem('forma.money.budget', JSON.stringify(monthlyBudget)); window.dispatchEvent(new Event('forma:local-change')) }, [monthlyBudget])
  useEffect(() => { localStorage.setItem('forma.tasks', JSON.stringify(tasks)); window.dispatchEvent(new Event('forma:local-change')) }, [tasks])
  useEffect(() => { if (profile) localStorage.setItem('forma.profile', JSON.stringify(profile)); window.dispatchEvent(new Event('forma:local-change')) }, [profile])
  useEffect(() => { localStorage.setItem('forma.projects', JSON.stringify(projects)); window.dispatchEvent(new Event('forma:local-change')) }, [projects])
  useEffect(() => { localStorage.setItem('forma.work.clients', JSON.stringify(workClients)); window.dispatchEvent(new Event('forma:local-change')) }, [workClients])
  useEffect(() => { localStorage.setItem('forma.work.deliverables', JSON.stringify(workDeliverables)); window.dispatchEvent(new Event('forma:local-change')) }, [workDeliverables])
  useEffect(() => { localStorage.setItem('forma.work.content', JSON.stringify(contentPipeline)); window.dispatchEvent(new Event('forma:local-change')) }, [contentPipeline])
  useEffect(() => { localStorage.setItem('forma.goals', JSON.stringify(goals)); window.dispatchEvent(new Event('forma:local-change')) }, [goals])
  useEffect(() => { localStorage.setItem('forma.habits', JSON.stringify(habits)); window.dispatchEvent(new Event('forma:local-change')) }, [habits])
  useEffect(() => { localStorage.setItem('forma.notes', JSON.stringify(notes)); window.dispatchEvent(new Event('forma:local-change')) }, [notes])
  useEffect(() => { localStorage.setItem('forma.knowledge.sources', JSON.stringify(knowledgeSources)); window.dispatchEvent(new Event('forma:local-change')) }, [knowledgeSources])
  useEffect(() => { localStorage.setItem('forma.pages', JSON.stringify(pages)); window.dispatchEvent(new Event('forma:local-change')) }, [pages])
  useEffect(() => { localStorage.setItem('forma.databases', JSON.stringify(databases)); window.dispatchEvent(new Event('forma:local-change')) }, [databases])
  useEffect(() => { localStorage.setItem('forma.student', JSON.stringify(studentData)); window.dispatchEvent(new Event('forma:local-change')) }, [studentData])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setShowSearch(v => !v) }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'j') { event.preventDefault(); setShowSearch(false); openModal('capture') }
      if (event.key === 'Escape') { setShowSearch(false); setModal(null); setWorkspaceDialog(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const habitWeekDays = Array.from({length:7},(_,index)=>{const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-(6-index));return {key:dateKey(date),label:date.toLocaleDateString(undefined,{weekday:'short'}).slice(0,2).toUpperCase()}})
  const openTasks = tasks.filter(t => !t.done)
  const intelligenceToday = dateKey(new Date())
  const intelligenceHorizon = new Date(); intelligenceHorizon.setDate(intelligenceHorizon.getDate()+7)
  const intelligenceHorizonKey = dateKey(intelligenceHorizon)
  const overdueTasks = openTasks.filter(task => !!task.dueDate && task.dueDate < intelligenceToday)
  const dueSoonTasks = openTasks.filter(task => !!task.dueDate && task.dueDate >= intelligenceToday && task.dueDate <= intelligenceHorizonKey)
  const overdueAssignments = studentData.assignments.filter(item=>!item.taskId && item.status!=='Submitted' && item.dueDate && item.dueDate < intelligenceToday)
  const upcomingAssignments = studentData.assignments.filter(item=>!item.taskId && item.status!=='Submitted' && item.dueDate && item.dueDate >= intelligenceToday && item.dueDate <= intelligenceHorizonKey)
  const overdueWorkDeliverables = workDeliverables.filter(item=>item.status!=='Delivered' && item.dueDate && item.dueDate < intelligenceToday)
  const upcomingWorkDeliverables = workDeliverables.filter(item=>item.status!=='Delivered' && item.dueDate && item.dueDate >= intelligenceToday && item.dueDate <= intelligenceHorizonKey)
  const overdueContentItems = contentPipeline.filter(item=>item.status!=='Published' && item.publishDate && item.publishDate < intelligenceToday)
  const upcomingContentItems = contentPipeline.filter(item=>item.status!=='Published' && item.publishDate && item.publishDate >= intelligenceToday && item.publishDate <= intelligenceHorizonKey)
  const upcomingExams = studentData.exams.filter(item=>item.date>=intelligenceToday && item.date<=intelligenceHorizonKey).sort((a,b)=>a.date.localeCompare(b.date))
  const activeProjects = projects.filter(project=>project.status==='Active')
  const projectsWithoutOpenTasks = activeProjects.filter(project=>!openTasks.some(task=>task.projectId===project.id))
  const goalProgress = goals.length ? Math.round(goals.reduce((sum,goal)=>sum+Math.max(0,Math.min(100,goal.progress)),0)/goals.length) : null
  const habitObservations = habits.flatMap(habit=>habitWeekDays.map(day=>({habit,day,status:habit.history?.[day.key]}))).filter(item=>item.status!==undefined)
  const goodHabitObservations = habitObservations.filter(item=>item.habit.kind!=='bad' && (item.status===true||item.status==='done'||item.status==='missed'))
  const completedHabitObservations = goodHabitObservations.filter(item=>item.status===true||item.status==='done').length
  const habitCompletionRate = goodHabitObservations.length ? Math.round(completedHabitObservations/goodHabitObservations.length*100) : null
  const badHabitSlips = habits.filter(habit=>habit.kind==='bad').reduce((sum,habit)=>sum+habitWeekDays.reduce((count,day)=>count+(habit.slips?.[day.key]??(habit.history?.[day.key]==='slip'?1:0)),0),0)
  const weeklyStudyMinutes = studentData.sessions.filter(session=>session.date>=habitWeekDays[0].key && session.date<=intelligenceToday).reduce((sum,session)=>sum+session.minutes,0)
  const knowledgeProcessed = knowledgeSources.filter(source=>source.status==='Processed').length
  const knowledgeInQueue = knowledgeSources.filter(source=>source.status==='Inbox'||source.status==='Reading').length
  const goodHabits = habits.filter(h => h.kind !== 'bad')
  const badHabits = habits.filter(h => h.kind === 'bad')
  const taskProjectLinks = tasks.filter(task => task.projectId && projects.some(project => project.id === task.projectId)).length
  const projectClientLinks = projects.filter(project => project.clientId && workClients.some(client => client.id === project.clientId)).length
  const sourcePageLinks = knowledgeSources.filter(source => source.pageId && pages.some(page => page.id === source.pageId)).length
  const sourceProjectLinks = knowledgeSources.filter(source => source.projectId && projects.some(project => project.id === source.projectId)).length
  const pageLinks = pages.reduce((total,page) => total + page.linkedPageIds.filter(id => pages.some(other => other.id === id)).length,0)
  const databaseLinks = databases.reduce((total,db) => total + db.records.reduce((count,record) => count + db.properties.filter(property => {
    const value=record.values[property.id]
    return (property.type==='page' && typeof value==='string' && pages.some(page=>page.id===value)) ||
      (property.type==='task' && typeof value==='string' && tasks.some(task=>task.id===value))
  }).length,0),0)
  const relationSignals = [
    ['Task ↔ project',taskProjectLinks],
    ['Project ↔ client',projectClientLinks],
    ['Source ↔ page',sourcePageLinks],
    ['Source ↔ project',sourceProjectLinks],
    ['Page ↔ page',pageLinks],
    ['Collection relations',databaseLinks]
  ] as const
  const coverageItem = (id:string,label:string,domains:ReadonlyArray<readonly [string,number]>) => {
    const active=domains.filter(([,count])=>count>0)
    return {id,label,score:active.length?Math.round(active.length/domains.length*100)/10:null,evidence:active.length,basis:`${active.length} of ${domains.length} data areas active${active.length?' · '+active.map(([name])=>name).join(' · '):''}`}
  }
  const lifeDomains = [['Tasks',tasks.length],['Habits',habits.length],['Goals',goals.length],['Projects',projects.length],['Money',moneyEntries.length]] as const
  const studentDomains = [['Courses',studentData.courses.length],['Assignments',studentData.assignments.length],['Exams',studentData.exams.length],['Study log',studentData.sessions.length],['Timetable',studentData.schedule.length],['Gradebook',(studentData.grades??[]).length],['Attendance',(studentData.attendance??[]).length],['Lecture notes',(studentData.lectureNotes??[]).length]] as const
  const creatorDomains = [['Clients',workClients.length],['Client projects',projects.filter(project=>!!project.clientId).length],['Deliverables',workDeliverables.length],['Content pipeline',contentPipeline.length]] as const
  const brainDomains = [['Captured thoughts',notes.length],['Pages',pages.length],['Sources',knowledgeSources.length],['Collections',databases.length],['Knowledge links',pageLinks+sourcePageLinks+sourceProjectLinks]] as const
  const lifeInUse = lifeDomains.some(([,count])=>count>0)
  const studentInUse = studentDomains.some(([,count])=>count>0)
  const creatorInUse = creatorDomains.some(([,count])=>count>0)
  const brainInUse = brainDomains.some(([,count])=>count>0)
  const intelligenceInUse = relationSignals.some(([,count])=>count>0)
  const systemAssessment = [
    coverageItem('core','Core OS',[['Life OS',Number(lifeInUse)],['Student OS',Number(studentInUse)],['Creator / Work OS',Number(creatorInUse)],['Second Brain',Number(brainInUse)],['Intelligence',Number(intelligenceInUse)]]),
    coverageItem('life','Life OS',lifeDomains),
    coverageItem('student','Student OS',studentDomains),
    coverageItem('creator','Creator / Work OS',creatorDomains),
    coverageItem('brain','Second Brain',brainDomains),
    coverageItem('intelligence','Intelligence',relationSignals)
  ]
  const activeSystems = systemAssessment.filter(system=>system.score!==null).length
  const systemCoverageIndex = activeSystems?Math.round(systemAssessment.reduce((sum,system)=>sum+(system.score??0),0)/activeSystems*10):null
  const completedHabits = habits.filter(h=>h.kind!=='bad'&&isHabitDoneToday(h)).length
  const todayKey = dateKey(new Date())
  const todayMissed = goodHabits.filter(h => h.history?.[todayKey] === 'missed').length
  const todaySlips = badHabits.reduce((total,h) => total + (h.slips?.[todayKey] ?? (h.history?.[todayKey] === 'slip' ? 1 : 0)), 0)
  const weekDone = goodHabits.reduce((total,h) => total + habitWeekDays.filter(day => h.history?.[day.key] === 'done' || h.history?.[day.key] === true).length, 0)
  const weekRecorded = goodHabits.reduce((total,h) => total + habitWeekDays.filter(day => ['done','missed',true].includes(h.history?.[day.key] as string | boolean)).length, 0)
  const weekSlips = badHabits.reduce((total,h) => total + habitWeekDays.reduce((sum,day) => sum + (h.slips?.[day.key] ?? (h.history?.[day.key] === 'slip' ? 1 : 0)), 0), 0)
  const weekRate = weekRecorded ? Math.round(weekDone / weekRecorded * 100) : 0
  const daySignals = habitWeekDays.map(day => {
    const recorded = goodHabits.filter(h => ['done','missed',true].includes(h.history?.[day.key] as string | boolean))
    const done = recorded.filter(h => h.history?.[day.key] === 'done' || h.history?.[day.key] === true).length
    return { ...day, rate: recorded.length ? done / recorded.length : 0, count: done, recorded: recorded.length }
  })
  const focusPlaces = (profile?.focus.length ? places.filter(place => profile.focus.includes(place.name)) : places.slice(0, 3))
  function toggleSetupFocus(name: string) { setSetupFocus(current => current.includes(name) ? current.filter(item => item !== name) : [...current, name]) }
  function isHabitDoneToday(habit: Habit) { const value=habit.history?.[dateKey(new Date())]; return value==='done'||value===true||(habit.lastCheckInDate===dateKey(new Date())&&habit.done) }
  function recordHabitDay(habitId: string, value: 'done' | 'missed' | 'slip') { const key=dateKey(new Date()); setHabits(current=>current.map(habit=>habit.id!==habitId?habit:{...habit,done:value==='done',lastCheckInDate:key,history:{...(habit.history??{}),[key]:value},...(value==='slip'?{slips:{...(habit.slips??{}),[key]:(habit.slips?.[key]??0)+1}}:{})})) }
  function toggleHabit(habitId: string) { const habit=habits.find(item=>item.id===habitId); if(!habit)return; recordHabitDay(habitId,isHabitDoneToday(habit)?'missed':'done') }
  function finishSetup() {
    setProfile({ name: setupName.trim(), focus: setupFocus.length ? setupFocus : ['Tasks', 'Projects', 'Goals'], companion: setupCompanion }); setShowSetup(false)
    if (!readStored('forma.walkthrough.completed', false)) { setWalkthroughStep(0); setShowWalkthrough(true) }
  }
  const walkthrough = [
    { route:'Atlas', eyebrow:'01 / CORE OS', title:'Your whole system, in one view.', body:'The command centre brings the most important signals from every FORMA system into one calm overview. It is a live summary of your own records, not a dashboard filled with demo numbers.' },
    { route:'Tasks', eyebrow:'02 / LIFE OS', title:'Turn intentions into action.', body:'Keep one task register for personal, academic and professional actions. Set priority, due dates and project links so work stays connected instead of duplicated.' },
    { route:'Calendar', eyebrow:'03 / LIFE OS', title:'Give commitments a place in time.', body:'Use the block calendar or the scrollable timetable. Tasks, classes, assignments, exams, work deliverables and publishing dates share one calendar.' },
    { route:'Habits', eyebrow:'04 / LIFE OS', title:'Build practices. Record patterns honestly.', body:'Record good habits as completed or missed. For habits you want to reduce, log each slip when it happens. Unrecorded days stay unknown.' },
    { route:'Goals', eyebrow:'05 / LIFE OS', title:'Give longer-term effort a direction.', body:'Set measurable outcomes, update progress and keep target dates visible. Goals stay distinct from the tasks that move them forward.' },
    { route:'Projects', eyebrow:'06 / LIFE OS', title:'Keep complex work connected.', body:'Organise projects through planning, active, paused and complete states. Link tasks to projects so next actions remain attached to the outcome.' },
    { route:'Money', eyebrow:'07 / LIFE OS', title:'Understand your money flow.', body:'Record income and expenses, organise categories and monitor your monthly budget. Your entries stay part of your private workspace.' },
    { route:'Student OS', eyebrow:'08 / STUDENT OS', title:'Run your academic life in one place.', body:'Connect courses, assignments, class timetable, exams, grades, attendance, lecture notes and focused study sessions. Academic deadlines also appear in the universal calendar.' },
    { route:'Creator OS', eyebrow:'09 / CREATOR & WORK OS', title:'Move professional work from idea to delivery.', body:'Manage client relationships, engagements, deliverables and content publishing. Work records connect to the shared project, task and calendar systems.' },
    { route:'Knowledge', eyebrow:'10 / SECOND BRAIN', title:'Capture knowledge you can actually reuse.', body:'Save thoughts and sources, organise reading, and connect what you learn to pages and projects. Your Second Brain is a working knowledge base, not just a notes list.' },
    { route:'Workspace', eyebrow:'11 / SECOND BRAIN', title:'Shape your own information space.', body:'Create freeform pages and structured collections. Use pages for thinking and collections for repeatable records with properties and linked tasks or pages.' },
    { route:'Graph', eyebrow:'12 / SECOND BRAIN', title:'See how your information connects.', body:'Explore relationships between pages, tasks, projects, sources and collection records. Connections only appear when the underlying records are actually linked.' },
    { route:'Intelligence', eyebrow:'13 / INTELLIGENCE', title:'Read the signals across all six systems.', body:'Review deadlines, execution, academic runway, habit observations, knowledge flow and system coverage. Insights are derived from saved records; they do not invent missing data.' },
    { route:'Settings', eyebrow:'14 / YOUR SYSTEM', title:'Make FORMA work your way.', body:'Choose one of five appearance presets, manage your profile, and export or restore a portable workspace backup. You can replay this tour from the top bar.' },
  ] as const
  function finishWalkthrough() { setShowWalkthrough(false); localStorage.setItem('forma.walkthrough.completed', JSON.stringify(true)); window.dispatchEvent(new Event('forma:local-change')) }

  const visibleTasks = useMemo(() => tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.area.toLowerCase().includes(search.toLowerCase()) || (t.projectId ? projects.find(p => p.id === t.projectId)?.title.toLowerCase().includes(search.toLowerCase()) : false)), [tasks, projects, search])
  const visibleProjects = useMemo(() => projects.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase())), [projects, search])
  const visibleGoals = useMemo(() => goals.filter(g => g.title.toLowerCase().includes(search.toLowerCase()) || g.description.toLowerCase().includes(search.toLowerCase())), [goals, search])
  const visibleHabits = useMemo(() => habits.filter(h => h.title.toLowerCase().includes(search.toLowerCase()) || h.detail.toLowerCase().includes(search.toLowerCase())), [habits, search])
  const visibleNotes = useMemo(() => notes.filter(n => n.text.toLowerCase().includes(search.toLowerCase())), [notes, search])
  const visiblePages = useMemo(() => pages.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) || p.blocks.some(b => b.content.toLowerCase().includes(search.toLowerCase()))), [pages, search])
  const selectedPage = pages.find(p => p.id === selectedPageId)
  const selectedDatabase = databases.find(db => db.id === selectedDatabaseId)
  const visibleDatabaseRecords = selectedDatabase ? (() => {
    const filtered = selectedDatabase.records.filter(record => {
      if (!selectedDatabase.filterPropertyId || !selectedDatabase.filterValue) return true
      const value = selectedDatabase.filterPropertyId === 'title' ? record.title : record.values[selectedDatabase.filterPropertyId]
      return String(value ?? '').toLowerCase().includes(selectedDatabase.filterValue.toLowerCase())
    })
    const sortId = selectedDatabase.sortPropertyId || 'title'
    const direction = selectedDatabase.sortDirection === 'desc' ? -1 : 1
    return [...filtered].sort((left,right) => {
      const a = sortId === 'title' ? left.title : left.values[sortId]
      const b = sortId === 'title' ? right.title : right.values[sortId]
      if (typeof a === 'number' && typeof b === 'number') return (a-b)*direction
      if (typeof a === 'boolean' && typeof b === 'boolean') return (Number(a)-Number(b))*direction
      return String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric:true, sensitivity:'base' })*direction
    })
  })() : []
  const visibleDatabases = useMemo(() => databases.filter(db => db.title.toLowerCase().includes(search.toLowerCase()) || db.records.some(record => record.title.toLowerCase().includes(search.toLowerCase()) || Object.values(record.values).some(value => String(value).toLowerCase().includes(search.toLowerCase())))), [databases, search])
  const filteredTasks = tasks.filter(t => (filter === 'All' || (filter === 'Open' ? !t.done : t.done)) && (t.title.toLowerCase().includes(search.toLowerCase()) || t.area.toLowerCase().includes(search.toLowerCase()) || (t.projectId ? (projects.find(p => p.id === t.projectId)?.title || '').toLowerCase().includes(search.toLowerCase()) : false)))

  function openModal(kind: 'task' | 'capture' | 'habit') {
    setEditingTaskId(null); setModal(kind); setDraft(''); setDetail(''); setPriority('Normal'); setTaskProjectId(''); setTaskDueDate(''); setTaskStartTime(''); setTaskDuration(60)
  }
  function editTask(task: Task) {
    setEditingTaskId(task.id); setDraft(task.title); setDetail(''); setPriority(task.priority)
    setTaskProjectId(task.projectId || ''); setTaskDueDate(task.dueDate || '')
    setTaskStartTime(task.startTime || ''); setTaskDuration(task.durationMinutes || 60); setModal('task')
  }
  function addItem() {
    const value = draft.trim()
    if (!value || !modal) return
    if (modal === 'task') setTasks(current => editingTaskId ? current.map(task => task.id === editingTaskId ? { ...task, title: value, priority, projectId: taskProjectId || undefined, dueDate: taskDueDate || undefined, startTime: taskStartTime || undefined, durationMinutes: taskStartTime ? taskDuration : undefined } : task) : [{ id: crypto.randomUUID(), title: value, area: 'Personal', done: false, priority, ...(taskProjectId ? { projectId: taskProjectId } : {}), ...(taskDueDate ? { dueDate: taskDueDate } : {}), ...(taskStartTime ? { startTime: taskStartTime, durationMinutes: taskDuration } : {}) }, ...current])
    if (modal === 'habit') setHabits(current => [{ id: crypto.randomUUID(), title: value, detail: detail.trim() || (habitKind==='good'?'Positive daily practice':'Pattern to reduce'), done: false, kind: habitKind }, ...current])
    if (modal === 'capture') setNotes(current => [{ id: crypto.randomUUID(), text: value, createdAt: new Date().toISOString() }, ...current])
    setDraft(''); setDetail(''); setHabitKind('good'); setTaskStartTime(''); setTaskDuration(60); setEditingTaskId(null); setModal(null)
  }
  function openWorkspaceDialog(dialog: WorkspaceDialog) {
    setDialogValues(Object.fromEntries(dialog.fields.map(field => [field.id, field.value ?? ''])))
    setWorkspaceDialog(dialog)
  }
  function submitWorkspaceDialog() {
    if (!workspaceDialog) return
    const values = dialogValues
    const action = workspaceDialog.onConfirm
    setWorkspaceDialog(null)
    action(values)
  }
  function createKnowledgeSource() {
    openWorkspaceDialog({ title: 'Save a source', description: 'Add an article, video, book, course or reference. Keep the original source and connect it to the work it supports.', confirmLabel: 'Save to library', fields: [
      {id:'title',label:'TITLE',placeholder:'What is this resource called?'},
      {id:'url',label:'SOURCE URL',placeholder:'https://…'},
      {id:'kind',label:'RESOURCE TYPE',type:'select',value:'Article',options:['Article','Video','Book','Course','Paper','Website','Other']},
      {id:'topic',label:'TOPIC / SUBJECT',placeholder:'e.g. Systems thinking'},
      {id:'pageId',label:'LINK TO PAGE',type:'select',value:'',options:['',...pages.map(page=>page.id)],optionLabels:Object.fromEntries(pages.map(page=>[page.id,page.title||'Untitled page']))},
      {id:'projectId',label:'SUPPORTING PROJECT',type:'select',value:'',options:['',...projects.map(project=>project.id)],optionLabels:Object.fromEntries(projects.map(project=>[project.id,project.title]))},
      {id:'note',label:'WHY IT MATTERS',placeholder:'A short note about what you want to learn or use'}
    ], onConfirm: values => {
      const title=values.title?.trim(), rawUrl=values.url?.trim(); if(!title||!rawUrl) return
      let url=''; try { const parsed=new URL(rawUrl); if(!['http:','https:'].includes(parsed.protocol)) return; url=parsed.toString() } catch { return }
      setKnowledgeSources(current=>[{id:crypto.randomUUID(),title,url,kind:(values.kind||'Article') as KnowledgeSource['kind'],topic:values.topic?.trim()??'',status:'Inbox',pageId:values.pageId||undefined,projectId:values.projectId||undefined,note:values.note?.trim()??'',createdAt:new Date().toISOString()},...current])
    }})
  }
  function createDatabase() {
    openWorkspaceDialog({
      title: 'Create a collection',
      description: 'Give this collection a clear name. You can add fields and records next.',
      confirmLabel: 'Create collection',
      fields: [{ id: 'title', label: 'COLLECTION NAME', placeholder: 'e.g. Reading list' }],
      onConfirm: ({ title }) => {
        const clean = title?.trim()
        if (!clean) return
        const database: Database = { id: crypto.randomUUID(), title: clean, properties: [{ id: crypto.randomUUID(), name: 'Status', type: 'select', options: ['Not started', 'In progress', 'Done'] }, { id: crypto.randomUUID(), name: 'Notes', type: 'text' }], records: [], updatedAt: new Date().toISOString() }
        setDatabases(current => [database, ...current]); setSelectedDatabaseId(database.id); setActive('Database')
      }
    })
  }
  function updateDatabase(updater: (database: Database) => Database) {
    setDatabases(current => current.map(db => db.id === selectedDatabaseId ? updater({ ...db, updatedAt: new Date().toISOString() }) : db))
  }
  function addDatabaseProperty() {
    if (!selectedDatabase) return
    openWorkspaceDialog({
      title: 'Add a property',
      description: 'Choose a name and the kind of information this field should hold.',
      confirmLabel: 'Continue',
      fields: [{ id: 'name', label: 'PROPERTY NAME', placeholder: 'e.g. Status' }],
      onConfirm: ({ name }) => {
        const cleanName = name?.trim()
        if (!cleanName) return
        openWorkspaceDialog({
          title: 'Choose a field type',
          description: 'The field type determines how each record stores this information.',
          confirmLabel: 'Next',
          fields: [{ id: 'type', label: 'FIELD TYPE', type: 'select', value: 'text', options: ['text','number','select','checkbox','date','page','task'] }],
          onConfirm: ({ type }) => {
            const propertyType = type as Property['type']
            const saveProperty = (options?: string[]) => updateDatabase(db => ({ ...db, properties: [...db.properties, { id: crypto.randomUUID(), name: cleanName, type: propertyType, options }] }))
            if (propertyType !== 'select') { saveProperty(); return }
            openWorkspaceDialog({
              title: 'Set your options',
              description: 'Separate each option with a comma. You can change these later.',
              confirmLabel: 'Add property',
              fields: [{ id: 'options', label: 'OPTIONS', value: 'Not started, In progress, Done', placeholder: 'Option one, Option two' }],
              onConfirm: ({ options }) => saveProperty((options || '').split(',').map(value => value.trim()).filter(Boolean))
            })
          }
        })
      }
    })
  }
  function setDatabaseView(view: DatabaseView) {
    updateDatabase(db => ({ ...db, view }))
  }
  function editDatabaseRecord(record: DatabaseRecord) {
    if (!selectedDatabase) return
    const editableProperties = selectedDatabase.properties.filter(property => property.type !== 'page' && property.type !== 'task')
    const fields: DialogField[] = [
      { id: 'title', label: 'RECORD NAME', value: record.title, placeholder: 'Record name' },
      ...editableProperties.map(property => ({
        id: property.id,
        label: property.name.toUpperCase(),
        value: property.type === 'checkbox' ? (record.values[property.id] ? 'Yes' : 'No') : String(record.values[property.id] ?? ''),
        type: property.type === 'select' || property.type === 'checkbox' ? 'select' as const : 'text' as const,
        options: property.type === 'checkbox' ? ['No', 'Yes'] : property.type === 'select' ? (property.options ?? []) : undefined,
        placeholder: property.type === 'date' ? 'YYYY-MM-DD' : property.type === 'number' ? '0' : 'Add a value'
      }))
    ]
    openWorkspaceDialog({
      title: 'Edit record',
      description: 'Update the record and its collection properties.',
      confirmLabel: 'Save changes',
      fields,
      onConfirm: values => updateDatabase(db => ({
        ...db,
        records: db.records.map(item => item.id !== record.id ? item : {
          ...item,
          title: values.title?.trim() || item.title,
          values: Object.fromEntries(Object.entries(item.values).map(([key, value]) => {
            const property = editableProperties.find(candidate => candidate.id === key)
            if (!property) return [key, value]
            const next = values[key] ?? ''
            return [key, property.type === 'number' ? (next === '' ? 0 : Number(next)) : property.type === 'checkbox' ? next === 'Yes' : next]
          }))
        })
      }))
    })
  }
  function renderDatabaseRecord(record: DatabaseRecord, compact = false) {
    return <article className={compact ? 'database-record-card compact' : 'database-record-card'} key={record.id} role="button" tabIndex={0} onClick={() => editDatabaseRecord(record)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); editDatabaseRecord(record) } }} title="Open record details">
      <b>{record.title}</b>
      <div>{selectedDatabase?.properties.filter(property => property.type !== 'page' && property.type !== 'task' && String(record.values[property.id] ?? '') !== '').slice(0, compact ? 2 : 4).map(property => <span key={property.id}><small>{property.name}</small>{property.type === 'checkbox' ? (record.values[property.id] ? 'Yes' : 'No') : String(record.values[property.id])}</span>)}</div>
    </article>
  }
  function addDatabaseRecord() {
    if (!selectedDatabase) return
    const properties = selectedDatabase.properties
    openWorkspaceDialog({
      title: 'New record',
      description: 'Give this item a name. You can fill in its properties in the collection.',
      confirmLabel: 'Add record',
      fields: [{ id: 'title', label: 'RECORD NAME', placeholder: 'e.g. The design of everyday things' }],
      onConfirm: ({ title }) => {
        const clean = title?.trim()
        if (!clean) return
        const values: DatabaseRecord['values'] = {}
        properties.forEach(property => { values[property.id] = property.type === 'checkbox' ? false : property.type === 'number' ? 0 : property.type === 'select' ? (property.options?.[0] ?? '') : '' })
        updateDatabase(db => ({ ...db, records: [{ id: crypto.randomUUID(), title: clean, values }, ...db.records] }))
      }
    })
  }
  function createProject() {
    openWorkspaceDialog({
      title: 'Start a project',
      description: 'Give a professional engagement, business initiative or creative body of work a home.',
      confirmLabel: 'Create project',
      fields: [{ id: 'title', label: 'PROJECT NAME', placeholder: 'e.g. Brand identity redesign' }, { id: 'clientId', label: 'CLIENT', type: 'select', value: '', options: ['', ...workClients.map(client => client.id)], optionLabels: Object.fromEntries(workClients.map(client => [client.id, client.name+(client.organisation?' · '+client.organisation:'')])) }],
      onConfirm: ({ title, clientId }) => {
        const clean = title?.trim()
        if (!clean) return
        const project: Project = { id: crypto.randomUUID(), title: clean, description: '', status: 'Planning', dueDate: '', ...(clientId ? {clientId} : {}) }
        setProjects(current => [project, ...current])
      }
    })
  }
  function createWorkClient() {
    openWorkspaceDialog({ title: 'Add a client', description: 'Keep the relationship and its active work in one place.', confirmLabel: 'Save client', fields: [{id:'name',label:'CONTACT NAME',placeholder:'Full name'},{id:'organisation',label:'ORGANISATION',placeholder:'Company or brand'},{id:'email',label:'EMAIL',placeholder:'name@example.com'},{id:'status',label:'RELATIONSHIP',type:'select',value:'Lead',options:['Lead','Active','Past']}], onConfirm: values => {
      const name=values.name?.trim(); if(!name) return
      setWorkClients(current=>[{id:crypto.randomUUID(),name,organisation:values.organisation?.trim()??'',email:values.email?.trim()??'',status:(values.status||'Lead') as WorkClient['status']},...current])
    }})
  }
  function createWorkDeliverable() {
    openWorkspaceDialog({ title: 'Create a deliverable', description: 'Track an actual piece of work with an owner relationship, project and delivery date.', confirmLabel: 'Create deliverable', fields: [{id:'title',label:'DELIVERABLE',placeholder:'e.g. Homepage design'},{id:'clientId',label:'CLIENT',type:'select',value:'',options:['',...workClients.map(client=>client.id)],optionLabels:Object.fromEntries(workClients.map(client=>[client.id,client.name+(client.organisation?' · '+client.organisation:'')]))},{id:'projectId',label:'PROJECT',type:'select',value:'',options:['',...projects.map(project=>project.id)],optionLabels:Object.fromEntries(projects.map(project=>[project.id,project.title]))},{id:'dueDate',label:'DUE DATE',placeholder:'YYYY-MM-DD'}], onConfirm: values => {
      const title=values.title?.trim(); if(!title) return
      setWorkDeliverables(current=>[{id:crypto.randomUUID(),title,clientId:values.clientId||undefined,projectId:values.projectId||undefined,dueDate:values.dueDate?.trim()??'',status:'Not started'},...current])
    }})
  }
  function createContentItem() {
    openWorkspaceDialog({ title: 'Add to content pipeline', description: 'Capture a piece of content before it moves through production.', confirmLabel: 'Add to pipeline', fields: [{id:'title',label:'CONTENT TITLE',placeholder:'What are you creating?'},{id:'channel',label:'CHANNEL',type:'select',value:'Other',options:['YouTube','Instagram','TikTok','Newsletter','Blog','Podcast','Other']},{id:'publishDate',label:'TARGET DATE',placeholder:'YYYY-MM-DD'}], onConfirm: values => {
      const title=values.title?.trim(); if(!title) return
      setContentPipeline(current=>[{id:crypto.randomUUID(),title,channel:values.channel||'Other',publishDate:values.publishDate?.trim()??'',status:'Idea'},...current])
    }})
  }
  function createGoal() {
    openWorkspaceDialog({
      title: 'Set a goal',
      description: 'Make the destination concrete. You can define its measure and target next.',
      confirmLabel: 'Create goal',
      fields: [{ id: 'title', label: 'GOAL', placeholder: 'What do you want to achieve?' }],
      onConfirm: ({ title }) => {
        const clean = title?.trim()
        if (!clean) return
        const goal: Goal = { id: crypto.randomUUID(), title: clean, description: '', progress: 0, target: 100, unit: '%', dueDate: '' }
        setGoals(current => [goal, ...current])
      }
    })
  }
  function updateProject(id: string, patch: Partial<Project>) {
    setProjects(current => current.map(project => project.id === id ? { ...project, ...patch } : project))
  }
  function updateGoal(id: string, patch: Partial<Goal>) {
    setGoals(current => current.map(goal => goal.id === id ? { ...goal, ...patch } : goal))
  }
  function addProjectTask(projectId: string) {
    openWorkspaceDialog({
      title: 'Add a project task',
      description: 'Capture the next concrete action for this project.',
      confirmLabel: 'Add task',
      fields: [{ id: 'title', label: 'TASK', placeholder: 'What is the next step?' }],
      onConfirm: ({ title }) => {
        const clean = title?.trim()
        if (!clean) return
        setTasks(current => [{ id: crypto.randomUUID(), title: clean, area: 'Project', done: false, priority: 'Normal', projectId }, ...current])
      }
    })
  }
  function createPage() {
    const page: Page = { id: crypto.randomUUID(), title: 'Untitled page', blocks: [{ id: crypto.randomUUID(), type: 'text', content: '' }], linkedPageIds: [], updatedAt: new Date().toISOString() }
    setPages(current => [page, ...current]); setSelectedPageId(page.id); setActive('Page')
  }
  function updatePage(updater: (page: Page) => Page) {
    setPages(current => current.map(page => page.id === selectedPageId ? updater({ ...page, updatedAt: new Date().toISOString() }) : page))
  }
  function addBlock(type: Block['type']) {
    updatePage(page => ({ ...page, blocks: [...page.blocks, { id: crypto.randomUUID(), type, content: '', checked: false }] }))
  }
  function addBlockAfter(blockId: string, type: Block['type']) {
    updatePage(page => {
      const index = page.blocks.findIndex(block => block.id === blockId)
      const next = [...page.blocks]
      next.splice(index < 0 ? next.length : index + 1, 0, { id: crypto.randomUUID(), type, content: '', checked: false })
      return { ...page, blocks: next }
    })
  }
  function moveBlock(blockId: string, direction: -1 | 1) {
    updatePage(page => {
      const index = page.blocks.findIndex(block => block.id === blockId)
      const nextIndex = index + direction
      if (index < 0 || nextIndex < 0 || nextIndex >= page.blocks.length) return page
      const blocks = [...page.blocks]
      ;[blocks[index], blocks[nextIndex]] = [blocks[nextIndex], blocks[index]]
      return { ...page, blocks }
    })
  }

  function exportWorkspace() {
    const backup = {
      format: 'forma-workspace-backup', version: 1, exportedAt: new Date().toISOString(),
      workspace: { profile, tasks, projects, goals, habits, moneyEntries, monthlyBudget, notes, knowledgeSources, pages, databases, studentData, workClients, workDeliverables, contentPipeline }
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `forma-backup-${dateKey(new Date())}.json`
    document.body.appendChild(anchor); anchor.click(); anchor.remove()
    URL.revokeObjectURL(url)
  }
  async function importWorkspace(file?: File) {
    if (!file) return
    try {
      const backup = JSON.parse(await file.text())
      const data = backup?.workspace
      if (backup?.format !== 'forma-workspace-backup' || backup?.version !== 1 || !data ||
        !Array.isArray(data.tasks) || !Array.isArray(data.projects) || !Array.isArray(data.goals) ||
        !Array.isArray(data.habits) || !Array.isArray(data.notes) || !Array.isArray(data.pages) || !Array.isArray(data.databases)) {
        openWorkspaceDialog({ title: 'Backup not recognised', description: 'This file is not a valid FORMA workspace backup. Your current workspace has not been changed.', confirmLabel: 'Close', fields: [], onConfirm: () => {} })
        return
      }
      openWorkspaceDialog({
        title: 'Replace this workspace?',
        description: 'Importing this backup replaces the current workspace on this account. Export your current data first if you want to keep a separate copy.',
        confirmLabel: 'Import backup',
        fields: [],
        onConfirm: () => {
          setProfile(data.profile ?? null)
          setTasks(data.tasks); setProjects(data.projects); setWorkClients(data.workClients ?? []); setWorkDeliverables(data.workDeliverables ?? []); setContentPipeline(data.contentPipeline ?? []); setGoals(data.goals)
          setHabits(data.habits); setMoneyEntries(data.moneyEntries ?? []); setMonthlyBudget(data.monthlyBudget ?? 0); setNotes(data.notes); setKnowledgeSources(data.knowledgeSources ?? []); setPages(data.pages); setDatabases(data.databases); setStudentData(data.studentData ?? { courses:[], assignments:[], exams:[], sessions:[], schedule:[] })
          setSelectedPageId(null); setSelectedDatabaseId(null); setActive('Atlas')
          openWorkspaceDialog({ title: 'Backup restored', description: 'Your workspace has been imported. FORMA will sync the restored data.', confirmLabel: 'Done', fields: [], onConfirm: () => {} })
        }
      })
    } catch {
      openWorkspaceDialog({ title: 'Import failed', description: 'Could not read this backup file. Your current workspace was not changed.', confirmLabel: 'Close', fields: [], onConfirm: () => {} })
    }
  }

  function newForActive() {
    if (active === 'Workspace' || active === 'Page') createPage()
    else if (active === 'Database') addDatabaseRecord()
    else if (active === 'Projects') createProject()
    else if (active === 'Creator OS') createWorkDeliverable()
    else if (active === 'Goals') createGoal()
    else if (active === 'Habits') openModal('habit')
    else if (active === 'Knowledge' || active === 'Journal') createKnowledgeSource()
    else openModal('task')
  }

  const graphNodes = [
    ...pages.map(item => ({ id: 'page:' + item.id, type: 'PAGE', group: 'Pages' as const, title: item.title || 'Untitled page', subtitle: item.blocks.length + ' BLOCKS', route: 'Page', targetId: item.id })),
    ...tasks.map(item => ({ id: 'task:' + item.id, type: 'TASK', group: 'Life' as const, title: item.title, subtitle: item.done ? 'COMPLETED' : 'OPEN TASK', route: 'Tasks', targetId: item.id })),
    ...projects.map(item => ({ id: 'project:' + item.id, type: 'PROJECT', group: 'Life' as const, title: item.title, subtitle: item.status.toUpperCase(), route: 'Projects', targetId: item.id })),
    ...goals.map(item => ({ id: 'goal:' + item.id, type: 'GOAL', group: 'Life' as const, title: item.title, subtitle: Math.round(item.target ? item.progress / item.target * 100 : 0) + '% COMPLETE', route: 'Goals', targetId: item.id })),
    ...habits.map(item => ({ id: 'habit:' + item.id, type: 'HABIT', group: 'Life' as const, title: item.title, subtitle: item.done ? 'DONE TODAY' : 'IN RHYTHM', route: 'Habits', targetId: item.id })),
    ...notes.map(item => ({ id: 'note:' + item.id, type: 'NOTE', group: 'Knowledge' as const, title: item.text.slice(0, 52) || 'Untitled note', subtitle: new Date(item.createdAt).toLocaleDateString(), route: 'Knowledge', targetId: item.id })),
    ...knowledgeSources.map(item => ({ id: 'source:' + item.id, type: 'SOURCE', group: 'Knowledge' as const, title: item.title, subtitle: item.kind.toUpperCase()+' · '+item.status.toUpperCase(), route: 'Knowledge', targetId: item.id })),
    ...databases.flatMap(db => [
      { id: 'database:' + db.id, type: 'COLLECTION', group: 'Knowledge' as const, title: db.title, subtitle: db.records.length + ' RECORDS', route: 'Database', targetId: db.id },
      ...db.records.map(record => ({ id: 'record:' + db.id + ':' + record.id, type: 'RECORD', group: 'Knowledge' as const, title: record.title, subtitle: 'IN ' + db.title.toUpperCase(), route: 'Database', targetId: db.id }))
    ])
  ].map((node, index, all) => {
    const angle = (index / Math.max(all.length, 1)) * Math.PI * 2 - Math.PI / 2
    return { ...node, x: 50 + Math.cos(angle) * 39, y: 50 + Math.sin(angle) * 39 }
  })
  const graphEdges: Array<{ from: string; to: string; kind: string }> = [
    ...pages.flatMap(page => page.linkedPageIds.map(id => ({ from: 'page:' + page.id, to: 'page:' + id, kind: 'PAGE LINK' }))),
    ...tasks.filter(task => task.projectId && projects.some(project => project.id === task.projectId)).map(task => ({ from: 'task:' + task.id, to: 'project:' + task.projectId, kind: 'PROJECT TASK' })),
    ...knowledgeSources.flatMap(source => [
      ...(source.pageId && pages.some(page=>page.id===source.pageId) ? [{from:'source:'+source.id,to:'page:'+source.pageId,kind:'SOURCE NOTES'}] : []),
      ...(source.projectId && projects.some(project=>project.id===source.projectId) ? [{from:'source:'+source.id,to:'project:'+source.projectId,kind:'PROJECT REFERENCE'}] : [])
    ]),
    ...databases.flatMap(db => db.records.flatMap(record => db.properties.flatMap(property => {
      const value = record.values[property.id]
      if (property.type === 'page' && typeof value === 'string' && pages.some(page => page.id === value)) return [{ from: 'record:' + db.id + ':' + record.id, to: 'page:' + value, kind: 'PAGE RELATION' }]
      if (property.type === 'task' && typeof value === 'string' && tasks.some(task => task.id === value)) return [{ from: 'record:' + db.id + ':' + record.id, to: 'task:' + value, kind: 'TASK RELATION' }]
      return []
    })))
  ]
  const visibleGraphNodes = graphNodes.filter(node => graphFilter === 'All' || node.group === graphFilter)
  const visibleGraphIds = new Set(visibleGraphNodes.map(node => node.id))
  const visibleGraphEdges = graphEdges.filter(edge => visibleGraphIds.has(edge.from) && visibleGraphIds.has(edge.to))
  const selectedGraphNode = graphNodes.find(node => node.id === selectedGraphNodeId)
  const filteredKnowledgeNotes = notes.filter(note => note.text.toLowerCase().includes(knowledgeQuery.toLowerCase())).sort((a,b) => b.createdAt.localeCompare(a.createdAt))
  const filteredKnowledgePages = pages.filter(page => page.title.toLowerCase().includes(knowledgeQuery.toLowerCase()) || page.blocks.some(block => block.content.toLowerCase().includes(knowledgeQuery.toLowerCase()))).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt))
  const filteredKnowledgeSources = knowledgeSources.filter(source => (sourceFilter === 'All' || source.status === sourceFilter) && [source.title,source.topic,source.kind,source.note].some(value=>value.toLowerCase().includes(knowledgeQuery.toLowerCase()))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))

  return <div className={`forma-app ${dark ? 'night' : ''}`} data-appearance={appearancePreset}>
    <aside className="forma-sidebar">
      <button className="forma-symbol" onClick={() => setActive('Atlas')} aria-label="FORMA command centre"><span className="brand-mark">f.</span><span className="brand-word">FORMA<small>PERSONAL OPERATING SYSTEM</small></span></button>
      <div className="sidebar-workspace"><span className="sidebar-workspace-mark">A</span><span><b>{profile?.name || 'Personal workspace'}</b><small>{accountEmail || 'LOCAL WORKSPACE'}</small></span><span className="sidebar-workspace-menu">⌄</span></div>
      <div className="sidebar-nav">
        <div className="sidebar-group">
          <span className="sidebar-label">OVERVIEW</span>
          <button className={active === 'Atlas' ? 'system-nav-item active' : 'system-nav-item'} onClick={() => setActive('Atlas')}><Compass size={16}/><span>Command centre</span><kbd>⌘ 1</kbd></button>
        </div>
        <div className="sidebar-group">
          <span className="sidebar-label">LIFE OS <i>01</i></span>
          <button className={['Tasks','Calendar','Habits','Goals','Projects','Money'].includes(active) ? 'system-nav-item active' : 'system-nav-item'} onClick={() => setActive('Tasks')}><Activity size={16}/><span>Life workspace</span><small>{openTasks.length} open</small></button>
          <div className="sidebar-subnav">
            <button className={active==='Tasks'?'selected':''} onClick={()=>setActive('Tasks')}>Tasks</button>
            <button className={active==='Calendar'?'selected':''} onClick={()=>setActive('Calendar')}>Calendar</button>
            <button className={active==='Habits'?'selected':''} onClick={()=>setActive('Habits')}>Habits</button>
            <button className={active==='Goals'?'selected':''} onClick={()=>setActive('Goals')}>Goals</button>
            <button className={active==='Projects'?'selected':''} onClick={()=>setActive('Projects')}>Projects</button>
            <button className={active==='Money'?'selected':''} onClick={()=>setActive('Money')}>Money</button>
          </div>
        </div>
        <div className="sidebar-group">
          <span className="sidebar-label">STUDENT OS <i>02</i></span>
          <button className={active==='Student OS'?'system-nav-item active':'system-nav-item'} onClick={()=>setActive('Student OS')}><GraduationCap size={16}/><span>Academic workspace</span><small>{studentData.courses.length} courses</small></button>
        </div>
        <div className="sidebar-group">
          <span className="sidebar-label">CREATOR / WORK OS <i>03</i></span>
          <button className={active==='Creator OS'?'system-nav-item active':'system-nav-item'} onClick={()=>setActive('Creator OS')}><BriefcaseBusiness size={16}/><span>Studio workspace</span><small>{workDeliverables.filter(item=>item.status!=='Delivered').length} active</small></button>
        </div>
        <div className="sidebar-group">
          <span className="sidebar-label">SECOND BRAIN <i>04</i></span>
          <button className={['Workspace','Page','Database'].includes(active)?'system-nav-item active':'system-nav-item'} onClick={()=>setActive('Workspace')}><Grid2X2 size={16}/><span>Library</span><small>{pages.length+databases.length}</small></button>
          <button className={['Knowledge','Journal'].includes(active)?'system-nav-item active':'system-nav-item'} onClick={()=>setActive('Knowledge')}><BookOpen size={16}/><span>Knowledge desk</span><small>{knowledgeSources.length+notes.length}</small></button>
          <button className={active==='Graph'?'system-nav-item active':'system-nav-item'} onClick={()=>setActive('Graph')}><Network size={16}/><span>Connections</span></button>
        </div>
        <div className="sidebar-group">
          <span className="sidebar-label">INTELLIGENCE <i>05</i></span>
          <button className={active==='Intelligence'?'system-nav-item active':'system-nav-item'} onClick={()=>setActive('Intelligence')}><BrainCircuit size={16}/><span>Insights & signals</span></button>
        </div>
      </div>
      <div className="sidebar-bottom">
        <button className="sidebar-utility" onClick={()=>setActive('Settings')}><Settings2 size={15}/><span>Appearance & settings</span></button>
        <button className={active==='Settings'?'sidebar-utility active':'sidebar-utility'} onClick={()=>setActive('Settings')}><Settings2 size={15}/><span>Settings</span></button>
        <div className="sidebar-profile"><div className="rail-avatar">{(profile?.name||'A').slice(0,1).toUpperCase()}</div><span><b>{profile?.name||'Your space'}</b><small>{accountEmail||'PERSONAL WORKSPACE'}</small></span><button onClick={()=>setActive('Settings')} aria-label="Open account settings">···</button></div>
      </div>
    </aside>

    <main className="atlas-main">
      <header className="atlas-header">
        <div className="header-location"><span className="header-location-root">FORMA</span><span>/</span><b>{active === 'Atlas' ? 'Command centre' : active === 'Knowledge' || active === 'Journal' ? 'Second Brain / Knowledge' : active === 'Workspace' || active === 'Page' || active === 'Database' ? 'Second Brain / Library' : active === 'Creator OS' ? 'Creator / Work OS' : active === 'Student OS' ? 'Student OS' : active === 'Graph' ? 'Second Brain / Connections' : active}</b></div>
        <div className="header-tools">
          <span className="header-sync-state"><i className={syncState==='error'||syncState==='conflict'?'issue':''}/>{syncState === 'saving' ? 'Saving changes' : syncState === 'error' ? 'Sync issue' : syncState === 'conflict' ? 'Conflict' : syncState === 'offline' ? 'Offline · queued' : 'All changes saved'}</span>
          <button className="search-trigger" onClick={() => setShowSearch(true)}><Search size={15}/><span>Search anything</span><kbd>⌘ K</kbd></button>
          <button className="header-add" onClick={newForActive}><Plus size={15}/><span>Create</span></button>
        </div>
      </header>

      {hasConflict && <div className="sync-conflict-banner" role="alert"><div><strong>Cloud version changed</strong><span>Your edits on this device are preserved. Download a copy before switching to the newer cloud version.</span></div><div className="sync-conflict-actions"><button onClick={onDownloadLocalCopy}>Download this device’s copy</button><button onClick={onReloadCloud}>Load latest cloud version</button></div></div>}
      {active === 'Settings' ? <section className="module-view settings-view">
        <div className="module-eyebrow">FORMA / PREFERENCES</div>
        <div className="module-heading"><div><h1>Your<em> settings.</em></h1><p>Manage your workspace appearance and keep a portable copy of your data.</p></div></div>
        <div className="settings-grid">
          <article className="settings-card"><span>01 / APPEARANCE</span><h2>Choose your atmosphere.</h2><p>Choose a visual system for the entire workspace. Changes apply immediately and stay saved on this device.</p><div className="appearance-current"><span>ACTIVE PALETTE</span><b>{({ 'obsidian-gold':'OBSIDIAN & BURNISHED GOLD','midnight-amber':'MIDNIGHT SLATE & TACTICAL AMBER','shadow-forest':'SHADOW FOREST & SAGE','abyssal-crimson':'ABYSSAL NAVY & CRIMSON','espresso-copper':'SMOKED ESPRESSO & COPPER'} as Record<AppearancePreset,string>)[appearancePreset]}</b></div><div className="appearance-presets">{([{id:'obsidian-gold',label:'Obsidian & Burnished Gold',detail:'Stoic strategist · disciplined and elevated'},{id:'midnight-amber',label:'Midnight Slate & Tactical Amber',detail:'Vigilante · sharp and mission-focused'},{id:'shadow-forest',label:'Shadow Forest & Sage',detail:'Grounded commander · calm and composed'},{id:'abyssal-crimson',label:'Abyssal Navy & Crimson Edge',detail:'Relentless · focused and decisive'},{id:'espresso-copper',label:'Smoked Espresso & Copper',detail:'Gentle powerhouse · warm and understated'}] as const).map(preset=><button type="button" key={preset.id} aria-pressed={appearancePreset===preset.id} className={appearancePreset===preset.id?'active':''} onClick={()=>setAppearancePreset(preset.id)}><i className={'appearance-swatch '+preset.id}/><span><b>{preset.label}</b><small>{preset.detail}</small></span>{appearancePreset===preset.id?<span className="appearance-selected">ACTIVE</span>:null}</button>)}</div></article>
          <article className="settings-card"><span>02 / DATA PORTABILITY</span><h2>Your work belongs to you.</h2><p>Export pages, tasks, projects, goals, habits, money entries, notes, collections and your profile as a JSON backup.</p><button className="module-primary" onClick={exportWorkspace}><FileText size={14}/> Export workspace backup</button><label className="settings-import"><input type="file" accept="application/json,.json" onChange={event => { void importWorkspace(event.target.files?.[0]); event.currentTarget.value = '' }}/> <Plus size={14}/> Import a FORMA backup</label></article>
          <article className="settings-card"><span>03 / PERSONALISATION</span><h2>Shape your space.</h2><p>Update your name, focus areas and optional guidance preferences. Your existing work stays untouched.</p><button className="module-primary" onClick={() => { setSetupName(profile?.name || ''); setSetupFocus(profile?.focus || []); setSetupCompanion(profile?.companion || false); setShowSetup(true) }}><Settings2 size={14}/> Adjust your setup</button></article>
          <article className="settings-card"><span>04 / ACCOUNT & PRIVACY</span><h2>Private by default.</h2><p>Your signed-in workspace is stored in your private cloud workspace. Account access is controlled by your sign-in.</p><div className="settings-account">{accountEmail || 'Local workspace'}<small>{syncState === 'saved' ? 'CLOUD SYNC READY' : syncState.toUpperCase()}</small></div>{onSignOut && <button className="settings-text-action" onClick={onSignOut}>Sign out of FORMA <ArrowUpRight size={13}/></button>}</article>
        </div>
      </section> : active === 'Atlas' ? <div className="atlas-content planner-dashboard">
<section className="command-intro">
  <div><div className="command-overline"><span className="status-pip"/> PERSONAL OPERATING SYSTEM <i>·</i> {today.toUpperCase()}</div><h1>Your life.<br/><em>One connected system.</em></h1><p>Six workspaces. One place to see what matters, make progress and connect the pieces.</p></div>
  <div className="command-actions"><button className="command-secondary" onClick={()=>setShowSearch(true)}><Search size={14}/> Find anything</button><button className="command-primary" onClick={newForActive}><Plus size={15}/> Create new</button></div>
</section>
<section className="system-switchboard">
  <div className="switchboard-heading"><div><span>YOUR WORKSPACES</span><h2>Choose where to work.</h2></div><small>06 SYSTEMS <i>·</i> ONE ENVIRONMENT</small></div>
  <div className="system-switchboard-grid">
    <button className="system-launch core" onClick={()=>setActive('Atlas')}><span className="system-launch-index">00 / FOUNDATION</span><span className="system-launch-icon"><Compass size={18}/></span><b>Core OS</b><small>Command, priorities and your operating picture</small><strong>{openTasks.length+activeProjects.length} <i>active signals</i></strong><span className="system-launch-arrow"><ArrowUpRight size={15}/></span></button>
    <button className="system-launch life" onClick={()=>setActive('Tasks')}><span className="system-launch-index">01 / PERSONAL</span><span className="system-launch-icon"><Activity size={18}/></span><b>Life OS</b><small>Tasks, habits, goals, projects and money</small><strong>{openTasks.length} <i>open actions</i></strong><span className="system-launch-arrow"><ArrowUpRight size={15}/></span></button>
    <button className="system-launch student" onClick={()=>setActive('Student OS')}><span className="system-launch-index">02 / ACADEMIC</span><span className="system-launch-icon"><GraduationCap size={18}/></span><b>Student OS</b><small>Courses, assignments, exams and study</small><strong>{studentData.courses.length} <i>courses</i></strong><span className="system-launch-arrow"><ArrowUpRight size={15}/></span></button>
    <button className="system-launch creator" onClick={()=>setActive('Creator OS')}><span className="system-launch-index">03 / PROFESSIONAL</span><span className="system-launch-icon"><BriefcaseBusiness size={18}/></span><b>Creator / Work OS</b><small>Clients, deliverables and publishing</small><strong>{workClients.length+workDeliverables.filter(item=>item.status!=='Delivered').length} <i>work records</i></strong><span className="system-launch-arrow"><ArrowUpRight size={15}/></span></button>
    <button className="system-launch brain" onClick={()=>setActive('Knowledge')}><span className="system-launch-index">04 / KNOWLEDGE</span><span className="system-launch-icon"><BookOpen size={18}/></span><b>Second Brain</b><small>Sources, notes, pages and connections</small><strong>{knowledgeSources.length+notes.length+pages.length} <i>knowledge items</i></strong><span className="system-launch-arrow"><ArrowUpRight size={15}/></span></button>
    <button className="system-launch intelligence" onClick={()=>setActive('Intelligence')}><span className="system-launch-index">05 / SYNTHESIS</span><span className="system-launch-icon"><BrainCircuit size={18}/></span><b>Intelligence</b><small>Patterns, risks and cross-system signals</small><strong>{overdueTasks.length+overdueAssignments.length+overdueWorkDeliverables.length+overdueContentItems.length} <i>overdue signals</i></strong><span className="system-launch-arrow"><ArrowUpRight size={15}/></span></button>
  </div>
</section>
<div className="planner-dashboard-grid">
<aside className="planner-left-column">
<section className="planner-widget planner-navigation"><div className="planner-widget-heading">YOUR AREAS <span>{focusPlaces.length}</span></div>{focusPlaces.map(place=>{const Icon=place.icon;return <button key={place.name} onClick={()=>setActive(place.name)}><Icon size={15}/><span>{place.name}</span><ArrowUpRight size={12}/></button>})}<button className="planner-manage-link" onClick={()=>{setSetupName(profile?.name??'');setSetupFocus(profile?.focus??[]);setSetupCompanion(profile?.companion??false);setShowSetup(true)}}>Manage focus areas</button></section>
<section className="planner-widget planner-notes-widget"><div className="planner-widget-heading">RECENT CAPTURES <button onClick={()=>setActive('Knowledge')}>VIEW ALL ↗</button></div>{notes.slice(0,4).map(note=><button className="planner-note-item" key={note.id} onClick={()=>{setKnowledgeQuery(note.text);setActive('Knowledge')}}><span>{note.text}</span><small>{new Date(note.createdAt).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></button>)}{!notes.length&&<p className="planner-muted">Ideas you capture will appear here.</p>}<button className="planner-widget-add" onClick={()=>openModal('capture')}><Plus size={13}/> Capture an idea</button></section>
<section className="planner-widget"><div className="planner-widget-heading">WORKSPACE <span>{pages.length+databases.length}</span></div><p className="planner-muted">{pages.length} pages · {databases.length} collections</p><button className="planner-widget-add" onClick={()=>setActive('Workspace')}>Open your library <ArrowUpRight size={13}/></button></section>
</aside>
<main className="planner-main-column">
<section className="planner-widget life-balance-widget system-assessment-widget">
<div className="planner-widget-heading">SYSTEM COVERAGE <span>OPERATING HEALTH</span></div>
<div className="system-assessment-intro"><div><h2>How much of your operating system is in use?</h2><p>FORMA measures whether each system has useful records and working connections. It does not rate you or your life.</p></div><div className="system-assessment-index"><strong>{systemCoverageIndex===null?'—':systemCoverageIndex}</strong><span>{systemCoverageIndex===null?'AWAITING SIGNALS':'SYSTEM COVERAGE / 100'}</span></div></div>
<div className="life-balance-layout">
<div className="life-radar-wrap"><svg className="life-radar" viewBox="0 0 320 290" role="img" aria-label="Coverage of the six FORMA systems based on saved records and connections"><defs><linearGradient id="lifeRadarFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="var(--green)"/><stop offset="100%" stopColor="var(--violet)"/></linearGradient></defs>{[2,4,6,8,10].map(level=><polygon key={level} points={systemAssessment.map((_,index)=>{const angle=(Math.PI*2*index/systemAssessment.length)-Math.PI/2;const radius=level/10*94;return (160+Math.cos(angle)*radius)+','+(137+Math.sin(angle)*radius)}).join(' ')} className="life-radar-grid"/>)}{systemAssessment.map((area,index)=>{const angle=(Math.PI*2*index/systemAssessment.length)-Math.PI/2;return <line key={area.id} x1="160" y1="137" x2={160+Math.cos(angle)*94} y2={137+Math.sin(angle)*94} className="life-radar-axis"/>})}<polygon points={systemAssessment.map((area,index)=>{const angle=(Math.PI*2*index/systemAssessment.length)-Math.PI/2;const radius=(area.score??0)/10*94;return (160+Math.cos(angle)*radius)+','+(137+Math.sin(angle)*radius)}).join(' ')} className="life-radar-shape"/>{systemAssessment.map((area,index)=>{const angle=(Math.PI*2*index/systemAssessment.length)-Math.PI/2;const x=160+Math.cos(angle)*115;const y=137+Math.sin(angle)*115;return <text key={area.id} x={x} y={y} className="life-radar-label" textAnchor="middle" dominantBaseline="middle">{area.label}</text>})}</svg><div className="life-radar-center"><b>{activeSystems}/6</b><small>ACTIVE SYSTEMS</small></div></div>
<div className="system-assessment-list">{systemAssessment.map(area=><div className="system-assessment-row" key={area.id}><div className="system-assessment-row-top"><b>{area.label}</b><strong>{area.score===null?'—':area.score.toFixed(1)}</strong></div><div className="system-assessment-track"><i style={{width:(area.score??0)*10+'%'}}/></div><small>{area.score===null?'Not enough activity to assess':area.basis}</small></div>)}</div>
</div>
<div className="system-assessment-foot"><span>HOW THIS WORKS</span><p>Coverage reflects which capabilities are actually in use and which records are connected across the six FORMA systems. It describes system adoption and connected data, not your personal performance or wellbeing.</p></div>
</section><section className="planner-widget planner-tasks-widget"><div className="planner-widget-heading">TODAY’S TASKS <button onClick={()=>setActive('Tasks')}>OPEN TASK REGISTER ↗</button></div><div className="planner-task-list">{openTasks.slice(0,7).map(task=><div className="planner-task-line" key={task.id}><button aria-label={'Complete '+task.title} onClick={()=>setTasks(list=>list.map(t=>t.id===task.id?{...t,done:true}:t))}><Circle size={15}/></button><span>{task.title}</span>{task.dueDate&&<small>{task.dueDate}</small>}<i className={task.priority==='High'?'high':''}>{task.priority}</i></div>)}{!openTasks.length&&<p className="planner-muted">No open tasks. Add one whenever something needs your attention.</p>}</div><button className="planner-widget-add" onClick={()=>openModal('task')}><Plus size={13}/> New task</button></section>
<section className="planner-widget planner-habits-widget"><div className="planner-widget-heading">HABIT TRACKER <button onClick={()=>setActive('Habits')}>OPEN ANALYTICS ↗</button></div><div className="planner-habit-summary"><div><b>{completedHabits}<small> / {goodHabits.length}</small></b><span>completed today</span></div><div className="planner-habit-progress"><i style={{width:(goodHabits.length?completedHabits/goodHabits.length*100:0)+'%'}}/></div><strong>{goodHabits.length?Math.round(completedHabits/goodHabits.length*100):0}%</strong></div><div className="planner-habit-list">{goodHabits.slice(0,6).map(habit=><button key={habit.id} className={isHabitDoneToday(habit)?'done':''} onClick={()=>toggleHabit(habit.id)}><span className="planner-habit-check">{isHabitDoneToday(habit)&&<Check size={12}/>}</span><span><b>{habit.title}</b><small>{habit.detail}</small></span><i>{isHabitDoneToday(habit)?'DONE':'CHECK IN'}</i></button>)}{!goodHabits.length&&<p className="planner-muted">No good habits tracked yet. Add one to start recording daily check-ins.</p>}</div>{badHabits.length>0&&<div className="planner-bad-habits-quick"><span>REDUCE / SLIPS</span>{badHabits.slice(0,3).map(habit=>{const slips=habit.slips?.[todayKey]??(habit.history?.[todayKey]==='slip'?1:0);return <div key={habit.id}><b>{habit.title}</b><small>{slips} logged today</small><button onClick={()=>recordHabitDay(habit.id,'slip')}>+ Log slip</button></div>})}<button className="planner-widget-add" onClick={()=>setActive('Habits')}>Open habit register ↗</button></div>}<div className="planner-history"><div className="planner-history-title"><b>LAST 7 DAYS</b><span>RECORDED CHECK-INS</span></div><div className="planner-history-head"><span>HABIT</span>{habitWeekDays.map(day=><small key={day.key}>{day.label}</small>)}</div>{habits.slice(0,6).map(habit=><div className={'planner-history-row '+(habit.kind==='bad'?'bad-history-row':'')} key={habit.id}><b>{habit.title}</b>{habitWeekDays.map(day=>{const value=habit.history?.[day.key];const slips=habit.slips?.[day.key]??(value==='slip'?1:0);const checked=value==='done'||value===true||(day.key===todayKey&&isHabitDoneToday(habit));return <span className={habit.kind==='bad'?(slips?'slipped':''):(checked?'checked':'')} key={day.key} title={day.key+(habit.kind==='bad'?(slips?' · '+slips+' slips':' · no slips recorded'):(checked?' completed':' not recorded'))}>{habit.kind==='bad'?(slips||''):(checked?'✓':'')}</span>})}</div>)}{!habits.length&&<p className="planner-muted">Your recorded habit check-ins will build this history.</p>}</div><p className="planner-data-note">Past check-ins appear only when recorded. No history is guessed.</p></section>
<section className="planner-widget planner-goals-widget"><div className="planner-widget-heading">GOALS IN PROGRESS <button onClick={()=>setActive('Goals')}>VIEW GOALS ↗</button></div>{goals.slice(0,4).map(goal=>{const pct=goal.target>0?Math.min(100,Math.round(goal.progress/goal.target*100)):0;return <button className="planner-goal-row" key={goal.id} onClick={()=>setActive('Goals')}><span>{goal.title}</span><b>{pct}%</b><i><span style={{width:pct+'%'}}/></i></button>})}{!goals.length&&<p className="planner-muted">Goals you set will appear here.</p>}</section>
</main>
<aside className="planner-right-column">
<section className="planner-widget planner-quick-widget"><div className="planner-widget-heading">QUICK ACTIONS</div><button onClick={()=>{setCalendarDate(new Date());setCalendarMode('day');setActive('Calendar')}}><Plus size={14}/> Plan my day</button><button onClick={()=>openModal('task')}><Plus size={14}/> New task</button><button onClick={()=>openModal('capture')}><Plus size={14}/> New note</button><button onClick={()=>openModal('habit')}><Plus size={14}/> New habit</button><button onClick={createProject}><Plus size={14}/> New project</button><button onClick={createGoal}><Plus size={14}/> New goal</button><button onClick={createPage}><Plus size={14}/> New page</button></section>
<section className="planner-widget planner-projects-widget"><div className="planner-widget-heading">ACTIVE PROJECTS <button onClick={()=>setActive('Projects')}>VIEW ALL ↗</button></div>{projects.filter(p=>p.status==='Active'||p.status==='Planning').slice(0,4).map(project=>{const linked=tasks.filter(task=>task.projectId===project.id);const done=linked.filter(task=>task.done).length;const pct=linked.length?Math.round(done/linked.length*100):0;return <button className="planner-project-item" key={project.id} onClick={()=>setActive('Projects')}><b>{project.title||'Untitled project'}</b><small>{project.status} · {linked.length} actions</small><i><span style={{width:pct+'%'}}/></i></button>})}{!projects.length&&<p className="planner-muted">Start a project to keep related actions together.</p>}<button className="planner-widget-add" onClick={createProject}><Plus size={13}/> New project</button></section>
<section className="planner-widget planner-week-widget"><div className="planner-widget-heading">COMING UP <button onClick={()=>setActive('Calendar')}>CALENDAR ↗</button></div>{Array.from({length:5},(_,index)=>{const day=new Date();day.setHours(0,0,0,0);day.setDate(day.getDate()+index);const key=dateKey(day);const events=[...tasks.filter(t=>t.dueDate===key&&!t.done).map(t=>({id:t.id,title:t.title,kind:'TASK'})),...projects.filter(p=>p.dueDate===key).map(p=>({id:p.id,title:p.title,kind:'PROJECT'})),...goals.filter(g=>g.dueDate===key).map(g=>({id:g.id,title:g.title,kind:'GOAL'})),...studentData.assignments.filter(item=>item.dueDate===key&&item.status!=='Submitted'&&!item.taskId).map(item=>({id:item.id,title:item.title,kind:'ASSIGNMENT'})),...studentData.exams.filter(item=>item.date===key).map(item=>({id:item.id,title:item.title,kind:'EXAM'})),...workDeliverables.filter(item=>item.dueDate===key&&item.status!=='Delivered').map(item=>({id:item.id,title:item.title,kind:'DELIVERABLE'})),...contentPipeline.filter(item=>item.publishDate===key&&item.status!=='Published').map(item=>({id:item.id,title:item.title,kind:'PUBLISH'}))];return <div className="planner-upcoming-day" key={key}><b>{index===0?'TODAY':day.toLocaleDateString(undefined,{weekday:'short'}).toUpperCase()}</b><span>{day.getDate()}</span><div>{events.slice(0,2).map(event=><small key={event.kind+event.id}>{event.title}</small>)}{!events.length&&<small className="planner-no-event">Nothing scheduled</small>}</div></div>})}</section>
</aside></div><section className="planner-footer-line"><span>FORMA / YOUR PERSONAL SYSTEM</span><span>PLAN WITH CLARITY · MOVE AT YOUR OWN PACE</span></section></div>: active === 'Creator OS' ? <section className="module-view creator-os-view">
        <div className="module-eyebrow">04 / CREATOR & WORK OS</div>
        <div className="module-heading"><div><h1>Build work<em> that moves.</em></h1><p>Clients, engagements, deliverables and publishing — connected to the same execution engine as the rest of FORMA.</p></div><button className="module-primary" onClick={createWorkDeliverable}><Plus size={14}/> New deliverable</button></div>
        <div className="workspace-intro"><div><span>CLIENTS</span><b>{String(workClients.length).padStart(2,'0')}</b><small> RELATIONSHIPS</small></div><div><span>LIVE ENGAGEMENTS</span><b>{String(projects.filter(p=>p.status==='Active'||p.status==='Planning').length).padStart(2,'0')}</b><small> PROJECTS</small></div><div><span>OPEN DELIVERABLES</span><b>{String(workDeliverables.filter(d=>d.status!=='Delivered').length).padStart(2,'0')}</b><small> TO SHIP</small></div><p>One source of truth for client work and creative output. Project tasks still appear in Life OS and the universal calendar.</p></div>
        <div className="work-command-actions"><button onClick={createWorkClient}><Plus size={13}/> Add client</button><button onClick={createProject}><Plus size={13}/> Start engagement</button><button onClick={createContentItem}><Plus size={13}/> Plan content</button></div>
        <div className="work-dashboard-grid">
          <section className="workspace-library-section"><div className="workspace-section-heading"><div><span>01 / RELATIONSHIPS</span><h2>Client register</h2><p>Know who the work is for and where each relationship stands.</p></div><button onClick={createWorkClient}><Plus size={13}/> Add client</button></div>
            <div className="work-client-list">{workClients.map(client=><article key={client.id} className="work-client-row"><div className="work-client-monogram">{client.name.slice(0,1).toUpperCase()}</div><div className="work-client-info"><b>{client.name}</b><small>{client.organisation||client.email||'No organisation details'}</small></div><select aria-label={'Relationship status for '+client.name} value={client.status} onChange={e=>setWorkClients(list=>list.map(item=>item.id===client.id?{...item,status:e.target.value as WorkClient['status']}:item))}><option>Lead</option><option>Active</option><option>Past</option></select><button aria-label={'Remove '+client.name} onClick={()=>setWorkClients(list=>list.filter(item=>item.id!==client.id))}>×</button></article>)}{!workClients.length&&<div className="work-empty"><b>No client relationships yet</b><span>Add a client to start building a professional portfolio.</span><button onClick={createWorkClient}>Create client <ArrowUpRight size={12}/></button></div>}</div>
          </section>
          <section className="workspace-library-section"><div className="workspace-section-heading"><div><span>02 / DELIVERY CONTROL</span><h2>Deliverables</h2><p>Track the actual outputs you have committed to ship.</p></div><button onClick={createWorkDeliverable}><Plus size={13}/> New</button></div>
            <div className="work-deliverable-list">{workDeliverables.map(item=><article className="work-deliverable-row" key={item.id}><div><b>{item.title}</b><small>{workClients.find(c=>c.id===item.clientId)?.name||'Independent'}{item.projectId?' · '+(projects.find(p=>p.id===item.projectId)?.title||'Project'):''}{item.dueDate?' · Due '+item.dueDate:''}</small></div><select aria-label={'Delivery status for '+item.title} value={item.status} onChange={e=>setWorkDeliverables(list=>list.map(d=>d.id===item.id?{...d,status:e.target.value as WorkDeliverable['status']}:d))}><option>Not started</option><option>In progress</option><option>In review</option><option>Delivered</option></select><button aria-label={'Remove '+item.title} onClick={()=>setWorkDeliverables(list=>list.filter(d=>d.id!==item.id))}>×</button></article>)}{!workDeliverables.length&&<div className="work-empty"><b>No deliverables tracked</b><span>Turn commitments into visible outputs with dates and status.</span><button onClick={createWorkDeliverable}>Add deliverable <ArrowUpRight size={12}/></button></div>}</div>
          </section>
        </div>
        <section className="workspace-library-section work-content-section"><div className="workspace-section-heading"><div><span>03 / PUBLISHING STUDIO</span><h2>Content pipeline</h2><p>Move ideas from capture to publication without mixing them into client delivery.</p></div><button onClick={createContentItem}><Plus size={13}/> Add content</button></div>
          <div className="work-content-board">{(['Idea','Drafting','Ready','Published'] as const).map(status=><div className="work-content-lane" key={status}><div className="work-lane-heading"><b>{status}</b><span>{contentPipeline.filter(item=>item.status===status).length.toString().padStart(2,'0')}</span></div>{contentPipeline.filter(item=>item.status===status).map(item=><article key={item.id} className="work-content-card"><b>{item.title}</b><small>{item.channel}{item.publishDate?' · '+item.publishDate:''}</small><select aria-label={'Content status for '+item.title} value={item.status} onChange={e=>setContentPipeline(list=>list.map(c=>c.id===item.id?{...c,status:e.target.value as ContentItem['status']}:c))}><option>Idea</option><option>Drafting</option><option>Ready</option><option>Published</option></select><button onClick={()=>setContentPipeline(list=>list.filter(c=>c.id!==item.id))}>Remove</button></article>)}</div>)}</div>
          {!contentPipeline.length&&<div className="work-empty"><b>Nothing in production yet</b><span>Build a publishing rhythm by capturing ideas and moving them through a clear workflow.</span><button onClick={createContentItem}>Plan your first piece <ArrowUpRight size={12}/></button></div>}
        </section>
        <section className="workspace-library-section work-project-section"><div className="workspace-section-heading"><div><span>04 / ENGAGEMENTS</span><h2>Project portfolio</h2><p>Each engagement connects its client, tasks and deadline.</p></div><button onClick={createProject}><Plus size={13}/> New project</button></div>
          <div className="project-board">{projects.map(project=><article className="project-board-card" key={project.id}><span>{project.status.toUpperCase()}</span><h3>{project.title}</h3><p>{project.description||'No project brief yet.'}</p><small>{workClients.find(c=>c.id===project.clientId)?.name||'Independent'} · {tasks.filter(t=>t.projectId===project.id&&!t.done).length} OPEN ACTIONS{project.dueDate?' · DUE '+project.dueDate:''}</small><button className="module-secondary" onClick={()=>setActive('Projects')}>Open project <ArrowUpRight size={13}/></button></article>)}</div>
          {!projects.length&&<div className="work-empty"><b>No engagements created</b><span>Start a client or internal project and attach its next actions.</span><button onClick={createProject}>Start an engagement <ArrowUpRight size={12}/></button></div>}
        </section>
      </section> : active === 'Intelligence' ? <section className="module-view intelligence-view">
        <div className="module-eyebrow">06 / CROSS-SYSTEM INTELLIGENCE</div>
        <div className="module-heading"><div><h1>Your system,<em> in focus.</em></h1><p>A live operational briefing assembled from recorded activity. No assumed progress, invented streaks or personal ratings.</p></div></div>
        <div className="intelligence-briefing-bar"><div><span>BRIEFING DATE</span><b>{new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</b></div><div><span>REVIEW WINDOW</span><b>Today + next 7 days</b></div><div><span>RECORDED SIGNALS</span><b>{tasks.length+habits.length+projects.length+goals.length+moneyEntries.length+studentData.courses.length+studentData.assignments.length+studentData.exams.length+studentData.sessions.length+workClients.length+workDeliverables.length+contentPipeline.length+notes.length+pages.length+knowledgeSources.length+databases.length} active records</b></div></div>
        <section className="intelligence-section"><div className="intelligence-section-heading"><div><span>01 / PRIORITY RADAR</span><h2>What needs attention</h2><p>Time-sensitive records first. Each signal links back to its source.</p></div><span className="intelligence-window-label">NEXT 7 DAYS</span></div>
          <div className="intelligence-radar-grid">
            <article className={overdueTasks.length||overdueAssignments.length||overdueWorkDeliverables.length||overdueContentItems.length?'attention':''}><span>OVERDUE COMMITMENTS</span><b>{overdueTasks.length+overdueAssignments.length+overdueWorkDeliverables.length+overdueContentItems.length}</b><p>{overdueTasks.length} tasks · {overdueAssignments.length} assignments · {overdueWorkDeliverables.length} deliverables · {overdueContentItems.length} publish dates.</p><button onClick={()=>setActive(overdueAssignments.length?'Student OS':overdueWorkDeliverables.length||overdueContentItems.length?'Creator OS':'Tasks')}>Review overdue <ArrowUpRight size={13}/></button></article>
            <article className={dueSoonTasks.length||upcomingAssignments.length||upcomingWorkDeliverables.length||upcomingContentItems.length?'attention':''}><span>COMING DUE</span><b>{dueSoonTasks.length+upcomingAssignments.length+upcomingWorkDeliverables.length+upcomingContentItems.length}</b><p>{dueSoonTasks.length} tasks · {upcomingAssignments.length} assignments · {upcomingWorkDeliverables.length} deliverables · {upcomingContentItems.length} publish dates in seven days.</p><button onClick={()=>setActive(upcomingAssignments.length?'Student OS':upcomingWorkDeliverables.length||upcomingContentItems.length?'Creator OS':'Tasks')}>Review deadlines <ArrowUpRight size={13}/></button></article>
            <article className={upcomingExams.length?'attention':''}><span>UPCOMING EXAMS</span><b>{upcomingExams.length}</b><p>{upcomingExams.length?upcomingExams.slice(0,2).map(exam=>exam.title+' · '+new Date(exam.date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})).join(' / '):'No exams recorded in the next seven days.'}</p><button onClick={()=>setActive('Student OS')}>Open Student OS <ArrowUpRight size={13}/></button></article>
            <article><span>PROJECTS NEEDING ACTION</span><b>{projectsWithoutOpenTasks.length}</b><p>{projectsWithoutOpenTasks.length?'Active projects currently have no open tasks linked to them.':'Every active project has an open task, or there are no active projects.'}</p><button onClick={()=>setActive('Projects')}>Review portfolio <ArrowUpRight size={13}/></button></article>
          </div>
        </section>
        <div className="intelligence-deep-grid">
          <section className="intelligence-section"><div className="intelligence-section-heading"><div><span>02 / EXECUTION & DIRECTION</span><h2>Work in motion</h2><p>Progress and workload from your current records.</p></div></div>
            <div className="intelligence-metric-stack">
              <div><span><b>Open tasks</b><small>{tasks.length?tasks.filter(task=>task.done).length+' of '+tasks.length+' completed':'No tasks recorded yet'}</small></span><strong>{openTasks.length}</strong></div>
              <div><span><b>Active projects</b><small>{projects.filter(project=>project.status==='Planning').length} in planning · {projects.filter(project=>project.status==='Paused').length} paused</small></span><strong>{activeProjects.length}</strong></div>
              <div><span><b>Goal progress</b><small>{goalProgress===null?'No goals recorded':goals.length+' goals · average recorded progress'}</small></span><strong>{goalProgress===null?'—':goalProgress+'%'}</strong></div>
            </div>
            <div className="intelligence-footnote">{projectsWithoutOpenTasks.length?projectsWithoutOpenTasks.length+' active project(s) have no linked open task. Consider defining the next action.':'Project support check: no active projects are missing linked open tasks.'}</div>
            <button className="intelligence-text-link" onClick={()=>setActive('Projects')}>Open project portfolio <ArrowUpRight size={13}/></button>
          </section>
          <section className="intelligence-section"><div className="intelligence-section-heading"><div><span>03 / CONSISTENCY RECORD</span><h2>Habit observations</h2><p>Only check-ins that were actually recorded in the last seven days.</p></div></div>
            {habitCompletionRate===null&&!badHabits.length?<div className="intelligence-no-data"><b>No habit observations yet</b><span>Record check-ins in Life OS to establish a meaningful pattern.</span></div>:<div className="intelligence-metric-stack">
              <div><span><b>Good habit completion</b><small>{goodHabitObservations.length} recorded check-ins · {completedHabitObservations} completed</small></span><strong>{habitCompletionRate===null?'—':habitCompletionRate+'%'}</strong></div>
              <div><span><b>Bad habit slips</b><small>Recorded slips across {badHabits.length} tracked habits</small></span><strong>{badHabitSlips}</strong></div>
              <div><span><b>Observation coverage</b><small>{habitObservations.length} dated habit records</small></span><strong>{habits.length?new Set(habitObservations.map(item=>item.habit.id)).size+'/'+habits.length:'—'}</strong></div>
            </div>}
            <div className="intelligence-footnote">A missing check-in is treated as unknown—not as a success or a miss.</div><button className="intelligence-text-link" onClick={()=>setActive('Habits')}>Open habit tracker <ArrowUpRight size={13}/></button>
          </section>
          <section className="intelligence-section"><div className="intelligence-section-heading"><div><span>04 / STUDENT SYSTEM</span><h2>Academic runway</h2><p>Study effort and coursework deadlines currently on record.</p></div></div>
            <div className="intelligence-metric-stack">
              <div><span><b>Study time</b><small>Recorded sessions · last seven days</small></span><strong>{weeklyStudyMinutes>=60?Math.floor(weeklyStudyMinutes/60)+'h '+weeklyStudyMinutes%60+'m':weeklyStudyMinutes+'m'}</strong></div>
              <div><span><b>Unsubmitted assignments</b><small>{overdueAssignments.length} overdue · {upcomingAssignments.length} due soon</small></span><strong>{studentData.assignments.filter(item=>item.status!=='Submitted').length}</strong></div>
              <div><span><b>Courses</b><small>{studentData.exams.length} exams/tests recorded overall</small></span><strong>{studentData.courses.length}</strong></div>
            </div>
            <button className="intelligence-text-link" onClick={()=>setActive('Student OS')}>Open academic hub <ArrowUpRight size={13}/></button>
          </section>
          <section className="intelligence-section"><div className="intelligence-section-heading"><div><span>05 / KNOWLEDGE FLOW</span><h2>From capture to use</h2><p>How your reference library is moving through its workflow.</p></div></div>
            <div className="intelligence-metric-stack">
              <div><span><b>Processed sources</b><small>Marked as reviewed or processed</small></span><strong>{knowledgeProcessed}</strong></div>
              <div><span><b>Reading queue</b><small>Inbox and currently reading</small></span><strong>{knowledgeInQueue}</strong></div>
              <div><span><b>Connected sources</b><small>Linked to a project or workspace page</small></span><strong>{knowledgeSources.filter(source=>!!source.pageId||!!source.projectId).length}</strong></div>
            </div>
            <button className="intelligence-text-link" onClick={()=>setActive('Knowledge')}>Open Second Brain <ArrowUpRight size={13}/></button>
          </section>
        </div>
        <section className="intelligence-section intelligence-coverage"><div className="intelligence-section-heading"><div><span>06 / SYSTEM COVERAGE</span><h2>Six systems. One workspace.</h2><p>See where your records live and move directly to the relevant system.</p></div></div><div className="intelligence-signal-list">
          <button onClick={()=>setActive('Atlas')}><Compass size={17}/><span><b>Core OS</b><small>Command centre, profile and preferences</small></span><strong>FOUNDATION</strong></button>
          <button onClick={()=>setActive('Tasks')}><Activity size={17}/><span><b>Life OS</b><small>{tasks.length} tasks · {habits.length} habits · {goals.length} goals · {projects.length} projects</small></span><strong>{tasks.length+habits.length+goals.length+projects.length?'ACTIVE':'NO RECORDS'}</strong></button>
          <button onClick={()=>setActive('Student OS')}><GraduationCap size={17}/><span><b>Student OS</b><small>{studentData.courses.length} courses · {studentData.assignments.length} assignments · {studentData.exams.length} exams</small></span><strong>{studentData.courses.length||studentData.assignments.length?'ACTIVE':'NO RECORDS'}</strong></button>
          <button onClick={()=>setActive('Creator OS')}><BriefcaseBusiness size={17}/><span><b>Creator / Work OS</b><small>{workClients.length} clients · {workDeliverables.length} deliverables · {contentPipeline.length} content items</small></span><strong>{workClients.length+workDeliverables.length+contentPipeline.length?'ACTIVE':'NO RECORDS'}</strong></button>
          <button onClick={()=>setActive('Knowledge')}><BookOpen size={17}/><span><b>Second Brain</b><small>{notes.length} captures · {pages.length} pages · {knowledgeSources.length} sources · {databases.length} collections</small></span><strong>{notes.length+pages.length+knowledgeSources.length?'ACTIVE':'NO RECORDS'}</strong></button>
          <button onClick={()=>setActive('Intelligence')}><BrainCircuit size={17}/><span><b>Intelligence</b><small>Operational briefing across your workspace records</small></span><strong>LIVE</strong></button>
        </div></section>
        <p className="intelligence-disclaimer">FORMA reports what has been entered and what can be calculated from it. It does not judge personal worth, assume missing activity or make unsupported predictions.</p>
      </section> : active === 'Student OS' ? <StudentOS data={studentData} onChange={(next:StudentData)=>{setStudentData(next);setTasks(current=>current.map(task=>{const linked=next.assignments.find(item=>item.taskId===task.id);return linked?{...task,done:linked.status==='Submitted'}:task}))}} onBack={() => setActive('Atlas')} onCreateTask={(assignment:StudentAssignment)=>{const id=crypto.randomUUID();setTasks(list=>[...list,{id,title:assignment.title,area:'Study',done:false,priority:assignment.priority,dueDate:assignment.dueDate}]);return id}}/> : active === 'Workspace' ? <section className="module-view workspace-view">
        <div className="module-eyebrow">SECOND BRAIN / WORKSPACE</div><div className="module-heading"><div><h1>Your knowledge <em>workspace.</em></h1><p>Pages are for thinking. Collections are for structured information. Both belong to your Second Brain.</p></div><div className="workspace-actions"><button className="module-secondary" onClick={createDatabase}><Grid2X2 size={14}/> New collection</button><button className="module-primary" onClick={createPage}><Plus size={15}/> New page</button></div></div>
        <div className="workspace-intro"><div><span>YOUR LIBRARY</span><b>{String(pages.length).padStart(2, '0')}</b><small> PAGES</small></div><div><span>COLLECTIONS</span><b>{String(databases.length).padStart(2, '0')}</b><small> DATABASES</small></div><p>Pages hold your thinking. Collections organise information you want to track.</p></div>
        <div className="workspace-library-grid">
          <section className="workspace-library-section workspace-collections-section">
            <div className="workspace-section-heading"><div><span>01 / STRUCTURED INFORMATION</span><h2>Collections</h2><p>Track things that have properties, statuses and repeatable records.</p></div><button onClick={createDatabase}><Plus size={13}/> New</button></div>
            <div className="collection-library">{databases.map(db => <button className="collection-card" key={db.id} onClick={() => { setSelectedDatabaseId(db.id); setActive('Database') }}><Grid2X2 size={17}/><span><b>{db.title}</b><small>{db.records.length} RECORDS · {db.properties.length} PROPERTIES</small></span><ArrowUpRight size={14}/></button>)}{!databases.length && <div className="collection-empty"><Grid2X2 size={19}/><b>No collections yet</b><span>Create a reading list, project register or any structured library.</span><button onClick={createDatabase}>Create a collection <ArrowUpRight size={12}/></button></div>}</div>
          </section>
          <section className="workspace-library-section workspace-pages-section">
            <div className="workspace-section-heading"><div><span>02 / THINKING & DOCUMENTS</span><h2>Pages</h2><p>Write freely, connect ideas and keep useful context close.</p></div><button onClick={createPage}><Plus size={13}/> New</button></div>
            <div className="page-library">{pages.map(page => <button className="page-library-card" key={page.id} onClick={() => { setSelectedPageId(page.id); setActive('Page') }}><FileText size={17}/><span><b>{page.title || 'Untitled page'}</b><small>{page.blocks.length} BLOCKS · UPDATED {new Date(page.updatedAt).toLocaleDateString()}</small></span><ArrowUpRight size={14}/></button>)}{!pages.length && <div className="collection-empty"><FileText size={19}/><b>No pages yet</b><span>Start with a note, a plan or a document you want to build on.</span><button onClick={createPage}>Create a page <ArrowUpRight size={12}/></button></div>}</div>
          </section>
        </div>
      </section> : active === 'Database' && selectedDatabase ? <section className="database-view">
        <div className="editor-topline"><button onClick={() => setActive('Workspace')}>← WORKSPACE</button><span>WORKSPACE / COLLECTION</span><span>SAVED LOCALLY</span></div>
        <div className="database-heading"><div><span className="module-eyebrow">COLLECTION / {String(selectedDatabase.records.length).padStart(2, '0')} RECORDS</span><input value={selectedDatabase.title} onChange={e => updateDatabase(db => ({ ...db, title: e.target.value }))}/><p>Structured information, with properties you control.</p></div><button className="module-primary" onClick={addDatabaseRecord}><Plus size={14}/> New record</button></div>
        <div className="database-toolbar"><div className="database-view-switch">{(['table','board','list','calendar'] as const).map(view => <button key={view} className={(selectedDatabase.view ?? 'table') === view ? 'active' : ''} onClick={() => setDatabaseView(view)}>{view}</button>)}</div><span>{selectedDatabase.properties.length + 1} FIELDS</span><button className="module-secondary" onClick={addDatabaseProperty}><Plus size={13}/> Add property</button></div>
        <div className="database-controls"><label><span>FILTER</span><select value={selectedDatabase.filterPropertyId || ''} onChange={e => updateDatabase(db => ({...db,filterPropertyId:e.target.value||undefined,filterValue:e.target.value?db.filterValue||'':undefined}))}><option value="">All records</option><option value="title">Record name</option>{selectedDatabase.properties.map(property=><option key={property.id} value={property.id}>{property.name}</option>)}</select></label><label className="database-filter-value"><span>CONTAINS</span><input value={selectedDatabase.filterValue || ''} onChange={e=>updateDatabase(db=>({...db,filterValue:e.target.value||undefined}))} placeholder="Filter value…" disabled={!selectedDatabase.filterPropertyId}/></label><label><span>SORT BY</span><select value={selectedDatabase.sortPropertyId||'title'} onChange={e=>updateDatabase(db=>({...db,sortPropertyId:e.target.value}))}><option value="title">Name</option>{selectedDatabase.properties.map(property=><option key={property.id} value={property.id}>{property.name}</option>)}</select></label><button className="database-sort-direction" onClick={()=>updateDatabase(db=>({...db,sortDirection:db.sortDirection==='desc'?'asc':'desc'}))} title="Toggle sort direction">{selectedDatabase.sortDirection==='desc'?'↓ Descending':'↑ Ascending'}</button><span className="database-result-count">{visibleDatabaseRecords.length} / {selectedDatabase.records.length} RECORDS</span></div>
        {(selectedDatabase.view ?? 'table') === 'table' ? <div className="database-table-wrap"><table className="database-table"><thead><tr><th>NAME</th>{selectedDatabase.properties.map(property => <th key={property.id}><div className="database-property-heading"><input aria-label={`Rename ${property.name} property`} value={property.name} onChange={e => updateDatabase(db => ({ ...db, properties: db.properties.map(item => item.id === property.id ? { ...item, name: e.target.value } : item) }))}/><button aria-label={`Delete ${property.name} property`} title="Delete property" onClick={() => openWorkspaceDialog({ title: `Delete ${property.name}?`, description: 'This removes the property and its values from every record in this collection.', confirmLabel: 'Delete property', fields: [], onConfirm: () => updateDatabase(db => ({ ...db, properties: db.properties.filter(item => item.id !== property.id), records: db.records.map(record => { const values = { ...record.values }; delete values[property.id]; return { ...record, values } }) })) })}>×</button></div><small>{property.type === 'page' ? '↗ page relation' : property.type === 'task' ? '↗ task relation' : property.type}</small></th>)}<th></th></tr></thead><tbody>{visibleDatabaseRecords.map(record => <tr key={record.id}><td><input className="record-title" value={record.title} onChange={e => updateDatabase(db => ({ ...db, records: db.records.map(row => row.id === record.id ? { ...row, title: e.target.value } : row) }))}/></td>{selectedDatabase.properties.map(property => <td key={property.id}>{property.type === 'checkbox' ? <input type="checkbox" checked={!!record.values[property.id]} onChange={e => updateDatabase(db => ({ ...db, records: db.records.map(row => row.id === record.id ? { ...row, values: { ...row.values, [property.id]: e.target.checked } } : row) }))}/> : property.type === 'select' || property.type === 'page' || property.type === 'task' ? <select value={String(record.values[property.id] ?? '')} onChange={e => updateDatabase(db => ({ ...db, records: db.records.map(row => row.id === record.id ? { ...row, values: { ...row.values, [property.id]: e.target.value } } : row) }))}><option value="">—</option>{(property.type === 'page' ? pages.map(page => ({ id: page.id, title: page.title || 'Untitled page' })) : property.type === 'task' ? tasks.map(task => ({ id: task.id, title: task.title })) : (property.options ?? []).map(option => ({ id: option, title: option }))).map(option => <option key={option.id} value={option.id}>{option.title}</option>)}</select> : <input type={property.type === 'number' ? 'number' : property.type === 'date' ? 'date' : 'text'} value={String(record.values[property.id] ?? '')} onChange={e => updateDatabase(db => ({ ...db, records: db.records.map(row => row.id === record.id ? { ...row, values: { ...row.values, [property.id]: property.type === 'number' ? Number(e.target.value) : e.target.value } } : row) }))}/>}</td>)}<td><button className="task-delete" aria-label="Delete record" onClick={() => updateDatabase(db => ({ ...db, records: db.records.filter(row => row.id !== record.id) }))}><Trash2 size={13}/></button></td></tr>)}</tbody></table>{!selectedDatabase.records.length ? <div className="database-empty">This collection is ready. Add your first record to give it shape.</div> : visibleDatabaseRecords.length === 0 && <div className="database-empty">No records match these filters. Clear the filter or try another value.</div>}</div> :
        (selectedDatabase.view ?? 'table') === 'board' ? <div className="database-board">{(() => { const status = selectedDatabase.properties.find(property => property.type === 'select'); const groups = status ? (status.options ?? []).map(option => ({name:option,records:visibleDatabaseRecords.filter(record => record.values[status.id] === option)})) : [{name:'All records',records:visibleDatabaseRecords}]; const unassigned = status ? visibleDatabaseRecords.filter(record => !record.values[status.id] || !(status.options ?? []).includes(String(record.values[status.id]))) : []; return <>{groups.map(group => <section className="database-board-column" key={group.name}><header><span>{group.name}</span><small>{group.records.length}</small></header>{group.records.map(record => renderDatabaseRecord(record,true))}</section>)}{status && <section className="database-board-column"><header><span>Unassigned</span><small>{unassigned.length}</small></header>{unassigned.map(record => renderDatabaseRecord(record,true))}</section>}</>})()}</div> :
        (selectedDatabase.view ?? 'table') === 'list' ? <div className="database-list">{visibleDatabaseRecords.map(record => <div className="database-list-row" key={record.id}>{renderDatabaseRecord(record,true)}<button className="task-delete" aria-label="Delete record" onClick={() => updateDatabase(db => ({ ...db, records: db.records.filter(row => row.id !== record.id) }))}><Trash2 size={13}/></button></div>)}</div> :
        <div className="database-calendar"><div className="database-calendar-heading">DATE-BASED RECORDS <span>{selectedDatabase.properties.filter(property => property.type === 'date').length} DATE FIELDS</span></div>{(() => { const dateProperty = selectedDatabase.properties.find(property => property.type === 'date'); const dated = dateProperty ? visibleDatabaseRecords.filter(record => record.values[dateProperty.id]).sort((left,right) => String(left.values[dateProperty.id]).localeCompare(String(right.values[dateProperty.id]))) : []; return dateProperty ? <>{dated.map(record => <div className="database-calendar-row" key={record.id}><time>{new Date(String(record.values[dateProperty.id])+'T00:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</time>{renderDatabaseRecord(record,true)}</div>)}{!dated.length && <div className="database-empty">Add a date property and assign dates to records to build your timeline.</div>}</> : <div className="database-empty">Add a date property to use the calendar view.</div>})()}</div>}
        {visibleDatabaseRecords.length === 0 && (selectedDatabase.view ?? 'table') !== 'table' && <div className="database-empty">Your view will take shape when you add records.</div>}
        <div className="database-footer"><button onClick={() => openWorkspaceDialog({ title: 'Delete this collection?', description: 'This removes the collection and all its records from your workspace. This action cannot be undone.', confirmLabel: 'Delete collection', fields: [], onConfirm: () => { setDatabases(list => list.filter(db => db.id !== selectedDatabase.id)); setSelectedDatabaseId(null); setActive('Workspace') } })}><Trash2 size={13}/> Delete collection</button><span>Changes save in this browser automatically.</span></div>
      </section> : active === 'Page' && selectedPage ? <section className="page-editor">
        <div className="editor-topline"><button onClick={() => setActive('Workspace')}>← ALL PAGES</button><span>WORKSPACE / PAGE</span><span>SAVED LOCALLY</span></div>
        <input className="page-title-input" value={selectedPage.title} onChange={e => updatePage(page => ({ ...page, title: e.target.value }))} placeholder="Untitled page" />
        <div className="page-editor-meta"><span>LAST EDITED {new Date(selectedPage.updatedAt).toLocaleString()}</span><span>{selectedPage.blocks.length} CONTENT BLOCKS</span></div>
        <div className="block-stack">{selectedPage.blocks.map((block, index) => <div className={`editor-block block-${block.type}`} key={block.id}><span className="block-kind">{block.type === 'text' ? '¶' : block.type === 'heading' ? 'H' : block.type === 'bullet' ? '•' : block.type === 'todo' ? '□' : block.type === 'divider' ? '—' : '✳'}</span>{block.type === 'divider' ? <hr className="block-divider"/> : <>{block.type === 'todo' && <input type="checkbox" checked={!!block.checked} onChange={e => updatePage(page => ({ ...page, blocks: page.blocks.map(b => b.id === block.id ? { ...b, checked: e.target.checked } : b) }))}/>}<textarea rows={1} className={`block-input ${block.type}`} value={block.content} onInput={e => { e.currentTarget.style.height = 'auto'; e.currentTarget.style.height = e.currentTarget.scrollHeight + 'px' }} onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); addBlockAfter(block.id, 'text') } else if (e.altKey && e.key === 'ArrowUp') { e.preventDefault(); moveBlock(block.id, -1) } else if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); moveBlock(block.id, 1) } }} onChange={e => updatePage(page => ({ ...page, blocks: page.blocks.map(b => b.id === block.id ? { ...b, content: e.target.value } : b) }))} placeholder={block.type === 'heading' ? 'Heading' : block.type === 'bullet' ? 'List item' : block.type === 'todo' ? 'To-do item' : block.type === 'callout' ? 'A thought worth highlighting…' : 'Start writing…'}/></>}<div className="block-actions"><button className="block-move" aria-label="Add text block below" title="Add text below" onClick={() => addBlockAfter(block.id, 'text')}><Plus size={12}/></button><button className="block-move" aria-label="Move block up" title="Move up" disabled={index===0} onClick={() => moveBlock(block.id,-1)}>↑</button><button className="block-move" aria-label="Move block down" title="Move down" disabled={index===selectedPage.blocks.length-1} onClick={() => moveBlock(block.id,1)}>↓</button><button className="block-remove" aria-label="Remove block" onClick={() => updatePage(page => ({ ...page, blocks: page.blocks.filter(b => b.id !== block.id) }))}><X size={13}/></button></div></div>)}</div>
        <div className="block-insert"><span>ADD TO PAGE</span>{(['text','heading','bullet','todo','callout','divider'] as const).map(type => <button key={type} onClick={() => addBlock(type)}>{type === 'text' ? '¶ Text' : type === 'heading' ? 'H Heading' : type === 'bullet' ? '• List' : type === 'todo' ? '□ To-do' : type === 'divider' ? '— Divider' : '✳ Callout'}</button>)}</div>
        <div className="page-relations"><div><span>CONNECTED PAGES</span><small>Link related ideas and keep context together.</small></div><select value="" onChange={e => { const id = e.target.value; if (id && !selectedPage.linkedPageIds.includes(id)) updatePage(page => ({ ...page, linkedPageIds: [...page.linkedPageIds, id] })) }}><option value="">+ Link a page</option>{pages.filter(p => p.id !== selectedPage.id && !selectedPage.linkedPageIds.includes(p.id)).map(p => <option key={p.id} value={p.id}>{p.title || 'Untitled page'}</option>)}</select>
          <div className="relation-chips">{selectedPage.linkedPageIds.map(id => { const linked = pages.find(p => p.id === id); return linked ? <button key={id} onClick={() => setSelectedPageId(id)}>{linked.title || 'Untitled page'} <ArrowUpRight size={12}/><span onClick={e => { e.stopPropagation(); updatePage(page => ({ ...page, linkedPageIds: page.linkedPageIds.filter(x => x !== id) })) }}>×</span></button> : null })}</div><div className="backlink-row"><span>REFERENCED BY</span><div>{pages.filter(p => p.linkedPageIds.includes(selectedPage.id)).map(p => <button key={p.id} onClick={() => setSelectedPageId(p.id)}>{p.title || 'Untitled page'} <ArrowUpRight size={11}/></button>)}{!pages.some(p => p.linkedPageIds.includes(selectedPage.id)) && <small>No pages link here yet.</small>}</div></div></div>
        <div className="page-delete-row"><button onClick={() => { setPages(list => list.filter(p => p.id !== selectedPage.id)); setSelectedPageId(null); setActive('Workspace') }}><Trash2 size={13}/> Delete this page</button></div>
      </section> : active === 'Calendar' ? <section className="module-view calendar-view">
        <div className="module-eyebrow">LIFE / TIME & COMMITMENTS</div>
        <div className="module-heading"><div><h1>Calendar<em>.</em></h1><p>Give important work a place in your time.</p></div><button className="module-primary" onClick={() => { setEditingTaskId(null); setTaskDueDate(dateKey(calendarDate)); setTaskStartTime(''); setTaskDuration(60); setDraft(''); setDetail(''); setPriority('Normal'); setTaskProjectId(''); setModal('task') }}><Plus size={14}/> Schedule task</button></div>
        <div className="calendar-toolbar">
          <div className="calendar-nav"><button onClick={() => setCalendarDate(d => calendarMode === 'month' ? new Date(d.getFullYear(), d.getMonth() - 1, 1) : new Date(d.getFullYear(), d.getMonth(), d.getDate() - (calendarMode === 'day' ? 1 : 7)))} aria-label="Previous period">←</button><button className="calendar-today" onClick={() => setCalendarDate(new Date())}>Today</button><button onClick={() => setCalendarDate(d => calendarMode === 'month' ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : new Date(d.getFullYear(), d.getMonth(), d.getDate() + (calendarMode === 'day' ? 1 : 7)))} aria-label="Next period">→</button><strong>{calendarMode === 'day' ? calendarDate.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}) : calendarMode === 'week' ? (() => { const start = new Date(calendarDate); start.setDate(start.getDate() - ((start.getDay()+6)%7)); const end = new Date(start); end.setDate(start.getDate()+6); return start.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' — '+end.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) })() : calendarDate.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</strong></div>
          <div className="calendar-layout-switch" aria-label="Calendar layout"><button className={calendarLayout==='block'?'selected':''} onClick={() => { setCalendarLayout('block'); setCalendarMode('month') }}>Block calendar</button><button className={calendarLayout==='scroll'?'selected':''} onClick={() => { setCalendarLayout('scroll'); setCalendarMode('day') }}>Scrollable timetable</button></div>
        </div>
        <div className="calendar-legend"><span><i className="event-dot task-dot"/> TASKS</span><span><i className="event-dot project-dot"/> PROJECT DEADLINES</span><span><i className="event-dot goal-dot"/> GOAL TARGETS</span><span><i className="event-dot class-dot"/> CLASSES</span><span><i className="event-dot assignment-dot"/> COURSEWORK</span><span><i className="event-dot exam-dot"/> EXAMS</span><span><i className="event-dot deliverable-dot"/> DELIVERABLES</span><span><i className="event-dot publish-dot"/> PUBLISHING</span></div>
        {(() => {
          const start = new Date(calendarDate)
          if (calendarMode === 'month') { start.setDate(1); start.setDate(1-((start.getDay()+6)%7)) }
          else if (calendarMode === 'week') start.setDate(start.getDate()-((start.getDay()+6)%7))
          const count = calendarMode === 'day' ? 1 : calendarMode === 'week' ? 7 : 42
          const days = Array.from({length:count},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d})
          const key = (d:Date) => dateKey(d)
          const isCurrentMonth = (d:Date) => d.getMonth()===calendarDate.getMonth()
          const eventFor = (date:string) => {
            const day = new Date(date+'T12:00:00')
            const weekday = day.getDay() === 0 ? 7 : day.getDay()
            const courseLabel = (id:string) => studentData.courses.find(course=>course.id===id)?.code || 'Course'
            return [
              ...tasks.filter(t=>t.dueDate===date).map(t=>({id:t.id,title:t.title,kind:'task',done:t.done,action:()=>setActive('Tasks')})),
              ...projects.filter(p=>p.dueDate===date).map(p=>({id:p.id,title:p.title,kind:'project',done:p.status==='Complete',action:()=>setActive('Projects')})),
              ...goals.filter(g=>g.dueDate===date).map(g=>({id:g.id,title:g.title,kind:'goal',done:g.progress>=g.target,action:()=>setActive('Goals')})),
              ...(studentData.schedule||[]).filter(item=>item.day===weekday).map(item=>({id:item.id,title:courseLabel(item.courseId)+' · '+item.start,kind:'class',done:false,action:()=>setActive('Student OS')})),
              ...(studentData.assignments||[]).filter(item=>item.dueDate===date&&item.status!=='Submitted'&&!item.taskId).map(item=>({id:item.id,title:item.title+' · '+courseLabel(item.courseId),kind:'assignment',done:false,action:()=>setActive('Student OS')})),
              ...(studentData.exams||[]).filter(item=>item.date===date).map(item=>({id:item.id,title:item.title+' · '+courseLabel(item.courseId),kind:'exam',done:false,action:()=>setActive('Student OS')}))
              ,...workDeliverables.filter(item=>item.dueDate===date&&item.status!=='Delivered').map(item=>({id:item.id,title:item.title,kind:'deliverable',done:false,action:()=>setActive('Creator OS')}))
              ,...contentPipeline.filter(item=>item.publishDate===date&&item.status!=='Published').map(item=>({id:item.id,title:item.title,kind:'publish',done:false,action:()=>setActive('Creator OS')}))
            ]
          }
          if (calendarMode === 'day') {
            const selectedDate = key(calendarDate)
            const weekday = calendarDate.getDay() === 0 ? 7 : calendarDate.getDay()
            const dayTasks = tasks.filter(t => t.dueDate === selectedDate && !t.done)
            const scheduled = dayTasks.filter(t => t.startTime).sort((a,b) => (a.startTime || '').localeCompare(b.startTime || ''))
            const allDay = dayTasks.filter(t => !t.startTime)
            const academicClasses = (studentData.schedule||[]).filter(item=>item.day===weekday).sort((a,b)=>a.start.localeCompare(b.start))
            const academicDeadlines = [...(studentData.assignments||[]).filter(item=>item.dueDate===selectedDate&&item.status!=='Submitted'&&!item.taskId).map(item=>({...item,kind:'Assignment'})),...(studentData.exams||[]).filter(item=>item.date===selectedDate).map(item=>({...item,kind:item.type}))]
            const workCommitments = [...workDeliverables.filter(item=>item.dueDate===selectedDate&&item.status!=='Delivered').map(item=>({...item,kind:'Deliverable'})),...contentPipeline.filter(item=>item.publishDate===selectedDate&&item.status!=='Published').map(item=>({...item,kind:'Publish'}))]
            const unplanned = tasks.filter(t => !t.done && !t.dueDate)
            const hours = Array.from({length:17},(_,i)=>i+6)
            return <div className="day-planner">
              <div className="planner-summary"><div><span>PLANNED</span><b>{scheduled.length+academicClasses.length}</b></div><div><span>ACADEMIC ITEMS</span><b>{academicDeadlines.length}</b></div><div><span>WORK ITEMS</span><b>{workCommitments.length}</b></div><div><span>UNSCHEDULED TODAY</span><b>{allDay.length}</b></div><div><span>OPEN IN INBOX</span><b>{unplanned.length}</b></div></div>
              <div className="planner-columns">
                <div className="planner-agenda"><div className="planner-section-heading"><span>THE DAY</span><small>{scheduled.length+academicClasses.length} TIME BLOCKS</small></div>
                  {academicClasses.length>0&&<div className="academic-calendar-agenda"><div className="planner-section-heading"><span>STUDENT OS / RECURRING CLASSES</span><small>{academicClasses.length} CLASSES</small></div>{academicClasses.map(item=><button key={item.id} className="academic-calendar-row" onClick={()=>setActive('Student OS')}><time>{item.start} — {item.end}</time><b>{studentData.courses.find(course=>course.id===item.courseId)?.code||'Course'}</b><span>{studentData.courses.find(course=>course.id===item.courseId)?.name||'Course'}{item.room?' · '+item.room:''}</span></button>)}</div>}
                  {academicDeadlines.length>0&&<div className="academic-calendar-deadlines"><div className="planner-section-heading"><span>ACADEMIC DEADLINES</span><small>{academicDeadlines.length} ITEMS</small></div>{academicDeadlines.map(item=><button key={item.kind+item.id} onClick={()=>setActive('Student OS')}><span>{item.kind}</span><b>{item.title}</b></button>)}</div>}{workCommitments.length>0&&<div className="academic-calendar-deadlines"><div className="planner-section-heading"><span>CREATOR / WORK OS</span><small>{workCommitments.length} ITEMS</small></div>{workCommitments.map(item=><button key={item.kind+item.id} onClick={()=>setActive('Creator OS')}><span>{item.kind}</span><b>{item.title}</b></button>)}</div>}
                  {allDay.length>0 && <div className="planner-all-day"><span>ALL DAY</span>{allDay.map(task=><div className="planner-task" key={task.id}><button className="planner-check" onClick={()=>setTasks(list=>list.map(t=>t.id===task.id?{...t,done:true}:t))}><Circle size={13}/></button><b>{task.title}</b><button className="planner-time-action" onClick={()=>{setEditingTaskId(task.id);setDraft(task.title);setTaskDueDate(key(calendarDate));setTaskStartTime('09:00');setTaskDuration(60);setPriority(task.priority);setTaskProjectId(task.projectId||'');setModal('task')}}>Add time</button></div>)}</div>}
                  <div className="planner-timeline">{hours.map(hour=>{const atHour=scheduled.filter(t=>Number((t.startTime||'00:00').slice(0,2))===hour);return <div className="planner-hour" key={hour}><time>{String(hour).padStart(2,'0')}:00</time><div className="planner-hour-content">{atHour.map(task=><div className={`planner-task timed ${task.priority==='High'?'high':''}`} key={task.id}><button className="planner-check" onClick={()=>setTasks(list=>list.map(t=>t.id===task.id?{...t,done:true}:t))}><Circle size={13}/></button><div><b>{task.title}</b><small>{task.startTime} · {task.durationMinutes||60} min{task.projectId?' · '+(projects.find(p=>p.id===task.projectId)?.title||'Project'):''}</small></div><button className="planner-edit" onClick={()=>{setEditingTaskId(task.id);setDraft(task.title);setTaskDueDate(task.dueDate||key(calendarDate));setTaskStartTime(task.startTime||'');setTaskDuration(task.durationMinutes||60);setPriority(task.priority);setTaskProjectId(task.projectId||'');setModal('task')}}>Edit</button></div>)}</div></div>})}</div>
                </div>
                <aside className="planner-inbox"><div className="planner-section-heading"><span>OPEN INBOX</span><small>NO DATE YET</small></div>{unplanned.slice(0,12).map(task=><div className="planner-inbox-item" key={task.id}><span>{task.title}</span><button onClick={()=>{setEditingTaskId(task.id);setDraft(task.title);setTaskDueDate(key(calendarDate));setTaskStartTime('');setTaskDuration(60);setPriority(task.priority);setTaskProjectId(task.projectId||'');setModal('task')}}>Plan <ArrowUpRight size={11}/></button></div>)}{!unplanned.length&&<p className="planner-empty">Your inbox is clear. Add a task whenever something comes up.</p>}<button className="planner-add" onClick={()=>{setEditingTaskId(null);setDraft('');setTaskDueDate(key(calendarDate));setTaskStartTime('');setTaskDuration(60);setPriority('Normal');setTaskProjectId('');setModal('task')}}><Plus size={13}/> Add to this day</button></aside>
              </div>
            </div>
          }
          return <div className={`calendar-grid ${calendarMode}`}>
            {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d=><div className="calendar-weekday" key={d}>{d}</div>)}
            {days.map(day=>{const date=key(day);const events=eventFor(date);const todayKey=dateKey(new Date());return <div className={`calendar-day ${date===todayKey?'is-today':''} ${calendarMode==='month'&&!isCurrentMonth(day)?'outside-month':''}`} key={date}>
              <button className="calendar-date" onClick={()=>{setCalendarDate(day);setCalendarMode('day')}}>{day.getDate()}<span></span></button>
              <div className="calendar-events">{events.slice(0,3).map(event=><button key={event.kind+event.id} className={`calendar-event ${event.kind} ${event.done?'is-done':''}`} onClick={event.action} title={event.title}><i/>{event.title}</button>)}{events.length>3&&<small>+{events.length-3} more</small>}</div>
              <button className="calendar-add" aria-label={`Schedule task on ${date}`} onClick={()=>{setEditingTaskId(null);setCalendarDate(day);setTaskDueDate(date);setDraft('');setTaskStartTime('');setTaskDuration(60);setPriority('Normal');setTaskProjectId('');setModal('task')}}>+</button>
            </div>})}
          </div>
        })()}
        <div className="calendar-footnote">Tasks without a date stay in your task list. Add a due date to place them here.</div>
      </section>  : active === 'Money' ? <section className="module-view money-view">
<div className="module-eyebrow">LIFE / FINANCIAL CLARITY</div>
<div className="module-heading"><div><h1>Money<em>.</em></h1><p>Understand your cash flow and make intentional choices.</p></div></div>
{(() => {
 const month=dateKey(new Date()).slice(0,7), entries=moneyEntries.filter(e=>e.date.startsWith(month));
 const income=entries.filter(e=>e.type==='Income').reduce((s,e)=>s+e.amount,0), expenses=entries.filter(e=>e.type==='Expense').reduce((s,e)=>s+e.amount,0);
 const categories=[...new Set(entries.filter(e=>e.type==='Expense').map(e=>e.category))].map(category=>({category,total:entries.filter(e=>e.type==='Expense'&&e.category===category).reduce((s,e)=>s+e.amount,0)})).sort((a,b)=>b.total-a.total);
 const money=(n:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n);
 const add=(event:React.FormEvent<HTMLFormElement>)=>{event.preventDefault();const amount=Number(moneyDraft.amount);if(!moneyDraft.title.trim()||!Number.isFinite(amount)||amount<=0)return;setMoneyEntries(current=>[{id:crypto.randomUUID(),title:moneyDraft.title.trim(),amount,type:moneyDraft.type,category:moneyDraft.category,date:moneyDraft.date},...current]);setMoneyDraft({title:'',amount:'',type:'Expense',category:'Food',date:dateKey(new Date())})};
 return <>
 <div className="money-summary-grid"><article className="money-balance-card"><span>NET CASH FLOW</span><strong>{money(income-expenses)}</strong><small>Income minus recorded expenses</small></article><article className="money-stat-card income"><span>INCOME</span><strong>{money(income)}</strong><small>{entries.filter(e=>e.type==='Income').length} entries</small></article><article className="money-stat-card expense"><span>EXPENSES</span><strong>{money(expenses)}</strong><small>{entries.filter(e=>e.type==='Expense').length} entries</small></article><article className="money-stat-card budget"><span>MONTHLY BUDGET</span><strong>{monthlyBudget?money(monthlyBudget):'Not set'}</strong><small>{monthlyBudget?money(Math.max(0,monthlyBudget-expenses))+' remaining':'Optional spending limit'}</small></article></div>
 <div className="money-layout"><div className="money-main-column">
 <section className="money-panel"><div className="money-panel-heading"><div><span>QUICK ENTRY</span><h2>Record movement</h2></div></div><form className="money-entry-form" onSubmit={add}>
 <div className="money-type-toggle"><button type="button" className={moneyDraft.type==='Expense'?'active':''} onClick={()=>setMoneyDraft(v=>({...v,type:'Expense'}))}>Expense</button><button type="button" className={moneyDraft.type==='Income'?'active':''} onClick={()=>setMoneyDraft(v=>({...v,type:'Income'}))}>Income</button></div>
 <label>Description<input required value={moneyDraft.title} onChange={e=>setMoneyDraft(v=>({...v,title:e.target.value}))} placeholder="What was this for?"/></label>
 <div className="money-form-row"><label>Amount (NGN)<input required type="number" min="1" value={moneyDraft.amount} onChange={e=>setMoneyDraft(v=>({...v,amount:e.target.value}))} placeholder="0"/></label><label>Category<select value={moneyDraft.category} onChange={e=>setMoneyDraft(v=>({...v,category:e.target.value}))}>{(moneyDraft.type==='Expense'?['Food','Transport','Education','Bills','Shopping','Health','Entertainment','Giving','Other']:['Salary','Allowance','Business','Gift','Refund','Other']).map(c=><option key={c}>{c}</option>)}</select></label></div>
 <label>Date<input type="date" value={moneyDraft.date} onChange={e=>setMoneyDraft(v=>({...v,date:e.target.value}))}/></label><button className="money-submit" type="submit">＋ Add {moneyDraft.type.toLowerCase()}</button></form></section>
 <section className="money-panel"><div className="money-panel-heading"><div><span>TRANSACTION LEDGER</span><h2>Recent activity</h2></div><b>{entries.length} THIS MONTH</b></div>{entries.length===0?<div className="money-empty"><b>Your money timeline starts here.</b><p>Add your first income or expense to see your cash flow take shape.</p></div>:<div className="money-ledger">{entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=><div className="money-ledger-row" key={e.id}><div className={'money-entry-icon '+e.type.toLowerCase()}>{e.type==='Income'?'↙':'↗'}</div><div className="money-entry-name"><b>{e.title}</b><small>{e.category} · {e.date}</small></div><strong className={e.type.toLowerCase()}>{e.type==='Income'?'+':'−'}{money(e.amount)}</strong><button aria-label={'Delete '+e.title} onClick={()=>setMoneyEntries(current=>current.filter(item=>item.id!==e.id))}>×</button></div>)}</div>}</section>
 </div><aside className="money-side-column"><section className="money-panel"><div className="money-panel-heading"><div><span>SPENDING GUARDRAIL</span><h2>Monthly budget</h2></div></div><label className="money-budget-label">Set monthly limit<input type="number" min="0" value={monthlyBudget||''} onChange={e=>setMonthlyBudget(Math.max(0,Number(e.target.value)||0))} placeholder="Amount in NGN"/></label><div className="money-budget-track"><i style={{width:(monthlyBudget?Math.min(100,expenses/monthlyBudget*100):0)+'%'}}/></div><div className="money-budget-meta"><span>{money(expenses)} spent</span><b>{monthlyBudget?Math.round(expenses/monthlyBudget*100)+'%':'—'}</b></div></section>
 <section className="money-panel"><div className="money-panel-heading"><div><span>WHERE IT GOES</span><h2>Spending mix</h2></div></div>{categories.length===0?<p className="money-empty-small">Category insights appear as you record expenses.</p>:<><div className="money-donut" style={{background:'conic-gradient('+categories.map((item,index)=>{const colors=['#b2aa97','#6689a8','#a75f70','#8270a7','#a97936','#5e8b77'];const start=categories.slice(0,index).reduce((s,p)=>s+p.total,0)/expenses*360;return colors[index%6]+' '+start+'deg '+(start+item.total/expenses*360)+'deg'}).join(',')+')'}}><div><b>{money(expenses)}</b><small>SPENT</small></div></div><div className="money-category-list">{categories.map((item,index)=><div key={item.category}><i style={{background:['#b2aa97','#6689a8','#a75f70','#8270a7','#a97936','#5e8b77'][index%6]}}/><span>{item.category}</span><b>{money(item.total)}</b></div>)}</div></>}</section></aside></div></>;
})()}
</section>
: active === 'Tasks' ? <section className="module-view life-module tasks-experience">
        <div className="module-eyebrow">LIFE / EXECUTION</div>
        <div className="module-heading"><div><h1>Tasks<em>.</em></h1><p>A clear view of what needs your attention, and what can wait.</p></div><button className="module-primary" onClick={() => openModal('task')}><Plus size={15}/> Add a task</button></div>
        <div className="tasks-overview">
          <div className="tasks-overview-main"><span className="overview-kicker">YOUR OPEN LOOPS</span><strong>{openTasks.length.toString().padStart(2,'0')}</strong><span>things still asking for your attention</span></div>
          <div className="tasks-overview-stat"><span>COMPLETED</span><b>{tasks.filter(t => t.done).length.toString().padStart(2,'0')}</b></div>
          <div className="tasks-overview-stat"><span>TOTAL TASKS</span><b>{tasks.length.toString().padStart(2,'0')}</b></div>
          <div className="tasks-overview-stat"><span>HIGH PRIORITY</span><b>{openTasks.filter(t => t.priority === 'High').length.toString().padStart(2,'0')}</b></div>
        </div>
        <div className="tasks-workspace">
          <div className="tasks-list-panel">
            <div className="tasks-list-heading"><div><span className="panel-index">01 / TASK REGISTER</span><h2>All your tasks</h2></div><span className="tasks-count">{filteredTasks.length} ITEMS</span></div>
            <div className="tasks-toolbar"><div className="filter-tabs">{(['Open','All','Done'] as const).map(value => <button key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value}</button>)}</div><span className="tasks-toolbar-note">SORTED BY PRIORITY</span></div>
            <div className="tasks-table-head"><span>STATUS</span><span>TASK</span><span>AREA</span><span>PROJECT</span><span>PRIORITY</span><span></span></div>
            <div className="tasks-register">
              {filteredTasks.slice().sort((a,b) => Number(b.priority === 'High') - Number(a.priority === 'High')).map(task => <div className={`tasks-register-row ${task.done ? 'is-done' : ''}`} key={task.id}>
                <button className="task-check" aria-label={task.done ? 'Mark incomplete' : 'Complete task'} onClick={() => setTasks(list => list.map(t => t.id === task.id ? { ...t, done: !t.done } : t))}>{task.done ? <Check size={14}/> : <Circle size={15}/>}</button>
                <button type="button" className="tasks-register-title tasks-register-title-button" onClick={() => editTask(task)} aria-label={`Edit ${task.title}`}><b>{task.title}</b>{task.dueDate && <small>Due {new Date(task.dueDate + 'T00:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small>}</button>
                <span className="task-area">{task.area}</span>
                <select className="task-project-select" aria-label={`Assign ${task.title} to project`} value={task.projectId || ''} onChange={e => setTasks(list => list.map(item => item.id === task.id ? { ...item, projectId: e.target.value || undefined } : item))}><option value="">Unassigned</option>{projects.map(project => <option key={project.id} value={project.id}>{project.title || 'Untitled project'}</option>)}</select>
                <span className={`task-priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                <button className="task-delete" aria-label="Delete task" onClick={() => { setTasks(list => list.filter(t => t.id !== task.id)); setStudentData(data => ({ ...data, assignments: data.assignments.map(assignment => assignment.taskId === task.id ? { ...assignment, taskId: undefined } : assignment) })) }}><Trash2 size={14}/></button>
              </div>)}
              {!filteredTasks.length && <div className="tasks-empty-state"><span>✓</span><b>{filter === 'Done' ? 'Nothing completed yet' : filter === 'Open' ? 'You’re all caught up' : 'Your task register is empty'}</b><p>{filter === 'Open' ? 'A little breathing room. Add a task whenever something needs your attention.' : 'Add a task to give your next step a home.'}</p><button onClick={() => openModal('task')}><Plus size={13}/> Create a task</button></div>}
            </div>
          </div>
          <aside className="tasks-side-panel">
            <div className="tasks-side-section"><span className="panel-index">02 / PRIORITY</span><h3>What matters first</h3><p>Keep the important work visible. Priority is a guide, not a measure of your worth.</p>
              <div className="priority-summary"><span><i className="priority-dot high-dot"/>High priority</span><b>{openTasks.filter(t => t.priority === 'High').length}</b></div>
              <div className="priority-summary"><span><i className="priority-dot normal-dot"/>Normal priority</span><b>{openTasks.filter(t => t.priority === 'Normal').length}</b></div>
            </div>
            <div className="tasks-side-section"><span className="panel-index">03 / PROJECTS</span><h3>Work with context</h3><p>Connect a task to a project so the small steps stay attached to the bigger picture.</p>
              {projects.length ? projects.slice(0,4).map(project => <button className="task-project-link" key={project.id} onClick={() => setActive('Projects')}><span>{project.title || 'Untitled project'}</span><ArrowUpRight size={13}/></button>) : <span className="tasks-side-empty">No projects yet</span>}
              <button className="tasks-side-action" onClick={() => setActive('Projects')}>View projects <ArrowUpRight size={12}/></button>
            </div>
          </aside>
        </div>
      </section> : active === 'Habits' ? <section className="module-view life-module habits-experience">
        <header className="habit-page-head">
          <div><div className="module-eyebrow">PERSONAL SYSTEM / HABIT REGISTER</div><h1>Habits<span>.</span></h1><p>Build what you want to repeat. Keep an honest record of what you want to leave behind.</p></div>
          <button className="module-primary" onClick={() => openModal('habit')}><Plus size={15}/> New habit</button>
        </header>
        <div className="habit-control-line">
          <div className="habit-current-date"><span className="habit-live-mark"/> TODAY <b>{new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</b></div>
          <div className="habit-status-legend"><span><i className="legend-done"/> Completed</span><span><i className="legend-missed"/> Missed</span><span><i className="legend-slip"/> Slip</span><span><i className="legend-empty"/> No record</span></div>
        </div>
        <div className="habit-command-layout">
          <div className="habit-registers">
            <section className="habit-register habit-register-build">
              <div className="habit-register-head"><div><span className="habit-section-code">01 — BUILD</span><h2>Practices to keep</h2><p>Record the days you show up — and the days you don't.</p></div><b>{String(goodHabits.length).padStart(2,'0')} <small>HABITS</small></b></div>
              {goodHabits.length ? <div className="habit-register-list">{goodHabits.map((habit,index) => <article className="habit-register-row" key={habit.id}>
                <span className="habit-row-number">{String(index+1).padStart(2,'0')}</span>
                <div className="habit-register-copy"><b>{habit.title}</b><span>{habit.detail || 'Daily practice'}</span><small>{habit.history?.[todayKey] === 'done' || isHabitDoneToday(habit) ? 'COMPLETED TODAY' : habit.history?.[todayKey] === 'missed' ? 'MARKED AS MISSED' : 'AWAITING TODAY’S RECORD'}</small></div>
                <div className="habit-register-actions"><button className={isHabitDoneToday(habit) ? 'habit-action-complete is-active' : 'habit-action-complete'} onClick={() => recordHabitDay(habit.id,'done')}><Check size={13}/>{isHabitDoneToday(habit) ? 'Done' : 'Complete'}</button><button className="habit-action-missed" onClick={() => recordHabitDay(habit.id,'missed')}>Missed</button></div>
                <button className="habit-remove" aria-label={`Delete ${habit.title}`} onClick={() => setHabits(list => list.filter(h => h.id !== habit.id))}><Trash2 size={14}/></button>
              </article>)}</div> : <div className="habit-register-empty"><span>NO PRACTICES YET</span><p>Add one small action you want to make part of your life.</p><button onClick={() => {setHabitKind('good');openModal('habit')}}><Plus size={13}/> Add a practice</button></div>}
            </section>
            <section className="habit-register habit-register-reduce">
              <div className="habit-register-head"><div><span className="habit-section-code">02 — REDUCE</span><h2>Patterns to leave behind</h2><p>Log each slip when it happens. More than one can be recorded per day.</p></div><b>{String(badHabits.length).padStart(2,'0')} <small>HABITS</small></b></div>
              {badHabits.length ? <div className="habit-register-list">{badHabits.map((habit,index) => {
                const slipsToday = habit.slips?.[todayKey] ?? (habit.history?.[todayKey] === 'slip' ? 1 : 0)
                return <article className="habit-register-row" key={habit.id}>
                  <span className="habit-row-number">{String(index+1).padStart(2,'0')}</span>
                  <div className="habit-register-copy"><b>{habit.title}</b><span>{habit.detail || 'Pattern to reduce'}</span><small>{slipsToday ? `${slipsToday} SLIP${slipsToday===1?'':'S'} LOGGED TODAY` : 'NO SLIPS RECORDED TODAY'}</small></div>
                  <div className="habit-register-actions"><span className="habit-slip-count">{String(slipsToday).padStart(2,'0')} <small>TODAY</small></span><button className="habit-action-slip" onClick={() => recordHabitDay(habit.id,'slip')}>＋ Log slip</button></div>
                  <button className="habit-remove" aria-label={`Delete ${habit.title}`} onClick={() => setHabits(list => list.filter(h => h.id !== habit.id))}><Trash2 size={14}/></button>
                </article>
              })}</div> : <div className="habit-register-empty"><span>NO PATTERNS TRACKED</span><p>If there's something you want to reduce, keep its record here without judgement.</p><button onClick={() => {setHabitKind('bad');openModal('habit')}}><Plus size={13}/> Add a pattern</button></div>}
            </section>
          </div>
          <aside className="habit-insight-rail">
            <section className="habit-week-panel">
              <span className="habit-section-code">03 — THE LAST SEVEN DAYS</span><h2>Weekly signal</h2>
              <div className="habit-week-rate"><strong>{weekRate}<i>%</i></strong><span>of recorded good-habit days completed</span></div>
              <div className="habit-week-bars">{daySignals.map(day=><div key={day.key} title={`${day.label}: ${day.count} completed of ${day.recorded} recorded`}><i style={{height:`${Math.max(4,day.rate*100)}%`}}/><small>{day.label}</small></div>)}</div>
              <div className="habit-week-facts"><div><b>{weekDone}</b><span>COMPLETED</span></div><div><b>{weekRecorded-weekDone}</b><span>MISSED</span></div><div><b>{weekSlips}</b><span>SLIPS</span></div></div>
            </section>
            <section className="habit-today-panel">
              <span className="habit-section-code">04 — TODAY</span><h2>Daily record</h2>
              <div><b>{completedHabits}<small> / {goodHabits.length}</small></b><span>good habits completed</span></div>
              <div><b>{todayMissed}</b><span>good habits missed</span></div>
              <div><b>{todaySlips}</b><span>slips recorded</span></div>
            </section>
          </aside>
        </div>
        <section className="habit-history-section">
          <div className="habit-history-heading"><div><span className="habit-section-code">05 — HISTORY</span><h2>Your record, day by day</h2><p>Only recorded activity is shown. Empty cells mean no entry was made.</p></div><span>7 DAY WINDOW</span></div>
          <div className="habit-history-grid habit-history-grid-new">
            <div className="habit-history-label"><span>HABIT</span>{habitWeekDays.map(day=><small key={day.key}>{day.label}</small>)}</div>
            {habits.map(habit=><div className={`habit-history-row ${habit.kind==='bad'?'bad-history-row':''}`} key={habit.id}><b title={habit.title}>{habit.title}</b>{habitWeekDays.map(day=>{const value=habit.history?.[day.key];const slips=habit.slips?.[day.key]??(value==='slip'?1:0);const state=value==='done'||value===true?'done':value==='missed'?'missed':value==='slip'?'slip':'unknown';return <span key={day.key} className={state} title={day.key+': '+(state==='slip'?`${slips} slips`:state)}>{state==='done'?'✓':state==='missed'?'–':state==='slip'?slips:''}</span>})}</div>)}
            {!habits.length&&<p className="habit-history-empty">Your history will appear here when you begin recording.</p>}
          </div>
        </section>
      </section> : active === 'Knowledge' || active === 'Journal' ? <section className="module-view knowledge-view">
        <div className="module-eyebrow">THINK / CAPTURE / RECALL</div>
        <div className="module-heading"><div><h1>{active === 'Knowledge' ? <>Your second <em>mind.</em></> : <>Daily <em>journal.</em></>}</h1><p>{active === 'Knowledge' ? 'A quiet library for ideas worth keeping. Capture first; organise when it becomes useful.' : 'A private space to record what is happening and what you are learning.'}</p></div><div className="knowledge-header-actions"><button className="module-secondary" onClick={() => openModal('capture')}><NotebookPen size={14}/> Capture thought</button><button className="module-primary" onClick={createKnowledgeSource}><Plus size={15}/> Save a source</button></div></div>
        <div className="knowledge-overview">
          <div className="knowledge-overview-main"><span>YOUR KNOWLEDGE BASE</span><b>{(notes.length + pages.length + knowledgeSources.length).toString().padStart(2,'0')}</b><small>thoughts, pages and sources</small></div>
          <div><span>ACTIVE DAYS</span><b>{new Set(notes.map(n => new Date(n.createdAt).toDateString())).size.toString().padStart(2,'0')}</b></div>
          <div><span>SAVED SOURCES</span><b>{knowledgeSources.length.toString().padStart(2,'0')}</b></div>
          <button onClick={() => setActive('Graph')}><Network size={15}/><span>Explore your connections</span><ArrowUpRight size={13}/></button>
        </div>
        <div className="knowledge-library-head"><div><span>THE LIBRARY</span><h2>{active === 'Knowledge' ? 'Captured ideas' : 'Journal entries'}</h2></div><label><Search size={14}/><input value={knowledgeQuery} onChange={e=>setKnowledgeQuery(e.target.value)} placeholder="Find a thought..."/><kbd>/</kbd></label></div>
        <section className="knowledge-sources-section">
          <div className="knowledge-library-head"><div><span>REFERENCE DESK / 01</span><h2>Sources & reading queue</h2><p>Keep useful material, preserve its origin and connect it to what you are building.</p></div><div className="source-filter-tabs">{(['All','Inbox','Reading','Processed','Archived'] as const).map(status=><button key={status} className={sourceFilter===status?'active':''} onClick={()=>setSourceFilter(status)}>{status}</button>)}</div></div>
          <div className="knowledge-source-list">{filteredKnowledgeSources.map((source,index)=><article className="knowledge-source-row" key={source.id}>
            <span className="knowledge-source-index">{String(index+1).padStart(2,'0')}</span>
            <div className="knowledge-source-main"><div className="knowledge-source-meta"><span>{source.kind.toUpperCase()}</span>{source.topic&&<span>{source.topic}</span>}</div><b>{source.title}</b><small>{source.note||source.url}</small><div className="knowledge-source-links">{source.pageId&&<span>PAGE · {pages.find(page=>page.id===source.pageId)?.title||'Linked page'}</span>}{source.projectId&&<span>PROJECT · {projects.find(project=>project.id===source.projectId)?.title||'Linked project'}</span>}</div></div>
            <select aria-label={'Reading status for '+source.title} value={source.status} onChange={e=>setKnowledgeSources(list=>list.map(item=>item.id===source.id?{...item,status:e.target.value as KnowledgeSource['status']}:item))}><option>Inbox</option><option>Reading</option><option>Processed</option><option>Archived</option></select>
            <a className="knowledge-source-open" href={source.url} target="_blank" rel="noreferrer" aria-label={'Open '+source.title}><ArrowUpRight size={15}/></a>
            <button className="knowledge-note-delete" aria-label={'Delete '+source.title} onClick={()=>setKnowledgeSources(list=>list.filter(item=>item.id!==source.id))}><Trash2 size={14}/></button>
          </article>)}{!filteredKnowledgeSources.length&&<div className="knowledge-sources-empty"><BookOpen size={21}/><b>{knowledgeSources.length?'No sources in this view.':'Your reference desk is empty.'}</b><span>{knowledgeSources.length?'Try another status or search term.':'Save an article, video, book or course. You can link it to a page or project.'}</span><button className="module-secondary" onClick={createKnowledgeSource}><Plus size={13}/> Save your first source</button></div>}</div>
        </section>
        <div className="knowledge-page-shelf">
          <div className="knowledge-shelf-heading"><span>YOUR PAGES</span><small>{filteredKnowledgePages.length} MATCHING</small></div>
          {filteredKnowledgePages.map((page,index)=><button className="knowledge-page-card" key={page.id} onClick={()=>{setSelectedPageId(page.id);setActive('Page')}}>
            <span className="knowledge-page-card-index">{String(index+1).padStart(2,'0')}</span>
            <span className="knowledge-page-card-main"><b>{page.title || 'Untitled page'}</b><small>{page.blocks.length} BLOCKS · {page.linkedPageIds.length} OUTGOING LINKS · EDITED {new Date(page.updatedAt).toLocaleDateString()}</small><em>{page.blocks.find(block=>block.content.trim())?.content.slice(0,110) || 'An empty page, ready for your ideas.'}</em></span><ArrowUpRight size={15}/>
          </button>)}
          {!filteredKnowledgePages.length&&<div className="knowledge-shelf-empty">{pages.length?'No pages match this search.':'Your pages will appear here as you create them.'}</div>}
        </div>
        <div className="knowledge-library-section-label"><span>CAPTURED THOUGHTS</span><small>{filteredKnowledgeNotes.length} MATCHING</small></div>
        <div className="knowledge-note-library">{filteredKnowledgeNotes.map((note,index)=><article className="knowledge-note" key={note.id}>
          <div className="knowledge-note-index">{String(index+1).padStart(2,'0')}</div>
          <div className="knowledge-note-body"><div className="knowledge-note-meta"><span>{new Date(note.createdAt).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})}</span><span>CAPTURE</span></div><p>{note.text}</p></div>
          <button className="knowledge-note-delete" aria-label="Delete note" onClick={()=>setNotes(list=>list.filter(n=>n.id!==note.id))}><Trash2 size={14}/></button>
        </article>)}
        {!filteredKnowledgeNotes.length&&<div className="knowledge-empty"><NotebookPen size={23}/><h3>{notes.length?'No matching thoughts.':'Make room for a thought.'}</h3><p>{notes.length?'Try a different search.':'Capture an idea, a question or something you want to remember. Your library grows from what you choose to keep.'}</p>{!notes.length&&<button className="module-primary" onClick={()=>openModal('capture')}><Plus size={14}/> Capture your first idea</button>}</div>}</div>
      </section> : active === 'Graph' ? <section className="module-view graph-view">
        <div className="module-eyebrow">KNOWLEDGE / CONNECTIONS</div>
        <div className="module-heading"><div><h1>Second Brain <em>graph.</em></h1><p>One map of your pages, saved sources, projects and useful records — connected by real relationships.</p></div><button className="module-primary" onClick={() => { createPage(); setActive('Page') }}><Plus size={15}/> New page</button></div>
        <div className="graph-summary"><span>{graphNodes.length} NODES</span><span>{visibleGraphEdges.length} VISIBLE CONNECTIONS</span><span>{pages.length} PAGES</span><span>{tasks.length} TASKS</span><span>{databases.reduce((n,db) => n + db.records.length,0)} RECORDS</span></div>
        <div className="graph-toolbar">
          <div className="graph-filters">{(['All','Pages','Life','Knowledge'] as const).map(value => <button key={value} className={graphFilter === value ? 'selected' : ''} onClick={() => setGraphFilter(value)}>{value}</button>)}</div>
          <span>SELECT A NODE TO OPEN ITS SPACE</span>
        </div>
        {graphNodes.length ? <>
          <div className="knowledge-graph expanded-graph">
            <svg viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
              {visibleGraphEdges.map((edge,index) => {
                const a = graphNodes.find(node => node.id === edge.from), b = graphNodes.find(node => node.id === edge.to)
                if (!a || !b) return null
                return <line key={edge.kind + index} x1={a.x * 10} y1={a.y * 6.2} x2={b.x * 10} y2={b.y * 6.2} />
              })}
            </svg>
            <button className="graph-core" onClick={() => setActive('Atlas')}><span>F</span><small>YOUR<br/>LIFE SYSTEM</small></button>
            {visibleGraphNodes.map(node => <button key={node.id} className={'graph-node graph-node-' + node.group.toLowerCase()} style={{ left: node.x + '%', top: node.y + '%' }} onClick={() => {
              if (node.route === 'Page') setSelectedPageId(node.targetId)
              if (node.route === 'Database') setSelectedDatabaseId(node.targetId)
              setSelectedGraphNodeId(node.id)
              setActive(node.route)
            }}><span className="graph-node-dot"/><b>{node.title}</b><small>{node.type} · {node.subtitle}</small></button>)}
          </div>
          {selectedGraphNode && <div className="graph-selection"><div><span>SELECTED NODE / {selectedGraphNode.type}</span><b>{selectedGraphNode.title}</b><small>{graphEdges.filter(edge => edge.from === selectedGraphNode.id || edge.to === selectedGraphNode.id).length} DIRECT CONNECTIONS</small></div><button onClick={() => { if (selectedGraphNode.route === 'Page') setSelectedPageId(selectedGraphNode.targetId); if (selectedGraphNode.route === 'Database') setSelectedDatabaseId(selectedGraphNode.targetId); setActive(selectedGraphNode.route) }}>OPEN ITEM <ArrowUpRight size={13}/></button></div>}
        </> : <div className="graph-empty"><Network size={28}/><h2>Your system is ready to connect.</h2><p>Add pages, tasks, projects, habits, notes or collections. They’ll appear here as you build your workspace.</p><button className="module-primary" onClick={createPage}><Plus size={14}/> Create your first page</button></div>}
        <div className="graph-footer"><span>RELATIONSHIPS</span><p>Lines represent links between pages, tasks assigned to projects, and collection records related to pages or tasks. Items without a saved relationship remain visible as independent nodes. No connections are invented.</p></div>
            </section> : active === 'Projects' ? <section className="module-view life-module projects-view">
        <div className="module-eyebrow">LIFE / EXECUTION SYSTEM</div>
        <div className="module-heading"><div><h1>Make things <em>real.</em></h1><p>A clear home for the work that takes more than one sitting.</p></div><button className="module-primary" onClick={createProject}><Plus size={14}/> Start a project</button></div>
        <div className="projects-command-strip">
          <div><span>IN MOTION</span><b>{projects.filter(p => p.status === 'Active').length.toString().padStart(2,'0')}</b></div>
          <div><span>OPEN ACTIONS</span><b>{tasks.filter(t => t.projectId && !t.done).length.toString().padStart(2,'0')}</b></div>
          <div><span>COMPLETED WORK</span><b>{projects.filter(p => p.status === 'Complete').length.toString().padStart(2,'0')}</b></div>
          <p>Keep each project small enough to move. The next action matters more than a perfect plan.</p>
        </div>
        <div className="projects-board">
          {(['Active','Planning','Paused','Complete'] as const).map((status) => {
            const items=projects.filter(project => project.status===status);
            return <section className={'projects-lane lane-'+status.toLowerCase()} key={status}>
              <div className="projects-lane-head"><span><i/>{status.toUpperCase()}</span><b>{String(items.length).padStart(2,'0')}</b></div>
              <div className="projects-lane-body">
                {items.map(project => {
                  const linked=tasks.filter(task=>task.projectId===project.id);
                  const done=linked.filter(task=>task.done).length;
                  const pct=linked.length?Math.round(done/linked.length*100):0;
                  const next=linked.find(task=>!task.done);
                  return <article className="project-work-card" key={project.id}>
                    <div className="project-work-top"><span>PROJECT / {project.id.slice(0,5).toUpperCase()}</span><button aria-label="Delete project" onClick={()=>openWorkspaceDialog({title:'Delete this project?',description:'Its tasks will stay in your task list, but they will no longer be linked to this project.',confirmLabel:'Delete project',fields:[],onConfirm:()=>{setProjects(list=>list.filter(p=>p.id!==project.id));setTasks(list=>list.map(t=>t.projectId===project.id?{...t,projectId:undefined}:t))}})}><Trash2 size={13}/></button></div>
                    <input className="project-work-title" aria-label="Project title" value={project.title} onChange={e=>updateProject(project.id,{title:e.target.value})}/>
                    <textarea className="project-work-description" aria-label="Project description" value={project.description} onChange={e=>updateProject(project.id,{description:e.target.value})} placeholder="What will this make possible?"/>
                    <div className="project-work-meta"><select aria-label="Project status" value={project.status} onChange={e=>updateProject(project.id,{status:e.target.value as Project['status']})}><option>Planning</option><option>Active</option><option>Paused</option><option>Complete</option></select><label><CalendarDays size={12}/><input aria-label="Project deadline" type="date" value={project.dueDate} onChange={e=>updateProject(project.id,{dueDate:e.target.value})}/></label></div>
                    <div className="project-work-progress"><div><span>DELIVERY</span><b>{pct}%</b></div><i><span style={{width:pct+'%'}}/></i><small>{done} of {linked.length} actions complete</small></div>
                    <div className="project-next-action">{next?<><span>NEXT ACTION</span><button onClick={()=>setTasks(list=>list.map(t=>t.id===next.id?{...t,done:true}:t))}><Circle size={14}/>{next.title}</button></>:<span className="project-no-next">{linked.length?'All linked actions complete':'No actions defined yet'}</span>}</div>
                    <button className="project-work-add" onClick={()=>addProjectTask(project.id)}><Plus size={13}/> Add an action</button>
                  </article>
                })}
                {!items.length&&<div className="projects-lane-empty">Nothing here yet</div>}
              </div>
            </section>
          })}
        </div>
        {!projects.length&&<div className="projects-first-project"><span>01 / BEGIN WITH THE WORK</span><h2>Every meaningful outcome<br/><em>starts somewhere.</em></h2><p>Create a project, write down what it is for, then give it one next action.</p><button className="module-primary" onClick={createProject}><Plus size={14}/> Create your first project</button></div>}
      </section> : active === 'Goals' ? <section className="module-view life-module goals-view">
        <div className="module-eyebrow">LIFE / LONG-TERM DIRECTION</div>
        <div className="module-heading"><div><h1>Choose your <em>direction.</em></h1><p>Track the outcomes that matter, without losing sight of why they matter.</p></div><button className="module-primary" onClick={createGoal}><Plus size={14}/> Set a goal</button></div>
        <div className="goals-overview">
          <div className="goals-overview-lead"><span>YOUR CURRENT DIRECTION</span><b>{goals.length.toString().padStart(2,'0')}</b><small>goals you're working towards</small></div>
          <div className="goals-overview-stat"><span>AVERAGE PROGRESS</span><b>{goals.length?Math.round(goals.reduce((sum,g)=>sum+(g.target>0?Math.min(g.progress/g.target,1):0),0)/goals.length*100):0}<i>%</i></b></div>
          <div className="goals-overview-stat"><span>MILESTONES REACHED</span><b>{goals.filter(g=>g.target>0&&g.progress>=g.target).length.toString().padStart(2,'0')}</b></div>
          <div className="goals-overview-note">Progress is a signal, not a judgement. Update it when the work moves.</div>
        </div>
        <div className="goals-section-head"><div><span>THE OUTCOMES</span><h2>Your goals</h2></div><span>{goals.length} TOTAL</span></div>
        <div className="goals-grid">{goals.map((goal)=>{
          const pct=goal.target>0?Math.round(Math.min(goal.progress/goal.target,1)*100):0;
          const remaining=Math.max(goal.target-goal.progress,0);
          return <article className="goal-focus-card" key={goal.id}>
            <div className="goal-focus-top"><span>GOAL {goal.id.slice(0,5).toUpperCase()}</span><button aria-label="Delete goal" onClick={()=>setGoals(list=>list.filter(g=>g.id!==goal.id))}><Trash2 size={13}/></button></div>
            <input className="goal-focus-title" aria-label="Goal title" value={goal.title} onChange={e=>updateGoal(goal.id,{title:e.target.value})}/>
            <textarea className="goal-focus-description" aria-label="Why this goal matters" value={goal.description} onChange={e=>updateGoal(goal.id,{description:e.target.value})} placeholder="Why is this important to you?"/>
            <div className="goal-focus-measure"><div className="goal-focus-number"><input aria-label="Current progress" type="number" min="0" value={goal.progress} onChange={e=>updateGoal(goal.id,{progress:Math.max(0,Math.min(goal.target,Number(e.target.value)))})}/><span>/</span><input aria-label="Goal target" type="number" min="1" value={goal.target} onChange={e=>updateGoal(goal.id,{target:Math.max(1,Number(e.target.value)),progress:Math.min(goal.progress,Math.max(1,Number(e.target.value)))})}/><input className="goal-focus-unit" aria-label="Measurement unit" value={goal.unit} onChange={e=>updateGoal(goal.id,{unit:e.target.value})}/></div><b>{pct}%</b></div>
            <div className="goal-focus-track"><i style={{width:pct+'%'}}/></div>
            <div className="goal-focus-footer"><span>{remaining>0?remaining+' '+goal.unit+' TO GO':'TARGET REACHED'}</span><label><CalendarDays size={12}/><input aria-label="Goal target date" type="date" value={goal.dueDate} onChange={e=>updateGoal(goal.id,{dueDate:e.target.value})}/></label></div>
          </article>
        })}{!goals.length&&<div className="goals-first-goal"><span>01 / DEFINE WHAT MATTERS</span><h2>Give your effort<br/><em>a destination.</em></h2><p>Choose one outcome you care about. Set a measure you can update as you make progress.</p><button className="module-primary" onClick={createGoal}><Plus size={14}/> Create your first goal</button></div>}</div>
      </section>: <section className="module-view settings-view">
        <div className="module-eyebrow">FORMA / NAVIGATION</div>
        <div className="module-heading"><div><h1>Section <em>unavailable.</em></h1><p>This destination is not part of the current six-system map. Your saved workspace data is unchanged.</p></div><button className="module-primary" onClick={() => setActive('Atlas')}><Compass size={14}/> Return to command centre</button></div>
      </section>}
    </main>

    {showWalkthrough && <div className="forma-overlay walkthrough-overlay"><section className="walkthrough-panel" role="dialog" aria-modal="true" aria-labelledby="walkthrough-title">
      <div className="walkthrough-top"><span>FORMA / GUIDED TOUR</span><button onClick={finishWalkthrough} aria-label="Close walkthrough"><X size={17}/></button></div>
      <div className="walkthrough-progress">{walkthrough.map((item,index)=><i key={item.route} className={index<=walkthroughStep?'complete':''}/>)}</div>
      <div className="walkthrough-body"><div className="walkthrough-kicker">{walkthrough[walkthroughStep].eyebrow}</div><div className="walkthrough-count">{String(walkthroughStep+1).padStart(2,'0')} <span>/ {String(walkthrough.length).padStart(2,'0')}</span></div><h2 id="walkthrough-title">{walkthrough[walkthroughStep].title}</h2><p>{walkthrough[walkthroughStep].body}</p></div>
      <div className="walkthrough-map"><span>IN THIS TOUR</span><div>{walkthrough.map((item,index)=><button key={item.route} className={index===walkthroughStep?'active':index<walkthroughStep?'visited':''} onClick={()=>{setWalkthroughStep(index);setActive(item.route)}}>{String(index+1).padStart(2,'0')} <b>{item.route==='Atlas'?'Command centre':item.route==='Workspace'?'Library':item.route==='Knowledge'?'Second Brain':item.route}</b></button>)}</div></div>
      <div className="walkthrough-actions"><button className="walkthrough-skip" onClick={finishWalkthrough}>Skip tour</button><div><button className="walkthrough-back" disabled={walkthroughStep===0} onClick={()=>{const next=walkthroughStep-1;setWalkthroughStep(next);setActive(walkthrough[next].route)}}>Back</button><button className="walkthrough-next" onClick={()=>{if(walkthroughStep===walkthrough.length-1){finishWalkthrough();setActive('Atlas')}else{const next=walkthroughStep+1;setWalkthroughStep(next);setActive(walkthrough[next].route)}}}>{walkthroughStep===walkthrough.length-1?'Finish tour':'Next'} <ArrowUpRight size={14}/></button></div></div>
    </section></div>}
    {showSetup && <div className="forma-overlay setup-overlay"><section className="setup-panel">
      <div className="setup-kicker">FORMA / FIRST ARRIVAL</div>
      <div className="setup-progress"><i/></div>
      <h2>Let’s make this<br/><em>feel like yours.</em></h2>
      <p className="setup-intro">A few choices help shape the space around the parts of life you want to give attention to. You can change everything later.</p>
      <label className="setup-label" htmlFor="setup-name">WHAT SHOULD WE CALL YOU? <span>OPTIONAL</span></label>
      <input id="setup-name" className="setup-name" value={setupName} onChange={e => setSetupName(e.target.value)} placeholder="Your name"/>
      <div className="setup-label">WHAT MATTERS MOST RIGHT NOW? <span>CHOOSE ANY</span></div>
      <div className="setup-focus-options">{places.map(place => { const Icon = place.icon; const selected = setupFocus.includes(place.name); return <button key={place.name} className={selected ? 'selected' : ''} onClick={() => toggleSetupFocus(place.name)}><Icon size={15}/>{place.name}<span>{selected ? '✓' : '+'}</span></button> })}</div>
      <button className={setupCompanion ? 'setup-companion selected' : 'setup-companion'} onClick={() => setSetupCompanion(v => !v)}><span><Sparkles size={16}/><b>A little guidance along the way</b><small>{setupCompanion ? 'Optional companion is enabled.' : 'Enable optional prompts and reflections. You stay in control.'}</small></span><i>{setupCompanion ? 'ON' : 'OFF'}</i></button>
      <button className="setup-finish" onClick={finishSetup}>Build my space <ArrowUpRight size={15}/></button>
      <small className="setup-footnote">YOUR CHOICES STAY IN THIS BROWSER · CHANGE THEM ANYTIME</small>
    </section></div>}
    {modal && <div className="forma-overlay" onMouseDown={e => { if (e.target === e.currentTarget) { setModal(null); setEditingTaskId(null) } }}><section className="forma-modal">
      <div className="modal-overline">{modal === 'task' ? (editingTaskId ? 'EDIT YOUR WORLD / TASK' : 'ADD TO YOUR WORLD / TASK') : modal === 'habit' ? 'ADD TO YOUR WORLD / HABIT' : 'SAVE TO YOUR WORLD / NOTE'}</div>
      <div className="modal-title">{modal === 'task' ? (editingTaskId ? 'Update this task.' : 'What needs doing?') : modal === 'habit' ? 'What do you want to practise?' : 'What’s on your mind?'}</div>
      <textarea autoFocus value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addItem() }} placeholder={modal === 'task' ? 'Give it a name…' : modal === 'habit' ? 'Name your habit…' : 'Start anywhere…'}/>
      {modal === 'habit' && <><div className="habit-kind-picker"><span>HABIT TYPE</span><div><button type="button" className={habitKind==='good'?'selected':''} onClick={()=>setHabitKind('good')}>Build a good habit</button><button type="button" className={habitKind==='bad'?'selected':''} onClick={()=>setHabitKind('bad')}>Reduce a bad habit</button></div></div><input className="modal-detail" value={detail} onChange={e => setDetail(e.target.value)} placeholder="A small description (optional)"/></>}
      {modal === 'task' && <><label className="task-modal-project">DUE DATE <input type="date" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)}/></label><label className="task-modal-project">START TIME <input type="time" value={taskStartTime} onChange={e => setTaskStartTime(e.target.value)}/></label>{taskStartTime && <label className="task-modal-project">DURATION <select value={taskDuration} onChange={e => setTaskDuration(Number(e.target.value))}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>1 hour</option><option value={90}>1.5 hours</option><option value={120}>2 hours</option><option value={180}>3 hours</option></select></label>}<div className="priority-picker"><span>PRIORITY</span><button className={priority === 'Normal' ? 'chosen' : ''} onClick={() => setPriority('Normal')}>Normal</button><button className={priority === 'High' ? 'chosen' : ''} onClick={() => setPriority('High')}>High</button></div><label className="task-modal-project">PROJECT <select value={taskProjectId} onChange={e => setTaskProjectId(e.target.value)}><option value="">Keep unassigned</option>{projects.map(project => <option key={project.id} value={project.id}>{project.title || 'Untitled project'}</option>)}</select></label></>}
      <div className="modal-actions"><span>LOCAL PREVIEW · ⌘ ENTER TO SAVE</span><button disabled={!draft.trim()} onClick={addItem}>{editingTaskId ? 'Save changes' : 'Save'} <ArrowUpRight size={14}/></button></div>
    </section></div>}
    {workspaceDialog && <div className="forma-overlay workspace-dialog-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setWorkspaceDialog(null) }}><section className="forma-modal workspace-dialog" role="dialog" aria-modal="true" aria-labelledby="workspace-dialog-title">
      <div className="modal-overline">FORMA / WORKSPACE ACTION</div>
      <h2 className="modal-title" id="workspace-dialog-title">{workspaceDialog.title}</h2>
      {workspaceDialog.description && <p className="dialog-description">{workspaceDialog.description}</p>}
      <div className="dialog-fields">{workspaceDialog.fields.map((field,index) => <label className="dialog-field" key={field.id}><span>{field.label}</span>{field.type === 'select' ? <select autoFocus={index===0} value={dialogValues[field.id] ?? ''} onChange={event => setDialogValues(values => ({...values,[field.id]:event.target.value}))}>{(field.options ?? []).map(option => <option key={option} value={option}>{field.optionLabels?.[option] ?? option}</option>)}</select> : <input autoFocus={index===0} value={dialogValues[field.id] ?? ''} placeholder={field.placeholder ?? ''} onChange={event => setDialogValues(values => ({...values,[field.id]:event.target.value}))} onKeyDown={event => { if (event.key === 'Enter' && !workspaceDialog.fields.some(item => !dialogValues[item.id]?.trim())) submitWorkspaceDialog() }}/>}</label>)}</div>
      <div className="dialog-actions"><button className="dialog-cancel" onClick={() => setWorkspaceDialog(null)}>Cancel</button><button className="dialog-confirm" disabled={workspaceDialog.fields.some(field => !dialogValues[field.id]?.trim())} onClick={submitWorkspaceDialog}>{workspaceDialog.confirmLabel}<ArrowUpRight size={14}/></button></div>
    </section></div>}
    {showSearch && <div className="forma-overlay search-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setShowSearch(false) }}><section className="forma-search"><Search size={18}/><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search across your system…"/><button onClick={() => { setShowSearch(false); setSearch('') }}><X size={17}/></button><div className="search-results">
      {visibleTasks.slice(0, 5).map(task => <button key={task.id} onClick={() => { setShowSearch(false); setFilter('All'); setActive('Tasks') }}><span>{task.title}</span><small>TASK</small></button>)}
      {visibleNotes.slice(0, 5).map(note => <button key={note.id} onClick={() => { setKnowledgeQuery(note.text); setShowSearch(false); setActive('Knowledge') }}><span>{note.text}</span><small>NOTE</small></button>)}
      {visibleDatabases.slice(0, 5).map(db => <button key={db.id} onClick={() => { setSelectedDatabaseId(db.id); setShowSearch(false); setActive('Database') }}><span>{db.title}</span><small>COLLECTION</small></button>)}
      {visiblePages.slice(0, 5).map(page => <button key={page.id} onClick={() => { setSelectedPageId(page.id); setShowSearch(false); setActive('Page') }}><span>{page.title || 'Untitled page'}</span><small>PAGE</small></button>)}
      {visibleProjects.slice(0, 4).map(project => <button key={project.id} onClick={() => { setShowSearch(false); setActive('Projects') }}><span>{project.title}</span><small>PROJECT</small></button>)}
      {visibleGoals.slice(0, 4).map(goal => <button key={goal.id} onClick={() => { setShowSearch(false); setActive('Goals') }}><span>{goal.title}</span><small>GOAL</small></button>)}
      {visibleHabits.slice(0, 4).map(habit => <button key={habit.id} onClick={() => { setShowSearch(false); setActive('Habits') }}><span>{habit.title}</span><small>HABIT</small></button>)}
      {!visibleTasks.length && !visibleNotes.length && !visiblePages.length && !visibleDatabases.length && !visibleProjects.length && !visibleGoals.length && !visibleHabits.length && <p>No matching items yet.</p>}
    </div></section></div>}
  </div>
}
