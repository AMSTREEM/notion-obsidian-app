import {useMemo} from 'react'
import {buildCashFlowForecast,type CashFlowTransaction} from '../lib/cash-flow-forecast'
type Props={transactions:CashFlowTransaction[];budgets:{id:string;category:string;monthlyLimit:number}[];monthKey:string;formatMoney:(amount:number)=>string}
export default function FinanceForecast({transactions,budgets,monthKey,formatMoney}:Props){
 const forecast=useMemo(()=>buildCashFlowForecast(transactions,budgets,monthKey),[transactions,budgets,monthKey])
 const monthLabel=new Date(monthKey+'-01T12:00:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})
 return <section className="finance-forecast">
  <div className="finance-forecast-heading"><div><span className="ref-eyebrow">FINANCIAL INTELLIGENCE / EVIDENCE-BASED OUTLOOK</span><h2>What the recent pattern suggests.</h2><p>A simple planning estimate from your previous recorded months—not a promise or live bank balance.</p></div><span className="finance-forecast-period">{monthLabel}</span></div>
  {forecast.confidence==='Insufficient history'?<div className="finance-forecast-empty"><b>Not enough history to call a pattern yet.</b><p>Record activity in at least two earlier months. FORMA will then compare those months without treating missing records as zero.</p><small>{forecast.evidenceMonths} of 3 recent months contain records</small></div>:<>
   <div className="finance-forecast-stats"><article><small>ESTIMATED INCOME</small><b>{formatMoney(forecast.averageIncome)}</b><span>Average per recorded month</span></article><article><small>ESTIMATED EXPENSES</small><b>{formatMoney(forecast.averageExpenses)}</b><span>Average per recorded month</span></article><article className={forecast.projectedNet>=0?'is-positive':'is-negative'}><small>ESTIMATED DIFFERENCE</small><b>{formatMoney(forecast.projectedNet)}</b><span>Income minus expenses</span></article></div>
   <div className="finance-forecast-evidence"><span>{forecast.confidence.toUpperCase()}</span><p>Based on {forecast.evidenceMonths} months with {forecast.transactionCount} recorded transactions. This is a historical average, not a prediction of guaranteed income or spending.</p></div>
  </>}
  {forecast.budgetSignals.length>0&&<div className="finance-forecast-budgets"><div className="ref-section-head"><div><span className="ref-eyebrow">SELECTED MONTH / RECORDED SPEND</span><h3>Budget pressure</h3></div><span>ACTUALS ONLY</span></div>{forecast.budgetSignals.map(item=><div className="finance-forecast-budget" key={item.category}><div><b>{item.category}</b><span>{formatMoney(item.spent)} / {formatMoney(item.limit)}</span></div><i><em style={{width:item.progress+'%'}}/></i><small className={item.remaining<0?'is-over':''}>{item.remaining>=0?formatMoney(item.remaining)+' remaining':formatMoney(Math.abs(item.remaining))+' over limit'}</small></div>)}</div>}
 </section>
}
