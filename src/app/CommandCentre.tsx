import { Command } from 'cmdk'
import * as Dialog from '@radix-ui/react-dialog'

type Task = { id: string; title: string; area: string; date: string; done: boolean; priority: string }
type Note = { id: string; title: string; body: string; space: string }
type Project = { id: string; title: string; context: string; status: string }
type Resource = { id: string; title: string; kind: string; note: string }
type Goal = { id: string; title: string; area: string; done: boolean }
type Study = { id: string; title: string; course: string; status: string }
type Assignment = { id: string; title: string; course: string; kind: string; dueDate: string; status: string }
type Course = { id: string; name: string; code: string }
type Habit = { id: string; title: string; area: string; days: string[]; targetPerWeek?: number }
type Skill = { id: string; title: string; stage: string; next: string }

type PersonalRecord={id:string;title:string;detail:string;type:string}
function readPersonalRecords():PersonalRecord[]{
 try{
  const d=JSON.parse(localStorage.getItem('forma.v3.reference-systems')||'{}')
  const t=JSON.parse(localStorage.getItem('forma.v3.travel-cycles')||'{}')
  const rows:PersonalRecord[]=[]
  for(const [type,key] of [['Contact','contacts'],['Journal','journal'],['Book','books'],['Content','content'],['Account','accounts'],['Subscription','subscriptions'],['Debt','debts'],['Investment','investments'],['Workout','workouts'],['Routine','routines'],['Vision','visions']] as const){
   for(const item of (Array.isArray(d[key])?d[key]:[]))rows.push({id:type+'-'+item.id,title:item.name||item.title||item.provider||item.exercise||'Untitled',detail:item.relationship||item.category||item.status||item.type||item.area||item.date||'',type})
  }
  for(const item of (Array.isArray(t.trips)?t.trips:[]))rows.push({id:'Trip-'+item.id,title:item.title||'Untitled trip',detail:item.destination||'Travel plan',type:'Trip'})
  for(const item of (Array.isArray(t.cycles)?t.cycles:[]))rows.push({id:'12-week-'+item.id,title:item.title||'12-week plan',detail:item.outcome||'Execution cycle',type:'12-week plan'})
  for(const item of (Array.isArray(t.countdowns)?t.countdowns:[]))rows.push({id:'Countdown-'+item.id,title:item.title||'Countdown',detail:item.date||'Important date',type:'Countdown'})
  return rows.filter(x=>x.title)
 }catch{return []}
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (page: string) => void
  tasks: Task[]
  notes: Note[]
  projects: Project[]
  resources: Resource[]
  goals: Goal[]
  study: Study[]
  assignments: Assignment[]
  courses: Course[]
  habits: Habit[]
  skills: Skill[]
  today: string
  onCreateTask: () => void
  onCreateNote: () => void
  onCreateResource: () => void
  onCreateProject: () => void
  onCreateHighlight: () => void
  onCreateBookmark: () => void
  onSelectNote: (noteId: string) => void
  onSelectTask: (date:string) => void
  onSelectProject: (projectId:string) => void
  onSelectResource: (title:string) => void
}

const destinations = [
  ['Today', 'Home', 'Your daily briefing across the six pillars'],
  ['Plan', 'Planner', 'Time, commitments and execution'],
  ['Focus Room', 'Focus Room', 'Enter a dedicated session for focused execution'],
  ['Deen', 'Deen', 'Salah, Qur’an, Hifz, Muraja’ah and remembrance'],
  ['Physique', 'Physique', 'Gym training, strength, muscle and recovery'],
  ['Intellect', 'Student', 'University, deliberate learning and study'],
  ['Knowledge', 'Second Brain', 'Your private library of notes, ideas and resources'],
  ['Agency', 'Workroom', 'Skills, portfolio, clients and work in progress'],
  ['Wealth', 'Finance', 'Income, spending, accounts and financial decisions'],
  ['Character', 'Growth', 'Habits, self-command, reflection and personal standards'],
  ['Review', 'Insights & Review', 'Evidence, patterns and honest reflection']
] as const

export default function CommandCentre(props: Props) {
  const close = () => props.onOpenChange(false)
  const personalRecords=readPersonalRecords()
  const nextOpenTask=[...props.tasks].filter(task=>!task.done).sort((a,b)=>{
    const overdueA=a.date<props.today?0:1,overdueB=b.date<props.today?0:1
    if(overdueA!==overdueB)return overdueA-overdueB
    const dateOrder=a.date.localeCompare(b.date)
    if(dateOrder!==0)return dateOrder
    const priority:Record<string,number>={High:0,Normal:1,Low:2}
    return (priority[a.priority]??1)-(priority[b.priority]??1)
  })[0]
  const activeProject=props.projects.find(project=>project.status==='Active')
  const run = (action: () => void) => { action(); close() }

  return (
    <Dialog.Root open={props.open} onOpenChange={props.onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="forma-command-overlay" />
        <Dialog.Content className="forma-command-dialog" aria-label="FORMA command centre">
          <Command shouldFilter className="forma-command-root">
            <div className="forma-command-shell">
        <div className="forma-command-topline">
          <span className="forma-command-mark">FORMA</span>
          <span>COMMAND CENTRE</span>
          <kbd>ESC</kbd>
        </div>
        <Command.Input autoFocus placeholder="Search your workspace, jump anywhere, or create…" />
        <Command.List>
          <Command.Empty>No matching destinations or records. Try another search.</Command.Empty>

          <Command.Group heading="Create something">
            <Command.Item value="create task new task planner" onSelect={() => run(props.onCreateTask)}>
              <span className="forma-command-icon">＋</span><span><b>New task</b><small>Add a commitment to your planner</small></span><kbd>⌥⇧T</kbd>
            </Command.Item>
            <Command.Item value="create note idea thought second brain" onSelect={() => run(props.onCreateNote)}>
              <span className="forma-command-icon">✳</span><span><b>New note</b><small>Capture an idea in your knowledge library</small></span><kbd>⌥⇧N</kbd>
            </Command.Item>
            <Command.Item value="save resource link article book" onSelect={() => run(props.onCreateResource)}>
              <span className="forma-command-icon">↗</span><span><b>Save a resource</b><small>Keep a useful reference for later</small></span><kbd>⌥⇧R</kbd>
            </Command.Item>
            <Command.Item value="create project new project workroom" onSelect={() => run(props.onCreateProject)}>
              <span className="forma-command-icon">◇</span><span><b>New project</b><small>Start a project with a clear next step</small></span><kbd>⌥⇧P</kbd>
            </Command.Item>
            <Command.Item value="capture highlight quote passage" onSelect={() => run(props.onCreateHighlight)}>
              <span className="forma-command-icon">✳</span><span><b>Save a highlight</b><small>Keep a passage or insight in your inbox</small></span><kbd>⌥⇧H</kbd>
            </Command.Item>
            <Command.Item value="save bookmark website link" onSelect={() => run(props.onCreateBookmark)}>
              <span className="forma-command-icon">↗</span><span><b>Save a bookmark</b><small>Keep a page to return to later</small></span><kbd>⌥⇧B</kbd>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Execute">
            {nextOpenTask&&<Command.Item value="next task continue resume commitment priority due date" onSelect={() => run(() => props.onSelectTask(nextOpenTask.date))}>
              <span className="forma-command-icon">↗</span><span><b>Open next commitment</b><small>{nextOpenTask.title} · {nextOpenTask.date<props.today?'Overdue':nextOpenTask.date===props.today?'Today':nextOpenTask.date}</small></span>
            </Command.Item>}
            <Command.Item value="today plan agenda schedule open today's planner" onSelect={() => run(() => props.onSelectTask(props.today))}>
              <span className="forma-command-icon">◷</span><span><b>Open today’s plan</b><small>Jump straight to today’s commitments</small></span><kbd>Today</kbd>
            </Command.Item>
            {props.tasks.some(task=>!task.done&&task.date<props.today)&&<Command.Item value="overdue late unfinished tasks review reschedule" onSelect={() => run(() => props.onSelectTask(props.tasks.filter(task=>!task.done&&task.date<props.today).sort((a,b)=>a.date.localeCompare(b.date))[0].date))}>
              <span className="forma-command-icon">!</span><span><b>Review overdue work</b><small>{props.tasks.filter(task=>!task.done&&task.date<props.today).length} unfinished items need a decision</small></span>
            </Command.Item>}
            {activeProject&&<Command.Item value="resume active project continue workroom agency delivery" onSelect={() => run(() => props.onSelectProject(activeProject.id))}>
              <span className="forma-command-icon">◇</span><span><b>Resume active project</b><small>{activeProject.title} · {activeProject.context||'Open project workspace'}</small></span>
            </Command.Item>}
            <Command.Item value="focus start deep work concentration timer session" onSelect={() => run(() => props.onNavigate('Focus Room'))}>
              <span className="forma-command-icon">◉</span><span><b>Enter Focus Room</b><small>Start a dedicated deep-work session</small></span><kbd>⌘⇧F</kbd>
            </Command.Item>
            <Command.Item value="today dashboard home daily command centre" onSelect={() => run(() => props.onNavigate('Home'))}>
              <span className="forma-command-icon">⌂</span><span><b>Return to Today</b><small>See the daily command centre</small></span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Go to">
            {destinations.map(([label, target, description]) => (
              <Command.Item key={target} value={label + ' ' + description} onSelect={() => run(() => props.onNavigate(target))}>
                <span className="forma-command-icon">↗</span><span><b>{label}</b><small>{description}</small></span>
              </Command.Item>
            ))}
          </Command.Group>

          {props.tasks.length > 0 && <Command.Group heading="Tasks">
            {props.tasks.map(task => (
              <Command.Item key={task.id} value={'task ' + task.title + ' ' + task.area + ' ' + task.date} onSelect={() => run(() => props.onSelectTask(task.date))}>
                <span className={'forma-command-status ' + (task.done ? 'is-done' : '')}>{task.done ? '✓' : '○'}</span>
                <span><b>{task.title}</b><small>{task.area} · {task.date} · {task.done ? 'Completed' : task.priority}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.notes.length > 0 && <Command.Group heading="Notes">
            {props.notes.map(note => (
              <Command.Item key={note.id} value={'note ' + note.title + ' ' + note.body + ' ' + note.space} onSelect={() => run(() => { props.onSelectNote(note.id); props.onNavigate('Second Brain') })}>
                <span className="forma-command-icon">✳</span><span><b>{note.title || 'Untitled note'}</b><small>{note.space} · {note.body.slice(0, 72)}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.projects.length > 0 && <Command.Group heading="Projects">
            {props.projects.map(project => (
              <Command.Item key={project.id} value={'project ' + project.title + ' ' + project.context + ' ' + project.status} onSelect={() => run(() => props.onSelectProject(project.id))}>
                <span className="forma-command-icon">◇</span><span><b>{project.title}</b><small>{project.context || 'Personal project'} · {project.status}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.goals.length > 0 && <Command.Group heading="Goals">
            {props.goals.map(goal => (
              <Command.Item key={goal.id} value={'goal ' + goal.title + ' ' + goal.area} onSelect={() => run(() => props.onNavigate('Growth'))}>
                <span className="forma-command-icon">◎</span><span><b>{goal.title}</b><small>{goal.area} · {goal.done ? 'Reached' : 'In progress'}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.habits.length > 0 && <Command.Group heading="Habits & practices">
            {props.habits.map(habit => (
              <Command.Item key={habit.id} value={'habit practice routine ' + habit.title + ' ' + habit.area} onSelect={() => run(() => props.onNavigate('Growth'))}>
                <span className="forma-command-icon">◌</span><span><b>{habit.title}</b><small>{habit.area} · {habit.days.length} recorded check-ins{habit.targetPerWeek ? ' · target ' + habit.targetPerWeek + '/week' : ''}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.skills.length > 0 && <Command.Group heading="Skills & capabilities">
            {props.skills.map(skill => (
              <Command.Item key={skill.id} value={'skill capability learning ' + skill.title + ' ' + skill.stage + ' ' + skill.next} onSelect={() => run(() => props.onNavigate('Growth'))}>
                <span className="forma-command-icon">◇</span><span><b>{skill.title}</b><small>{skill.stage} · {skill.next || 'Next step not defined'}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.assignments.length > 0 && <Command.Group heading="Assessments & deadlines">
            {props.assignments.map(item => (
              <Command.Item key={item.id} value={'assessment deadline ' + item.title + ' ' + item.course + ' ' + item.kind + ' ' + item.dueDate + ' ' + item.status} onSelect={() => run(() => props.onNavigate('Student'))}>
                <span className="forma-command-icon">▤</span><span><b>{item.title}</b><small>{item.course || 'Unassigned course'} · {item.kind} · {item.dueDate} · {item.status}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.courses.length > 0 && <Command.Group heading="Courses">
            {props.courses.map(course => (
              <Command.Item key={course.id} value={'course class subject ' + course.name + ' ' + course.code} onSelect={() => run(() => props.onNavigate('Student'))}>
                <span className="forma-command-icon">⌘</span><span><b>{course.name}</b><small>{course.code || 'Course'} · Student OS</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.study.length > 0 && <Command.Group heading="Learning">
            {props.study.map(item => (
              <Command.Item key={item.id} value={'learning study subject ' + item.title + ' ' + item.course} onSelect={() => run(() => props.onNavigate('Student'))}>
                <span className="forma-command-icon">⌁</span><span><b>{item.title}</b><small>{item.course || 'Independent learning'} · {item.status}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {personalRecords.length > 0 && <Command.Group heading="Life & Work records">
            {personalRecords.map(record => (
              <Command.Item key={record.id} value={record.type+' '+record.title+' '+record.detail} onSelect={() => run(() => props.onNavigate('Life & Work'))}>
                <span className="forma-command-icon">◇</span><span><b>{record.title}</b><small>{record.type} · {record.detail}</small></span>
              </Command.Item>
            ))}
          </Command.Group>}

          {props.resources.length > 0 && <Command.Group heading="Saved resources">
            {props.resources.map(resource => (
              <Command.Item key={resource.id} value={'resource ' + resource.title + ' ' + resource.kind + ' ' + resource.note} onSelect={() => run(() => props.onSelectResource(resource.title))}>
                <span className="forma-command-icon">↗</span><span><b>{resource.title}</b><small>{resource.kind} · Saved reference</small></span>
              </Command.Item>
            ))}
          </Command.Group>}
        </Command.List>
        <div className="forma-command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>ESC</kbd> Close</span></div>
            </div>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
