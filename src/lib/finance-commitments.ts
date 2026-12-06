export type MoneySystemSnapshot={accounts:{id:string;openingBalance:number}[];accountEntries:{accountId:string;kind:'Income'|'Expense'|'Transfer in'|'Transfer out';amount:number}[];subscriptions:{id:string;provider:string;amount:number;cycle:'Weekly'|'Monthly'|'Quarterly'|'Yearly';renewal:string;active:boolean}[];debts:{id:string;balance:number;dueDate:string;name:string}[];investments:{id:string;amount:number}[]}
export type FinanceCommitmentSummary={accountBalance:number;investmentCost:number;debtBalance:number;netPosition:number;monthlyCommitment:number;activeSubscriptionCount:number;upcomingRenewals:MoneySystemSnapshot['subscriptions']}
const monthlyAmount=(amount:number,cycle:MoneySystemSnapshot['subscriptions'][number]['cycle'])=>amount*(cycle==='Weekly'?52/12:cycle==='Quarterly'?1/3:cycle==='Yearly'?1/12:1)
export function summarizeMoneySystems(data:MoneySystemSnapshot,today:string,daysAhead=30):FinanceCommitmentSummary{
 const horizon=new Date(today+'T12:00:00');horizon.setDate(horizon.getDate()+daysAhead)
 const horizonKey=[horizon.getFullYear(),String(horizon.getMonth()+1).padStart(2,'0'),String(horizon.getDate()).padStart(2,'0')].join('-')
 const accountBalance=data.accounts.reduce((total,account)=>total+account.openingBalance+data.accountEntries.filter(entry=>entry.accountId===account.id).reduce((sum,entry)=>sum+(entry.kind==='Income'||entry.kind==='Transfer in'?entry.amount:-entry.amount),0),0)
 const investmentCost=data.investments.reduce((sum,item)=>sum+item.amount,0)
 const debtBalance=data.debts.reduce((sum,item)=>sum+item.balance,0)
 const active=data.subscriptions.filter(item=>item.active)
 return {accountBalance,investmentCost,debtBalance,netPosition:accountBalance+investmentCost-debtBalance,monthlyCommitment:active.reduce((sum,item)=>sum+monthlyAmount(item.amount,item.cycle),0),activeSubscriptionCount:active.length,upcomingRenewals:active.filter(item=>item.renewal&&item.renewal>=today&&item.renewal<=horizonKey).sort((a,b)=>a.renewal.localeCompare(b.renewal))}
}
