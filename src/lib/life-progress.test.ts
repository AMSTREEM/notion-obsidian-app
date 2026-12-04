import { describe, expect, it } from 'vitest'
import { challengeSummary, habitStreak } from './life-progress'

describe('habitStreak',()=>{
 it('counts consecutive days including today',()=>expect(habitStreak(['2026-12-02','2026-12-03','2026-12-04'],'2026-12-04')).toBe(3))
 it('keeps the streak alive through the current unlogged day',()=>expect(habitStreak(['2026-12-02','2026-12-03'],'2026-12-04')).toBe(2))
 it('resets after a gap',()=>expect(habitStreak(['2026-12-01','2026-12-03'],'2026-12-04')).toBe(1))
 it('returns zero when neither today nor yesterday is recorded',()=>expect(habitStreak(['2026-11-20'],'2026-12-04')).toBe(0))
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
