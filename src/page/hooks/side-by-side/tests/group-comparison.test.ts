import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import type { CullSession } from '../../../session/cull-session'
import { GroupComparison } from '../group-comparison'

describe('GroupComparison', () => {
  const groups = [aGroup({ photoIds: ['a', 'b'] }), aGroup({ photoIds: ['c', 'd'] })]
  const onOpenNext = vi.fn()
  const compare = (currentIndex: number, fields: Partial<CullSession> = {}) => {
    const session = aCullSession({ state: aCullState({ groups, currentIndex }), ...fields })
    const comparison = new GroupComparison(session, groups[currentIndex], onOpenNext)
    return { session, comparison }
  }

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('openNext', () => {
    it.each([
      ["passes on the next group's ID, then moves on", 0, [['c-d']]],
      ['passes nothing on after the last group, and moves on', 1, []],
    ])('%s', (_, currentIndex, calls) => {
      const { session, comparison } = compare(currentIndex)

      comparison.openNext()

      expect(onOpenNext.mock.calls).toEqual(calls)
      expect(session.moveOn).toHaveBeenCalledExactlyOnceWith(groups[currentIndex].id)
    })

    it('does nothing while photos move', () => {
      const { session, comparison } = compare(0, { isMoving: true })

      comparison.openNext()

      expect(onOpenNext).not.toHaveBeenCalled()
      expect(session.moveOn).not.toHaveBeenCalled()
    })
  })

  it('moves on, and passes nothing on, when left', () => {
    const { session, comparison } = compare(0)

    comparison.leave()

    expect(session.moveOn).toHaveBeenCalledExactlyOnceWith('a-b')
    expect(onOpenNext).not.toHaveBeenCalled()
  })
})
