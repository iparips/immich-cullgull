import { describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { CullShortcuts } from '../cull-shortcuts'
import { Shortcut } from '../../../../../shared/keyboard'

describe('CullShortcuts, with a photo picked, one culled and one unmarked', () => {
  const press = (key: string) => {
    const session = aCullSession({ state: aCullState({ pickedIds: ['a'], culledIds: ['b'] }) })
    const labels = { cull: 'Cull', takeOff: 'Take the mark off' }
    Shortcut.findAction(CullShortcuts.build(session, ['a', 'b', 'c'], labels), key)?.()
    return session
  }

  it('culls them all in one step with X', () => {
    expect(vi.mocked(press('x').cull).mock.calls).toEqual([[['a', 'b', 'c']]])
  })

  it('takes the pick off the first and the cull off the second with U', () => {
    expect(vi.mocked(press('u').toggleMark).mock.calls).toEqual([
      ['a', 'picked'],
      ['b', 'culled'],
    ])
  })
})
