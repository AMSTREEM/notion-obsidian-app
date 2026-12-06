export function formatFocusTime(totalSeconds:number):string{
  const seconds=Math.max(0,Math.floor(Number.isFinite(totalSeconds)?totalSeconds:0))
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
}
export function elapsedFocusMinutes(plannedMinutes:number,remainingSeconds:number):number{
  const planned=Math.max(0,Math.floor(Number.isFinite(plannedMinutes)?plannedMinutes:0))
  const remaining=Math.max(0,Math.floor(Number.isFinite(remainingSeconds)?remainingSeconds:0))
  return Math.max(0,Math.min(planned,Math.floor((planned*60-Math.min(planned*60,remaining))/60)))
}

export function remainingFocusSeconds(remaining:number,running:boolean,endsAt:number|null,now=Date.now()):number{
  if(running&&endsAt!==null&&Number.isFinite(endsAt))return Math.max(0,Math.ceil((endsAt-now)/1000))
  return Math.max(0,Math.floor(Number.isFinite(remaining)?remaining:0))
}
