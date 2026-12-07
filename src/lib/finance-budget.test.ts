import { describe, expect, it } from 'vitest'
import { calculateBudgetRows, type BudgetRecord, type TransactionRecord } from './finance-budget'

const budget=(category:string,monthlyLimit=1000):BudgetRecord=>({id:category,category,monthlyLimit})
const transaction=(id:string,patch:Partial<TransactionRecord>={}):TransactionRecord=>({id,title:id,amount:100,kind:'Expense',date:'2026-12-03',category:'Food',...patch})

describe('calculateBudgetRows',()=>{
  it('counts only matching category expenses in the selected month',()=>{
    const rows=calculateBudgetRows([budget('Food')],[transaction('a'),transaction('b',{amount:250}),transaction('c',{category:'Transport'}),transaction('d',{kind:'Income'}),transaction('e',{date:'2026-11-30'})],'2026-12')
    expect(rows[0]).toMatchObject({spent:350,remaining:650,progress:35})
  })
  it('matches categories without case or surrounding whitespace differences',()=>{
    const rows=calculateBudgetRows([budget(' food ')],[transaction('a',{category:'Food'})],'2026-12')
    expect(rows[0].spent).toBe(100)
  })
  it('reports overspending without allowing progress to exceed 100 percent',()=>{
    const rows=calculateBudgetRows([budget('Food',100)],[transaction('a',{amount:180})],'2026-12')
    expect(rows[0]).toMatchObject({spent:180,remaining:-80,progress:100})
  })
  it('does not mutate budget or transaction inputs',()=>{
    const budgets=[budget('Food')],transactions=[transaction('a')]
    const beforeBudget=JSON.stringify(budgets),beforeTransactions=JSON.stringify(transactions)
    calculateBudgetRows(budgets,transactions,'2026-12')
    expect(JSON.stringify(budgets)).toBe(beforeBudget)
    expect(JSON.stringify(transactions)).toBe(beforeTransactions)
  })
})
