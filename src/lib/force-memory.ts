export type ForceMemoryCategory =
  | 'principle'
  | 'ambition'
  | 'decision'
  | 'experience'
  | 'preference'
  | 'pattern'
  | 'knowledge'

export type ForceMemorySource = 'user_explicit' | 'conversation' | 'workspace_record'
export type ForceMemoryStatus = 'active' | 'superseded'

export type ForceMemoryRecord = {
  id: string
  content: string
  category: ForceMemoryCategory
  source: ForceMemorySource
  sourceRef?: string
  confidence: number
  importance: 1 | 2 | 3 | 4 | 5
  createdAt: string
  updatedAt: string
  status: ForceMemoryStatus
  tags: string[]
  relatedIds: string[]
  supersedesId?: string
}

export type ForceMemoryStore = {
  version: 1
  updatedAt: string
  records: ForceMemoryRecord[]
}

export const FORCE_MEMORY_STORAGE_KEY = 'forma.force.memory'

const categories = new Set<ForceMemoryCategory>([
  'principle', 'ambition', 'decision', 'experience', 'preference', 'pattern', 'knowledge',
])
const sources = new Set<ForceMemorySource>(['user_explicit', 'conversation', 'workspace_record'])

export function emptyForceMemoryStore(now = new Date().toISOString()): ForceMemoryStore {
  return { version: 1, updatedAt: now, records: [] }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function cleanStrings(value: unknown, max = 24): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((item): item is string => typeof item === 'string')
    .map(item => item.trim()).filter(Boolean))].slice(0, max)
}

export function parseForceMemoryStore(value: unknown): ForceMemoryStore {
  if (!isRecord(value) || !Array.isArray(value.records)) return emptyForceMemoryStore()
  const records = value.records.flatMap((raw): ForceMemoryRecord[] => {
    if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.content !== 'string' ||
        !raw.content.trim() || !categories.has(raw.category as ForceMemoryCategory) ||
        !sources.has(raw.source as ForceMemorySource)) return []
    const importance = Number(raw.importance)
    const confidence = Number(raw.confidence)
    const status: ForceMemoryStatus = raw.status === 'superseded' ? 'superseded' : 'active'
    return [{
      id: raw.id.slice(0, 120),
      content: raw.content.trim().slice(0, 2000),
      category: raw.category as ForceMemoryCategory,
      source: raw.source as ForceMemorySource,
      ...(typeof raw.sourceRef === 'string' ? { sourceRef: raw.sourceRef.slice(0, 500) } : {}),
      confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0.5,
      importance: (Number.isFinite(importance) ? Math.max(1, Math.min(5, Math.round(importance))) : 3) as ForceMemoryRecord['importance'],
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date(0).toISOString(),
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date(0).toISOString(),
      status,
      tags: cleanStrings(raw.tags),
      relatedIds: cleanStrings(raw.relatedIds),
      ...(typeof raw.supersedesId === 'string' ? { supersedesId: raw.supersedesId.slice(0, 120) } : {}),
    }]
  })
  return {
    version: 1,
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date(0).toISOString(),
    records,
  }
}

export function addForceMemory(
  store: ForceMemoryStore,
  record: ForceMemoryRecord,
  now = new Date().toISOString(),
): ForceMemoryStore {
  const contentKey = record.content.trim().toLocaleLowerCase()
  const duplicate = store.records.find(item =>
    item.status === 'active' &&
    item.category === record.category &&
    item.content.trim().toLocaleLowerCase() === contentKey
  )
  if (duplicate) {
    return {
      ...store,
      updatedAt: now,
      records: store.records.map(item => item.id === duplicate.id
        ? { ...item, confidence: Math.max(item.confidence, record.confidence),
            importance: Math.max(item.importance, record.importance) as ForceMemoryRecord['importance'],
            tags: [...new Set([...item.tags, ...record.tags])].slice(0, 24),
            sourceRef: record.sourceRef || item.sourceRef, updatedAt: now }
        : item),
    }
  }
  return { version: 1, updatedAt: now, records: [{ ...record, updatedAt: now }, ...store.records] }
}

export function correctForceMemory(
  store: ForceMemoryStore,
  id: string,
  correction: ForceMemoryRecord,
  now = new Date().toISOString(),
): ForceMemoryStore {
  const previous = store.records.find(item => item.id === id && item.status === 'active')
  if (!previous) return store
  const replacement: ForceMemoryRecord = {
    ...correction,
    source: 'user_explicit',
    confidence: 1,
    createdAt: correction.createdAt || now,
    updatedAt: now,
    status: 'active',
    supersedesId: previous.id,
  }
  return {
    version: 1,
    updatedAt: now,
    records: [replacement, ...store.records.map(item =>
      item.id === id ? { ...item, status: 'superseded' as const, updatedAt: now } : item
    )],
  }
}

export function deleteForceMemory(store: ForceMemoryStore, id: string, now = new Date().toISOString()): ForceMemoryStore {
  const records = store.records.filter(item => item.id !== id)
  return records.length === store.records.length ? store : { version: 1, updatedAt: now, records }
}

export function searchForceMemory(store: ForceMemoryStore, query: string, limit = 12): ForceMemoryRecord[] {
  const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return store.records.filter(item => item.status === 'active')
    .map(item => {
      const haystack = [item.content, item.category, ...item.tags].join(' ').toLocaleLowerCase()
      const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0)
      return { item, score }
    })
    .filter(entry => terms.length === 0 || entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.importance - a.item.importance || b.item.updatedAt.localeCompare(a.item.updatedAt))
    .slice(0, Math.max(0, limit))
    .map(entry => entry.item)
}

const stopWords = new Set(['about','after','again','also','been','being','could','from','have','into','just','more','most','only','other','over','same','some','such','than','that','their','them','then','there','these','they','this','those','through','under','very','what','when','where','which','while','with','would','your','you','will','want'])
function memoryTerms(value: string): Set<string> {
  return new Set(value.toLocaleLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]{3,}/gu)?.filter(term => !stopWords.has(term)) ?? [])
}
export function findRelatedForceMemories(store: ForceMemoryStore, memoryId: string, limit = 8): ForceMemoryRecord[] {
  const source = store.records.find(item => item.id === memoryId && item.status === 'active')
  if (!source) return []
  const sourceTerms = memoryTerms(source.content)
  const sourceTags = new Set(source.tags.map(tag => tag.toLocaleLowerCase()))
  return store.records.filter(item => item.status === 'active' && item.id !== source.id)
    .map(item => {
      const sharedTerms = [...sourceTerms].filter(term => memoryTerms(item.content).has(term))
      const sharedTags = item.tags.filter(tag => sourceTags.has(tag.toLocaleLowerCase()))
      const explicit = source.relatedIds.includes(item.id) || item.relatedIds.includes(source.id)
      return { item, score: sharedTags.length * 3 + sharedTerms.length + (explicit ? 5 : 0) }
    }).filter(result => result.score > 0)
    .sort((a,b) => b.score-a.score || b.item.importance-a.item.importance || b.item.updatedAt.localeCompare(a.item.updatedAt))
    .slice(0, Math.max(0,limit)).map(result => result.item)
}
export function retrieveRelatedForceMemories(store: ForceMemoryStore, query: string, limit = 12): ForceMemoryRecord[] {
  const direct = searchForceMemory(store, query, limit)
  const selected = new Map(direct.map(item => [item.id,item]))
  for (const item of direct) {
    for (const related of findRelatedForceMemories(store,item.id,3)) {
      if (selected.size >= limit) break
      selected.set(related.id,related)
    }
    if (selected.size >= limit) break
  }
  return [...selected.values()].slice(0,Math.max(0,limit))
}


export type ResurfacedForceMemory = { memory: ForceMemoryRecord; reason: string; relevance: number }

/** Bring forward only active memories that match the user's present context.
 * Scores are explainable: explicit tags weigh more than shared language.
 * No behavioural inference or silent mutation is performed.
 */
export function resurfaceForceMemories(store: ForceMemoryStore, context: string, limit = 5): ResurfacedForceMemory[] {
  const terms = [...memoryTerms(context)]
  if (!terms.length) return []
  return store.records.filter(item => item.status === 'active').map(memory => {
    const contentTerms = memoryTerms(memory.content)
    const tagTerms = new Set(memory.tags.flatMap(tag => [...memoryTerms(tag)]))
    const matchedTags = terms.filter(term => tagTerms.has(term))
    const matchedTerms = terms.filter(term => contentTerms.has(term))
    const relevance = matchedTags.length * 4 + matchedTerms.length
    const reasons = [
      ...(matchedTags.length ? ['matching tags: ' + matchedTags.join(', ')] : []),
      ...(matchedTerms.length ? ['shared ideas: ' + matchedTerms.join(', ')] : []),
    ]
    return { memory, reason: reasons.join(' · '), relevance }
  }).filter(item => item.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance || b.memory.importance - a.memory.importance || b.memory.updatedAt.localeCompare(a.memory.updatedAt))
    .slice(0, Math.max(0, limit))
}


export type ForceMemoryPattern = {
  tag: string
  count: number
  firstSeen: string
  lastSeen: string
  memoryIds: string[]
  confidence: 'emerging' | 'repeated'
  evidence: string
}

/** Reports recurring tags only when they appear in distinct dated records.
 * This is evidence of a recurring recorded theme, not proof of behaviour.
 */
export function detectForceMemoryPatterns(store: ForceMemoryStore, limit = 5): ForceMemoryPattern[] {
  const active = store.records.filter(item => item.status === 'active')
  const byTag = new Map<string, ForceMemoryRecord[]>()
  for (const item of active) {
    const day = item.updatedAt.slice(0, 10)
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(day)) continue
    for (const tag of item.tags) {
      const key = tag.trim().toLocaleLowerCase()
      if (!key) continue
      const list = byTag.get(key) ?? []
      if (!list.some(existing => existing.id === item.id)) list.push(item)
      byTag.set(key, list)
    }
  }
  return [...byTag.entries()].flatMap(([tag, records]) => {
    const days = [...new Set(records.map(item => item.updatedAt.slice(0, 10)))].sort()
    if (records.length < 2 || days.length < 2) return []
    return [{
      tag,
      count: records.length,
      firstSeen: days[0],
      lastSeen: days[days.length - 1],
      memoryIds: records.map(item => item.id),
      confidence: records.length >= 3 && days.length >= 3 ? 'repeated' as const : 'emerging' as const,
      evidence: `Recorded in ${records.length} active memories across ${days.length} separate dates`,
    }]
  }).sort((a,b) => b.count-a.count || b.lastSeen.localeCompare(a.lastSeen)).slice(0, Math.max(0, limit))
}
