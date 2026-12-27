// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { ArchiveRepository } from '../archive-repository'
import { aFakeSearcher, aFakeSender } from './fakes'

describe('ArchiveRepository', () => {
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let repository: ArchiveRepository

  beforeEach(() => {
    const fakeSearcher = aFakeSearcher(aFakeSender().sender, [aPhoto({ id: 'photo-1' })])
    findPhotos = fakeSearcher.findPhotos
    repository = new ArchiveRepository(fakeSearcher.searcher)
  })

  it.each([
    ['album-1', { albumIds: { any: ['album-1'] }, visibility: { eq: 'archive' } }],
    ['timeline', { visibility: { eq: 'archive' } }],
  ])('returns the archived photos of %s from readArchivedIds', async (albumId, filter) => {
    const archivedIds = await repository.readArchivedIds(albumId)

    expect(findPhotos).toHaveBeenCalledWith(filter)
    expect(archivedIds).toEqual(['photo-1'])
  })
})
