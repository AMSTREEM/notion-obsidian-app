import { describe, expect, it } from 'vitest'
import { toggleCycleWeek } from './twelve-week-cycle'

describe('toggleCycleWeek',()=>{
 it('marks only the selected week complete',()=>{
  expect(toggleCycleWeek([],0,8)).toEqual([8])
 })
 it('can unmark a completed week without changing other weeks',()=>{
  expect(toggleCycleWeek([1,2,3,8],4,2)).toEqual([1,3,8])
 })
 it('converts legacy sequential progress into the first completed weeks',()=>{
  expect(toggleCycleWeek(undefined,3,5)).toEqual([1,2,3,5])
 })
 it('ignores invalid week numbers and normalizes duplicates',()=>{
  expect(toggleCycleWeek([1,1,13,2],2,13)).toEqual([1,2])
 })
})
