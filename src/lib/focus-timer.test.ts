import { describe, expect, it } from 'vitest'
import { elapsedFocusMinutes, formatFocusTime } from './focus-timer'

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
  it('never reports more than the planned duration',()=>{
    expect(elapsedFocusMinutes(25,-300)).toBe(25)
    expect(elapsedFocusMinutes(25,99999)).toBe(0)
  })
})
