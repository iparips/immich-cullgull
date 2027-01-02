// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { LoosePhotoReader } from '../loose-photo-reader'
import type { GroupStores } from '../models/group-stores'

describe('LoosePhotoReader', () => {
  describe('listPhotos', () => {
    let stores: GroupStores
    const readIds = () =>
      new LoosePhotoReader(stores.posts, stores.albumPhotos).listPhotos().map(({ id }) => id)

    beforeEach(() => {
      stores = buildGroupStores(openTestDatabase())
      stores.albumPhotos.save(['a', 'b', 'c'].map((id) => aPhoto({ id })))
      stores.posts.saveFound([aFoundGroup({ photos: [aFoundPhoto({ assetId: 'b' })] })])
    })

    it('leaves out a photo in a group', () => {
      expect(readIds()).toEqual(['a', 'c'])
    })

    it('keeps a photo whose group no longer holds it', () => {
      stores.posts.saveFound([aFoundGroup({ photos: [aFoundPhoto({ assetId: 'c' })] })])

      expect(readIds()).toEqual(['a', 'b'])
    })
  })
})
