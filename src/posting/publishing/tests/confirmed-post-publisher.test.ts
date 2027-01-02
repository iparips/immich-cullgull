// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aNewAttempt } from '../../testUtils/a-delivery'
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

    describe('when Mistral wrote for the post', () => {
      const findSuggestion = () => side.suggestions.find(1)
      const findOrigins = () => findSuggestion()?.texts.map(({ origin }) => origin)

      beforeEach(() => {
        side.suggestions.begin(1, [null, 'a', 'b'])
        side.texts.saveSuggested(1, null, 'Suggested since')
        side.texts.saveSuggested(1, 'a', 'New a')
      })

      it('sends what was confirmed over a suggestion saved since, and keeps it as typed', async () => {
        await (
          await side.confirmedPublisher.publish(1, confirm())
        ).finished

        expect(server.posts.map(({ caption }) => caption)).toEqual(['New caption'])
        expect(findOrigins()).toEqual(['typed', 'reviewed', 'typed'])
      })

      it('ends the review and the writing, also when the publish then fails', async () => {
        side.prepareFn.mockRejectedValue(new Error('No picture'))

        await (
          await side.confirmedPublisher.publish(1, confirm())
        ).finished

        expect(side.deliveries.findDelivery(1)?.state).toBe('failed')
        expect(findSuggestion()).toMatchObject({ state: 'idle', isToReview: false })
      })

      it('leaves the review open when the photos are others', async () => {
        const others = confirm([...photos].reverse())

        await expect(side.confirmedPublisher.publish(1, others)).rejects.toThrow(PostingRefusal)

        expect(findSuggestion()).toMatchObject({ state: 'writing', isToReview: true })
      })
    })

    it('leaves the caption of a post that is publishing', async () => {
      side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt())

      await expect(side.confirmedPublisher.publish(1, confirm())).rejects.toThrow(
        PostingRefusal.locked(),
      )

      expect(readCaption()).toBe('Trams at night')
    })
  })
})
