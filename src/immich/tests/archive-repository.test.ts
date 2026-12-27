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
    sendJson = fakeSender.sendJson.mockResolvedValue(undefined)
    const fakeSearcher = aFakeSearcher(fakeSender.sender, [aPhoto({ id: 'photo-1' })])
    findPhotos = fakeSearcher.findPhotos
    repository = new ArchiveRepository(fakeSender.sender, fakeSearcher.searcher)
  })

  it.each([
    ['album-1', { albumIds: { any: ['album-1'] }, visibility: { eq: 'archive' } }],
    ['timeline', { visibility: { eq: 'archive' } }],
  ])('returns the archived photos of %s from readArchivedIds', async (albumId, filter) => {
    const archivedIds = await repository.readArchivedIds(albumId)

    expect(findPhotos).toHaveBeenCalledWith(filter)
    expect(archivedIds).toEqual(['photo-1'])
  })

  it.each([
    ['archive', 'archive'],
    ['unarchive', 'timeline'],
  ] as const)('changes every photo in one call from %s', async (method, visibility) => {
    await repository[method](['photo-1', 'photo-2'])

    expect(sendJson.mock.calls).toEqual([
      ['PATCH', '/api/assets', { ids: ['photo-1', 'photo-2'], visibility }],
    ])
  })
})
