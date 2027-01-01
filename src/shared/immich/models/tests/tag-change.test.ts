import { describe, expect, it } from 'vitest'
import { TagChange } from '../tag-change'

describe('TagChange', () => {
  describe('merge', () => {
    it('lists a photo once when two changes changed it', () => {
      const merged = TagChange.merge([new TagChange(['a', 'b'], []), new TagChange(['b', 'c'], [])])

      expect(merged).toEqual({ changedIds: ['a', 'b', 'c'], refusals: [] })
    })

    it('lists a photo once, with the first reason, when two changes refused it', () => {
      const merged = TagChange.merge([
        new TagChange([], [{ photoId: 'a', reason: 'no_permission' }]),
        new TagChange([], [{ photoId: 'a', reason: 'unknown' }]),
      ])

      expect(merged).toEqual({
        changedIds: [],
        refusals: [{ photoId: 'a', reason: 'no_permission' }],
      })
    })

    it('is empty when there is no change', () => {
      expect(TagChange.merge([])).toEqual({ changedIds: [], refusals: [] })
    })
  })
})
