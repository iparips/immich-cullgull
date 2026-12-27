// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AssetSearcher, FavouriteReader, ImmichRequestSender, PickRepository } from '../../immich'
import { PhotoIdRepository } from '../../photo-ids'
import { KeeperRepository } from '../keeper-repository'

describe('KeeperRepository', () => {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  const pickRepository = new PickRepository(sender, searcher)
  const favouriteReader = new FavouriteReader(sender, searcher)
  const unpickedFavourites = new PhotoIdRepository('/nowhere')
  const keepers = new KeeperRepository(pickRepository, favouriteReader, unpickedFavourites)

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(pickRepository, 'readPickedIds').mockResolvedValue(['tagged', 'both'])
    vi.spyOn(pickRepository, 'pick').mockResolvedValue()
    vi.spyOn(pickRepository, 'unpick').mockResolvedValue()
    vi.spyOn(favouriteReader, 'readFavouriteIds').mockResolvedValue(['both', 'favourite'])
    vi.spyOn(unpickedFavourites, 'readAll').mockResolvedValue(new Set())
    vi.spyOn(unpickedFavourites, 'add').mockResolvedValue()
  })

  describe('readPickedIds', () => {
    it('returns tagged photos and favourites, each once', async () => {
      expect(await keepers.readPickedIds('album-1')).toEqual(['tagged', 'both', 'favourite'])
    })

    it('leaves out an unpicked favourite, unless it is tagged', async () => {
      vi.mocked(unpickedFavourites.readAll).mockResolvedValue(new Set(['both', 'favourite']))

      expect(await keepers.readPickedIds('album-1')).toEqual(['tagged', 'both'])
    })
  })

  it('tags the photo on pick', async () => {
    await keepers.pick('photo-1')

    expect(pickRepository.pick).toHaveBeenCalledWith('photo-1')
  })

  describe('unpick', () => {
    it('removes the tag and remembers the photo when it is a favourite', async () => {
      vi.spyOn(favouriteReader, 'isFavourite').mockResolvedValue(true)

      await keepers.unpick('photo-1')

      expect(pickRepository.unpick).toHaveBeenCalledWith('photo-1')
      expect(unpickedFavourites.add).toHaveBeenCalledWith(['photo-1'])
    })

    it('remembers nothing when the photo is not a favourite', async () => {
      vi.spyOn(favouriteReader, 'isFavourite').mockResolvedValue(false)

      await keepers.unpick('photo-1')

      expect(unpickedFavourites.add).not.toHaveBeenCalled()
    })
  })
})
