// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ArchiveRepository,
  AssetSearcher,
  FavouriteReader,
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
  const cullTag = new TagRepository(sender, searcher, 'cull')
  const favouriteReader = new FavouriteReader(sender, searcher)
  const unpickedFavourites = new PhotoIdRepository('/nowhere')
  const favouritePicks = new FavouritePickRepository(favouriteReader, unpickedFavourites)
  const archive = new ArchiveRepository(sender, searcher)
  const marks = new MarkRepository(pickTag, cullTag, favouritePicks, archive)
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
    vi.spyOn(archive, 'readArchivedIds').mockResolvedValue([])
    vi.spyOn(archive, 'archive').mockImplementation(record('archive'))
    vi.spyOn(archive, 'unarchive').mockImplementation(record('unarchive'))
    vi.spyOn(favouriteReader, 'readFavouriteIds').mockResolvedValue(['both', 'favourite'])
    vi.spyOn(favouriteReader, 'isFavourite').mockResolvedValue(false)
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
  })

  it('returns an archived photo from readMarks as only that, though picked or culled too', async () => {
    vi.mocked(cullTag.readTaggedIds).mockResolvedValue(['culled'])
    vi.mocked(archive.readArchivedIds).mockResolvedValue(['tagged', 'favourite', 'culled'])

    expect(await marks.readMarks('album-1')).toEqual({
      pickedIds: ['both'],
      culledIds: [],
      archivedIds: ['tagged', 'favourite', 'culled'],
    })
  })

  describe('setMark', () => {
    it.each([
      ['picked', ['add pick', 'remove cull', 'unarchive']],
      ['culled', ['add cull', 'remove pick', 'unarchive']],
      ['archived', ['archive', 'remove cull']],
      ['none', ['remove pick', 'remove cull', 'unarchive']],
    ] as const)('changes the tags for %s in the order %j', async (mark, expected) => {
      await marks.setMark('photo-1', mark)

      expect(changes).toEqual(expected)
    })

    it('remembers a favourite that is no longer picked', async () => {
      vi.mocked(favouriteReader.isFavourite).mockResolvedValue(true)

      await marks.setMark('photo-1', 'culled')

      expect(unpickedFavourites.add).toHaveBeenCalledWith(['photo-1'])
    })

    it('remembers nothing for a photo that is not a favourite', async () => {
      await marks.setMark('photo-1', 'none')

      expect(unpickedFavourites.add).not.toHaveBeenCalled()
    })
  })
})
