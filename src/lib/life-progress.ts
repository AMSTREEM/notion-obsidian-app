export type ChallengeRecord = { startDate:string; duration:number; completedDays:string[] }
export type ChallengeSummary = { completedDays:string[]; count:number; percent:number; checkedToday:boolean; status:'Upcoming'|'In progress'|'Completed'|'Ended'; canCheckIn:boolean }
export type HabitWeekSummary = { count:number; target:number; remaining:number; percent:number; met:boolean }

const dateKey=(date:Date)=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')

const shiftDate=(value:string,days:number)=>{
 const date=new Date(value+'T12:00:00')
 date.setDate(date.getDate()+days)
 return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')
}

export function habitStreak(days:string[],todayKey:string){
 const logged=new Set(days)
 let cursor=new Date(todayKey+'T12:00:00')
 if(!logged.has(todayKey))cursor.setDate(cursor.getDate()-1)
 let count=0
 while(logged.has(dateKey(cursor))){
  count++
  cursor.setDate(cursor.getDate()-1)
 }
 return count
}

export function habitWeekSummary(days:string[],weekDays:string[],targetPerWeek:number):HabitWeekSummary{
 const week=new Set(weekDays)
 const count=new Set(days.filter(day=>week.has(day))).size
 const target=Math.max(1,Math.floor(targetPerWeek)||1)
 return {count,target,remaining:Math.max(0,target-count),percent:Math.min(100,Math.round(count/target*100)),met:count>=target}
}

export function challengeSummary(challenge:ChallengeRecord,todayKey:string):ChallengeSummary{
 const duration=Math.max(1,Math.floor(challenge.duration)||1)
 const endDate=shiftDate(challenge.startDate,duration-1)
 const completedDays=[...new Set(challenge.completedDays)].filter(day=>day>=challenge.startDate&&day<=endDate).sort()
 const count=completedDays.length
 const checkedToday=completedDays.includes(todayKey)
 const status:ChallengeSummary['status']=count>=duration?'Completed':todayKey<challenge.startDate?'Upcoming':todayKey>endDate?'Ended':'In progress'
 return {completedDays,count,percent:Math.min(100,Math.round(count/duration*100)),checkedToday,status,canCheckIn:status==='In progress'}
}
