// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { ArchiveRepository } from '../archive-repository'
import { ImmichError } from '../../../shared/immich'
import { aFakeSearcher, aFakeSender } from '../../../shared/testUtils/fake-immich'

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

  it('archives a photo and takes its favourite off in one request from retire', async () => {
    await repository.retire('photo-1')

    const changes = { ids: ['photo-1'], visibility: 'archive', isFavorite: false }
    expect(sendJson.mock.calls).toEqual([['PATCH', '/api/assets', changes]])
  })

  it('puts a photo back in the timeline with its favourite from reinstate', async () => {
    await repository.reinstate('photo-1', true)

    const changes = { ids: ['photo-1'], visibility: 'timeline', isFavorite: true }
    expect(sendJson.mock.calls).toEqual([['PATCH', '/api/assets', changes]])
  })

  it('names the permission that retire lacks', async () => {
    sendJson.mockRejectedValue(new ImmichError('Immich answered 403', 403))

    await expect(repository.retire('photo-1')).rejects.toThrow('The API key lacks asset.update.')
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
