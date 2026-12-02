import type { Entry, Note } from './types'

export function migrateLegacyEntries(legacy: unknown, fallback: Entry[]): Entry[] {
  if (!Array.isArray(legacy)) return fallback
  const migrated = legacy.flatMap((item, index): Entry[] => {
    if (!item || typeof item !== 'object') return []
    const task = item as Record<string, unknown>
    if (typeof task.title !== 'string' || !task.title.trim()) return []
    const rawArea = typeof task.area === 'string' ? task.area.toLowerCase() : ''
    const area = rawArea.includes('learn') || rawArea.includes('study') ? 'Mind'
      : rawArea.includes('health') || rawArea.includes('body') ? 'Body'
      : rawArea.includes('work') || rawArea.includes('project') ? 'Work'
      : rawArea.includes('money') || rawArea.includes('finance') ? 'Money'
      : rawArea.includes('people') || rawArea.includes('relationship') ? 'People' : 'Direction'
    return [{
      id: typeof task.id === 'string' ? task.id : `legacy-task-${index}`,
      title: task.title,
      detail: typeof task.priority === 'string' ? task.priority + ' priority' : 'Carried over from your previous workspace',
      area,
      done: task.done === true,
      date: typeof task.dueDate === 'string' ? task.dueDate : 'Today'
    }]
  })
  return migrated.length ? migrated : fallback
}

export function migrateLegacyNotes(legacy: unknown, fallback: Note[]): Note[] {
  if (!Array.isArray(legacy)) return fallback
  const migrated = legacy.flatMap((item, index): Note[] => {
    if (!item || typeof item !== 'object') return []
    const note = item as Record<string, unknown>
    if (typeof note.text !== 'string' || !note.text.trim()) return []
    const createdAt = typeof note.createdAt === 'string' ? new Date(note.createdAt) : null
    const date = createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString('en', { month: 'short', day: '2-digit' }).toUpperCase()
      : 'SAVED'
    return [{
      id: typeof note.id === 'string' ? note.id : `legacy-note-${index}`,
      title: note.text.trim().split(/\\s+/).slice(0, 7).join(' '),
      body: note.text,
      tag: 'Carried over',
      date
    }]
  })
  return migrated.length ? migrated : fallback
}
