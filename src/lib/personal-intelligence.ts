export type IntelligenceTask = { id:string; title:string; date:string; done:boolean; priority?:'Low'|'Normal'|'High'; goalId?:string; projectId?:string }
export type IntelligenceAssignment = { id:string; title:string; dueDate:string; status:'Upcoming'|'Completed'; kind?:string }
export type IntelligenceProject = { id:string; title:string; next:string; status:string; goalId?:string }
export type IntelligenceGoal = { id:string; title:string; done:boolean }
export type IntelligenceHabit = { id:string; title:string; days:string[]; targetPerWeek?:number }
export type IntelligenceStudySession = { id:string; date:string; topic:string; done:boolean }
export type PersonalIntelligenceInput = {
 today:string
 tasks:IntelligenceTask[]
 assignments:IntelligenceAssignment[]
 projects:IntelligenceProject[]
 goals:IntelligenceGoal[]
 habits:IntelligenceHabit[]
 studySessions:IntelligenceStudySession[]
}
export type PersonalInsight = {
 id:string
 kind:'attention'|'deadline'|'momentum'|'direction'|'learning'
 title:string
 message:string
 evidence:string
 action:string
 destination:string
 priority:number
}

const shift=(key:string,amount:number)=>{
 const date=new Date(key+'T12:00:00')
 date.setDate(date.getDate()+amount)
 return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')
}
const monday=(key:string)=>{
 const date=new Date(key+'T12:00:00')
 return shift(key,-((date.getDay()+6)%7))
}

export function buildPersonalInsights(input:PersonalIntelligenceInput):PersonalInsight[]{
 const {today,tasks,assignments,projects,goals,habits,studySessions}=input
 const insights:PersonalInsight[]=[]
 const overdue=tasks.filter(task=>!task.done&&task.date<today).sort((a,b)=>a.date.localeCompare(b.date))
 if(overdue.length){
  const oldest=overdue[0]
  insights.push({id:'overdue-work',kind:'attention',title:overdue.length+' overdue task'+(overdue.length===1?'':'s')+' need a decision',message:'The oldest open item is “'+oldest.title+'”. Reschedule it, complete it, or decide it no longer matters.',evidence:overdue.length+' unfinished task'+(overdue.length===1?'':'s')+' dated before '+today+'. Oldest date: '+oldest.date+'.',action:'Review overdue work',destination:'Planner',priority:100})
 }
 const nextWeek=shift(today,7)
 const dueSoon=assignments.filter(item=>item.status==='Upcoming'&&item.dueDate>=today&&item.dueDate<=nextWeek).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
 if(dueSoon.length){
  const first=dueSoon[0]
  insights.push({id:'assessment-window',kind:'deadline',title:dueSoon.length+' assessment'+(dueSoon.length===1?'':'s')+' in the next seven days',message:'“'+first.title+'” is the next recorded deadline. Make room for preparation before the due date.',evidence:dueSoon.map(item=>item.title+' · '+item.dueDate).join(' / '),action:'Open Student OS',destination:'Student',priority:90})
 }
 const stalled=projects.filter(project=>project.status==='Active'&&!project.next.trim())
 if(stalled.length){
  insights.push({id:'project-next-action',kind:'attention',title:stalled.length+' active project'+(stalled.length===1?'':'s')+' without a next action',message:'An active project is difficult to move forward when its next step is undefined. Give the work one concrete action.',evidence:stalled.map(project=>project.title).join(', '),action:'Review projects',destination:'Workroom',priority:80})
 }
 const openGoals=goals.filter(goal=>!goal.done)
 const connectedGoalIds=new Set([...tasks.filter(task=>!task.done&&task.goalId).map(task=>task.goalId!),...projects.filter(project=>project.status!=='Done'&&project.goalId).map(project=>project.goalId!)])
 const unconnected=openGoals.filter(goal=>!connectedGoalIds.has(goal.id))
 if(unconnected.length){
  insights.push({id:'goal-bridge',kind:'direction',title:unconnected.length+' open goal'+(unconnected.length===1?'':'s')+' without a linked action',message:'Turn an intention into something you can do next. Link a task or project so the goal has a practical path forward.',evidence:unconnected.map(goal=>goal.title).join(', '),action:'Connect a next step',destination:'Growth',priority:65})
 }
 const weekStart=monday(today)
 const weekDays=Array.from({length:7},(_,index)=>shift(weekStart,index)).filter(day=>day<=today)
 const belowTarget=habits.filter(habit=>{
  if(typeof habit.targetPerWeek!=='number'||habit.targetPerWeek<=0)return false
  const count=new Set(habit.days.filter(day=>day>=weekStart&&day<=today)).size
  return count<Math.min(habit.targetPerWeek,weekDays.length)
 })
 if(belowTarget.length){
  const first=belowTarget[0]
  const count=new Set(first.days.filter(day=>day>=weekStart&&day<=today)).size
  insights.push({id:'habit-rhythm',kind:'momentum',title:'A practice may need a smaller opening',message:'“'+first.title+'” has '+count+' of '+first.targetPerWeek+' weekly check-ins so far. Choose a realistic next opportunity; the week is still in progress.',evidence:belowTarget.length+' tracked habit'+(belowTarget.length===1?'':'s')+' currently below their weekly target, based on logged check-ins.',action:'Review habits',destination:'Growth',priority:45})
 }
 const unfinishedStudy=studySessions.filter(session=>!session.done&&session.date<today).sort((a,b)=>a.date.localeCompare(b.date))
 if(unfinishedStudy.length){
  insights.push({id:'study-follow-through',kind:'learning',title:unfinishedStudy.length+' planned study block'+(unfinishedStudy.length===1?'':'s')+' still open',message:'These sessions are dated in the past but remain incomplete. Update the plan so your study record reflects what actually happened.',evidence:unfinishedStudy.slice(0,4).map(session=>(session.topic||'Study session')+' · '+session.date).join(' / '),action:'Review study plan',destination:'Student',priority:55})
 }
 return insights.sort((a,b)=>b.priority-a.priority).slice(0,6)
}
