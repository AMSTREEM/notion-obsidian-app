export type MemoryNote={id:string;title:string;body:string;updated:string;area?:string;projectId?:string;studyId?:string;space:string}
export type MemoryProject={id:string;title:string;status:string}
export type MemoryStudy={id:string;title:string;status:string}
export type MemoryTask={area:string;done:boolean}
export type MemoryGoal={area:string;done:boolean}
export type ResurfacedMemory={note:MemoryNote;ageDays:number;reasons:string[];score:number}

export function selectResurfacedMemories(today:string,notes:MemoryNote[],projects:MemoryProject[],study:MemoryStudy[],tasks:MemoryTask[],goals:MemoryGoal[],limit=3):ResurfacedMemory[]{
  const activeProjects=projects.filter(project=>project.status==='Active')
  const activeStudy=study.filter(item=>item.status!=='Completed')
  const activeAreas=new Set([...tasks.filter(task=>!task.done).map(task=>task.area),...goals.filter(goal=>!goal.done).map(goal=>goal.area)])
  const todayDate=new Date(today+'T12:00:00').getTime()
  return notes.map(note=>{
    const updatedAt=new Date(note.updated+'T12:00:00').getTime()
    const ageDays=Number.isFinite(updatedAt)&&Number.isFinite(todayDate)?Math.max(0,Math.floor((todayDate-updatedAt)/86400000)):0
    const reasons:string[]=[]
    let score=0
    const project=activeProjects.find(item=>item.id===note.projectId)
    const learning=activeStudy.find(item=>item.id===note.studyId)
    if(project){reasons.push('Supports '+project.title);score+=5}
    if(learning){reasons.push('Connected to '+learning.title);score+=4}
    if(note.area&&activeAreas.has(note.area)){reasons.push('Relevant to '+note.area);score+=3}
    if(ageDays>=14&&!reasons.length&&!note.projectId&&!note.studyId&&!note.area){reasons.push('An older idea worth revisiting');score+=1}
    return {note,ageDays,reasons,score}
  }).filter(item=>item.ageDays>=7&&item.reasons.length>0)
    .sort((a,b)=>b.score-a.score||b.ageDays-a.ageDays)
    .slice(0,Math.max(0,limit))
}
