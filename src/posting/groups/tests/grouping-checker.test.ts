// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { DeliveryRepository } from '../../deliveries'
import { PostingRefusal } from '../../models/posting-refusal'
import { TagPattern } from '../../rules'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { publishPost, sendPhotos } from '../../testUtils/publish-post'
import { GroupingChecker } from '../grouping-checker'
import { LoosePhotoReader } from '../loose-photo-reader'
import type { GroupStores } from '../models/group-stores'

const TRAMS = 'cullgull/2026-12/trams'
const notHere = PostingRefusal.notHere()

/** The album holds a and b, which are loose, and c, which is in the group of trams. */
describe('GroupingChecker', () => {
  let stores: GroupStores
  let checker: GroupingChecker
  let deliveries: DeliveryRepository

  beforeEach(() => {
    const database = openTestDatabase()
    stores = buildGroupStores(database)
    deliveries = new DeliveryRepository(database, Date.now)
    stores.albumPhotos.save(['a', 'b', 'c'].map((id) => aPhoto({ id })))
    stores.posts.saveFound([
      aFoundGroup({ tagName: TRAMS, photos: [aFoundPhoto({ assetId: 'c' })] }),
    ])
    const { posts, albumPhotos } = stores
    const loosePhotos = new LoosePhotoReader(posts, albumPhotos, deliveries)
    checker = new GroupingChecker(posts, loosePhotos, new TagPattern(), deliveries)
  })

  describe('checkNewGroup', () => {
    it('returns the full tag when the slug fits and every photo is loose', () => {
      expect(checker.checkNewGroup('2026-12/boats', ['a', 'b'])).toBe('cullgull/2026-12/boats')
    })

    it('throws an example when the slug does not fit', () => {
      expect(() => checker.checkNewGroup('boats', ['a'])).toThrow(
        new PostingRefusal('A slug looks like 2026-12/lisbon-trams.'),
      )
    })

    it('throws when a listed group has the tag', () => {
      expect(() => checker.checkNewGroup('2026-12/trams', ['a'])).toThrow(
        new PostingRefusal(
          'A group has the tag cullgull/2026-12/trams already. Reload the page to see it.',
        ),
      )
    })

    it('returns the tag when its post is no longer listed', () => {
      stores.posts.saveFound([])

      expect(checker.checkNewGroup('2026-12/trams', ['a'])).toBe(TRAMS)
    })

    it('throws when the tag is of a published post that left the album', () => {
      publishPost(deliveries, 1, ['c'])
      stores.posts.saveFound([])

      expect(() => checker.checkNewGroup('2026-12/trams', ['a'])).toThrow(
        new PostingRefusal(
          'This slug is taken by a post that can no longer be changed. Type another.',
        ),
      )
    })

    it('returns the tag of a failed post that left the album', () => {
      deliveries.markFailed(1, sendPhotos(deliveries, 1, ['c']), 'No')
      stores.posts.saveFound([])

      expect(checker.checkNewGroup('2026-12/trams', ['a'])).toBe(TRAMS)
    })

    it('returns the tag when one photo is loose and the other was published', () => {
      publishPost(deliveries, 1, ['c'])

      expect(checker.checkNewGroup('2026-12/boats', ['a', 'c'])).toBe('cullgull/2026-12/boats')
    })

    it.each(['c', 'x'])('throws when photo %s is in a group or not in the album', (id) => {
      expect(() => checker.checkNewGroup('2026-12/boats', ['a', id])).toThrow(notHere)
    })
  })

  describe('checkAdding', () => {
    it('returns the post when every photo is loose', () => {
      expect(checker.checkAdding(1, ['a', 'b']).tagName).toBe(TRAMS)
    })

    it('throws when the post is not listed', () => {
      stores.posts.saveFound([])

      expect(() => checker.checkAdding(1, ['a'])).toThrow(notHere)
    })

    it('throws when a photo is not loose', () => {
      expect(() => checker.checkAdding(1, ['a', 'c'])).toThrow(notHere)
    })
  })

  describe('checkTakingOut', () => {
    it('returns the post when it holds the photo', () => {
      expect(checker.checkTakingOut(1, ['c']).tagName).toBe(TRAMS)
    })

    it('throws when it lacks one of the photos', () => {
      expect(() => checker.checkTakingOut(1, ['c', 'a'])).toThrow(notHere)
    })
  })

  describe('checkUndo', () => {
    it('returns the post, listed or not', () => {
      stores.posts.saveFound([])

      expect(checker.checkUndo(1).tagName).toBe(TRAMS)
    })

    it('throws for a post never made', () => {
      expect(() => checker.checkUndo(7)).toThrow(notHere)
    })
  })

  it.each(['checkAdding', 'checkTakingOut', 'checkUndo'] as const)(
    'throws from %s when the group is closed',
    (method) => {
      sendPhotos(deliveries, 1, ['c'])

      expect(() => checker[method](1, ['c'])).toThrow(PostingRefusal.locked())
    },
  )
})
