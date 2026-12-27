import { describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { CullShortcuts } from '../cull-shortcuts'
import { Shortcut } from '../shortcut'

describe('CullShortcuts, with the second of three photos culled', () => {
  it.each([
    ['culls the others with X', 'x', ['a', 'c']],
    ['takes the cull off that one alone with U', 'u', ['b']],
  ])('%s', (_, key, ids) => {
    const session = aCullSession({ state: aCullState({ culledIds: ['b'] }) })

    const labels = { cull: 'Cull', takeOff: 'Take the cull off' }
    const shortcuts = CullShortcuts.build(session, ['a', 'b', 'c'], labels)

    Shortcut.findAction(shortcuts, key)?.()

    expect(vi.mocked(session.toggleMark).mock.calls).toEqual(ids.map((id) => [id, 'culled']))
  })
})
