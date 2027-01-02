// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  aDatabaseWithGroup,
  aDraftingSide,
  type DraftingSide,
} from '../../testUtils/a-drafting-side'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'

const listSchemas = ({ mistral }: DraftingSide) =>
  mistral.questions.map(({ schemaName }) => schemaName)

const buildGroup = (assetId: string) =>
  aFoundGroup({ tagName: `cullgull/2026-12/${assetId}`, photos: [aFoundPhoto({ assetId })] })

describe('DraftRunner', () => {
  describe('run', () => {
    it('writes each alt text, then the caption from them', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a', 'b', 'c', 'd'))

      await side.drafter.draftMade(1)

      const alt = 'alt_text'
      expect(listSchemas(side)).toEqual([alt, alt, alt, alt, 'caption'])
      expect(side.mistral.questions[4].facts.photos).toEqual([
        { altText: 'Alt text 1' },
        { altText: 'Alt text 2' },
        { altText: 'Alt text 3' },
        { altText: 'Alt text 4' },
      ])
      expect(side.suggestions.find(1)?.state).toBe('idle')
      expect(side.logger.info.mock.calls).toEqual([['Text written: post 1']])
    })

    it('keeps the first text and asks no more when the second photo is refused', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a', 'b'))
      side.mistral.statuses.set(2, 400)

      await side.drafter.draftMade(1)

      expect(side.mistral.questions).toHaveLength(2)
      expect(side.readTexts()).toEqual(['', 'Alt text 1', ''])
      expect(side.suggestions.find(1)).toMatchObject({
        state: 'failed',
        failure: 'Mistral answered 400: No.',
      })
    })

    it('saves the general message, and logs the name alone, on an error nobody expected', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a'))
      side.prepareFn.mockRejectedValue(new TypeError('Secret words'))

      await side.drafter.draftMade(1)

      expect(side.suggestions.find(1)?.failure).toBe(
        'Something went wrong. The server log names the error.',
      )
      expect(side.logger.warn.mock.calls).toEqual([
        ['Text not written: post 1, TypeError, status none'],
      ])
    })

    it('resolves all the same when the failure cannot be saved', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a'))
      side.mistral.statuses.set(1, 400)
      vi.spyOn(side.suggestions, 'fail').mockImplementation(() => {
        throw new RangeError('Disk full')
      })

      await side.drafter.draftMade(1)

      expect(side.suggestions.find(1)?.state).toBe('writing')
      expect(side.logger.warn).toHaveBeenLastCalledWith(
        'Text not written: post 1, RangeError, status none',
      )
    })

    it('has the third group wait for one of the others', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a'))
      side.posts.saveFound(['a', 'b', 'c'].map((name) => buildGroup(name)))
      const [first, second] = [side.mistral.hold(1), side.mistral.hold(2)]
      const ids = side.posts.listPosts().map(({ id }) => id)

      const drafting = ids.map((id) => side.drafter.draftMade(id))
      await Promise.all([first.arrived, second.arrived])
      expect(ids.map((id) => side.suggestions.find(id)?.state)).toEqual(Array(3).fill('writing'))
      expect(side.mistral.questions).toHaveLength(2)
      first.releaseFn()
      await drafting[0]
      await drafting[2]

      expect(side.suggestions.find(ids[1])?.state).toBe('writing')
      second.releaseFn()
      await drafting[1]
    })
  })
})
