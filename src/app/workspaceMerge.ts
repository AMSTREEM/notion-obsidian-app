export function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, index) => same(value, b[index]))
  }
  const isRecord = (value: unknown): value is Record<string, unknown> =>
    value !== null && typeof value === 'object'
  if (isRecord(a) && isRecord(b)) {
    const aKeys = Object.keys(a), bKeys = Object.keys(b)
    return aKeys.length === bKeys.length &&
      aKeys.every(key => Object.prototype.hasOwnProperty.call(b, key) && same(a[key], b[key]))
  }
  return false
}
export function mergeThreeWay(base: unknown, local: unknown, remote: unknown, path = 'workspace'): { value: unknown; conflicts: string[] } {
  const missing = Symbol('missing')
  const merge = (b: any, l: any, r: any, p: string): { value: any; conflicts: string[] } => {
    if (same(l, r)) return { value: l, conflicts: [] }
    if (same(l, b)) return { value: r, conflicts: [] }
    if (same(r, b)) return { value: l, conflicts: [] }
    const isObject = (v: any) => v !== null && typeof v === 'object' && !Array.isArray(v)
    if (isObject(l) && isObject(r) && (isObject(b) || b === missing)) {
      const out: Record<string, unknown> = {}
      const conflicts: string[] = []
      const keys = new Set([...Object.keys(b === missing ? {} : b), ...Object.keys(l), ...Object.keys(r)])
      for (const key of keys) {
        const bv = b !== missing && Object.prototype.hasOwnProperty.call(b, key) ? b[key] : missing
        const lv = Object.prototype.hasOwnProperty.call(l, key) ? l[key] : missing
        const rv = Object.prototype.hasOwnProperty.call(r, key) ? r[key] : missing
        const result = merge(bv, lv, rv, `${p}.${key}`)
        if (result.value !== missing) out[key] = result.value
        conflicts.push(...result.conflicts)
      }
      return { value: out, conflicts }
    }
    const isEntityArray = (v: any) => Array.isArray(v) && v.every(item => isObject(item) && typeof item.id === 'string')
    if (isEntityArray(l) && isEntityArray(r) && (b === missing || isEntityArray(b))) {
      const bm = new Map((b === missing ? [] : b).map((item: any) => [item.id, item]))
      const lm = new Map(l.map((item: any) => [item.id, item]))
      const rm = new Map(r.map((item: any) => [item.id, item]))
      const ids = new Set([...bm.keys(), ...lm.keys(), ...rm.keys()])
      const out: any[] = []; const conflicts: string[] = []
      for (const id of ids) {
        const result = merge(bm.has(id) ? bm.get(id) : missing, lm.has(id) ? lm.get(id) : missing, rm.has(id) ? rm.get(id) : missing, `${p}[${id}]`)
        if (result.value !== missing) out.push(result.value)
        conflicts.push(...result.conflicts)
      }
      return { value: out, conflicts }
    }
    return { value: l, conflicts: [p] }
  }
  const result = merge(base === undefined ? missing : base, local === undefined ? missing : local, remote === undefined ? missing : remote, path)
  return { value: result.value === missing ? {} : result.value, conflicts: result.conflicts }
}
