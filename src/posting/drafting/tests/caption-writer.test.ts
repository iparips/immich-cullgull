// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PostPhoto } from '../../groups/models/post-photo'
import { buildWriters } from '../../testUtils/a-drafting-side'
import { aFoundPhoto } from '../../testUtils/a-found-photo'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aPost } from '../../testUtils/a-post'
import { aSuggestion, aTextState } from '../../testUtils/a-suggestion'
import { DraftPlan } from '../models/draft-plan'

describe('CaptionWriter', () => {
  describe('write', () => {
    afterEach(() => vi.restoreAllMocks())

    const photos = ['a', 'b', 'past-the-limit'].map(
      (assetId) => new PostPhoto(aFoundPhoto({ assetId }), `Text of ${assetId}`),
    )
    const post = aPost({ title: 'Trams', caption: 'Typed by me', photos })
    const buildPlan = (lastSuggestion: string | null) => {
      const texts = [aTextState({ origin: 'typed', lastSuggestion })]
      const limits = aServerLimits({ maxCharacters: 400, maxPhotos: 2 })
      return new DraftPlan(post, photos.slice(0, 2), limits, aSuggestion({ texts }))
    }

    it('sends what is known of each sent photo, the trending tags and the limit', async () => {
      const { writers, mistral, readDescriptionFn } = buildWriters()
      readDescriptionFn.mockImplementation((id) =>
        Promise.resolve(id === 'b' ? 'Out of service' : null),
      )

      const caption = await writers.captions.write(buildPlan(null))

      const sent = [
        { altText: 'Text of a' },
        { description: 'Out of service', altText: 'Text of b' },
      ]
      expect(mistral.questions).toEqual([
        {
          schemaName: 'caption',
          facts: { title: 'Trams', photos: sent, trendingTags: ['night'], longestText: 400 },
          imageUrl: null,
        },
      ])
      expect(caption).toBe('Caption 1\n\n#tram')
    })

    it("sends Mistral's last caption, and not the one the user typed", async () => {
      const { writers, mistral } = buildWriters()

      await writers.captions.write(buildPlan('Trams go by.'))

      expect(mistral.questions[0].facts.lastText).toBe('Trams go by.')
      expect(JSON.stringify(mistral.questions)).not.toContain('Typed by me')
    })

    it('gives Mistral two minutes to answer', async () => {
      const timeout = vi.spyOn(AbortSignal, 'timeout')

      await buildWriters().writers.captions.write(buildPlan(null))

      expect(timeout.mock.calls).toEqual([[120_000]])
    })
  })
})
