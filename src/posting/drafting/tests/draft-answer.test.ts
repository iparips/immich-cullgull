// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { DraftAnswer } from '../draft-answer'
import { UnusableAnswer } from '../models/unusable-answer'

describe('DraftAnswer', () => {
  describe('readAltText', () => {
    it('gives the text without the spaces around it', () => {
      expect(DraftAnswer.readAltText({ altText: ' A tram. ' })).toBe('A tram.')
    })

    it.each([null, {}, { altText: ' ' }, { altText: null }, { altText: 1 }])(
      'throws UnusableAnswer when the answer is %j',
      (answer) => {
        expect(() => DraftAnswer.readAltText(answer)).toThrow(UnusableAnswer)
      },
    )
  })

  describe('readCaption', () => {
    it('ends in an empty line and the hashtags', () => {
      const answer = { caption: 'Trams at night.', hashtags: ['tram', '#night'] }

      expect(DraftAnswer.readCaption(answer)).toBe('Trams at night.\n\n#tram #night')
    })

    it('is the caption alone when no hashtag is left', () => {
      expect(DraftAnswer.readCaption({ caption: 'Trams.', hashtags: ['2026'] })).toBe('Trams.')
    })

    it.each([null, { caption: 'Trams' }, { caption: 'Trams', hashtags: ['tram', 1] }])(
      'throws UnusableAnswer when the answer is %j',
      (answer) => {
        expect(() => DraftAnswer.readCaption(answer)).toThrow(UnusableAnswer)
      },
    )
  })
})
