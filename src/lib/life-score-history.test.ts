import { describe, expect, it } from 'vitest'
import { appendLifeScoreSnapshot, type LifeScoreSnapshot } from './life-score-history'

const history:LifeScoreSnapshot[]=[{id:'old',date:'2026-11-01',scores:{Health:7,Learning:6}}]

describe('appendLifeScoreSnapshot',()=>{
 it('stores a dated copy of the current assessment without mutating history',()=>{
  const next=appendLifeScoreSnapshot(history,{Health:8,Learning:6},'2026-12-04','new')
  expect(next[0]).toEqual({id:'new',date:'2026-12-04',scores:{Health:8,Learning:6}})
  expect(history).toHaveLength(1)
 })
 it('does not add an identical duplicate on the same day',()=>{
  const same=[{id:'today',date:'2026-12-04',scores:{Health:8}}]
  expect(appendLifeScoreSnapshot(same,{Health:8},'2026-12-04','duplicate')).toBe(same)
 })
 it('ignores empty or invalid scores',()=>{
  expect(appendLifeScoreSnapshot(history,{Health:11,Learning:0},'2026-12-04','invalid')).toBe(history)
 })
})
