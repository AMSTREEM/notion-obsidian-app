/** Toggle one week without changing the completion state of any other week. */
export function toggleCycleWeek(completedWeekNumbers:number[]|undefined,legacyCompletedWeeks:number,week:number):number[]{
  const legacyCount=Math.max(0,Math.min(12,Math.floor(Number.isFinite(legacyCompletedWeeks)?legacyCompletedWeeks:0)))
  const current=completedWeekNumbers??Array.from({length:legacyCount},(_,index)=>index+1)
  const normalized=Array.from(new Set(current.filter(value=>Number.isInteger(value)&&value>=1&&value<=12))).sort((a,b)=>a-b)
  if(!Number.isInteger(week)||week<1||week>12)return normalized
  return normalized.includes(week)?normalized.filter(value=>value!==week):[...normalized,week].sort((a,b)=>a-b)
}
