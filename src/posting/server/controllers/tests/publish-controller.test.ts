// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../shared/server'
import { PostingRefusal } from '../../../models/posting-refusal'
import { PublishStarted } from '../../../publishing/models/publish-started'
import { aDelivery, anAttempt, aPublishedDelivery } from '../../../testUtils/a-delivery'
import { aPostsView } from '../../../testUtils/a-posts-view'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { PostingRouter } from '../posting-router'
import { PublishController } from '../sending/publish-controller'

describe('PublishController', () => {
  const view = aPostsView({ readAt: '2027-01-01T10:00:00.000Z' })
  const photo = { assetId: 'a', altText: 'A tram', preparedKey: 'key-a' }
  const body = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [photo] }
  let fake: ReturnType<typeof aFakePostServices>
  const send = async (method: string, path: string, sent?: unknown) => {
    const answer = await new PostingRouter(new PublishController(fake.services).routes).handle(
      new Request(`http://posts.test${path}`, { method, body: JSON.stringify(sent) }),
    )
    return answer as Response
  }

  beforeEach(() => {
    fake = aFakePostServices()
    fake.viewReader.read.mockReturnValue(view)
  })

  describe('POST /api/posts/{id}/publish', () => {
    it('hands over what was confirmed, and answers before the attempt ends', async () => {
      fake.publisher.publish.mockResolvedValue(new PublishStarted(new Promise(() => {})))

      const response = await send('POST', '/api/posts/12/publish', body)

      expect(fake.publisher.publish).toHaveBeenCalledExactlyOnceWith(12, {
        username: 'ada',
        host: 'pixelfed.example',
        content: { caption: 'Trams', photos: [photo] },
      })
      expect(response.status).toBe(202)
      expect(await response.json()).toEqual(view)
    })

    it('takes the group out of the Queue once it has started', async () => {
      fake.publisher.publish.mockResolvedValue(new PublishStarted(new Promise(() => {})))

      await send('POST', '/api/posts/12/publish', body)

      expect(fake.queue.remove).toHaveBeenCalledExactlyOnceWith(12)
    })

    it('leaves the group in the Queue when it is refused', async () => {
      fake.publisher.publish.mockRejectedValue(PostingRefusal.locked())

      await expect(send('POST', '/api/posts/12/publish', body)).rejects.toThrow(PostingRefusal)

      expect(fake.queue.remove).not.toHaveBeenCalled()
    })

    it.each([
      { ...body, username: undefined },
      { ...body, caption: 1 },
      { ...body, photos: 'a' },
      { ...body, photos: [{ ...photo, preparedKey: undefined }] },
      { ...body, photos: [null] },
      null,
    ])('throws BadRequest when a field is missing or no text: %j', async (sent) => {
      await expect(send('POST', '/api/posts/12/publish', sent)).rejects.toThrow(BadRequest)

      expect(fake.publisher.publish).not.toHaveBeenCalled()
    })
  })

  it('returns the view after the look from POST /api/posts/{id}/check', async () => {
    fake.checker.check.mockImplementation(() => {
      fake.viewReader.read.mockReturnValue(aPostsView({ readAt: 'after the look' }))
      return Promise.resolve()
    })

    const response = await send('POST', '/api/posts/12/check')

    expect(fake.checker.check).toHaveBeenCalledExactlyOnceWith(12)
    expect(await response.json()).toMatchObject({ readAt: 'after the look' })
  })

  it('returns each post that is not published from GET /api/deliveries', async () => {
    const attempts = [anAttempt({ photoCount: 2, createSentAt: null })]
    fake.deliveries.listDeliveries.mockReturnValue([
      aDelivery({ postId: 1, state: 'failed', failure: 'No' }),
      aPublishedDelivery({ postId: 2 }),
      aDelivery({ postId: 3, state: 'publishing', attempts }),
    ])

    const response = await send('GET', '/api/deliveries')

    const progress = { sentPhotos: 1, totalPhotos: 2, isCreating: false }
    expect(await response.json()).toEqual([
      {
        postId: 1,
        delivery: { state: 'failed', reason: 'No', fault: null, checkAfter: null, progress: null },
      },
      {
        postId: 3,
        delivery: { state: 'publishing', reason: null, fault: null, checkAfter: null, progress },
      },
    ])
  })
})
