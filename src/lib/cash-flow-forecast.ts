export type CashFlowTransaction = { id:string; amount:number; kind:'Income'|'Expense'; date:string; category:string }
export type CashFlowForecast = {
  monthKey:string
  evidenceMonths:number
  transactionCount:number
  averageIncome:number
  averageExpenses:number
  projectedNet:number
  actualIncome:number
  actualExpenses:number
  budgetSignals:{category:string;spent:number;limit:number;remaining:number;progress:number}[]
  confidence:'Early signal'|'Developing evidence'|'Insufficient history'
}

/** Forecasts a selected month from up to three preceding calendar months with recorded activity.
 * Months without records are excluded rather than silently treated as zero.
 */
export function buildCashFlowForecast(
  transactions:CashFlowTransaction[],
  budgets:{id:string;category:string;monthlyLimit:number}[],
  monthKey:string,
):CashFlowForecast {
  const [year,month]=monthKey.split('-').map(Number)
  const target=new Date(year,month-1,1)
  const priorKeys=Array.from({length:3},(_,index)=>{
    const date=new Date(target.getFullYear(),target.getMonth()-(index+1),1)
    return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')
  })
  const evidence=priorKeys.map(key=>{
    const rows=transactions.filter(item=>item.date.startsWith(key))
    return {key,rows,income:rows.filter(item=>item.kind==='Income').reduce((sum,item)=>sum+item.amount,0),expenses:rows.filter(item=>item.kind==='Expense').reduce((sum,item)=>sum+item.amount,0)}
  }).filter(item=>item.rows.length>0)
  const actual=transactions.filter(item=>item.date.startsWith(monthKey))
  const actualIncome=actual.filter(item=>item.kind==='Income').reduce((sum,item)=>sum+item.amount,0)
  const actualExpenses=actual.filter(item=>item.kind==='Expense').reduce((sum,item)=>sum+item.amount,0)
  const average=(key:'income'|'expenses')=>evidence.length?evidence.reduce((sum,item)=>sum+item[key],0)/evidence.length:0
  const averageIncome=average('income')
  const averageExpenses=average('expenses')
  const budgetSignals=budgets.map(budget=>{
    const category=budget.category.trim().toLowerCase()
    const spent=actual.filter(item=>item.kind==='Expense'&&(item.category.trim()||'General').toLowerCase()===category).reduce((sum,item)=>sum+item.amount,0)
    return {category:budget.category,spent,limit:budget.monthlyLimit,remaining:budget.monthlyLimit-spent,progress:budget.monthlyLimit>0?Math.min(100,Math.round(spent/budget.monthlyLimit*100)):0}
  })
  return {
    monthKey,evidenceMonths:evidence.length,transactionCount:evidence.reduce((sum,item)=>sum+item.rows.length,0),
    averageIncome,averageExpenses,projectedNet:averageIncome-averageExpenses,
    actualIncome,actualExpenses,budgetSignals,
    confidence:evidence.length>=3?'Developing evidence':evidence.length>=2?'Early signal':'Insufficient history',
  }
}
