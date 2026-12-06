export type ReviewQuality='Again'|'Good'|'Easy'

export function nextReviewIntervalDays(previous:number|undefined,quality:ReviewQuality):number{
  if(quality==='Again')return 1
  if(!previous||!Number.isFinite(previous)||previous<1)return quality==='Easy'?4:2
  const multiplier=quality==='Easy'?2.5:1.8
  return Math.min(180,Math.max(1,Math.round(previous*multiplier)))
}

export function addCalendarDays(date:string,days:number):string{
  const value=new Date(date+'T12:00:00')
  if(!Number.isFinite(value.getTime()))return date
  value.setDate(value.getDate()+Math.max(0,Math.floor(days)))
  return value.getFullYear()+'-'+String(value.getMonth()+1).padStart(2,'0')+'-'+String(value.getDate()).padStart(2,'0')
}
