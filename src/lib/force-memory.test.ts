import { describe, expect, it } from 'vitest'
import {
  addForceMemory, correctForceMemory, deleteForceMemory, emptyForceMemoryStore,
  findRelatedForceMemories, parseForceMemoryStore, retrieveRelatedForceMemories, searchForceMemory, resurfaceForceMemories, detectForceMemoryPatterns, type ForceMemoryRecord,
} from './force-memory'

const memory = (id: string, content: string): ForceMemoryRecord => ({
  id, content, category: 'principle', source: 'user_explicit', confidence: 1,
  importance: 4, createdAt: '2026-12-06T00:00:00.000Z', updatedAt: '2026-12-06T00:00:00.000Z',
  status: 'active', tags: ['discipline'], relatedIds: [],
})

describe('Force memory', () => {
  it('starts with an empty versioned store', () => {
    expect(emptyForceMemoryStore('now')).toEqual({ version: 1, updatedAt: 'now', records: [] })
  })

  it('sanitises unknown input and clamps confidence and importance', () => {
    const parsed = parseForceMemoryStore({ records: [{
      ...memory('a', 'A principle'), confidence: 4, importance: 9, tags: [' x ', 'x', 4],
    }] })
    expect(parsed.records[0].confidence).toBe(1)
    expect(parsed.records[0].importance).toBe(5)
    expect(parsed.records[0].tags).toEqual(['x'])
  })

  it('deduplicates equivalent active memories without losing provenance', () => {
    const first = addForceMemory(emptyForceMemoryStore(), memory('a', 'Act with discipline'), 'one')
    const next = addForceMemory(first, { ...memory('b', ' act with DISCIPLINE '), sourceRef: 'chat-2', importance: 5 }, 'two')
    expect(next.records).toHaveLength(1)
    expect(next.records[0].sourceRef).toBe('chat-2')
    expect(next.records[0].importance).toBe(5)
  })

  it('preserves the previous version when a memory is corrected', () => {
    const first = addForceMemory(emptyForceMemoryStore(), memory('a', 'Old principle'))
    const corrected = correctForceMemory(first, 'a', memory('b', 'Corrected principle'), 'later')
    expect(corrected.records.find(item => item.id === 'a')?.status).toBe('superseded')
    expect(corrected.records[0].supersedesId).toBe('a')
    expect(corrected.records[0].source).toBe('user_explicit')
  })

  it('deletes a memory and finds related active records', () => {
    const first = addForceMemory(emptyForceMemoryStore(), memory('a', 'Discipline compounds'))
    const second = addForceMemory(first, { ...memory('b', 'Protect deep work'), tags: ['focus'] })
    expect(searchForceMemory(second, 'focus')).toHaveLength(1)
    expect(deleteForceMemory(second, 'b').records.map(item => item.id)).toEqual(['a'])
  })

  it('finds related memories through shared concepts, tags and explicit links', () => {
    const first = addForceMemory(emptyForceMemoryStore(), memory('a', 'Discipline compounds through consistent study'))
    const second = addForceMemory(first, { ...memory('b', 'Consistent study protects long-term focus'), tags: ['discipline'] })
    const third = addForceMemory(second, { ...memory('c', 'A separate subject'), relatedIds: ['a'] })
    expect(findRelatedForceMemories(third, 'a').map(item => item.id)).toEqual(expect.arrayContaining(['b', 'c']))
  })

  it('resurfaces relevant memories with transparent reasons and no unrelated records', () => {
    const first = addForceMemory(emptyForceMemoryStore(), { ...memory('a', 'Protect deep work through deliberate focus'), tags: ['focus', 'work'] })
    const second = addForceMemory(first, { ...memory('b', 'Build physical strength steadily'), tags: ['training'] })
    const surfaced = resurfaceForceMemories(second, 'I need focus for deep work', 5)
    expect(surfaced.map(item => item.memory.id)).toEqual(['a'])
    expect(surfaced[0].reason).toContain('matching tags')
    expect(resurfaceForceMemories(second, 'unrelated subject')).toEqual([])
    expect(resurfaceForceMemories(second, '')).toEqual([])
  })


  it('detects recurring themes only across separate dated memories', () => {
    const a = addForceMemory(emptyForceMemoryStore(), { ...memory('a', 'Focus protects deep work'), tags: ['focus'], updatedAt: '2026-12-01T10:00:00.000Z' }, '2026-12-01T10:00:00.000Z')
    const b = addForceMemory(a, { ...memory('b', 'Focus supports deliberate study'), tags: ['FOCUS'], updatedAt: '2026-12-03T10:00:00.000Z' }, '2026-12-03T10:00:00.000Z')
    const c = addForceMemory(b, { ...memory('c', 'Focus is a daily priority'), tags: ['focus'], updatedAt: '2026-12-05T10:00:00.000Z' }, '2026-12-05T10:00:00.000Z')
    const patterns = detectForceMemoryPatterns(c)
    expect(patterns[0]).toMatchObject({ tag: 'focus', count: 3, confidence: 'repeated' })
    expect(patterns[0].evidence).toContain('3 separate dates')
    const sameDay = { ...c, records: c.records.map(item => ({ ...item, updatedAt: '2026-12-05T12:00:00.000Z' })) }
    expect(detectForceMemoryPatterns(sameDay)).toEqual([])
  })

  it('expands a query through one hop of known memory relationships', () => {
    const first = addForceMemory(emptyForceMemoryStore(), memory('a', 'Discipline compounds through consistent study'))
    const second = addForceMemory(first, { ...memory('b', 'Consistent discipline protects deep work'), tags: ['focus'] })
    const third = addForceMemory(second, { ...memory('c', 'A separate focus routine'), tags: ['focus'] })
    expect(retrieveRelatedForceMemories(third, 'discipline').map(item => item.id)).toContain('b')
  })
})
