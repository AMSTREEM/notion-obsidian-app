import { describe, expect, it } from 'vitest'
import { mergeThreeWay, same } from './workspaceMerge'

describe('FORMA workspace three-way merge', () => {
  it('keeps independent edits to different fields', () => {
    const base = { title: 'Plan', status: 'Open' }
    const local = { title: 'New plan', status: 'Open' }
    const remote = { title: 'Plan', status: 'Done' }
    expect(mergeThreeWay(base, local, remote)).toEqual({
      value: { title: 'New plan', status: 'Done' }, conflicts: []
    })
  })

  it('keeps independent additions to entity arrays', () => {
    const base = [{ id: 'a', title: 'Existing' }]
    const local = [...base, { id: 'b', title: 'Local addition' }]
    const remote = [...base, { id: 'c', title: 'Remote addition' }]
    expect(mergeThreeWay(base, local, remote)).toEqual({
      value: [
        { id: 'a', title: 'Existing' },
        { id: 'b', title: 'Local addition' },
        { id: 'c', title: 'Remote addition' }
      ], conflicts: []
    })
  })

  it('merges independent edits to the same entity', () => {
    const base = [{ id: 'a', title: 'Plan', status: 'Open' }]
    const local = [{ id: 'a', title: 'Better plan', status: 'Open' }]
    const remote = [{ id: 'a', title: 'Plan', status: 'Done' }]
    expect(mergeThreeWay(base, local, remote)).toEqual({
      value: [{ id: 'a', title: 'Better plan', status: 'Done' }], conflicts: []
    })
  })

  it('reports edits to the same field as a conflict', () => {
    const result = mergeThreeWay({ title: 'Plan' }, { title: 'Local' }, { title: 'Remote' })
    expect(result.value).toEqual({ title: 'Local' })
    expect(result.conflicts).toEqual(['workspace.title'])
  })

  it('reports delete-versus-edit as a conflict instead of silently discarding work', () => {
    const base = [{ id: 'a', title: 'Original' }]
    const local: Array<{id:string;title:string}> = []
    const remote = [{ id: 'a', title: 'Edited remotely' }]
    const result = mergeThreeWay(base, local, remote)
    expect(result.conflicts).toEqual(['workspace[a]'])
  })

  it('preserves a deletion when the other side did not change the entity', () => {
    const base = [{ id: 'a', title: 'Remove me' }, { id: 'b', title: 'Keep me' }]
    const local = [{ id: 'b', title: 'Keep me' }]
    const remote = base
    expect(mergeThreeWay(base, local, remote)).toEqual({
      value: [{ id: 'b', title: 'Keep me' }], conflicts: []
    })
  })

  it('merges nested objects and arrays of workspace records', () => {
    const base = { pages: [{ id: 'p1', title: 'Page', archived: false }], profile: { name: 'A' } }
    const local = { pages: [{ id: 'p1', title: 'Local title', archived: false }], profile: { name: 'A' } }
    const remote = { pages: [{ id: 'p1', title: 'Page', archived: true }], profile: { name: 'A' } }
    expect(mergeThreeWay(base, local, remote)).toEqual({
      value: { pages: [{ id: 'p1', title: 'Local title', archived: true }], profile: { name: 'A' } },
      conflicts: []
    })
  })
  it('treats object key ordering as equal when comparing cloud JSON', () => {
    expect(same({ title: 'Page', meta: { a: 1, b: 2 } }, { meta: { b: 2, a: 1 }, title: 'Page' })).toBe(true)
  })

})
