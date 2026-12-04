import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import SecondBrainWorkspace from './SecondBrainWorkspace'

const base:ComponentProps<typeof SecondBrainWorkspace>={
 savedViews:[],viewName:'',onViewNameChange:()=>{},onSaveView:()=>{},onDeleteView:()=>{},
 notes:[{id:'n1',title:'Research note A',body:'Primary source',space:'Inbox',updated:'2026-12-04',area:'Learning',topic:'Research',relatedNoteIds:['n2'],processed:false},{id:'n2',title:'Research note B',body:'Connected source',space:'Resources',updated:'2026-12-03',area:'Learning',topic:'Research',processed:true}],
 resources:[],projects:[],study:[],tasks:[],goals:[],habits:[],transactions:[],areas:['Learning'],today:'2026-12-04',
 onCreateNote:()=>{},onUpdateNote:()=>{},onDeleteNote:()=>{},onCreateTask:()=>{},onCreateProject:()=>{},onConnect:()=>{},onCreateResource:()=>{},onArchiveResource:()=>{},onUpdateProject:()=>{},onOpenProject:()=>{}
}
describe('SecondBrainWorkspace reference overview',()=>{
 it('renders the CODE dashboard and linked life context',()=>{
  const html=renderToStaticMarkup(createElement(SecondBrainWorkspace,base))
  expect(html).toContain('Your knowledge')
  expect(html).toContain('THE CODE METHOD')
  expect(html).toContain('DAILY PROGRESS')
  expect(html).toContain('Money in context')
  expect(html).toContain('Life areas')
  expect(html).toContain('Research')
  expect(html).toContain('Worth bringing back.')
 })
 it('renders explicit knowledge relationships in graph view',()=>{
  const html=renderToStaticMarkup(createElement(SecondBrainWorkspace,{...base,initialSpace:'All notes',initialView:'Graph'}))
  expect(html).toContain('Knowledge graph showing linked notes')
  expect(html).toContain('Research note A')
  expect(html).toContain('Research note B')
  expect(html).toContain('Direct link')
 })
})
