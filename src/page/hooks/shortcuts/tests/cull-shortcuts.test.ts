import { describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { CullShortcuts } from '../cull-shortcuts'
import { Shortcut } from '../shortcut'

describe('CullShortcuts, with the second of three photos culled', () => {
  const press = (key: string) => {
    const session = aCullSession({ state: aCullState({ culledIds: ['b'] }) })
    const labels = { cull: 'Cull', takeOff: 'Take the cull off' }
    Shortcut.findAction(CullShortcuts.build(session, ['a', 'b', 'c'], labels), key)?.()
    return session
  }

  it('culls them all in one step with X', () => {
    expect(vi.mocked(press('x').cull).mock.calls).toEqual([[['a', 'b', 'c']]])
  })

  it('takes the cull off that one alone with U', () => {
    expect(vi.mocked(press('u').toggleMark).mock.calls).toEqual([['b', 'culled']])
  })
})
