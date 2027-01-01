// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AlbumPhotoRepository } from '../album-photo-repository'

describe('AlbumPhotoRepository', () => {
  const [a, b, c] = ['a', 'b', 'c'].map((id) => aPhoto({ id, thumbhash: `hash of ${id}` }))
  let repository: AlbumPhotoRepository

  beforeEach(() => {
    repository = new AlbumPhotoRepository(openTestDatabase())
    repository.save([b, a])
  })

  it('lists the photos whole, in the order they were saved', () => {
    expect(repository.listPhotos()).toEqual([b, a])
  })

  it('lists none of those saved before when others are saved', () => {
    repository.save([c])

    expect(repository.listPhotos()).toEqual([c])
  })

  it('finds the photo with that ID', () => {
    expect(repository.findPhoto('a')).toEqual(a)
  })

  it('finds null for a photo never saved', () => {
    expect(repository.findPhoto('c')).toBeNull()
  })
})
