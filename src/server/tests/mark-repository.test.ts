// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AssetSearcher,
  FavouriteRepository,
  ImmichRequestSender,
  TagRepository,
} from '../../immich'
import { PhotoIdRepository } from '../../photo-ids'
import { FavouritePickRepository } from '../favourite-pick-repository'
import { MarkRepository } from '../mark-repository'

describe('MarkRepository', () => {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  const pickTag = new TagRepository(sender, searcher, 'pick')
  const cullTag = new TagRepository(sender, searcher, 'to-be-deleted')
  const favouriteRepository = new FavouriteRepository(sender, searcher)
  const unpickedFavourites = new PhotoIdRepository('/nowhere')
  const favouritePicks = new FavouritePickRepository(favouriteRepository, unpickedFavourites)
  const toArchiveTag = new TagRepository(sender, searcher, 'to-be-archived')
  const marks = new MarkRepository(pickTag, cullTag, favouritePicks, toArchiveTag)
  let changes: string[]

  beforeEach(() => {
    vi.restoreAllMocks()
    changes = []
    const record = (change: string) => () => Promise.resolve(void changes.push(change))
    vi.spyOn(pickTag, 'readTaggedIds').mockResolvedValue(['tagged', 'both'])
    vi.spyOn(cullTag, 'readTaggedIds').mockResolvedValue([])
    vi.spyOn(pickTag, 'tag').mockImplementation(record('add pick'))
    vi.spyOn(pickTag, 'untag').mockImplementation(record('remove pick'))
    vi.spyOn(cullTag, 'tag').mockImplementation(record('add cull'))
    vi.spyOn(cullTag, 'untag').mockImplementation(record('remove cull'))
    vi.spyOn(toArchiveTag, 'readTaggedIds').mockResolvedValue([])
    vi.spyOn(toArchiveTag, 'tag').mockImplementation(record('add to-archive'))
    vi.spyOn(toArchiveTag, 'untag').mockImplementation(record('remove to-archive'))
    vi.spyOn(favouriteRepository, 'readFavouriteIds').mockResolvedValue(['both', 'favourite'])
    vi.spyOn(favouriteRepository, 'isFavourite').mockResolvedValue(false)
    vi.spyOn(unpickedFavourites, 'readAll').mockResolvedValue(new Set())
    vi.spyOn(unpickedFavourites, 'add').mockResolvedValue()
  })

  describe('readMarks', () => {
    it('returns tagged photos and favourites as picked, each once', async () => {
      const { pickedIds } = await marks.readMarks('album-1')

      expect(pickedIds).toEqual(['tagged', 'both', 'favourite'])
    })

    it('leaves out an unpicked favourite, unless it is tagged', async () => {
      vi.mocked(unpickedFavourites.readAll).mockResolvedValue(new Set(['both', 'favourite']))

      const { pickedIds } = await marks.readMarks('album-1')

      expect(pickedIds).toEqual(['tagged', 'both'])
    })

    it('returns culled photos, but for one that is also picked', async () => {
      vi.mocked(cullTag.readTaggedIds).mockResolvedValue(['culled', 'tagged', 'favourite'])

      const { culledIds } = await marks.readMarks('album-1')

      expect(culledIds).toEqual(['culled'])
    })

    it('returns a photo marked to archive as only that when it is culled too', async () => {
      vi.mocked(cullTag.readTaggedIds).mockResolvedValue(['marked'])
      vi.mocked(toArchiveTag.readTaggedIds).mockResolvedValue(['marked'])

      const { culledIds, toArchiveIds } = await marks.readMarks('album-1')

      expect(culledIds).toEqual([])
      expect(toArchiveIds).toEqual(['marked'])
    })

    it('returns a photo marked to archive as only picked when it is picked too', async () => {
      vi.mocked(toArchiveTag.readTaggedIds).mockResolvedValue(['tagged'])

      const { pickedIds, toArchiveIds } = await marks.readMarks('album-1')

      expect(pickedIds).toEqual(['tagged', 'both', 'favourite'])
      expect(toArchiveIds).toEqual([])
    })
  })

  describe('setMark', () => {
    it.each([
      ['picked', ['add pick', 'remove cull', 'remove to-archive']],
      ['culled', ['add cull', 'remove pick', 'remove to-archive']],
      ['to-archive', ['add to-archive', 'remove pick', 'remove cull']],
      ['none', ['remove pick', 'remove cull', 'remove to-archive']],
    ] as const)('changes the tags for %s in the order %j', async (mark, expected) => {
      await marks.setMark('photo-1', mark)

      expect(changes).toEqual(expected)
    })

    it('remembers a favourite that is no longer picked', async () => {
      vi.mocked(favouriteRepository.isFavourite).mockResolvedValue(true)

      await marks.setMark('photo-1', 'to-archive')

      expect(unpickedFavourites.add).toHaveBeenCalledWith(['photo-1'])
    })

    it('remembers nothing for a photo that is not a favourite', async () => {
      await marks.setMark('photo-1', 'none')

      expect(unpickedFavourites.add).not.toHaveBeenCalled()
    })
  })

  it('takes the cull and the mark to archive off from removeArchivedMarks, but no pick', async () => {
    await marks.removeArchivedMarks(['a', 'b'])

    expect(changes).toEqual(['remove cull', 'remove to-archive'])
    expect(cullTag.untag).toHaveBeenCalledWith(['a', 'b'])
    expect(toArchiveTag.untag).toHaveBeenCalledWith(['a', 'b'])
  })

  it.each([
    ['culled', 'add cull'],
    ['to-archive', 'add to-archive'],
  ] as const)('adds only the tag of the mark %s from restoreMark', async (mark, change) => {
    await marks.restoreMark(['a', 'b'], mark)

    expect(changes).toEqual([change])
  })
})
