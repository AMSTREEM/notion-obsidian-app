import { DEMO_WORKSPACE } from './seed'
import type { KnightfallWorkspace } from './model'

export const KNIGHTFALL_STORAGE_KEY = 'knightfall.workspace.v1'
const isBrowser = typeof window !== 'undefined'

export function createWorkspace(): KnightfallWorkspace {
  return structuredClone(DEMO_WORKSPACE)
}
export function loadWorkspace(): KnightfallWorkspace {
  if (!isBrowser) return createWorkspace()
  try {
    const raw = window.localStorage.getItem(KNIGHTFALL_STORAGE_KEY)
    if (!raw) return createWorkspace()
    const parsed = JSON.parse(raw) as KnightfallWorkspace
    if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.sectors) || !Array.isArray(parsed.tasks)) return createWorkspace()
    return parsed
  } catch {
    return createWorkspace()
  }
}
export function saveWorkspace(workspace: KnightfallWorkspace): void {
  if (!isBrowser) return
  window.localStorage.setItem(KNIGHTFALL_STORAGE_KEY, JSON.stringify(workspace))
  window.dispatchEvent(new Event('forma:local-change'))
}
export function createBlankWorkspace(): KnightfallWorkspace {
  const fresh = createWorkspace()
  return { ...fresh, goals: [], projects: [], tasks: [], habits: [], habitLogs: [], notes: [], journal: [], accounts: [], transactions: [] }
}

export function resetWorkspace(): KnightfallWorkspace {
  const fresh = createWorkspace()
  saveWorkspace(fresh)
  return fresh
}
export function exportWorkspace(workspace: KnightfallWorkspace): string {
  return JSON.stringify({ ...workspace, exportedAt: new Date().toISOString() }, null, 2)
}
