export type ProjectPulseTask = { id:string; done:boolean; date?:string }
export type ProjectPulse = {
  taskCount:number
  completedTasks:number
  overdueTasks:number
  milestoneCount:number
  completedMilestones:number
  taskProgress:number|null
  milestoneProgress:number|null
  overallProgress:number|null
  label:'Completed'|'Paused'|'Needs attention'|'Define next action'|'In motion'|'Ready to define'
}

export function buildProjectPulse(
  project:{status:'Planning'|'Active'|'Paused'|'Done';next:string;milestones?:{id:string;done:boolean}[]},
  tasks:ProjectPulseTask[],
  today:string,
):ProjectPulse {
  const milestones=project.milestones??[]
  const completedMilestones=milestones.filter(item=>item.done).length
  const completedTasks=tasks.filter(item=>item.done).length
  const overdueTasks=tasks.filter(item=>!item.done&&/^\\d{4}-\\d{2}-\\d{2}$/.test(item.date??'')&&(item.date??'')<today).length
  const taskProgress=tasks.length?Math.round(completedTasks/tasks.length*100):null
  const milestoneProgress=milestones.length?Math.round(completedMilestones/milestones.length*100):null
  const evidence=[taskProgress,milestoneProgress].filter((value):value is number=>value!==null)
  const overallProgress=evidence.length?Math.round(evidence.reduce((sum,value)=>sum+value,0)/evidence.length):null
  const label:ProjectPulse['label']=project.status==='Done'?'Completed':project.status==='Paused'?'Paused':overdueTasks>0?'Needs attention':!tasks.length&&!milestones.length?'Ready to define':!project.next.trim()?'Define next action':'In motion'
  return {taskCount:tasks.length,completedTasks,overdueTasks,milestoneCount:milestones.length,completedMilestones,taskProgress,milestoneProgress,overallProgress,label}
}
