// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import {
  aDatabaseWithTrams,
  aPublishingSide,
  type PublishingSide,
} from '../../testUtils/a-publishing-side'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'
import { ConfirmedPost } from '../models/confirmed-post'
import { ContentPhoto } from '../models/content-photo'
import { PostContent } from '../models/post-content'

describe('ConfirmedPostPublisher', () => {
  let server: FakePixelfedServer
  let side: PublishingSide
  let photos: readonly ContentPhoto[]
  const confirm = (sent = photos, username = 'ada') =>
    new ConfirmedPost(username, 'pixelfed.example', new PostContent('New caption', sent))
  const readCaption = () => side.posts.findPost(1)?.caption

  /** The user typed new texts, which the database does not hold yet. */
  beforeEach(async () => {
    server = aFakePixelfedServer()
    side = await aPublishingSide(aDatabaseWithTrams(), server.fetchFn)
    const shown = PostContent.buildFrom(side.viewReader.read().groups[0], aServerLimits())
    photos = shown.photos.map(
      ({ assetId, preparedKey }) => new ContentPhoto(assetId, `New ${assetId}`, preparedKey),
    )
  })

  describe('publish', () => {
    it('saves the texts that were confirmed, and publishes them', async () => {
      await (
        await side.confirmedPublisher.publish(1, confirm())
      ).finished

      const post = side.posts.findPost(1)
      expect([post?.caption, ...(post?.photos ?? []).map(({ altText }) => altText)]).toEqual([
        'New caption',
        'New a',
        'New b',
      ])
      expect(server.posts.map(({ caption }) => caption)).toEqual(['New caption'])
      expect([...server.uploads.values()].map(({ altText }) => altText)).toEqual(['New a', 'New b'])
    })

    it.each([
      ['the photos are others', () => confirm([...photos].reverse())],
      ['the account is another', () => confirm(photos, 'eve')],
    ])('saves nothing when %s', async (_, confirmFn) => {
      await expect(side.confirmedPublisher.publish(1, confirmFn())).rejects.toThrow(PostingRefusal)

      expect(readCaption()).toBe('Trams at night')
      expect(side.deliveries.findDelivery(1)).toBeNull()
    })

    it('leaves the caption of a post that is publishing', async () => {
      side.deliveries.begin(1, aPixelfedAccount(), 'Trams at night', 2)

      await expect(side.confirmedPublisher.publish(1, confirm())).rejects.toThrow(
        PostingRefusal.locked(),
      )

      expect(readCaption()).toBe('Trams at night')
    })
  })
})
