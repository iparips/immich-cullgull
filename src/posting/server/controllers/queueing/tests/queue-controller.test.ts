// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../../shared/server'
import { PostingRefusal } from '../../../../models/posting-refusal'
import { aDelivery } from '../../../../testUtils/a-delivery'
import { aPostsView, aQueueView } from '../../../../testUtils/a-posts-view'
import { aFakePostServices } from '../../../../testUtils/fake-post-services'
import { PostingRouter } from '../../posting-router'
import { QueueController } from '../queue-controller'

describe('QueueController', () => {
  const view = aPostsView({ readAt: '2027-01-02T10:00:00.000Z' })
  const photo = { assetId: 'a', altText: 'A tram', preparedKey: 'key-a' }
  const body = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [photo] }
  let fake: ReturnType<typeof aFakePostServices>
  const send = async (method: string, path: string, sent?: unknown) => {
    const answer = await new PostingRouter(new QueueController(fake.services).routes).handle(
      new Request(`http://posts.test${path}`, { method, body: JSON.stringify(sent) }),
    )
    return answer?.json()
  }

  beforeEach(() => {
    fake = aFakePostServices()
    fake.viewReader.read.mockReturnValue(view)
  })

  it('returns the Queue alone from GET /api/queue', async () => {
    const queue = aQueueView({ postIds: [3, 1] })
    fake.queueView.read.mockReturnValue(queue)

    expect(await send('GET', '/api/queue')).toEqual(queue)
  })

  it('approves what was confirmed from POST /api/queue/{id}', async () => {
    expect(await send('POST', '/api/queue/12', body)).toEqual(view)

    expect(fake.approver.approve).toHaveBeenCalledExactlyOnceWith(12, {
      username: 'ada',
      host: 'pixelfed.example',
      content: { caption: 'Trams', photos: [photo] },
    })
  })

  describe('DELETE /api/queue/{id}', () => {
    it('takes the group out with no reason', async () => {
      fake.deliveries.findDelivery.mockReturnValue(aDelivery({ state: 'unknown' }))

      expect(await send('DELETE', '/api/queue/12')).toEqual(view)

      expect(fake.queue.remove).toHaveBeenCalledExactlyOnceWith(12)
    })

    it('throws and keeps a group that is publishing', async () => {
      fake.deliveries.findDelivery.mockReturnValue(aDelivery({ state: 'publishing' }))

      await expect(send('DELETE', '/api/queue/12')).rejects.toThrow(PostingRefusal.locked())

      expect(fake.queue.remove).not.toHaveBeenCalled()
    })
  })

  describe('PUT /api/queue/order', () => {
    it('saves the order', async () => {
      expect(await send('PUT', '/api/queue/order', { postIds: [3, 1] })).toEqual(view)

      expect(fake.queue.arrange).toHaveBeenCalledExactlyOnceWith([3, 1])
    })

    it.each([{ postIds: ['3'] }, { postIds: [1.5] }, { postIds: 3 }, null])(
      'throws BadRequest when the body is %j',
      async (sent) => {
        await expect(send('PUT', '/api/queue/order', sent)).rejects.toThrow(BadRequest)

        expect(fake.queue.arrange).not.toHaveBeenCalled()
      },
    )
  })

  it('pauses by the user from POST /api/queue/pause', async () => {
    expect(await send('POST', '/api/queue/pause')).toEqual(view)

    expect(fake.queueSwitch.pause).toHaveBeenCalledExactlyOnceWith('user')
  })

  it('resumes from POST /api/queue/resume', async () => {
    expect(await send('POST', '/api/queue/resume')).toEqual(view)

    expect(fake.queueSwitch.resume).toHaveBeenCalledOnce()
  })

  it('dismisses a reason from DELETE /api/queue/removals/{id}', async () => {
    expect(await send('DELETE', '/api/queue/removals/12')).toEqual(view)

    expect(fake.queue.dismiss).toHaveBeenCalledExactlyOnceWith(12)
  })
})
