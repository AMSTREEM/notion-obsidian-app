export type LifeScoreSnapshot={id:string;date:string;scores:Record<string,number>}

export function appendLifeScoreSnapshot(history:LifeScoreSnapshot[],scores:Record<string,number>,date:string,id:string):LifeScoreSnapshot[]{
  const clean=Object.fromEntries(Object.entries(scores).filter(([,score])=>Number.isFinite(score)&&score>=1&&score<=10).sort(([a],[b])=>a.localeCompare(b)))
  if(!Object.keys(clean).length)return history
  const latest=history[0]
  const latestScores=latest?Object.fromEntries(Object.entries(latest.scores).sort(([a],[b])=>a.localeCompare(b))):null
  if(latest&&latest.date===date&&JSON.stringify(latestScores)===JSON.stringify(clean))return history
  return [{id,date,scores:clean},...history]
}
