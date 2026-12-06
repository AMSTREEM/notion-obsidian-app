import { describe, expect, it } from 'vitest'
import { buildPersonalInsights, type PersonalIntelligenceInput } from './personal-intelligence'

const base:PersonalIntelligenceInput={
 today:'2026-12-04',
 tasks:[],assignments:[],projects:[],goals:[],habits:[],studySessions:[]
}

describe('buildPersonalInsights',()=>{
 it('prioritises overdue tasks and names the oldest open item',()=>{
  const result=buildPersonalInsights({...base,tasks:[
   {id:'a',title:'Send draft',date:'2026-12-01',done:false},
   {id:'b',title:'Read chapter',date:'2026-12-03',done:false},
   {id:'c',title:'Finished',date:'2026-12-02',done:true}
  ]})
  expect(result[0]).toMatchObject({id:'overdue-work',priority:100,evidence:'2 unfinished tasks dated before 2026-12-04. Oldest date: 2026-12-01.'})
  expect(result[0].message).toContain('Send draft')
 })
 it('finds upcoming assessments inside the next seven days only',()=>{
  const result=buildPersonalInsights({...base,assignments:[
   {id:'a',title:'Physics test',course:'PHY',dueDate:'2026-12-08',status:'Upcoming'},
   {id:'b',title:'Past test',course:'PHY',dueDate:'2026-12-03',status:'Upcoming'},
   {id:'c',title:'Later test',course:'PHY',dueDate:'2026-12-12',status:'Upcoming'},
   {id:'d',title:'Done test',course:'PHY',dueDate:'2026-12-05',status:'Completed'}
  ]})
  expect(result).toHaveLength(1)
  expect(result[0]).toMatchObject({id:'assessment-window',destination:'Student'})
  expect(result[0].evidence).toContain('Physics test')
 })
 it('connects open goals to unfinished tasks or non-complete projects',()=>{
  const result=buildPersonalInsights({...base,
   goals:[{id:'g1',title:'Learn design',done:false},{id:'g2',title:'Build portfolio',done:false},{id:'g3',title:'Done goal',done:true}],
   tasks:[{id:'t',title:'Study',date:'2026-12-04',done:false,goalId:'g1'}],
   projects:[{id:'p',title:'Portfolio',next:'Ship first page',status:'Active',goalId:'g2'}]
  })
  expect(result.some(item=>item.id==='goal-bridge')).toBe(false)
 })
 it('surfaces projects that are active but have no next action',()=>{
  const result=buildPersonalInsights({...base,projects:[
   {id:'p1',title:'Research',next:'',status:'Active'},
   {id:'p2',title:'Paused',next:'',status:'Paused'}
  ]})
  expect(result[0]).toMatchObject({id:'project-next-action',destination:'Workroom'})
  expect(result[0].evidence).toBe('Research')
 })
 it('counts unique current-week habit check-ins and ignores habits without targets',()=>{
  const result=buildPersonalInsights({...base,habits:[
   {id:'h1',title:'Read',days:['2026-12-01','2026-12-01'],targetPerWeek:4},
   {id:'h2',title:'Walk',days:[]}
  ]})
  expect(result.find(item=>item.id==='habit-rhythm')?.evidence).toContain('1 tracked habit')
 })
 it('flags unfinished study sessions only when their date has passed',()=>{
  const result=buildPersonalInsights({...base,studySessions:[
   {id:'s1',date:'2026-12-02',topic:'Calculus',done:false},
   {id:'s2',date:'2026-12-04',topic:'Physics',done:false},
   {id:'s3',date:'2026-12-01',topic:'Chemistry',done:true}
  ]})
  expect(result.find(item=>item.id==='study-follow-through')?.evidence).toBe('Calculus · 2026-12-02')
 })
 it('identifies upcoming assessments with no scheduled preparation block',()=>{
  const result=buildPersonalInsights({...base,
   assignments:[{id:'a',title:'PHY test',course:'PHY1202',dueDate:'2026-12-08',status:'Upcoming'}],
   courses:[{id:'c',name:'Physics II',code:'PHY1202'}],
   studySessions:[{id:'s',courseId:'c',date:'2026-12-03',topic:'Waves',done:false}]
  })
  expect(result.find(item=>item.id==='assessment-preparation-gap')?.evidence).toContain('PHY test')
 })
 it('does not flag assessment preparation when a future study block exists before the due date',()=>{
  const result=buildPersonalInsights({...base,
   assignments:[{id:'a',title:'PHY test',course:'PHY1202',dueDate:'2026-12-08',status:'Upcoming'}],
   courses:[{id:'c',name:'Physics II',code:'PHY1202'}],
   studySessions:[{id:'s',courseId:'c',date:'2026-12-06',topic:'Waves',done:false}]
  })
  expect(result.some(item=>item.id==='assessment-preparation-gap')).toBe(false)
 })
 it('connects saved project knowledge to a task that can be created from its note',()=>{
  const result=buildPersonalInsights({...base,
   projects:[{id:'p',title:'Build portfolio',next:'Ship page one',status:'Active',area:'Work'}],
   notes:[{id:'n',title:'Portfolio references',body:'Visual references',space:'Projects',updated:'2026-12-03',projectId:'p',area:'Work'}]
  })
  expect(result.find(item=>item.id==='knowledge-to-action')).toMatchObject({
   noteId:'n',taskDraft:{title:'Review: Portfolio references',projectId:'p',area:'Work'},action:'Create task from note'
  })
 })
 it('does not flag project knowledge when an unfinished linked task already exists',()=>{
  const result=buildPersonalInsights({...base,
   projects:[{id:'p',title:'Build portfolio',next:'Ship page one',status:'Active'}],
   notes:[{id:'n',title:'Portfolio references',body:'',space:'Projects',updated:'2026-12-03',projectId:'p'}],
   tasks:[{id:'t',title:'Build first page',date:'2026-12-05',done:false,projectId:'p'}]
  })
  expect(result.some(item=>item.id==='knowledge-to-action')).toBe(false)
 })
 it('surfaces active learning threads that do not have a next step',()=>{
  const result=buildPersonalInsights({...base,study:[
   {id:'s1',title:'Linear algebra',course:'MTH1212',next:'',status:'Learning'},
   {id:'s2',title:'Mechanics',course:'PHY1202',next:'Solve practice set',status:'Practising'},
   {id:'s3',title:'Completed topic',course:'CSC1302',next:'',status:'Completed'}
  ]})
  expect(result.find(item=>item.id==='study-next-step')?.evidence).toBe('Linear algebra · MTH1212 · Learning')
 })
 it('flags developing skills that have no next practice defined',()=>{
  const result=buildPersonalInsights({...base,skills:[
   {id:'s1',title:'Writing',stage:'Learning',next:''},
   {id:'s2',title:'Design',stage:'Exploring',next:''}
  ]})
  expect(result.find(item=>item.id==='skill-next-step')?.evidence).toBe('Writing · Learning')
 })
 it('flags spending that reaches or exceeds a saved monthly category limit',()=>{
  const result=buildPersonalInsights({...base,
   budgets:[{id:'b',category:'Transport',monthlyLimit:10000}],
   transactions:[
    {id:'t1',title:'Bus',amount:6000,kind:'Expense',date:'2026-12-01',category:'Transport'},
    {id:'t2',title:'Ride',amount:2500,kind:'Expense',date:'2026-12-03',category:'Transport'},
    {id:'t3',title:'Old entry',amount:5000,kind:'Expense',date:'2026-11-30',category:'Transport'},
    {id:'t4',title:'Income',amount:50000,kind:'Income',date:'2026-12-03',category:'Transport'}
   ]
  })
  expect(result.find(item=>item.id==='budget-pressure')).toMatchObject({destination:'Finance',priority:68})
  expect(result.find(item=>item.id==='budget-pressure')?.evidence).toContain('85% used (8500 / 10000)')
 })
 it('does not flag budget pressure below the 80 percent threshold',()=>{
  const result=buildPersonalInsights({...base,
   budgets:[{id:'b',category:'Food',monthlyLimit:10000}],
   transactions:[{id:'t',title:'Meal',amount:7000,kind:'Expense',date:'2026-12-03',category:'Food'}]
  })
  expect(result.some(item=>item.id==='budget-pressure')).toBe(false)
 })

 it('compares equal seven-day windows before calling a practice rhythm change',()=>{
  const result=buildPersonalInsights({...base,
   habits:[{id:'h',title:'Memorise',days:['2026-11-27','2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04']}]
  })
  const rhythm=result.find(item=>item.id==='practice-rhythm-shift')
  expect(rhythm?.title).toContain('becoming more frequent')
  expect(rhythm?.evidence).toContain('5 from 2026-11-28 to 2026-12-04')
  expect(rhythm?.evidence).toContain('1 from 2026-11-21 to 2026-11-27')
 })
 it('does not infer a practice trend from sparse records',()=>{
  const result=buildPersonalInsights({...base,habits:[{id:'h',title:'Read',days:['2026-12-03']}]})
  expect(result.some(item=>item.id==='practice-rhythm-shift')).toBe(false)
 })

 it('recognises themes repeated across separate saved reflections',()=>{
  const result=buildPersonalInsights({...base,reflections:[
   {id:'r1',period:'Month',start:'2026-10-01',end:'2026-10-31',wins:'Built discipline through daily practice',lessons:'Discipline needs structure',next:'Protect discipline',},
   {id:'r2',period:'Month',start:'2026-11-01',end:'2026-11-30',wins:'Practised discipline again',lessons:'Discipline matters',next:'Build a better system'}
  ]})
  expect(result.find(item=>item.id==='recurring-reflection-themes')?.evidence).toContain('discipline (2 reviews)')
 })
 it('does not infer a lasting theme from a single reflection',()=>{
  const result=buildPersonalInsights({...base,reflections:[
   {id:'r1',period:'Month',start:'2026-11-01',end:'2026-11-30',wins:'Built discipline',lessons:'Need structure',next:'Protect time'}
  ]})
  expect(result.some(item=>item.id==='recurring-reflection-themes')).toBe(false)
 })
 it('recognises a growing focus practice from recorded sessions in the last seven days',()=>{
  const result=buildPersonalInsights({...base,focusSessions:[
   {id:'f1',startedAt:'2026-12-01T09:00:00.000Z',actualMinutes:25,completed:true,intention:'Study'},
   {id:'f2',startedAt:'2026-12-02T09:00:00.000Z',actualMinutes:45,completed:true,intention:'Build'},
   {id:'f3',startedAt:'2026-12-04T09:00:00.000Z',actualMinutes:30,completed:false,intention:'Read'},
   {id:'old',startedAt:'2026-11-20T09:00:00.000Z',actualMinutes:90,completed:true,intention:'Old'}
  ]})
  expect(result.find(item=>item.id==='focus-momentum')).toMatchObject({
   destination:'Focus Room',priority:38,evidence:'1h 40m recorded across 3 sessions. 2 completed.'
  })
 })
 it('does not infer focus momentum from fewer than three recent sessions',()=>{
  const result=buildPersonalInsights({...base,focusSessions:[
   {id:'f1',startedAt:'2026-12-03T09:00:00.000Z',actualMinutes:25,completed:true,intention:'Study'},
   {id:'f2',startedAt:'2026-12-04T09:00:00.000Z',actualMinutes:45,completed:true,intention:'Build'}
  ]})
  expect(result.some(item=>item.id==='focus-momentum')).toBe(false)
 })
 it('returns no invented recommendations when there is no evidence',()=>{
  expect(buildPersonalInsights(base)).toEqual([])
 })
})
