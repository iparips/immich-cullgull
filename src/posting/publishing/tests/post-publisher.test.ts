// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import type { SqlDatabase } from '../../store'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import {
  aDatabaseWithTrams,
  aPublishingSide,
  type PublishingSide,
} from '../../testUtils/a-publishing-side'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'
import { ConfirmedPost } from '../models/confirmed-post'
import { PostContent } from '../models/post-content'
import { PublishOrder } from '../models/publish-order'

const CREATE = 'POST /api/v1/statuses'

describe('PostPublisher', () => {
  let database: SqlDatabase
  let server: FakePixelfedServer
  let side: PublishingSide

  beforeEach(async () => {
    database = aDatabaseWithTrams()
    server = aFakePixelfedServer()
    side = await aPublishingSide(database, server.fetchFn)
  })

  const findScheduledFor = () => side.deliveries.findDelivery(1)?.attempts[0].scheduledFor

  describe('start', () => {
    it('has saved the attempt with its posting time, as publishing, when it returns', async () => {
      const session = await side.accounts.openSession()
      const dueAt = '2027-01-04T17:00:00.000Z'

      const { finished } = side.publisher.start(new PublishOrder(1, null, dueAt), session)

      expect(side.deliveries.findDelivery(1)?.state).toBe('publishing')
      expect(findScheduledFor()).toBe(dueAt)
      await finished
    })
  })

  describe('publish', () => {
    it('saves no posting time', async () => {
      const { finished } = await side.publisher.publish(1)

      expect(findScheduledFor()).toBeNull()
      await finished
    })

    it('resolves before the first request, and ends published, with no page involved', async () => {
      const { finished } = await side.publisher.publish(1)

      expect(server.routes).toEqual([])
      expect(side.deliveries.findDelivery(1)?.state).toBe('publishing')
      await finished
      expect(side.deliveries.findDelivery(1)?.state).toBe('published')
    })

    it('saves no state and sends nothing when the group has a problem', async () => {
      side.posts.saveCaption(1, '')

      await expect(side.publisher.publish(1)).rejects.toThrow('Write a caption.')

      expect(side.deliveries.findDelivery(1)).toBeNull()
      expect(server.routes).toEqual([])
    })

    it('saves no state and sends nothing when the text changes while the session opens', async () => {
      const content = PostContent.buildFrom(side.viewReader.read().groups[0], aServerLimits())
      const confirmed = new ConfirmedPost('ada', 'pixelfed.example', content)

      const publishing = side.publisher.publish(1, confirmed)
      side.posts.saveCaption(1, 'From another tab')

      await expect(publishing).rejects.toThrow('This group changed just now.')
      expect(side.deliveries.findDelivery(1)).toBeNull()
      expect(server.routes).toEqual([])
    })

    it('sends the photos it began with when a refresh changes them meanwhile', async () => {
      side.prepareFn.mockImplementation(() => {
        side.posts.saveFound([aFoundGroup({ photos: [aFoundPhoto({ assetId: 'c' })] })])
        return Promise.resolve(Buffer.from('a picture'))
      })

      await (
        await side.publisher.publish(1)
      ).finished

      const uploads = side.deliveries.findDelivery(1)?.attempts[0].uploads
      expect(uploads?.map(({ assetId }) => assetId)).toEqual(['a', 'b'])
    })

    it('looks for the post once when the answer to the final request is lost', async () => {
      server.loseNextAnswer(CREATE)

      await (
        await side.publisher.publish(1)
      ).finished

      expect(server.countRequests('GET /api/v1/accounts/1/statuses')).toBe(1)
      expect(side.deliveries.findDelivery(1)?.state).toBe('published')
      expect(server.posts).toHaveLength(1)
    })

    it('makes one post of two publishes at once, and refuses the other', async () => {
      const { promise: picture, resolve: givePicture } = Promise.withResolvers<Buffer>()
      side.prepareFn.mockReturnValue(picture)

      // Each opens the session first, and either may be the one that comes back sooner.
      const outcomes = await Promise.allSettled([1, 1].map((id) => side.publisher.publish(id)))
      givePicture(Buffer.from('a picture'))

      const started = outcomes.flatMap((outcome) => ('value' in outcome ? [outcome.value] : []))
      const refusals = outcomes.flatMap((outcome) => ('reason' in outcome ? [outcome.reason] : []))
      expect(refusals).toEqual([PostingRefusal.locked()])
      await Promise.all(started.map(({ finished }) => finished))
      expect(server.posts).toHaveLength(1)
    })
  })
})
