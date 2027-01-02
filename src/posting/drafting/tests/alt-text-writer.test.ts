// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DraftPlan } from '../models/draft-plan'
import { buildWriters } from '../../testUtils/a-drafting-side'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aPost, aPostPhoto } from '../../testUtils/a-post'
import { aSuggestion, aTextState } from '../../testUtils/a-suggestion'

describe('AltTextWriter', () => {
  describe('write', () => {
    afterEach(() => vi.restoreAllMocks())

    const photo = aPostPhoto('a')
    const limits = aServerLimits({ maxAltCharacters: 300, maxPhotoBytes: 9000 })
    const buildPlan = (lastSuggestion: string | null) => {
      const suggestion = aSuggestion({ texts: [aTextState({ key: 'a', lastSuggestion })] })
      return new DraftPlan(aPost({ title: 'Trams', photos: [photo] }), [photo], limits, suggestion)
    }

    it('sends the prepared picture with the title, the description and the limit', async () => {
      const { writers, mistral, readDescriptionFn, prepareFn } = buildWriters()
      readDescriptionFn.mockResolvedValue('Out of service')

      const altText = await writers.altTexts.write(buildPlan(null), photo)

      expect(readDescriptionFn).toHaveBeenCalledWith('a')
      expect(prepareFn).toHaveBeenCalledWith(photo.found, 9000)
      expect(mistral.questions).toEqual([
        {
          schemaName: 'alt_text',
          facts: { title: 'Trams', description: 'Out of service', longestText: 300 },
          imageUrl: `data:image/jpeg;base64,${Buffer.from('a picture').toString('base64')}`,
        },
      ])
      expect(altText).toBe('Alt text 1')
    })

    it('sends no description when the photo has none, and the text Mistral wrote before', async () => {
      const { writers, mistral } = buildWriters()

      await writers.altTexts.write(buildPlan('A tram'), photo)

      expect(mistral.questions.map(({ facts }) => facts)).toEqual([
        { title: 'Trams', longestText: 300, lastText: 'A tram' },
      ])
    })

    it('gives Mistral two minutes to answer', async () => {
      const timeout = vi.spyOn(AbortSignal, 'timeout')

      await buildWriters().writers.altTexts.write(buildPlan(null), photo)

      expect(timeout.mock.calls).toEqual([[120_000]])
    })
  })
})
