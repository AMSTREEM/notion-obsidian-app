import { describe, expect, it } from 'vitest'
import { addCalendarDays, nextReviewIntervalDays } from './spaced-repetition'

describe('spaced repetition scheduling',()=>{
 it('schedules Again for one day',()=>expect(nextReviewIntervalDays(30,'Again')).toBe(1))
 it('starts Good and Easy at short intervals',()=>{expect(nextReviewIntervalDays(undefined,'Good')).toBe(2);expect(nextReviewIntervalDays(undefined,'Easy')).toBe(4)})
 it('expands the interval and caps it at 180 days',()=>{expect(nextReviewIntervalDays(10,'Good')).toBe(18);expect(nextReviewIntervalDays(100,'Easy')).toBe(180)})
 it('adds calendar days without changing the local date format',()=>expect(addCalendarDays('2026-12-04',3)).toBe('2026-12-07'))
})
