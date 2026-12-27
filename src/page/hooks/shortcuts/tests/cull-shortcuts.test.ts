import { describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { CullShortcuts } from '../cull-shortcuts'

describe('CullShortcuts, with the second of three photos culled', () => {
  it.each([
    ['culls the others with X', 'x', ['a', 'c']],
    ['takes the cull off that one alone with U', 'u', ['b']],
  ])('%s', (_, key, ids) => {
    const session = aCullSession({ state: aCullState({ culledIds: ['b'] }) })

    CullShortcuts.build(session, ['a', 'b', 'c'])[key]()

    expect(vi.mocked(session.toggleMark).mock.calls).toEqual(ids.map((id) => [id, 'culled']))
  })
})
