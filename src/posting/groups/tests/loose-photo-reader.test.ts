// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { DeliveryRepository } from '../../deliveries'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { publishPost, sendPhotos } from '../../testUtils/publish-post'
import { LoosePhotoReader } from '../loose-photo-reader'
import type { GroupStores } from '../models/group-stores'

const TRAMS = 'cullgull/2026-12/trams'
const AT = '2027-01-02T10:00:00.000Z'

/** The album holds a, b and c, and the group of trams, post 1, has b. */
describe('LoosePhotoReader', () => {
  let stores: GroupStores
  let deliveries: DeliveryRepository
  const readIds = () => {
    const reader = new LoosePhotoReader(stores.posts, stores.albumPhotos, deliveries)
    return {
      loose: reader.listPhotos().map(({ id }) => id),
      published: reader.listPublished().map(({ photo, publishedAt }) => [photo.id, publishedAt]),
    }
  }
  const saveGroup = (...assetIds: string[]) => {
    const photos = assetIds.map((assetId) => aFoundPhoto({ assetId }))
    stores.posts.saveFound([aFoundGroup({ tagName: TRAMS, photos })])
  }

  beforeEach(() => {
    const database = openTestDatabase()
    stores = buildGroupStores(database)
    deliveries = new DeliveryRepository(database, Date.now)
    stores.albumPhotos.save(['a', 'b', 'c'].map((id) => aPhoto({ id })))
    saveGroup('b')
  })

  it('leaves out a photo in a group', () => {
    expect(readIds()).toEqual({ loose: ['a', 'c'], published: [] })
  })

  it('keeps a photo whose group no longer holds it', () => {
    saveGroup('c')

    expect(readIds()).toEqual({ loose: ['a', 'b'], published: [] })
  })

  it('tells a photo that went out from one that only has the tag of a published post', () => {
    saveGroup('b', 'c')
    publishPost(deliveries, 1, ['b'], AT)

    expect(readIds()).toEqual({ loose: ['a', 'c'], published: [['b', AT]] })
  })

  it('counts a photo as published once its tag is gone', () => {
    publishPost(deliveries, 1, ['b'], AT)
    stores.posts.saveFound([])

    expect(readIds()).toEqual({ loose: ['a', 'c'], published: [['b', AT]] })
  })

  it('leaves out a published photo that is in another group too', () => {
    publishPost(deliveries, 1, ['b'], AT)
    const photos = [aFoundPhoto({ assetId: 'b' })]
    const boats = aFoundGroup({ tagId: 'tag-boats', tagName: 'cullgull/2026-12/boats', photos })
    stores.posts.saveFound([aFoundGroup({ tagName: TRAMS, photos }), boats])

    expect(readIds()).toEqual({ loose: ['a', 'c'], published: [] })
  })

  it('leaves out a photo of a post that may have been made', () => {
    const attemptId = sendPhotos(deliveries, 1, ['b'])
    deliveries.markUnknown(1, attemptId, { reason: 'No answer.', checkAfter: null })

    expect(readIds()).toEqual({ loose: ['a', 'c'], published: [] })
  })
})
