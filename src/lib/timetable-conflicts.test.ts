import { describe, expect, it } from 'vitest'
import { timetableConflict, type TimetableSlot } from './timetable-conflicts'
const existing:TimetableSlot[]=[{id:'one',courseId:'CSC',day:1,start:'09:00',end:'11:00'}]
describe('timetableConflict',()=>{
 it('allows adjacent classes without treating them as overlapping',()=>expect(timetableConflict({courseId:'MTH',day:1,start:'11:00',end:'12:00'},existing)).toBeNull())
 it('rejects overlapping classes on the same day',()=>expect(timetableConflict({courseId:'MTH',day:1,start:'10:30',end:'12:00'},existing)).toBe('overlap'))
 it('allows the same time on another day',()=>expect(timetableConflict({courseId:'MTH',day:2,start:'09:00',end:'11:00'},existing)).toBeNull())
 it('rejects invalid and reversed time ranges',()=>{expect(timetableConflict({courseId:'MTH',day:1,start:'25:00',end:'26:00'},existing)).toBe('invalid-time');expect(timetableConflict({courseId:'MTH',day:1,start:'11:00',end:'09:00'},existing)).toBe('invalid-time')})
 it('supports weekday labels used by the live Student workspace',()=>expect(timetableConflict({courseId:'MTH',day:'Monday',start:'09:00',end:'10:00'},[{...existing[0],day:'Monday'}])).toBe('overlap'))
 it('can ignore the slot being edited',()=>expect(timetableConflict(existing[0],existing,'one')).toBeNull())
})
