// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { PixelfedSession } from '../../pixelfed/models/pixelfed-session'
import { RemotePost } from '../../pixelfed/posts/models/remote-post'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import {
  aDatabaseWithTrams,
  aPublishingSide,
  type PublishingSide,
} from '../../testUtils/a-publishing-side'
import { ConfirmedPost } from '../models/confirmed-post'
import { PostContent } from '../models/post-content'
import { PublishRefusal } from '../models/publish-refusal'

const NOW_MS = Date.parse('2027-04-30T10:00:00.000Z')
const OTHER_ACCOUNT = 'Another account is connected now. Reload the page, then publish again.'
const OTHER_PHOTOS =
  'The photos have changed since this page showed them. Check them, then publish again.'
const LOCKED = 'This post can no longer be changed here.'
const NOT_HERE = 'This photo or group is no longer here. Reload the page.'
const session = new PixelfedSession('https://pixelfed.example', 'a-token')

function catchRefusal(checkFn: () => unknown): Partial<PublishRefusal> {
  try {
    checkFn()
  } catch (error) {
    return error as PublishRefusal
  }
  throw new Error('Nothing was refused.')
}

/** The access of the account expires in a day. */
describe('PublishGuard', () => {
  let side: PublishingSide
  let content: PostContent
  const confirm = (fields: Partial<PostContent> = {}, username = 'ada') => {
    const { caption, photos } = { ...content, ...fields }
    return new ConfirmedPost(username, 'pixelfed.example', new PostContent(caption, photos))
  }
  const begin = () => side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt()).attempts[0].id
  const publish = () =>
    side.deliveries.markPublished(1, begin(), new RemotePost('7', 'https://x.test', null, null))

  beforeEach(async () => {
    side = await aPublishingSide(aDatabaseWithTrams(), vi.fn(), () => NOW_MS)
    content = PostContent.buildFrom(side.viewReader.read().groups[0], aServerLimits())
  })

  describe('refuseOtherPhotos', () => {
    it('passes when only the text differs', () => {
      expect(() => side.guard.refuseOtherPhotos(1, confirm({ caption: 'New' }))).not.toThrow()
    })

    it('throws when the photos are in another order', () => {
      const confirmed = confirm({ photos: [...content.photos].reverse() })

      expect(() => side.guard.refuseOtherPhotos(1, confirmed)).toThrow(OTHER_PHOTOS)
    })

    it('throws when another account is connected', () => {
      expect(() => side.guard.refuseOtherPhotos(1, confirm({}, 'eve'))).toThrow(OTHER_ACCOUNT)
    })

    it('throws when no account is connected', () => {
      vi.spyOn(side.accounts, 'find').mockReturnValue(null)

      expect(() => side.guard.refuseOtherPhotos(1, confirm())).toThrow(OTHER_ACCOUNT)
    })

    it('throws when there is no such group', () => {
      expect(() => side.guard.refuseOtherPhotos(7, confirm())).toThrow(NOT_HERE)
    })

    it('throws when the post is published', () => {
      publish()

      expect(() => side.guard.refuseOtherPhotos(1, confirm())).toThrow(NOT_HERE)
    })

    it('throws when the post is publishing', () => {
      begin()

      expect(() => side.guard.refuseOtherPhotos(1, confirm())).toThrow(LOCKED)
    })
  })

  describe('refuseUnready', () => {
    it('passes when the access has expired', () => {
      const account = aPixelfedAccount({ expiresAt: '2027-04-30T09:00:00.000Z' })
      vi.spyOn(side.accounts, 'find').mockReturnValue(account)

      expect(() => side.guard.refuseUnready(1)).not.toThrow()
    })

    it("throws the group's first problem", () => {
      side.posts.saveCaption(1, '')

      expect(() => side.guard.refuseUnready(1)).toThrow(
        new PublishRefusal('group', 'Write a caption.'),
      )
    })

    it('throws when the post is publishing', () => {
      begin()

      expect(() => side.guard.refuseUnready(1)).toThrow(PostingRefusal.locked())
    })
  })

  describe('check', () => {
    it.each([
      ['access', 'the access cannot be read', () => side.guard.check(1, null, null)],
      [
        'access',
        'another account is confirmed',
        () => side.guard.check(1, session, confirm({}, 'eve')),
      ],
      [
        'group',
        'the group has a problem',
        () => {
          side.posts.saveCaption(1, '')
          side.guard.check(1, session, null)
        },
      ],
      [
        undefined,
        'the post is publishing',
        () => {
          begin()
          side.guard.check(1, session, null)
        },
      ],
    ])('throws a refusal of the kind %s when %s', (kind, _, checkFn) => {
      expect(catchRefusal(checkFn).kind).toBe(kind)
    })

    it('gives the account, the caption and the photos that go, with nobody at the page', () => {
      const plan = side.guard.check(1, session, null)

      expect(plan).toMatchObject({
        account: { id: '1', username: 'ada' },
        session,
        caption: 'Trams at night',
      })
      expect(
        plan.photos.map(({ content: { assetId, altText }, found, maxBytes }) => [
          assetId,
          altText,
          found.assetId,
          maxBytes,
        ]),
      ).toEqual([
        ['a', '', 'a', 15_000_000],
        ['b', 'A yellow tram', 'b', 15_000_000],
      ])
    })

    it('gives a plan for a post that failed', () => {
      side.deliveries.markFailed(1, begin(), 'No')

      expect(side.guard.check(1, session, confirm()).caption).toBe('Trams at night')
    })

    it("throws the group's first problem", () => {
      side.posts.saveCaption(1, '')

      expect(() => side.guard.check(1, session, null)).toThrow('Write a caption.')
    })

    it('throws when the access cannot be read', () => {
      expect(() => side.guard.check(1, null, null)).toThrow(
        'Connect your Pixelfed account again, then publish.',
      )
    })

    it.each([null, aPixelfedAccount({ expiresAt: '2027-04-30T10:00:00.000Z' })])(
      'throws when there is no account, or its access has expired',
      (account) => {
        vi.spyOn(side.accounts, 'find').mockReturnValue(account)

        expect(() => side.guard.check(1, session, null)).toThrow(
          'Connect your Pixelfed account again, then publish.',
        )
      },
    )

    it('throws when the session is for another server than the account', () => {
      const other = new PixelfedSession('https://other.example', 'a-token')

      expect(() => side.guard.check(1, other, null)).toThrow(OTHER_ACCOUNT)
    })

    it('throws when another account than the one confirmed is connected', () => {
      expect(() => side.guard.check(1, session, confirm({}, 'eve'))).toThrow(OTHER_ACCOUNT)
    })

    it('throws when the text is not the one confirmed', () => {
      expect(() => side.guard.check(1, session, confirm({ caption: 'Old' }))).toThrow(
        'This group changed just now. Check it, then publish again.',
      )
    })
  })
})
