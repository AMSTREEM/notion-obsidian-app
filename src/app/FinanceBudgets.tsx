import { useState } from 'react'

type Budget={id:string;category:string;monthlyLimit:number}
type Transaction={id:string;title:string;amount:number;kind:'Income'|'Expense';date:string;category:string}
type Props={budgets:Budget[];transactions:Transaction[];monthKey:string;formatMoney:(amount:number)=>string;onSave:(category:string,limit:number)=>void;onDelete:(id:string)=>void}

export default function FinanceBudgets({budgets,transactions,monthKey,formatMoney,onSave,onDelete}:Props){
  const [category,setCategory]=useState('General')
  const [limit,setLimit]=useState('')
  const submit=(event:React.FormEvent)=>{event.preventDefault();const amount=Number(limit);if(category.trim()&&Number.isFinite(amount)&&amount>0){onSave(category.trim(),amount);setLimit('')}}
  const rows=budgets.map(budget=>{
    const spent=transactions.filter(t=>t.kind==='Expense'&&t.date.startsWith(monthKey)&&(t.category.trim()||'General').toLowerCase()===budget.category.toLowerCase()).reduce((sum,t)=>sum+t.amount,0)
    return {...budget,spent,remaining:budget.monthlyLimit-spent,progress:Math.min(100,Math.round(spent/budget.monthlyLimit*100))}
  })
  const totalLimit=rows.reduce((sum,row)=>sum+row.monthlyLimit,0)
  const totalSpent=rows.reduce((sum,row)=>sum+row.spent,0)
  return <section className="forma-finance-budgets">
    <div className="forma-budget-heading"><div><span className="ref-eyebrow">FINANCIAL INTELLIGENCE / MONTHLY GUARDRAILS</span><h2>Give your money a direction.</h2><p>Set your own category limits and compare them with expenses you've actually recorded.</p></div><div className="forma-budget-summary"><b>{formatMoney(totalSpent)}</b><small>OF {formatMoney(totalLimit)} PLANNED</small></div></div>
    <form className="forma-budget-form" onSubmit={submit}><label><span>CATEGORY</span><input value={category} onChange={event=>setCategory(event.target.value)} placeholder="e.g. Food, Transport" maxLength={40}/></label><label><span>MONTHLY LIMIT · NGN</span><input type="number" min="1" step="1" value={limit} onChange={event=>setLimit(event.target.value)} placeholder="Set a limit"/></label><button type="submit" disabled={!category.trim()||!limit||Number(limit)<=0}>SET MONTHLY LIMIT ＋</button></form>
    {rows.length?<div className="forma-budget-list">{rows.map(row=><article key={row.id} className={row.remaining<0?'is-over':''}><div className="forma-budget-row-head"><div><b>{row.category}</b><small>{formatMoney(row.spent)} spent · {formatMoney(row.monthlyLimit)} limit</small></div><div><strong>{row.remaining>=0?formatMoney(row.remaining)+' left':formatMoney(Math.abs(row.remaining))+' over'}</strong><button type="button" onClick={()=>onDelete(row.id)} aria-label={'Remove '+row.category+' budget'}>×</button></div></div><div className="forma-budget-track"><i style={{width:row.progress+'%'}}/></div><small className="forma-budget-foot">{row.progress}% of this month's limit · recorded expenses only</small></article>)}</div>:<div className="forma-budget-empty"><span>◎</span><p><b>No monthly limits yet.</b> Add a category above to start comparing your planned limit with recorded spending.</p></div>}
  </section>
}
