export type DensityMode = 'auto' | 'comfortable' | 'compact'

export function normalizeDensityMode(value: unknown): DensityMode {
  return value === 'comfortable' || value === 'compact' || value === 'auto' ? value : 'auto'
}
