// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import {
  aDatabaseWithTrams,
  aPublishingSide,
  type PublishingSide,
} from '../../testUtils/a-publishing-side'
import { ConfirmedPost } from '../models/confirmed-post'
import { ContentPhoto } from '../models/content-photo'
import { PostContent } from '../models/post-content'

describe('ConfirmedTextSaver', () => {
  let side: PublishingSide
  let photos: readonly ContentPhoto[]
  const confirm = (sent = photos, username = 'ada') =>
    new ConfirmedPost(username, 'pixelfed.example', new PostContent('New caption', sent))
  const readTexts = () => {
    const post = side.posts.findPost(1)
    return [post?.caption, ...(post?.photos ?? []).map(({ altText }) => altText)]
  }

  /** The user typed new texts, which the database does not hold yet. */
  beforeEach(async () => {
    side = await aPublishingSide(aDatabaseWithTrams(), vi.fn())
    const shown = PostContent.buildFrom(side.viewReader.read().groups[0], aServerLimits())
    photos = shown.photos.map(
      ({ assetId, preparedKey }) => new ContentPhoto(assetId, `New ${assetId}`, preparedKey),
    )
  })

  describe('save', () => {
    it('saves the caption and each alt text that was confirmed', () => {
      side.saver.save(1, confirm())

      expect(readTexts()).toEqual(['New caption', 'New a', 'New b'])
    })

    it.each([
      ['the photos are others', () => confirm([...photos].reverse())],
      ['the account is another', () => confirm(photos, 'eve')],
    ])('throws and saves nothing when %s', (_, confirmFn) => {
      expect(() => side.saver.save(1, confirmFn())).toThrow(PostingRefusal)

      expect(readTexts()).toEqual(['Trams at night', '', 'A yellow tram'])
    })

    it('throws and leaves the caption of a post that is publishing', () => {
      side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt())

      expect(() => side.saver.save(1, confirm())).toThrow(PostingRefusal.locked())

      expect(readTexts()[0]).toBe('Trams at night')
    })
  })
})
