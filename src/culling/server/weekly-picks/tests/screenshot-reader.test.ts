// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { JsonQuestion } from '../../../../shared/mistral'
import { aFakeImmich, aFakeMistral } from '../../tests/fakes'
import { ScreenshotAnswer } from '../screenshot-answer'
import { ScreenshotReader } from '../screenshot-reader'

describe('ScreenshotReader', () => {
  describe('read', () => {
    const { signal } = new AbortController()

    const read = async (answer: unknown, isEdited = false) => {
      const immich = aFakeImmich()
      const mistral = aFakeMistral()
      const headers = { 'content-type': 'image/webp' }
      immich.readImage.mockResolvedValue(new Response('pixels', { headers }))
      mistral.askForJson.mockResolvedValue(answer)
      const reader = new ScreenshotReader(immich.imageReader, mistral.sender)
      const outcome = await reader.read({ id: 'photo-1', isEdited }, signal)
      return { outcome, readImage: immich.readImage, askForJson: mistral.askForJson }
    }

    it.each([true, false])(
      'sends the preview as a data URL of its content type, with edited %s',
      async (isEdited) => {
        const { readImage, askForJson } = await read(null, isEdited)

        expect(readImage).toHaveBeenCalledWith('photo-1', 'preview', isEdited, signal)
        expect(askForJson).toHaveBeenCalledWith(
          new JsonQuestion(
            ScreenshotAnswer.INSTRUCTIONS,
            { imageUrl: 'data:image/webp;base64,cGl4ZWxz' },
            'screenshot',
            ScreenshotAnswer.SCHEMA,
          ),
          signal,
        )
      },
    )

    it('returns what the answer amounts to, under the ID it was given', async () => {
      const answer = {
        kind: 'quote',
        name: '',
        points: [],
        text: 'Made-up words.',
        source: '',
        address: '',
      }

      const { outcome } = await read(answer)

      expect(outcome).toEqual({
        quote: {
          text: 'Made-up words.',
          author: null,
          source: null,
          address: null,
          photoIds: ['photo-1'],
        },
      })
    })
  })
})
