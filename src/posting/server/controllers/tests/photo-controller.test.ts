// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFoundPhoto } from '../../../testUtils/a-found-photo'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { PhotoController } from '../photo-controller'
import { PostingRouter } from '../posting-router'

describe('PhotoController', () => {
  describe('GET /api/photos/{key}', () => {
    let fake: ReturnType<typeof aFakePostServices>
    const send = async () => {
      const { routes } = new PhotoController(fake.services)
      const answer = await new PostingRouter(routes).handle(
        new Request('http://posts.test/api/photos/key-1'),
      )
      return answer as Response
    }

    beforeEach(() => {
      fake = aFakePostServices()
    })

    it('returns the file, named after its group and position, to be kept for good', async () => {
      const found = aFoundPhoto()
      const photo = { found, groupName: '2026-12/trams', position: 2, maxBytes: 1000 }
      fake.viewReader.findPhoto.mockReturnValue(photo)
      fake.preparedReader.read.mockResolvedValue(Buffer.from('a picture'))

      const response = await send()

      expect(fake.viewReader.findPhoto).toHaveBeenCalledWith('key-1')
      expect(fake.preparedReader.read).toHaveBeenCalledWith(found, 1000)
      expect(Object.fromEntries(response.headers)).toEqual({
        'content-type': 'image/jpeg',
        'content-disposition': 'inline; filename="2026-12-trams-2.jpg"',
        'cache-control': 'private, max-age=31536000, immutable',
      })
      expect(await response.text()).toBe('a picture')
    })

    it('answers 404 when no photo in view has that key', async () => {
      fake.viewReader.findPhoto.mockReturnValue(null)

      const response = await send()

      expect(response.status).toBe(404)
      expect(await response.json()).toEqual({
        message: 'This photo or group is no longer here. Reload the page.',
      })
    })
  })
})
