// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import type { LimitsRefresher } from '../../accounts'
import type { GroupReader } from '../../immich'
import { AlbumGroups } from '../../immich/models/album-groups'
import { PostingRefusal } from '../../models/posting-refusal'
import { PixelfedError } from '../../pixelfed'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AlbumChoiceRepository } from '../album-choice-repository'
import { AlbumPhotoRepository } from '../album-photo-repository'
import { GroupRefresher } from '../group-refresher'
import type { GroupStores } from '../models/group-stores'
import { PostRepository } from '../post-repository'

const TRAMS = 'cullgull/2026-12/trams'
const album = { id: 'album-1', name: 'Lisbon' }
const strays = (photoCount: number) => [{ tagName: 'cullgull/trams', photoCount }]

describe('GroupRefresher', () => {
  const reader = { readGroups: vi.fn<GroupReader['readGroups']>() }
  const limits = { refresh: vi.fn<LimitsRefresher['refresh']>() }
  const nowFn = vi.fn<() => number>()
  let stores: GroupStores
  let refresher: GroupRefresher

  beforeEach(() => {
    vi.resetAllMocks()
    limits.refresh.mockResolvedValue(null)
    nowFn.mockReturnValue(Date.parse('2027-01-01T10:00:00.000Z'))
    const database = openTestDatabase()
    stores = {
      posts: new PostRepository(database),
      choices: new AlbumChoiceRepository(database),
      albumPhotos: new AlbumPhotoRepository(database),
    }
    refresher = new GroupRefresher(
      reader as unknown as GroupReader,
      limits as unknown as LimitsRefresher,
      stores,
      nowFn,
    )
  })

  it('throws PostingRefusal from refresh when no album is chosen', async () => {
    await expect(refresher.refresh()).rejects.toThrow(new PostingRefusal('Choose an album first.'))
  })

  describe('when an album is chosen', () => {
    beforeEach(async () => {
      const photos = [aFoundPhoto({ assetId: 'a' }), aFoundPhoto({ assetId: 'b' })]
      reader.readGroups.mockResolvedValue(
        new AlbumGroups([aFoundGroup({ tagName: TRAMS, photos })], strays(1), [
          aPhoto({ id: 'a' }),
        ]),
      )
      await refresher.choose(album)
    })

    it('has saved the choice, the strays, the time, the groups and the photos', () => {
      expect(reader.readGroups).toHaveBeenCalledWith('album-1')
      expect(stores.choices.find()).toEqual({
        album,
        readAt: '2027-01-01T10:00:00.000Z',
        strayTags: strays(1),
      })
      expect(stores.posts.listPosts().map(({ tagName }) => tagName)).toEqual([TRAMS])
      expect(stores.albumPhotos.listPhotos()).toEqual([aPhoto({ id: 'a' })])
    })

    it('replaces the time and the strays, and returns the counts, when read again', async () => {
      nowFn.mockReturnValue(Date.parse('2027-01-02T10:00:00.000Z'))
      const groups = [aFoundGroup(), aFoundGroup({ tagName: 'cullgull/2026-12/boats' })]
      reader.readGroups.mockResolvedValue(new AlbumGroups(groups, strays(2), []))

      const outcome = await refresher.refresh()

      expect(reader.readGroups).toHaveBeenLastCalledWith('album-1')
      expect(outcome).toEqual({ groupCount: 2, photoCount: 2, limitsError: null })
      expect(stores.choices.find()).toEqual({
        album,
        readAt: '2027-01-02T10:00:00.000Z',
        strayTags: strays(2),
      })
    })

    it('throws and keeps the album chosen before when Immich fails', async () => {
      reader.readGroups.mockRejectedValue(new ImmichError('Immich answered 500', 500))

      await expect(refresher.choose({ id: 'album-2', name: 'Porto' })).rejects.toThrow(ImmichError)

      expect(stores.choices.find()?.album).toEqual(album)
    })

    it('saves the groups and returns the error when the limits cannot be read', async () => {
      const error = new PixelfedError('Could not reach pixelfed.example.', null)
      limits.refresh.mockResolvedValue(error)
      reader.readGroups.mockResolvedValue(new AlbumGroups([], [], []))

      const outcome = await refresher.refresh()

      expect(outcome.limitsError).toBe(error)
      expect(stores.posts.listPosts()).toEqual([])
    })
  })
})
