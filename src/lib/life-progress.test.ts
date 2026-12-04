import { describe, expect, it } from 'vitest'
import { challengeSummary, habitStreak, habitWeekSummary } from './life-progress'

describe('habitStreak',()=>{
 it('counts consecutive days including today',()=>expect(habitStreak(['2026-12-02','2026-12-03','2026-12-04'],'2026-12-04')).toBe(3))
 it('keeps the streak alive through the current unlogged day',()=>expect(habitStreak(['2026-12-02','2026-12-03'],'2026-12-04')).toBe(2))
 it('resets after a gap',()=>expect(habitStreak(['2026-12-01','2026-12-03'],'2026-12-04')).toBe(1))
 it('returns zero when neither today nor yesterday is recorded',()=>expect(habitStreak(['2026-11-20'],'2026-12-04')).toBe(0))
})

describe('habitWeekSummary',()=>{
 const week=['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06','2026-12-07']
 it('counts unique check-ins inside the selected week',()=>expect(habitWeekSummary(['2026-12-01','2026-12-02','2026-12-02','2026-11-30','2026-12-08'],week,4)).toEqual({count:2,target:4,remaining:2,percent:50,met:false}))
 it('caps progress and marks a target complete',()=>expect(habitWeekSummary(['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05'],week,3)).toEqual({count:5,target:3,remaining:0,percent:100,met:true}))
 it('uses a safe minimum target',()=>expect(habitWeekSummary([],week,0)).toEqual({count:0,target:1,remaining:1,percent:0,met:false}))
})

describe('challengeSummary',()=>{
 const challenge={startDate:'2026-12-01',duration:7,completedDays:['2026-12-01','2026-12-02','2026-12-02','2026-12-10']}
 it('counts only unique check-ins inside the challenge window',()=>{
  expect(challengeSummary(challenge,'2026-12-03')).toMatchObject({count:2,percent:29,status:'In progress',canCheckIn:true})
 })
 it('does not allow check-ins after the challenge window',()=>{
  expect(challengeSummary(challenge,'2026-12-09')).toMatchObject({count:2,status:'Ended',canCheckIn:false})
 })
 it('recognises a completed challenge',()=>{
  expect(challengeSummary({...challenge,completedDays:['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06','2026-12-07']},'2026-12-07')).toMatchObject({count:7,percent:100,status:'Completed',canCheckIn:false})
 })
})
