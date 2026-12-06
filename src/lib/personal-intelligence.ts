export type IntelligenceTask = { id:string; title:string; date:string; done:boolean; priority?:'Low'|'Normal'|'High'; goalId?:string; projectId?:string }
export type IntelligenceAssignment = { id:string; title:string; dueDate:string; status:'Upcoming'|'Completed'; kind?:string; course?:string }
export type IntelligenceProject = { id:string; title:string; next:string; status:string; goalId?:string; area?:string }
export type IntelligenceGoal = { id:string; title:string; done:boolean }
export type IntelligenceHabit = { id:string; title:string; days:string[]; targetPerWeek?:number }
export type IntelligenceStudySession = { id:string; date:string; topic:string; done:boolean; courseId?:string }
export type IntelligenceCourse = { id:string; name:string; code:string }
export type IntelligenceStudy = { id:string; title:string; course:string; next:string; status:string }
export type IntelligenceNote = { id:string; title:string; body:string; space:string; updated:string; projectId?:string; studyId?:string; area?:string; processed?:boolean }
export type IntelligenceSkill = { id:string; title:string; stage:string; next:string }
export type IntelligenceTransaction = { id:string; title:string; amount:number; kind:'Income'|'Expense'; date:string; category:string }
export type IntelligenceBudget = { id:string; category:string; monthlyLimit:number }
export type IntelligenceReflection = { id:string; period:string; start:string; end:string; wins:string; lessons:string; next:string }
export type IntelligenceFocusSession = { id:string; startedAt:string; actualMinutes:number; completed:boolean; intention:string }
export type PersonalIntelligenceInput = {
 today:string
 tasks:IntelligenceTask[]
 assignments:IntelligenceAssignment[]
 projects:IntelligenceProject[]
 goals:IntelligenceGoal[]
 habits:IntelligenceHabit[]
 studySessions:IntelligenceStudySession[]
 courses?:IntelligenceCourse[]
 study?:IntelligenceStudy[]
 notes?:IntelligenceNote[]
 skills?:IntelligenceSkill[]
 transactions?:IntelligenceTransaction[]
 budgets?:IntelligenceBudget[]
 reflections?:IntelligenceReflection[]
 focusSessions?:IntelligenceFocusSession[]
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
 noteId?:string
 taskDraft?:{title:string;projectId:string;area:string}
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
 const notes=input.notes||[],courses=input.courses||[],study=input.study||[],skills=input.skills||[],transactions=input.transactions||[],budgets=input.budgets||[],reflections=input.reflections||[],focusSessions=input.focusSessions||[]
 const insights:PersonalInsight[]=[]
 const focusWindowStart=shift(today,-6)
 const recentFocus=focusSessions.filter(session=>{
  const date=session.startedAt.slice(0,10)
  return date>=focusWindowStart&&date<=today&&Number.isFinite(session.actualMinutes)&&session.actualMinutes>0
 })
 if(recentFocus.length>=3){
  const minutes=recentFocus.reduce((sum,session)=>sum+Math.max(0,session.actualMinutes),0)
  const hours=Math.floor(minutes/60),remainder=minutes%60
  insights.push({id:'focus-momentum',kind:'momentum',title:'Your focus practice is taking shape',message:'You have recorded '+recentFocus.length+' focus sessions in the last seven days. Keep the next session tied to one meaningful piece of work.',evidence:hours+'h '+remainder+'m recorded across '+recentFocus.length+' sessions. '+recentFocus.filter(session=>session.completed).length+' completed.',action:'Enter Sith Mode',destination:'Focus Room',priority:38})
 }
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
 const preparationGaps=dueSoon.filter(assessment=>{
  const course=courses.find(item=>item.name===assessment.course||item.code===assessment.course)
  if(!course)return false
  return !studySessions.some(session=>session.courseId===course.id&&!session.done&&session.date>=today&&session.date<=assessment.dueDate)
 })
 if(preparationGaps.length){
  const first=preparationGaps[0]
  insights.push({id:'assessment-preparation-gap',kind:'learning',title:'An upcoming assessment has no planned study block',message:'“'+first.title+'” is approaching, but no unfinished study session is scheduled before its due date. Add a realistic preparation block if you need one.',evidence:preparationGaps.map(item=>item.title+' · '+item.course+' · due '+item.dueDate).join(' / '),action:'Plan study time',destination:'Student',priority:85})
 }
 const projectKnowledge=projects.filter(project=>project.status==='Active').map(project=>{
  const linkedNotes=notes.filter(note=>note.projectId===project.id&&note.space!=='Archive')
  const openTasks=tasks.filter(task=>task.projectId===project.id&&!task.done)
  return {project,linkedNotes,openTasks}
 }).filter(item=>item.linkedNotes.length>0&&item.openTasks.length===0)
 if(projectKnowledge.length){
  const first=projectKnowledge[0],note=first.linkedNotes.sort((a,b)=>b.updated.localeCompare(a.updated))[0]
  insights.push({id:'knowledge-to-action',kind:'direction',title:'Saved knowledge is not connected to an open action',message:'“'+first.project.title+'” has useful notes but no unfinished task linked to it. Turn one saved idea into a practical next step.',evidence:'Project: '+first.project.title+'. Note: '+(note.title||'Untitled note')+'. Linked notes: '+first.linkedNotes.length+'. Open linked tasks: 0.',action:'Create task from note',destination:'Workroom',priority:72,noteId:note.id,taskDraft:{title:'Review: '+(note.title||first.project.title),projectId:first.project.id,area:note.area||first.project.area||'Mind & Knowledge'}})
 }
 const monthTransactions=transactions.filter(transaction=>transaction.date.startsWith(today.slice(0,7))&&transaction.kind==='Expense')
 const budgetPressure=budgets.map(budget=>{
  const spent=monthTransactions.filter(transaction=>transaction.category.toLowerCase()===budget.category.toLowerCase()).reduce((sum,transaction)=>sum+transaction.amount,0)
  return {budget,spent,ratio:budget.monthlyLimit>0?spent/budget.monthlyLimit:0}
 }).filter(item=>item.ratio>=0.8).sort((a,b)=>b.ratio-a.ratio)
 if(budgetPressure.length){
  const first=budgetPressure[0],percent=Math.round(first.ratio*100)
  insights.push({id:'budget-pressure',kind:'attention',title:budgetPressure.length===1?first.budget.category+' is nearing its monthly limit':budgetPressure.length+' spending categories are nearing their monthly limits',message:first.ratio>=1?'Recorded spending has passed the limit you set for this category. Review the entries and decide what adjustment makes sense.':'Recorded spending has reached '+percent+'% of the limit you set. Check the remaining commitments before adding more.',evidence:budgetPressure.map(item=>item.budget.category+' · '+Math.round(item.ratio*100)+'% used ('+item.spent+' / '+item.budget.monthlyLimit+')').join(' / '),action:'Review spending',destination:'Finance',priority:first.ratio>=1?88:68})
 }
 const studyWithoutNext=study.filter(item=>item.status!=='Completed'&&!item.next.trim())
 if(studyWithoutNext.length){
  insights.push({id:'study-next-step',kind:'learning',title:studyWithoutNext.length+' learning thread'+(studyWithoutNext.length===1?'':'s')+' without a next step',message:'Choose the next concept, exercise or question for one of these active learning threads. A clear next step makes it easier to return to the material.',evidence:studyWithoutNext.map(item=>item.title+' · '+item.course+' · '+item.status).join(' / '),action:'Continue learning',destination:'Student',priority:50})
 }
 const stalledSkills=skills.filter(skill=>skill.stage!=='Exploring'&&skill.stage!=='Applying'&&!skill.next.trim())
 if(stalledSkills.length){
  insights.push({id:'skill-next-step',kind:'learning',title:stalledSkills.length+' developing skill'+(stalledSkills.length===1?'':'s')+' without a next practice',message:'A skill becomes easier to develop when the next practice is concrete. Define one small application or exercise.',evidence:stalledSkills.map(skill=>skill.title+' · '+skill.stage).join(' / '),action:'Review skills',destination:'Life & Work',priority:42})
 }


 // Longitudinal reflection memory: a theme must recur in separate saved reviews.
 // Reflection text is user-authored evidence, not an AI diagnosis or objective fact.
 const reflectionStopWords=new Set(['about','after','again','almost','always','because','before','being','could','doing','every','first','from','have','having','just','maybe','might','more','most','much','need','needs','never','next','other','really','should','since','some','still','than','that','their','there','these','they','thing','things','this','those','through','today','very','want','were','what','when','where','which','while','with','would','your','yours','week','month','quarter','review','reviews','lesson','lessons','learned','feel','felt','make','made','keep','kept'])
 const reflectionTokens=(record:IntelligenceReflection)=>{
  const text=[record.wins,record.lessons,record.next].join(' ').toLowerCase()
  return new Set((text.match(/[a-z][a-z'-]{4,}/g)||[]).filter(word=>!reflectionStopWords.has(word)))
 }
 const reflectionMatches=new Map<string,IntelligenceReflection[]>()
 reflections.filter(record=>Boolean(record.wins.trim()||record.lessons.trim()||record.next.trim())).forEach(record=>{
  reflectionTokens(record).forEach(token=>{
   const matches=reflectionMatches.get(token)||[]
   matches.push(record);reflectionMatches.set(token,matches)
  })
 })
 const recurring=[...reflectionMatches.entries()].filter(([,records])=>new Set(records.map(record=>record.id)).size>=2)
  .sort((a,b)=>new Set(b[1].map(record=>record.id)).size-new Set(a[1].map(record=>record.id)).size||a[0].localeCompare(b[0])).slice(0,3)
 if(recurring.length){
  const labels=recurring.map(([word,records])=>word+' ('+new Set(records.map(record=>record.id)).size+' reviews)')
  const sourceRecords=[...new Map(recurring.flatMap(([,records])=>records).map(record=>[record.id,record])).values()].sort((a,b)=>a.start.localeCompare(b.start))
  insights.push({
   id:'recurring-reflection-themes',kind:'direction',
   title:'A theme keeps returning in your reflections',
   message:'The same language appears across separate saved reviews: '+recurring.map(([word])=>'“'+word+'”').join(', ')+'. Revisit those entries and decide whether this is a lasting priority, an unresolved friction, or simply recurring vocabulary.',
   evidence:labels.join(' · ')+'. Review periods: '+sourceRecords.map(record=>record.start+'–'+record.end).join('; ')+'. Based on your own written reflections, not inferred behaviour.',
   action:'Revisit reflections',destination:'Insights & Review',priority:62
  })
 }
 // Compare equal seven-day windows. These are logged practice events, not a complete
 // measure of the user's life; require a minimum evidence volume before naming a pattern.
 const recentStart=shift(today,-6), previousStart=shift(today,-13), previousEnd=shift(today,-7)
 const countPractice=(start:string,end:string)=>{
  const habitChecks=habits.reduce((sum,habit)=>sum+new Set(habit.days.filter(day=>day>=start&&day<=end)).size,0)
  const completedStudy=studySessions.filter(session=>session.done&&session.date>=start&&session.date<=end).length
  return habitChecks+completedStudy
 }
 const recentPractice=countPractice(recentStart,today)
 const previousPractice=countPractice(previousStart,previousEnd)
 const totalCompared=recentPractice+previousPractice
 if(totalCompared>=6&&Math.abs(recentPractice-previousPractice)>=3){
  const rising=recentPractice>previousPractice
  const change=Math.round(Math.abs(recentPractice-previousPractice)/Math.max(1,previousPractice)*100)
  insights.push({
   id:'practice-rhythm-shift',kind:'momentum',
   title:rising?'Recorded practice is becoming more frequent':'Recorded practice has slowed recently',
   message:rising
    ? 'Your recent seven-day window contains more logged practice than the seven days before it. Notice what made that possible and protect the conditions.'
    : 'There are fewer logged practice events in the latest seven days than in the previous week. This may reflect a real change, incomplete logging or a deliberate change in priorities; check before drawing a conclusion.',
   evidence:`Habit check-ins and completed study sessions: ${recentPractice} from ${recentStart} to ${today}, compared with ${previousPractice} from ${previousStart} to ${previousEnd} (${change}% ${rising?'higher':'lower'}).`,
   action:'Inspect recent rhythm',destination:'Insights & Review',priority: rising?58:74
  })
 }
 return insights.sort((a,b)=>b.priority-a.priority).slice(0,8)
}
