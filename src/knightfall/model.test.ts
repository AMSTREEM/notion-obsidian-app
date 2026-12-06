import { describe, expect, it } from 'vitest'
import { financeBalance, habitStreak, isOverdue, monthlyHabitCompletion, withTaskState } from './model'
import { DEMO_WORKSPACE } from './seed'
import { createWorkspace } from './storage'

describe('Knightfall foundation data', () => {
  it('defines exactly seven life sectors', () => expect(DEMO_WORKSPACE.sectors).toHaveLength(7))
  it('ships a useful but clearly demo-populated workspace', () => {
    expect(DEMO_WORKSPACE.tasks.length).toBeGreaterThan(0)
    expect(DEMO_WORKSPACE.notes.length).toBeGreaterThan(0)
    expect(DEMO_WORKSPACE.habits.length).toBeGreaterThan(0)
    expect(DEMO_WORKSPACE.transactions.length).toBeGreaterThan(0)
  })
  it('flags unfinished past-due tasks without mutating the source', () => {
    const task = DEMO_WORKSPACE.tasks.find(item => item.id === 'task-review')!
    expect(isOverdue(task, '2026-12-07')).toBe(true)
    expect(withTaskState([task], '2026-12-07')[0].overdue).toBe(true)
    expect(task).not.toHaveProperty('overdue')
  })
  it('calculates habit streak and monthly completion from logs', () => {
    expect(habitStreak('habit-review', DEMO_WORKSPACE.habitLogs, new Date('2026-12-06T12:00:00'))).toBe(6)
    expect(monthlyHabitCompletion('habit-reading', DEMO_WORKSPACE.habitLogs, 2026, 11)).toBe(16)
  })
  it('calculates account balances including subscriptions as outflow', () => {
    const bank = DEMO_WORKSPACE.accounts.find(account => account.id === 'account-bank')!
    expect(financeBalance(bank, DEMO_WORKSPACE.transactions)).toBe(158000)
  })
  it('returns an independent seed workspace each time', () => {
    const a = createWorkspace(), b = createWorkspace()
    a.tasks.pop()
    expect(a.tasks).not.toHaveLength(b.tasks.length)
  })
})
