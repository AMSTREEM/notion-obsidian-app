import { describe, expect, it } from 'vitest'
import { normalizeDensityMode } from './adaptive-interface'

describe('normalizeDensityMode', () => {
  it.each(['auto', 'comfortable', 'compact'] as const)('preserves the %s preference', value => {
    expect(normalizeDensityMode(value)).toBe(value)
  })

  it.each([null, undefined, '', 'spacious', 3, {}])('falls back safely for invalid stored values (%s)', value => {
    expect(normalizeDensityMode(value)).toBe('auto')
  })
})
