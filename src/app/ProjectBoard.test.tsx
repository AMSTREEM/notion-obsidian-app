import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ProjectBoard from './ProjectBoard'

const props:ComponentProps<typeof ProjectBoard>={
 projects:[{id:'p1',title:'Reference-led redesign',area:'Learning',context:'FORMA',next:'Review layouts',status:'Active',milestones:[{id:'m1',title:'Map references',done:true},{id:'m2',title:'Rebuild workspaces',done:false}]}],
 milestoneDrafts:{p1:''},onDraftChange:()=>{},onAddMilestone:()=>{},onToggleMilestone:()=>{},onStatusChange:()=>{},onOpen:()=>{},onRemove:()=>{},onMove:()=>{}
}
describe('ProjectBoard accessible kanban',()=>{
 it('renders all project stages and the project card',()=>{
  const html=renderToStaticMarkup(createElement(ProjectBoard,props))
  expect(html).toContain('PLANNING')
  expect(html).toContain('ACTIVE')
  expect(html).toContain('PAUSED')
  expect(html).toContain('DONE')
  expect(html).toContain('Reference-led redesign')
 })
 it('provides keyboard drag instructions and a status-select fallback',()=>{
  const html=renderToStaticMarkup(createElement(ProjectBoard,props))
  expect(html).toContain('Press Space to pick up a project')
  expect(html).toContain('Project status for Reference-led redesign')
 })
})
