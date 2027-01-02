// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aDelivery, anAttempt, anUpload, aPublishedDelivery } from '../../../testUtils/a-delivery'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { PostingRouter } from '../posting-router'
import { HistoryPhotoController } from '../sending/history-photo-controller'

describe('HistoryPhotoController', () => {
  describe('GET /api/history/{id}/photos/{position}', () => {
    const kept = { 'content-type': 'image/webp', 'cache-control': 'private, max-age=86400' }
    const attempts = [
      anAttempt({
        uploads: [anUpload(), anUpload({ position: 2, assetId: 'photo-2', isEdited: true })],
      }),
    ]
    let fake: ReturnType<typeof aFakePostServices>
    const send = async (position: number) => {
      const answer = await new PostingRouter(
        new HistoryPhotoController(fake.services).routes,
      ).handle(new Request(`http://posts.test/api/history/12/photos/${position}`))
      return answer as Response
    }

    beforeEach(() => {
      fake = aFakePostServices()
      fake.imageReader.readImage.mockResolvedValue(
        new Response('a picture', { headers: { ...kept, 'x-powered-by': 'Any' } }),
      )
    })

    it('returns the edited picture of a photo that was edited when it was sent', async () => {
      fake.deliveries.findDelivery.mockReturnValue(aPublishedDelivery({ attempts }))

      const response = await send(2)

      expect(fake.deliveries.findDelivery).toHaveBeenCalledWith(12)
      expect(fake.imageReader.readImage).toHaveBeenCalledExactlyOnceWith(
        'photo-2',
        'preview',
        true,
        expect.any(AbortSignal),
      )
      expect(Object.fromEntries(response.headers)).toEqual(kept)
      expect(await response.text()).toBe('a picture')
    })

    it.each([
      ['the post has no photo there', aPublishedDelivery({ attempts }), 3],
      ['the post is not published', aDelivery({ attempts }), 1],
      ['the post was never sent', null, 1],
    ])('answers 404, and asks Immich for nothing, when %s', async (_, delivery, position) => {
      fake.deliveries.findDelivery.mockReturnValue(delivery)

      const response = await send(position)

      expect(response.status).toBe(404)
      expect(fake.imageReader.readImage).not.toHaveBeenCalled()
    })
  })
})
