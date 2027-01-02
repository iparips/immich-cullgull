// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../../shared/server'
import { aPostsView } from '../../../../testUtils/a-posts-view'
import { aFakePostServices } from '../../../../testUtils/fake-post-services'
import { PostingRouter } from '../../posting-router'
import { PostingTimesController } from '../posting-times-controller'

describe('PostingTimesController', () => {
  const view = aPostsView({ readAt: '2027-01-02T10:00:00.000Z' })
  let fake: ReturnType<typeof aFakePostServices>
  const save = async (body: string) => {
    const answer = await new PostingRouter(new PostingTimesController(fake.services).routes).handle(
      new Request('http://posts.test/api/posting-times', { method: 'PUT', body }),
    )
    return answer?.json()
  }

  beforeEach(() => {
    fake = aFakePostServices()
    fake.viewReader.read.mockReturnValue(view)
  })

  describe('PUT /api/posting-times', () => {
    it('saves the times, and then restarts the Queue', async () => {
      const times = { weekdays: [1, 5], clockTime: '18:00', timeZone: 'Europe/Paris' }

      expect(await save(JSON.stringify(times))).toEqual(view)

      expect(fake.postingTimes.save).toHaveBeenCalledExactlyOnceWith(times)
      expect(fake.queueSwitch.restart).toHaveBeenCalledAfter(fake.postingTimes.save)
    })

    it.each(['not JSON', '{"weekdays":[1],"clockTime":"25:00","timeZone":"Europe/Paris"}'])(
      'throws BadRequest and saves nothing when the body is %s',
      async (body) => {
        await expect(save(body)).rejects.toThrow(BadRequest)

        expect(fake.postingTimes.save).not.toHaveBeenCalled()
        expect(fake.queueSwitch.restart).not.toHaveBeenCalled()
      },
    )
  })
})
