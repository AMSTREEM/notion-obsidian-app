import { describe, expect, it } from 'vitest'
import { migrateLegacyEntries, migrateLegacyNotes, migrateLegacyProjects } from './legacyMigration'
import type { Entry, Note } from './types'

const fallbackEntries: Entry[] = [{ id: 'seed', title: 'Seed', detail: '', area: 'Mind', done: false, date: 'Today' }]
const fallbackNotes: Note[] = [{ id: 'seed', title: 'Seed', body: '', tag: '', date: 'TODAY' }]

describe('FORMA legacy data migration', () => {
  it('maps old tasks into the six life dimensions without losing their identity or state', () => {
    expect(migrateLegacyEntries([{ id: 't9', title: 'Read chapter', area: 'Study', done: true, dueDate: '2026-12-03', priority: 'High' }], fallbackEntries)).toEqual([
      { id: 't9', title: 'Read chapter', detail: 'High priority', area: 'Mind', done: true, date: '2026-12-03' }
    ])
  })

  it('maps work and unknown task areas safely', () => {
    const result = migrateLegacyEntries([{ title: 'Ship project', area: 'Projects' }, { title: 'Reflect' }], fallbackEntries)
    expect(result.map(entry => [entry.id, entry.area])).toEqual([['legacy-task-0', 'Work'], ['legacy-task-1', 'Direction']])
  })

  it('converts old notes while retaining their text', () => {
    const result = migrateLegacyNotes([{ id: 'n2', text: 'A longer thought worth keeping', createdAt: '2026-12-01T12:00:00.000Z' }], fallbackNotes)
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ id: 'n2', body: 'A longer thought worth keeping', tag: 'Carried over' })
    expect(result[0].title).toBe('A longer thought worth keeping')
  })

  it('uses safe fallbacks for empty or malformed legacy data', () => {
    expect(migrateLegacyEntries([{ title: '' }, null], fallbackEntries)).toEqual(fallbackEntries)
    expect(migrateLegacyNotes('not-an-array', fallbackNotes)).toEqual(fallbackNotes)
  })
})

describe('FORMA legacy project migration', () => {
  it('carries project title, status and useful context into Workroom', () => {
    expect(migrateLegacyProjects([{ id: 'p7', title: 'Atlas', status: 'Active', description: 'Finish reader QA', clientId: 'c1' }])).toEqual([
      { id: 'p7', title: 'Atlas', client: 'Previous client', status: 'Active', nextAction: 'Finish reader QA' }
    ])
  })
  it('returns an empty list for invalid legacy project data', () => {
    expect(migrateLegacyProjects([{ title: '' }, null])).toEqual([])
  })
})
