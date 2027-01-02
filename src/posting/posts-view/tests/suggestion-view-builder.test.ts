// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aSuggestion, aTextState } from '../../testUtils/a-suggestion'
import { SuggestionViewBuilder } from '../suggestion-view-builder'

const SENT_IDS = ['a', 'b']

describe('SuggestionViewBuilder', () => {
  describe('build', () => {
    it.each([null, aSuggestion({ isNew: true })])(
      'gives null when the post is new',
      (suggestion) => {
        expect(SuggestionViewBuilder.build(SENT_IDS, suggestion)).toBeNull()
      },
    )

    it('counts every awaited text, and names those that will be sent', () => {
      const texts = [
        aTextState({ key: null, isAwaited: true }),
        aTextState({ key: 'a', isAwaited: true }),
        aTextState({ key: 'b' }),
        aTextState({ key: 'gone', isAwaited: true }),
        aTextState({ key: 'past-the-limit', isAwaited: true }),
      ]

      const view = SuggestionViewBuilder.build(SENT_IDS, aSuggestion({ state: 'writing', texts }))

      expect(view).toEqual({
        state: 'writing',
        failure: null,
        awaitedCount: 4,
        awaitedKeys: [null, 'a'],
        isCaptionSuggested: false,
        isToReview: false,
        hasWritten: false,
        canUndo: false,
      })
    })

    it.each([
      ['a', { state: 'failed', failure: 'No answer.' }],
      ['gone', { state: 'idle', failure: null }],
    ])('when it failed with the text of %s awaited, gives %j', (key, expected) => {
      const texts = [aTextState({ key, isAwaited: true })]
      const suggestion = aSuggestion({ state: 'failed', failure: 'No answer.', texts })

      expect(SuggestionViewBuilder.build(SENT_IDS, suggestion)).toMatchObject(expected)
    })

    it('can be undone when one text can go back', () => {
      const texts = [aTextState(), aTextState({ key: 'a', canUndo: true })]

      expect(SuggestionViewBuilder.build(SENT_IDS, aSuggestion({ texts }))?.canUndo).toBe(true)
    })

    it('says that the caption is suggested', () => {
      const texts = [aTextState({ origin: 'suggested' })]

      const view = SuggestionViewBuilder.build(SENT_IDS, aSuggestion({ texts }))

      expect(view?.isCaptionSuggested).toBe(true)
    })
  })

  describe('isSuggested', () => {
    it.each([
      ['suggested', true],
      ['reviewed', false],
      ['typed', false],
    ] as const)('when a text is %s, gives %s', (origin, expected) => {
      const suggestion = aSuggestion({ texts: [aTextState({ key: 'a', origin })] })

      expect(SuggestionViewBuilder.isSuggested(suggestion, 'a')).toBe(expected)
    })
  })
})
