// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { ArchiveRepository } from '../archive-repository'
import { aFakeSearcher, aFakeSender } from './fakes'

describe('ArchiveRepository', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let repository: ArchiveRepository

  beforeEach(() => {
    const fakeSender = aFakeSender()
    const fakeSearcher = aFakeSearcher(fakeSender.sender, [aPhoto({ id: 'photo-1' })])
    sendJson = fakeSender.sendJson
    findPhotos = fakeSearcher.findPhotos
    repository = new ArchiveRepository(fakeSender.sender, fakeSearcher.searcher)
  })

  it.each([
    ['album-1', { albumIds: { any: ['album-1'] }, visibility: { eq: 'archive' } }],
    ['no-album', { hasAlbums: { eq: false }, visibility: { eq: 'archive' } }],
  ])('returns the archived photos of %s from readArchivedIds', async (albumId, filter) => {
    const archivedIds = await repository.readArchivedIds(albumId)

    expect(findPhotos).toHaveBeenCalledWith(filter)
    expect(archivedIds).toEqual(['photo-1'])
  })

  it('moves the photo to the archive from archive', async () => {
    sendJson.mockResolvedValue({})

    await repository.archive('photo-1')

    expect(sendJson.mock.calls).toEqual([
      ['PATCH', '/api/assets/photo-1', { visibility: 'archive' }],
    ])
  })

  describe('unarchive', () => {
    it('moves an archived photo to the timeline', async () => {
      sendJson.mockResolvedValue({ visibility: 'archive' })

      await repository.unarchive('photo-1')

      expect(sendJson).toHaveBeenLastCalledWith('PATCH', '/api/assets/photo-1', {
        visibility: 'timeline',
      })
    })

    it('changes nothing when the photo is not archived', async () => {
      sendJson.mockResolvedValue({ visibility: 'hidden' })

      await repository.unarchive('photo-1')

      expect(sendJson.mock.calls).toEqual([['GET', '/api/assets/photo-1']])
    })
  })
})
