// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { PhotoAnswers } from '../photo-answers'

describe('PhotoAnswers', () => {
  describe('when Immich answers in every way', () => {
    const answers = new PhotoAnswers(
      [
        { id: 'a', success: true },
        { id: 'b', success: false, error: 'not_found' },
        { id: 'c', success: false, error: 'no_permission' },
        { id: 'd', success: false, error: 'no_permission' },
        { id: 'e', success: false },
      ],
      'not_found',
    )

    it('gives the successes as changed', () => {
      expect(answers.getChangedIds()).toEqual(['a'])
    })

    it('gives those with the unchanged error as unchanged', () => {
      expect(answers.getUnchangedIds()).toEqual(['b'])
    })

    it('counts the rest by reason, with null for one that gives none', () => {
      expect(answers.countRefusals()).toEqual([
        { reason: 'no_permission', count: 2 },
        { reason: null, count: 1 },
      ])
    })
  })

  it('counts a duplicate as a refusal when another error means unchanged', () => {
    const answers = new PhotoAnswers([{ id: 'a', success: false, error: 'duplicate' }], 'not_found')

    expect(answers.countRefusals()).toEqual([{ reason: 'duplicate', count: 1 }])
  })
})
