// @vitest-environment node
import { describe, expect, it } from 'vitest'
import type { Post } from '../../groups/models/post'
import type { Suggestion } from '../../suggestions/models/suggestion'
import { SuggestionRun } from '../../suggestions/models/suggestion-run'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aPost, aPostPhoto } from '../../testUtils/a-post'
import { aSuggestion, aTextState } from '../../testUtils/a-suggestion'
import { DraftPlan } from '../models/draft-plan'

const PHOTOS = ['a', 'b'].map((assetId) => aPostPhoto(assetId))

const buildPlan = (suggestion: Suggestion | null, photos = PHOTOS, fields: Partial<Post> = {}) =>
  new DraftPlan(aPost({ photos, ...fields }), photos, aServerLimits(), suggestion)

describe('DraftPlan', () => {
  describe('getTitle', () => {
    it.each([
      ['Night trams', 'Night trams'],
      [null, 'trams'],
    ])('when the title is %j, gives %j', (title, expected) => {
      expect(buildPlan(null, PHOTOS, { title }).getTitle()).toBe(expected)
    })
  })

  describe('isAwaiting and findAwaitedPhoto', () => {
    const run = new SuggestionRun(12, 2)
    const texts = [
      aTextState({ key: 'b', isAwaited: true }),
      aTextState({ key: 'past-the-limit', isAwaited: true }),
    ]
    const writing = aSuggestion({ runId: 2, state: 'writing', texts })

    it('waits for the text of a sent photo, asked for by the last run', () => {
      const plan = buildPlan(writing)

      expect(plan.isAwaiting(run, 'b')).toBe(true)
      expect(plan.findAwaitedPhoto(run)).toBe(PHOTOS[1])
    })

    it.each([
      ['the run is an earlier one', writing, new SuggestionRun(12, 1)],
      ['the post is no longer being written', aSuggestion({ runId: 2, texts }), run],
    ])('waits for nothing when %s', (_, suggestion, askingRun) => {
      const plan = buildPlan(suggestion)

      expect(plan.isAwaiting(askingRun, 'b')).toBe(false)
      expect(plan.findAwaitedPhoto(askingRun)).toBeNull()
    })

    it('does not wait for the text of a photo past the limit', () => {
      expect(buildPlan(writing).isAwaiting(run, 'past-the-limit')).toBe(false)
    })
  })

  describe('which texts may be written', () => {
    const photos = ['new', 'untouched', 'suggested', 'reviewed', 'typed'].map((assetId) =>
      aPostPhoto(assetId),
    )
    const texts = (['untouched', 'suggested', 'reviewed', 'typed'] as const).map((origin) =>
      aTextState({ key: origin, origin }),
    )
    const typedCaption = aTextState({ origin: 'typed' })
    const plan = buildPlan(aSuggestion({ texts: [...texts, typedCaption] }), photos)

    it('lists as untouched those with no row and those nobody wrote', () => {
      expect(plan.listUntouched()).toEqual(['new', 'untouched'])
    })

    it('lists the caption as untouched when nobody wrote it', () => {
      expect(buildPlan(null).listUntouched()).toEqual([null, 'a', 'b'])
    })

    it('lists as unseen the photos with no row', () => {
      expect(plan.listUnseen()).toEqual(['new'])
    })

    it('lists as replaceable the caption, and each alt text that is not typed', () => {
      expect(plan.listReplaceable()).toEqual([null, 'new', 'untouched', 'suggested', 'reviewed'])
    })
  })

  describe('findLastSuggestion', () => {
    it.each([
      ['typed over since', 'A tram', 'A tram'],
      ['never written by Mistral', null, null],
    ])('when the text was %s, gives %j', (_, lastSuggestion, expected) => {
      const texts = [aTextState({ key: 'a', origin: 'typed', lastSuggestion })]

      expect(buildPlan(aSuggestion({ texts })).findLastSuggestion('a')).toBe(expected)
    })
  })

  describe('hasFailed', () => {
    it.each([
      ['a', true],
      ['gone', false],
    ])('when it failed with the text of %s awaited, gives %s', (key, expected) => {
      const texts = [aTextState({ key, isAwaited: true })]

      expect(buildPlan(aSuggestion({ state: 'failed', texts })).hasFailed()).toBe(expected)
    })
  })
})
