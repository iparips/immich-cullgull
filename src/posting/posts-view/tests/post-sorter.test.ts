// @vitest-environment node
import { describe, expect, it } from 'vitest'
import type { Delivery } from '../../deliveries/models/delivery'
import type { Post } from '../../groups/models/post'
import { TagPattern } from '../../rules'
import { aDelivery, anAttempt, anUpload, aPublishedDelivery } from '../../testUtils/a-delivery'
import { aPost, aPostPhoto } from '../../testUtils/a-post'
import { PostSorter } from '../post-sorter'

const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'
const gone = { photos: [], videoCount: 0 }
const sort = (posts: readonly Post[], ...deliveries: readonly Delivery[]) =>
  new PostSorter(posts, deliveries, new TagPattern())
const published = (at: string, attemptId = 1) => ({ link: `link of ${at}`, at, attemptId })

describe('PostSorter', () => {
  describe('listUnpublished', () => {
    it('lists a post never sent, by tag name, while the album holds a photo or video of it', () => {
      const trams = aPost({ id: 1, tagName: TRAMS })
      const boats = aPost({ id: 2, tagName: BOATS, photos: [], videoCount: 1 })

      expect(sort([trams, boats]).listUnpublished()).toEqual([
        { post: boats, delivery: null },
        { post: trams, delivery: null },
      ])
    })

    it('leaves out a failed post when the album holds nothing of it', () => {
      const failed = aDelivery({ postId: 1, state: 'failed' })

      expect(sort([aPost({ id: 1, ...gone })], failed).listUnpublished()).toEqual([])
    })

    it.each(['publishing', 'unknown'] as const)(
      'lists a post that is %s even when the album holds nothing of it',
      (state) => {
        const post = aPost({ id: 1, ...gone })
        const delivery = aDelivery({ postId: 1, state })

        expect(sort([post], delivery).listUnpublished()).toEqual([{ post, delivery }])
      },
    )

    it('leaves out a published post', () => {
      const delivery = aPublishedDelivery({ postId: 1 })

      expect(sort([aPost({ id: 1 })], delivery).listUnpublished()).toEqual([])
    })

    it("drops a published post's tag and those below it, and keeps any other", () => {
      const tags = [BOATS, `${BOATS}/red`, `${TRAMS}/red`, 'cullgull/2026-12/ships']
      const trams = aPost({ id: 1, tagName: TRAMS, photos: [aPostPhoto('a', tags)] })
      const boats = aPost({ id: 2, tagName: BOATS })

      const [{ post }] = sort([trams, boats], aPublishedDelivery({ postId: 2 })).listUnpublished()

      expect(post.photos.map(({ found }) => found.otherTags)).toEqual([
        [`${TRAMS}/red`, 'cullgull/2026-12/ships'],
      ])
    })
  })

  describe('listPublished', () => {
    it('gives the newest first', () => {
      const older = aPublishedDelivery({ postId: 1, published: published('2027-01-01') })
      const newer = aPublishedDelivery({ postId: 2, published: published('2027-01-02') })
      const posts = [aPost({ id: 1 }), aPost({ id: 2 })]

      const ids = sort(posts, older, newer)
        .listPublished()
        .map(({ post }) => post.id)

      expect(ids).toEqual([2, 1])
    })

    it('gives a post with its link, its time and the attempt that made it', () => {
      const attempts = [anAttempt({ id: 1 }), anAttempt({ id: 2 })]
      const delivery = aPublishedDelivery({
        postId: 1,
        attempts,
        published: published('2027-01-01'),
      })
      const post = aPost({ id: 1, ...gone })

      expect(sort([post], delivery).listPublished()).toEqual([
        {
          post,
          attempt: attempts[0],
          link: 'link of 2027-01-01',
          publishedAt: '2027-01-01',
          unpostedCount: 0,
        },
      ])
    })

    it('counts the photos with its tag that no post has sent and no other group holds', () => {
      const sentWith = (assetId: string) => [anAttempt({ uploads: [anUpload({ assetId })] })]
      const photos = ['sent', 'sent by boats', 'in ships', 'not sent'].map((id) => aPostPhoto(id))
      const posts = [
        aPost({ id: 1, tagName: TRAMS, photos }),
        aPost({ id: 2, tagName: BOATS, ...gone }),
        aPost({ id: 3, tagName: 'cullgull/2026-12/ships', photos: [aPostPhoto('in ships')] }),
      ]
      const trams = aPublishedDelivery({ postId: 1, attempts: sentWith('sent') })
      const boats = aPublishedDelivery({ postId: 2, attempts: sentWith('sent by boats') })

      const counts = sort(posts, trams, boats)
        .listPublished()
        .map(({ post, unpostedCount }) => [post.id, unpostedCount])

      expect(counts).toEqual([
        [1, 1],
        [2, 0],
      ])
    })
  })
})
