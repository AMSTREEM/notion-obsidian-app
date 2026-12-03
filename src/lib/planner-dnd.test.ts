import { describe, expect, it } from 'vitest'
import { moveTaskToDate } from './planner-dnd'

describe('moveTaskToDate', () => {
  it('moves only the selected task to the target date', () => {
    const tasks = [
      { id: 'one', title: 'Read', date: '2026-12-03', done: false },
      { id: 'two', title: 'Train', date: '2026-12-04', done: false },
    ]
    expect(moveTaskToDate(tasks, 'one', '2026-12-05')).toEqual([
      { ...tasks[0], date: '2026-12-05' },
      tasks[1],
    ])
  })

  it('leaves the original list and unmatched tasks unchanged', () => {
    const tasks = [{ id: 'one', title: 'Read', date: '2026-12-03' }]
    const moved = moveTaskToDate(tasks, 'missing', '2026-12-05')
    expect(moved).not.toBe(tasks)
    expect(moved[0]).toBe(tasks[0])
    expect(tasks[0].date).toBe('2026-12-03')
  })

  it('does not replace a task when it is dropped on its current date', () => {
    const tasks = [{ id: 'one', title: 'Read', date: '2026-12-03' }]
    expect(moveTaskToDate(tasks, 'one', '2026-12-03')[0]).toBe(tasks[0])
  })

  it('moves a project between workflow stages without changing its other fields', async () => {
    const { moveProjectToStatus } = await import('./planner-dnd')
    const projects = [
      { id: 'atlas', title: 'Atlas', status: 'Planning' as const, next: 'Define scope' },
      { id: 'forma', title: 'Forma', status: 'Active' as const, next: 'Polish UI' },
    ]
    expect(moveProjectToStatus(projects, 'atlas', 'Active')).toEqual([
      { ...projects[0], status: 'Active' },
      projects[1],
    ])
  })
})
