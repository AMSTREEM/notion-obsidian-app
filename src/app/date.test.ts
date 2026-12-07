import { describe, expect, it } from 'vitest'
import { localDateKey, localMonthKey, studyDurationMinutes } from './date'

describe('FORMA local date keys', () => {
  it('uses the calendar date in the browser local timezone', () => {
    expect(localDateKey(new Date(2026, 11, 3, 0, 5))).toBe('2026-12-03')
  })

  it('keeps the first day of a month in its own month', () => {
    expect(localMonthKey(new Date(2026, 11, 1, 0, 5))).toBe('2026-12')
  })

  it('pads single-digit months and days', () => {
    expect(localDateKey(new Date(2026, 0, 2, 12))).toBe('2026-01-02')
  })
})

describe('study session durations', () => {
  it('calculates sessions within the same day', () => {
    expect(studyDurationMinutes('09:15', '10:45')).toBe(90)
  })

  it('counts sessions that continue past midnight', () => {
    expect(studyDurationMinutes('23:30', '01:00')).toBe(90)
  })

  it('treats identical times as zero rather than a full day', () => {
    expect(studyDurationMinutes('08:00', '08:00')).toBe(0)
  })

  it('ignores malformed or impossible times', () => {
    expect(studyDurationMinutes('25:00', '26:00')).toBe(0)
    expect(studyDurationMinutes('noon', '13:00')).toBe(0)
  })
})
