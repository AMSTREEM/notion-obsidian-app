import {describe,it,expect} from 'vitest'
import {buildReviewSnapshot,reviewPeriodRange} from './review-cycle'
const base={period:'Week' as const,start:'2026-12-01',end:'2026-12-07',today:'2026-12-04',tasks:[{date:'2026-12-02',done:true},{date:'2026-12-06',done:false},{date:'2026-11-30',done:true}],habits:[{days:['2026-12-01','2026-12-01','2026-12-03']},{days:['2026-12-03','2026-12-05']}],studySessions:[{date:'2026-12-03',start:'09:00',end:'10:30',done:true},{date:'2026-12-04',start:'11:00',end:'10:00',done:true},{date:'2026-12-02',start:'12:00',end:'13:00',done:false}],assignments:[{dueDate:'2026-12-02',status:'Completed' as const},{dueDate:'2026-12-07',status:'Upcoming' as const}],transactions:[{date:'2026-12-02',amount:5000,kind:'Income' as const},{date:'2026-12-03',amount:1200,kind:'Expense' as const},{date:'2026-11-30',amount:900,kind:'Expense' as const}],projects:[{status:'Active' as const},{status:'Done' as const}],goals:[{done:true},{done:false}]}
describe('review cycle',()=>{
 it('builds a grounded period snapshot without inventing completion dates',()=>{
  const result=buildReviewSnapshot(base)
  expect(result.scheduledTasks).toBe(2)
  expect(result.currentlyCompletedTasks).toBe(1)
  expect(result.openTasks).toBe(1)
  expect(result.habitCheckIns).toBe(4)
  expect(result.activePracticeDays).toBe(3)
  expect(result.studyMinutes).toBe(90)
  expect(result.assessmentsDue).toBe(2)
  expect(result.assessmentsCompleted).toBe(1)
  expect(result.income).toBe(5000)
  expect(result.expenses).toBe(1200)
  expect(result.netFlow).toBe(3800)
  expect(result.activeProjects).toBe(1)
  expect(result.completedProjects).toBe(1)
  expect(result.goalsReached).toBe(1)
 })
 it('returns the current calendar week, month and quarter',()=>{
  expect(reviewPeriodRange('Week','2026-12-04')).toEqual({start:'2026-11-30',end:'2026-12-06'})
  expect(reviewPeriodRange('Month','2026-12-04')).toEqual({start:'2026-12-01',end:'2026-12-31'})
  expect(reviewPeriodRange('Quarter','2026-12-04')).toEqual({start:'2026-10-01',end:'2026-12-31'})
 })
 it('keeps month and quarter boundaries on the local calendar in UTC+ time zones',()=>{
  const previousTimezone=process.env.TZ
  try {
   process.env.TZ='Pacific/Auckland'
   expect(reviewPeriodRange('Month','2026-12-04')).toEqual({start:'2026-12-01',end:'2026-12-31'})
   expect(reviewPeriodRange('Quarter','2026-12-04')).toEqual({start:'2026-10-01',end:'2026-12-31'})
   expect(reviewPeriodRange('Month','2024-02-15')).toEqual({start:'2024-02-01',end:'2024-02-29'})
  } finally {
   if(previousTimezone===undefined) delete process.env.TZ
   else process.env.TZ=previousTimezone
  }
 })
 it('explains when the period has no dated activity',()=>{
  const empty=buildReviewSnapshot({...base,tasks:[],habits:[],studySessions:[],assignments:[],transactions:[]})
  expect(empty.observations[0]).toContain('not enough dated activity')
 })
})
