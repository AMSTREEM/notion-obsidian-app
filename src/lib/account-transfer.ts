export type TransferLinkedEntry={id:string;accountId:string;transferId?:string}

/** Return both sides of every transfer touching an account, plus its other ledger rows. */
export function linkedAccountEntryIdsForRemoval(entries:TransferLinkedEntry[],accountId:string):Set<string>{
  const linked=entries.filter(entry=>entry.accountId===accountId)
  const relatedIds=new Set<string>(linked.map(entry=>entry.id))
  linked.forEach(entry=>{if(entry.transferId)relatedIds.add(entry.transferId)})
  return new Set(entries.filter(entry=>relatedIds.has(entry.id)||Boolean(entry.transferId&&relatedIds.has(entry.transferId))).map(entry=>entry.id))
}
