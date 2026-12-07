import { describe, expect, it } from 'vitest'
import { elapsedFocusMinutes, formatFocusTime, remainingFocusSeconds } from './focus-timer'

describe('focus timer helpers',()=>{
  it('formats time with two-digit minutes and seconds',()=>{
    expect(formatFocusTime(0)).toBe('00:00')
    expect(formatFocusTime(65)).toBe('01:05')
    expect(formatFocusTime(3600)).toBe('60:00')
  })
  it('clamps negative and invalid timer values safely',()=>{
    expect(formatFocusTime(-10)).toBe('00:00')
    expect(formatFocusTime(Number.NaN)).toBe('00:00')
  })
  it('calculates actual focus minutes from a paused or finished timer',()=>{
    expect(elapsedFocusMinutes(45,45*60)).toBe(0)
    expect(elapsedFocusMinutes(45,30*60)).toBe(15)
    expect(elapsedFocusMinutes(45,0)).toBe(45)
  })
  it('counts only complete minutes when a session ends early',()=>{
    expect(elapsedFocusMinutes(45,44*60+59)).toBe(0)
    expect(elapsedFocusMinutes(45,44*60)).toBe(1)
    expect(elapsedFocusMinutes(45,44*60-30)).toBe(1)
  })
  it('never reports more than the planned duration',()=>{
    expect(elapsedFocusMinutes(25,-300)).toBe(25)
    expect(elapsedFocusMinutes(25,99999)).toBe(0)
  })
})

describe('persistent focus timer recovery',()=>{
  it('recalculates a running timer from its saved deadline after reload',()=>{
    expect(remainingFocusSeconds(120,true,5000,2000)).toBe(3)
  })
  it('clamps expired running sessions to zero',()=>{
    expect(remainingFocusSeconds(120,true,1000,2000)).toBe(0)
  })
  it('keeps paused time independent of wall-clock elapsed time',()=>{
    expect(remainingFocusSeconds(75,false,1000,9000)).toBe(75)
  })
  it('falls back to saved remaining time when a stored deadline is invalid',()=>{
    expect(remainingFocusSeconds(45,true,Number.NaN,0)).toBe(45)
  })
  it('ignores missing and infinite deadlines instead of expiring a session',()=>{
    expect(remainingFocusSeconds(90,true,null,1000)).toBe(90)
    expect(remainingFocusSeconds(90,true,Number.POSITIVE_INFINITY,1000)).toBe(90)
  })
  it('clamps malformed paused values to zero',()=>{
    expect(remainingFocusSeconds(-5,false,null,0)).toBe(0)
  })

})
