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
   {id:'a',title:'Physics test',dueDate:'2026-12-08',status:'Upcoming'},
   {id:'b',title:'Past test',dueDate:'2026-12-03',status:'Upcoming'},
   {id:'c',title:'Later test',dueDate:'2026-12-12',status:'Upcoming'},
   {id:'d',title:'Done test',dueDate:'2026-12-05',status:'Completed'}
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
 it('returns no invented recommendations when there is no evidence',()=>{
  expect(buildPersonalInsights(base)).toEqual([])
 })
})
