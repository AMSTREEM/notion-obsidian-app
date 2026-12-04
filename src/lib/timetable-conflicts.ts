export type TimetableSlot={id?:string;courseId:string;day:number;start:string;end:string}
export type TimetableConflict='invalid-time'|'overlap'|null
const toMinutes=(value:string)=>{const match=/^([0-9]{2}):([0-9]{2})$/.exec(value);if(!match)return null;const hours=Number(match[1]),minutes=Number(match[2]);return hours<24&&minutes<60?hours*60+minutes:null}
export function timetableConflict(candidate:TimetableSlot,existing:TimetableSlot[],ignoreId?:string):TimetableConflict{
 const start=toMinutes(candidate.start),end=toMinutes(candidate.end)
 if(start===null||end===null||end<=start||!Number.isInteger(candidate.day)||candidate.day<1||candidate.day>7)return 'invalid-time'
 const overlaps=existing.some(slot=>{if(slot.id===ignoreId||slot.day!==candidate.day)return false;const otherStart=toMinutes(slot.start),otherEnd=toMinutes(slot.end);return otherStart!==null&&otherEnd!==null&&start<otherEnd&&end>otherStart})
 return overlaps?'overlap':null
}
