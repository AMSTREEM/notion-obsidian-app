import {describe,it,expect} from 'vitest'
import {buildCashFlowForecast} from './cash-flow-forecast'

describe('buildCashFlowForecast',()=>{
 it('uses active prior months and does not treat empty months as zero',()=>{
  const result=buildCashFlowForecast([
   {id:'1',amount:100000,kind:'Income',date:'2026-09-02',category:'Work'},
   {id:'2',amount:40000,kind:'Expense',date:'2026-09-03',category:'Food'},
   {id:'3',amount:120000,kind:'Income',date:'2026-11-02',category:'Work'},
   {id:'4',amount:60000,kind:'Expense',date:'2026-11-03',category:'Food'},
  ],[],'2026-12')
  expect(result.evidenceMonths).toBe(2)
  expect(result.averageIncome).toBe(110000)
  expect(result.averageExpenses).toBe(50000)
  expect(result.projectedNet).toBe(60000)
  expect(result.confidence).toBe('Early signal')
 })
 it('returns an explicit insufficient-history state without inventing a forecast',()=>{
  const result=buildCashFlowForecast([{id:'1',amount:5000,kind:'Expense',date:'2026-11-03',category:'Food'}],[],'2026-12')
  expect(result.evidenceMonths).toBe(1)
  expect(result.confidence).toBe('Insufficient history')
  expect(result.averageIncome).toBe(0)
  expect(result.averageExpenses).toBe(5000)
 })
 it('compares selected-month recorded category spend with budgets',()=>{
  const result=buildCashFlowForecast([
   {id:'1',amount:8000,kind:'Expense',date:'2026-11-03',category:'Food'},
   {id:'2',amount:12000,kind:'Expense',date:'2026-12-03',category:'Food'},
  ],[{id:'b',category:'Food',monthlyLimit:10000}],'2026-12')
  expect(result.budgetSignals[0]).toMatchObject({spent:12000,remaining:-2000,progress:100})
 })
})
