// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { AlbumPhotoController } from '../album-photo-controller'
import { PostingRouter } from '../posting-router'

describe('AlbumPhotoController', () => {
  describe('GET /api/album-photos/{id}/{size}', () => {
    const kept = { 'content-type': 'image/webp', 'cache-control': 'private, max-age=86400' }
    let fake: ReturnType<typeof aFakePostServices>
    const send = async () => {
      const answer = await new PostingRouter(new AlbumPhotoController(fake.services).routes).handle(
        new Request('http://posts.test/api/album-photos/a/preview'),
      )
      return answer as Response
    }

    beforeEach(() => {
      fake = aFakePostServices()
      fake.imageReader.readImage.mockResolvedValue(
        new Response('a picture', { headers: { ...kept, 'x-powered-by': 'Any' } }),
      )
    })

    it("returns Immich's picture, with its two headers and no other", async () => {
      fake.albumPhotos.findPhoto.mockReturnValue(aPhoto({ id: 'a' }))

      const response = await send()

      expect(fake.albumPhotos.findPhoto).toHaveBeenCalledWith('a')
      expect(fake.imageReader.readImage).toHaveBeenCalledWith(
        'a',
        'preview',
        false,
        expect.any(AbortSignal),
      )
      expect(Object.fromEntries(response.headers)).toEqual(kept)
      expect(await response.text()).toBe('a picture')
    })

    it('asks for the edited picture when the photo is edited', async () => {
      fake.albumPhotos.findPhoto.mockReturnValue(aPhoto({ id: 'a', isEdited: true }))

      await send()

      expect(fake.imageReader.readImage.mock.calls[0][2]).toBe(true)
    })

    it('answers 404, and asks Immich for nothing, when the album does not hold it', async () => {
      fake.albumPhotos.findPhoto.mockReturnValue(null)

      const response = await send()

      expect(fake.imageReader.readImage).not.toHaveBeenCalled()
      expect(response.status).toBe(404)
      expect(await response.json()).toEqual({
        message: 'This photo or group is no longer here. Reload the page.',
      })
    })
  })
})
