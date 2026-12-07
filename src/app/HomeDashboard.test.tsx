import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import HomeDashboard from './HomeDashboard'

const props:ComponentProps<typeof HomeDashboard>={
 insights:[{id:'knowledge-to-action',kind:'direction',title:'Saved knowledge needs an action',message:'Connect this note to practical work.',evidence:'Project: Portfolio. Note: References.',action:'Create task from note',destination:'Workroom',priority:72,noteId:'n1',taskDraft:{title:'Review: References',projectId:'p1',area:'Learning'}}],
 today:'2026-12-04',
 tasks:[{id:'t1',title:'Finish research notes',area:'Learning',date:'2026-12-04',done:false,priority:'High'},{id:'t2',title:'Review weekly plan',area:'Personal',date:'2026-12-05',done:false,priority:'Normal'},{id:'t3',title:'Completed action',area:'Personal',date:'2026-12-04',done:true,priority:'Low'}],
 goals:[{id:'g1',title:'Complete semester',area:'Learning',target:'',done:false}],
 habits:[{id:'h1',title:'Read',area:'Learning',days:['2026-12-04']}],
 notes:[{id:'n1',title:'Research source',body:'',space:'Inbox',updated:'2026-12-04',area:'Learning',processed:false}],
 projects:[{id:'p1',title:'Research project',area:'Learning',context:'University',next:'Outline',status:'Active'}],

 assignments:[{id:'a1',title:'Essay',course:'History',kind:'Assignment',dueDate:'2026-12-06',status:'Upcoming'}],
 courses:[{id:'c1',name:'History',code:'HIS101'}],
 classes:[{id:'cl1',courseId:'c1',day:'Friday',start:'09:00',end:'10:00',room:'A1',kind:'Lecture'}],
 studySessions:[{id:'ss1',courseId:'c1',date:'2026-12-04',start:'11:00',end:'12:00',topic:'Research',done:true}],
 onNavigate:()=>{},onToggleTask:()=>{},onToggleHabit:()=>{},onCapture:()=>{}
}
describe('HomeDashboard reference composition',()=>{
 it('renders the daily desk and real record sections',()=>{
  const html=renderToStaticMarkup(createElement(HomeDashboard,props))
  expect(html).toContain('UPCOMING ASSESSMENTS')
  expect(html).toContain('THE OPERATING CYCLE / 4C')
  expect(html).toContain('Capture')
  expect(html).toContain('Clarify')
  expect(html).toContain('Connect')
  expect(html).toContain('Create')
  expect(html).toContain('timetable')
  expect(html).toContain('Waiting to be clarified')
  expect(html).toContain('Projects in motion')
  expect(html).toContain('KNIGHTFALL / PERFORMANCE TELEMETRY')
  expect(html).toContain('Activity rhythm')
  expect(html).toContain('Daily practices')
  expect(html).toContain('Project portfolio')
  expect(html).toContain('EXECUTION / 07 DAYS')
  expect(html).toContain('Your priorities across six pillars.')
  expect(html).toContain('Research project')
  expect(html).toContain('Saved knowledge needs an action')
  expect(html).toContain('Create task from note')
 })
 it('derives area summaries from linked records',()=>{
  const html=renderToStaticMarkup(createElement(HomeDashboard,props))
  expect(html).toContain('Learning')
  expect(html).toContain('Finish research notes')
  expect(html).toContain('Complete semester')
  expect(html).toContain('Read')
 })
})
