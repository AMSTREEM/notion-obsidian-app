import type { Entry, Note, ProjectRecord } from './types'

export function migrateLegacyEntries(legacy: unknown, fallback: Entry[]): Entry[] {
  if (!Array.isArray(legacy)) return fallback
  const migrated = legacy.flatMap((item, index): Entry[] => {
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
      id: typeof task.id === 'string' ? task.id : `legacy-task-${index}`,
      title: task.title,
      detail: typeof task.priority === 'string' ? task.priority + ' priority' : 'Carried over from your previous workspace',
      area,
      done: task.done === true,
      date: typeof task.dueDate === 'string' ? task.dueDate : 'Today'
    }]
  })
  return migrated.length ? migrated : fallback
}

export function migrateLegacyNotes(legacy: unknown, fallback: Note[]): Note[] {
  if (!Array.isArray(legacy)) return fallback
  const migrated = legacy.flatMap((item, index): Note[] => {
    if (!item || typeof item !== 'object') return []
    const note = item as Record<string, unknown>
    if (typeof note.text !== 'string' || !note.text.trim()) return []
    const createdAt = typeof note.createdAt === 'string' ? new Date(note.createdAt) : null
    const date = createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString('en', { month: 'short', day: '2-digit' }).toUpperCase()
      : 'SAVED'
    return [{
      id: typeof note.id === 'string' ? note.id : `legacy-note-${index}`,
      title: note.text.trim().split(/\\s+/).slice(0, 7).join(' '),
      body: note.text,
      tag: 'Carried over',
      date
    }]
  })
  return migrated.length ? migrated : fallback
}

export function migrateLegacyProjects(legacy: unknown): ProjectRecord[] {
  if (!Array.isArray(legacy)) return []
  return legacy.flatMap((item, index): ProjectRecord[] => {
    if (!item || typeof item !== 'object') return []
    const project = item as Record<string, unknown>
    if (typeof project.title !== 'string' || !project.title.trim()) return []
    const rawStatus = typeof project.status === 'string' ? project.status.toLowerCase() : ''
    const status: ProjectRecord['status'] = rawStatus === 'active' ? 'Active'
      : rawStatus === 'paused' ? 'Paused'
      : rawStatus === 'complete' || rawStatus === 'completed' || rawStatus === 'shipped' ? 'Shipped' : 'Planning'
    const details = typeof project.description === 'string' ? project.description.trim() : ''
    const due = typeof project.dueDate === 'string' && project.dueDate ? 'Due ' + project.dueDate : ''
    return [{
      id: typeof project.id === 'string' ? project.id : `legacy-project-${index}`,
      title: project.title,
      client: typeof project.clientId === 'string' ? 'Previous client' : 'Carried over',
      status,
      nextAction: details || due || 'Choose the next concrete action.'
    }]
  })
}

type LegacyRow = Record<string, any>
type V3Task = { id: string; title: string; area: string; date: string; done: boolean; priority: 'Low' | 'Normal' | 'High' }
type V3Note = { id: string; title: string; body: string; space: string; updated: string }
const migrationToday = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
const readLegacyArray = (key:string): any[] => { try { const value=JSON.parse(localStorage.getItem(key)||'null'); return Array.isArray(value)?value:[] } catch { return [] } }

export function migrateLegacyV2Tasks(legacy: unknown): V3Task[] {
  if (!Array.isArray(legacy)) return []
  return legacy.flatMap((item,index): V3Task[] => {
    if (!item || typeof item !== 'object') return []
    const row=item as LegacyRow
    if (typeof row.title !== 'string' || !row.title.trim()) return []
    const priorityText=String(row.priority || row.detail || '').toLowerCase()
    const priority: V3Task['priority']=priorityText.includes('high')?'High':priorityText.includes('low')?'Low':'Normal'
    return [{id:typeof row.id==='string'?row.id:`legacy-v2-task-${index}`,title:row.title.trim(),area:typeof row.area==='string'&&row.area.trim()?row.area:'Mind & Knowledge',date:typeof row.date==='string'&&row.date?row.date:migrationToday(),done:row.done===true,priority}]
  })
}

export function migrateLegacyV2Notes(legacy: unknown): V3Note[] {
  if (!Array.isArray(legacy)) return []
  return legacy.flatMap((item,index): V3Note[] => {
    if (!item || typeof item !== 'object') return []
    const row=item as LegacyRow
    const body=typeof row.body==='string'?row.body:''
    const title=typeof row.title==='string'&&row.title.trim()?row.title.trim():body.trim().slice(0,90)
    if (!body.trim()&&!title) return []
    return [{id:typeof row.id==='string'?row.id:`legacy-v2-note-${index}`,title,body,space:typeof row.tag==='string'&&row.tag.trim()?row.tag:'Inbox',updated:typeof row.date==='string'&&row.date?row.date:migrationToday()}]
  })
}

const writeMigratedArray = (key:string, value:unknown) => {
  if(!Array.isArray(value)||!value.length)return
  const raw=localStorage.getItem(key)
  if(raw===null){localStorage.setItem(key,JSON.stringify(value));return}
  try {
    const current=JSON.parse(raw)
    if(!Array.isArray(current)){localStorage.setItem(key,JSON.stringify(value));return}
    const merged=new Map<string,unknown>()
    const unkeyed:unknown[]=[]
    for(const item of value){if(item&&typeof item==='object'&&typeof (item as LegacyRow).id==='string')merged.set((item as LegacyRow).id,item);else unkeyed.push(item)}
    for(const item of current){if(item&&typeof item==='object'&&typeof (item as LegacyRow).id==='string')merged.set((item as LegacyRow).id,item);else unkeyed.push(item)}
    const combined=[...merged.values(),...unkeyed]
    if(combined.length!==current.length||combined.some((item,index)=>JSON.stringify(item)!==JSON.stringify(current[index])))localStorage.setItem(key,JSON.stringify(combined))
  } catch { localStorage.setItem(key,JSON.stringify(value)) }
}

export function migrateLegacyFormaData() {
  // Versioned marker: earlier releases migrated v1 keys but left v2 records behind.
  if(localStorage.getItem('forma.v3.migration.v2-reconciliation-complete')==='1') return
  const legacyKeys=['forma.profile','forma.tasks','forma.projects','forma.goals','forma.habits','forma.notes','forma.student','forma.money.entries','forma.money.budget','forma.work.clients','forma.work.deliverables','forma.work.content','forma.knowledge.sources','forma.pages','forma.databases','forma.v2.entries','forma.v2.notes','forma.v2.review','forma.v2.learning','forma.v2.projects']
  const backup=Object.fromEntries(legacyKeys.flatMap(key=>{const raw=localStorage.getItem(key);return raw===null?[]:[[key,raw]]}))
  if(Object.keys(backup).length) localStorage.setItem('forma.v3.migration-backup',JSON.stringify({format:'forma-legacy-migration-backup',createdAt:new Date().toISOString(),sourceKeys:backup}))
  const area=(value:unknown)=>typeof value==='string'&&value.trim()?value:'Mind & Knowledge'
  const oldTasks=readLegacyArray('forma.tasks').filter(x=>x&&typeof x.title==='string').map((x:LegacyRow)=>({id:String(x.id||crypto.randomUUID()),title:x.title,area:area(x.area),date:x.dueDate||x.date||migrationToday(),done:!!x.done,priority:x.priority==='High'?'High':x.priority==='Low'?'Low':'Normal'}))
  const tasks=[...oldTasks,...migrateLegacyV2Tasks(readLegacyArray('forma.v2.entries'))]
  writeMigratedArray('forma.v3.tasks',tasks)
  const goals=readLegacyArray('forma.goals').filter(x=>x&&typeof x.title==='string').map((x:LegacyRow)=>({id:String(x.id||crypto.randomUUID()),title:x.title,area:area(x.area),target:x.target?String(x.progress??0)+' / '+String(x.target)+' '+String(x.unit||''):String(x.description||''),done:typeof x.progress==='number'&&x.target>0&&x.progress>=x.target}))
  writeMigratedArray('forma.v3.goals',goals)
  const habits=readLegacyArray('forma.habits').filter(x=>x&&typeof x.title==='string').map((x:LegacyRow)=>({id:String(x.id||crypto.randomUUID()),title:x.title,area:area(x.area),days:Object.entries(x.history||{}).filter(([,v])=>v===true||v==='done').map(([date])=>date)}))
  writeMigratedArray('forma.v3.habits',habits)
  const oldNotes=readLegacyArray('forma.notes').filter(x=>x&&typeof x.text==='string').map((x:LegacyRow)=>({id:String(x.id||crypto.randomUUID()),title:x.text.slice(0,90),body:x.text,space:'Inbox',updated:String(x.createdAt||migrationToday()).slice(0,10)}))
  const notes=[...oldNotes,...migrateLegacyV2Notes(readLegacyArray('forma.v2.notes'))]
  writeMigratedArray('forma.v3.notes',notes)
  const projects=readLegacyArray('forma.projects').filter(x=>x&&typeof x.title==='string').map((x:LegacyRow)=>({id:String(x.id||crypto.randomUUID()),title:x.title,context:String(x.description||''),next:'',status:x.status==='Complete'?'Done':(['Planning','Active','Paused'].includes(x.status)?x.status:'Planning')}))
  writeMigratedArray('forma.v3.projects',projects)
  const transactions=readLegacyArray('forma.money.entries').filter(x=>x&&typeof x.title==='string'&&Number(x.amount)>0).map((x:LegacyRow)=>({id:String(x.id||crypto.randomUUID()),title:x.title,amount:Number(x.amount),kind:x.type==='Income'?'Income':'Expense',date:x.date||migrationToday(),category:x.category||'General'}))
  writeMigratedArray('forma.v3.money',transactions)
  localStorage.setItem('forma.v3.migration.v2-reconciliation-complete','1')
  if(Object.keys(backup).length) window.dispatchEvent(new Event('forma:local-change'))
}
