import {createElement,type ComponentProps} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe,expect,it} from 'vitest'
import ReviewStudio from './ReviewStudio'

const snapshot:ComponentProps<typeof ReviewStudio>['snapshot']={
 period:'Week',start:'2026-12-01',end:'2026-12-07',
 scheduledTasks:4,currentlyCompletedTasks:2,openTasks:2,
 habitCheckIns:8,activePracticeDays:5,studyMinutes:180,
 assessmentsDue:2,assessmentsCompleted:1,income:50000,expenses:12000,netFlow:38000,
 activeProjects:2,completedProjects:1,goalsReached:1,goalsInProgress:2,
 observations:['Four tasks were scheduled; two are currently marked complete.','Eight habit check-ins across five distinct days.']
}
const props:ComponentProps<typeof ReviewStudio>={
 snapshot,period:'Week',onPeriodChange:()=>{},records:[],
 draft:{wins:'A useful win',lessons:'A useful lesson',next:'Plan the next move'},
 onDraftChange:()=>{},onSave:()=>{},onCreateTask:()=>{},onCreateNote:()=>{}
}
describe('ReviewStudio',()=>{
 it('shows evidence metrics and reflection prompts',()=>{
  const html=renderToStaticMarkup(createElement(ReviewStudio,props))
  expect(html).toContain('FACTS FIRST')
  expect(html).toContain('HABIT CHECK-INS')
  expect(html).toContain('STUDY RECORDED')
  expect(html).toContain('What deserves to be remembered?')
  expect(html).toContain('What did this period teach you?')
  expect(html).toContain('What is the next meaningful move?')
  expect(html).toContain('A useful win')
 })
 it('shows a useful empty state when no past reviews exist',()=>{
  const html=renderToStaticMarkup(createElement(ReviewStudio,props))
  expect(html).toContain('Your reviews will build a record')
 })
})
