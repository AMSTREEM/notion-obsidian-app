import { createElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import RetrievalOutputStudio from './RetrievalOutputStudio'
const props={
 notes:[{id:'n1',title:'Retention economics',body:'Improving repeat purchase lowers acquisition pressure.',space:'Resources',updated:'2026-12-07',capturedAt:'2026-12-06',topic:'Growth',tags:['Retention'],executiveThesis:'Retention compounds customer lifetime value.',keySignals:['Churn is an early warning signal.'],distillationLevel:'Synthesized' as const,relatedNoteIds:['n2']},{id:'n2',title:'Pricing strategy',body:'Willingness to pay is a pricing input.',space:'Areas',updated:'2026-12-07',topic:'Strategy'}],
 resources:[{id:'r1',title:'Market report',url:'https://example.com',kind:'Article',note:'Industry analysis',saved:'2026-12-07'}],
 projects:[{id:'p1',title:'Launch',area:'Growth',status:'Active'}],study:[{id:'s1',title:'Intro to Programming',course:'CSC 1302',next:'Review pointers',status:'Learning'}],
 today:'2026-12-07',onUpdateNote:vi.fn(),onCreateNote:vi.fn(),onCreateTask:vi.fn(),onOpenNote:vi.fn()
}
describe('RetrievalOutputStudio',()=>{
 it('renders the retrieval-to-execution pipeline and four telemetry panels',()=>{
  const html=renderToStaticMarkup(createElement(RetrievalOutputStudio,props))
  expect(html).toContain('Retrieval &amp; Output Engine')
  expect(html).toContain('01 VAULT')
  expect(html).toContain('CONSUMPTION')
  expect(html).toContain('VAULT UTILIZATION')
  expect(html).toContain('OUTPUT VELOCITY')
  expect(html).toContain('FORGOTTEN HIGH-SIGNAL')
 })
 it('renders note and saved-reference retrieval with executive context',()=>{
  const html=renderToStaticMarkup(createElement(RetrievalOutputStudio,props))
  expect(html).toContain('Retention economics')
  expect(html).toContain('Retention compounds customer lifetime value.')
  expect(html).toContain('Market report')
  expect(html).toContain('All courses')
  expect(html).toContain('CSC 1302')
  expect(html).toContain('Cite / Insert')
 })
 it('offers the five structured output formats before a draft is opened',()=>{
  const html=renderToStaticMarkup(createElement(RetrievalOutputStudio,props))
  expect(html).toContain('Venture Memo')
  expect(html).toContain('Product Brief')
 })
})
