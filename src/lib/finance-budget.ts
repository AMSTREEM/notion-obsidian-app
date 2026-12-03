export type BudgetRecord={id:string;category:string;monthlyLimit:number}
export type TransactionRecord={id:string;title:string;amount:number;kind:'Income'|'Expense';date:string;category:string}
export type BudgetRow=BudgetRecord&{spent:number;remaining:number;progress:number}

export function calculateBudgetRows(budgets:BudgetRecord[],transactions:TransactionRecord[],monthKey:string):BudgetRow[]{
  return budgets.map(budget=>{
    const category=budget.category.trim().toLowerCase()
    const spent=transactions.filter(transaction=>
      transaction.kind==='Expense'&&
      transaction.date.startsWith(monthKey)&&
      (transaction.category.trim()||'General').toLowerCase()===category
    ).reduce((sum,transaction)=>sum+transaction.amount,0)
    return {...budget,spent,remaining:budget.monthlyLimit-spent,progress:budget.monthlyLimit>0?Math.min(100,Math.round(spent/budget.monthlyLimit*100)):0}
  })
}
