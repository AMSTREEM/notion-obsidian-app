export type ReviewPeriod = 'Week' | 'Month' | 'Quarter'
export type ReviewTask = { date:string; done:boolean }
export type ReviewHabit = { days:string[] }
export type ReviewStudySession = { date:string; start:string; end:string; done:boolean }
export type ReviewAssignment = { dueDate:string; status:'Upcoming'|'Completed' }
export type ReviewTransaction = { date:string; amount:number; kind:'Income'|'Expense' }
export type ReviewProject = { status:'Planning'|'Active'|'Paused'|'Done' }
export type ReviewGoal = { done:boolean }
export type ReviewSnapshotInput = {
  period:ReviewPeriod; start:string; end:string; today:string
  tasks:ReviewTask[]; habits:ReviewHabit[]; studySessions:ReviewStudySession[]
  assignments:ReviewAssignment[]; transactions:ReviewTransaction[]
  projects:ReviewProject[]; goals:ReviewGoal[]
}
export type ReviewSnapshot = {
  period:ReviewPeriod; start:string; end:string
  scheduledTasks:number; currentlyCompletedTasks:number; openTasks:number
  habitCheckIns:number; activePracticeDays:number; studyMinutes:number
  assessmentsDue:number; assessmentsCompleted:number
  income:number; expenses:number; netFlow:number
  activeProjects:number; completedProjects:number; goalsReached:number; goalsInProgress:number
  observations:string[]
}
const minutes=(start:string,end:string)=>{
 const [sh,sm]=start.split(':').map(Number),[eh,em]=end.split(':').map(Number)
 if(!Number.isFinite(sh)||!Number.isFinite(sm)||!Number.isFinite(eh)||!Number.isFinite(em))return 0
 const value=eh*60+em-(sh*60+sm)
 return value>0&&value<=1440?value:0
}
const localDateKey=(date:Date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
export function reviewPeriodRange(period:ReviewPeriod,today:string){
 const date=new Date(today+'T12:00:00')
 if(period==='Week'){date.setDate(date.getDate()-((date.getDay()+6)%7));const start=localDateKey(date);date.setDate(date.getDate()+6);return {start,end:localDateKey(date)}}
 if(period==='Month'){const start=new Date(date.getFullYear(),date.getMonth(),1);const end=new Date(date.getFullYear(),date.getMonth()+1,0);return {start:localDateKey(start),end:localDateKey(end)}}
 const quarter=Math.floor(date.getMonth()/3)*3
 const start=new Date(date.getFullYear(),quarter,1),end=new Date(date.getFullYear(),quarter+3,0)
 return {start:localDateKey(start),end:localDateKey(end)}
}
export function buildReviewSnapshot(input:ReviewSnapshotInput):ReviewSnapshot{
 const inRange=(date:string)=>date>=input.start&&date<=input.end
 const periodTasks=input.tasks.filter(task=>inRange(task.date))
 const sessions=input.studySessions.filter(session=>inRange(session.date)&&session.done)
 const practiceDates=new Set(input.habits.flatMap(habit=>habit.days.filter(inRange)))
 const income=input.transactions.filter(t=>inRange(t.date)&&t.kind==='Income').reduce((sum,t)=>sum+Math.max(0,t.amount),0)
 const expenses=input.transactions.filter(t=>inRange(t.date)&&t.kind==='Expense').reduce((sum,t)=>sum+Math.max(0,t.amount),0)
 const assessments=input.assignments.filter(item=>inRange(item.dueDate))
 const habitCheckIns=input.habits.reduce((sum,habit)=>sum+new Set(habit.days.filter(inRange)).size,0)
 const studyMinutes=sessions.reduce((sum,session)=>sum+minutes(session.start,session.end),0)
 const activeProjects=input.projects.filter(project=>project.status==='Active').length
 const completedProjects=input.projects.filter(project=>project.status==='Done').length
 const goalsReached=input.goals.filter(goal=>goal.done).length
 const goalsInProgress=input.goals.length-goalsReached
 const observations:string[]=[]
 if(periodTasks.length)observations.push(`${periodTasks.length} task(s) were scheduled in this period; ${periodTasks.filter(task=>task.done).length} are currently marked complete.`)
 if(habitCheckIns)observations.push(`${habitCheckIns} habit check-in(s) across ${practiceDates.size} distinct day(s).`)
 if(studyMinutes)observations.push(`${Math.floor(studyMinutes/60)}h ${studyMinutes%60}m of completed study sessions were recorded.`)
 if(assessments.length)observations.push(`${assessments.filter(item=>item.status==='Completed').length} of ${assessments.length} assessments due in this period are marked complete.`)
 if(input.transactions.some(t=>inRange(t.date)))observations.push(`Recorded cash flow: ${income.toLocaleString()} income and ${expenses.toLocaleString()} expenses.`)
 if(!observations.length)observations.push('There is not enough dated activity in this period yet. Your reflection can still begin with what mattered to you.')
 return {period:input.period,start:input.start,end:input.end,scheduledTasks:periodTasks.length,currentlyCompletedTasks:periodTasks.filter(task=>task.done).length,openTasks:periodTasks.filter(task=>!task.done).length,habitCheckIns,activePracticeDays:practiceDates.size,studyMinutes,assessmentsDue:assessments.length,assessmentsCompleted:assessments.filter(item=>item.status==='Completed').length,income,expenses,netFlow:income-expenses,activeProjects,completedProjects,goalsReached,goalsInProgress,observations}
}
