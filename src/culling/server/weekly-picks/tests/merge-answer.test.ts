// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MergeAnswer } from '../merge-answer'

const aRepeat = (fields: object = {}) => ({
  numbers: [1, 3],
  name: 'Example Book',
  points: ['A made-up novel.'],
  ...fields,
})

describe('MergeAnswer', () => {
  describe('check', () => {
    it('returns the repeats of a sound answer, each text a single line', () => {
      const answer = {
        repeats: [aRepeat({ name: 'Example\nBook ', points: [' A made-up  novel.', ' '] })],
      }

      expect(MergeAnswer.check(answer, 3)).toEqual([
        { numbers: [1, 3], name: 'Example Book', points: ['A made-up novel.'] },
      ])
    })

    it('returns an empty list when nothing repeats', () => {
      expect(MergeAnswer.check({ repeats: [] }, 3)).toEqual([])
    })

    it.each([
      ['the answer is null', null],
      ['repeats is not a list', { repeats: 'none' }],
      ['an item is null', { repeats: [null] }],
      ['a name is empty', { repeats: [aRepeat({ name: ' ' })] }],
      ['there are no points', { repeats: [aRepeat({ points: [' '] })] }],
      ['a point is not a string', { repeats: [aRepeat({ points: [1] })] }],
      ['the numbers are not a list', { repeats: [aRepeat({ numbers: 1 })] }],
      ['an item has one number', { repeats: [aRepeat({ numbers: [1] })] }],
      ['a number is not whole', { repeats: [aRepeat({ numbers: [1, 1.5] })] }],
      ['a number is 0', { repeats: [aRepeat({ numbers: [0, 1] })] }],
      ['a number is above the count', { repeats: [aRepeat({ numbers: [1, 5] })] }],
      ['a number appears twice in one item', { repeats: [aRepeat({ numbers: [1, 1] })] }],
      ['a number appears in two items', { repeats: [aRepeat(), aRepeat({ numbers: [3, 4] })] }],
    ])('returns null when %s', (_, answer) => {
      expect(MergeAnswer.check(answer, 4)).toBeNull()
    })
  })
})
