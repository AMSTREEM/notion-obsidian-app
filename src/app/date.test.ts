import { describe, expect, it } from 'vitest'
import { localDateKey, localMonthKey } from './date'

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
