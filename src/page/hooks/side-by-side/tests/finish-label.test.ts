import { describe, expect, it } from 'vitest'
import { GroupRest } from '../../../../culling'
import { FinishLabel } from '../finish-label'

describe('FinishLabel', () => {
  describe('describe', () => {
    it.each([
      ['Delete the rest (3, 1 culled)', new GroupRest(['a', 'b', 'c'], ['a'], ['p'], [])],
      ['Archive 1, delete the rest (2)', new GroupRest(['a', 'b'], [], ['p'], ['t'])],
      ['Delete the 2 culled', new GroupRest(['a', 'b', 'c'], ['a', 'b'], [], [])],
      ['Archive the 1 marked', new GroupRest(['a'], [], [], ['t'])],
      ['Archive 1 and delete 2 marked', new GroupRest(['a', 'b'], ['a', 'b'], [], ['t'])],
      ['Delete the rest', new GroupRest(['a'], [], [], [])],
    ])('reads "%s" for its row of marks', (expected, rest) => {
      expect(FinishLabel.describe(rest)).toBe(expected)
    })

    it('reads "Archive the 1 marked" when every photo but the picks is marked to archive', () => {
      expect(FinishLabel.describe(new GroupRest([], [], ['p'], ['t']))).toBe('Archive the 1 marked')
    })

    it('reads "Delete the rest (0)" when every photo is picked', () => {
      expect(FinishLabel.describe(new GroupRest([], [], ['p'], []))).toBe('Delete the rest (0)')
    })
  })
})
