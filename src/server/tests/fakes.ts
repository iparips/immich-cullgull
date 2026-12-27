import { vi } from 'vitest'
import {
  AlbumReader,
  AssetSearcher,
  AssetTrasher,
  FavouriteReader,
  ImageReader,
  ImmichRequestSender,
  PickRepository,
} from '../../immich'
import { PhotoIdRepository } from '../../photo-ids'
import { KeeperRepository } from '../keeper-repository'

function buildServices() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  return {
    keeperRepository: new KeeperRepository(
      new PickRepository(sender, searcher),
      new FavouriteReader(sender, searcher),
      new PhotoIdRepository('/nowhere'),
    ),
    albumReader: new AlbumReader(sender, searcher),
    assetTrasher: new AssetTrasher(sender),
    imageReader: new ImageReader(sender),
  }
}

/** The Immich services with every method a test may call replaced by a mock. */
export function aFakeImmich() {
  const services = buildServices()
  const { albumReader, keeperRepository, assetTrasher, imageReader } = services
  return {
    ...services,
    listAlbums: vi.spyOn(albumReader, 'listAlbums').mockResolvedValue([]),
    readPhotos: vi.spyOn(albumReader, 'readPhotos').mockResolvedValue([]),
    readOtherAlbumNames: vi.spyOn(albumReader, 'readOtherAlbumNames').mockResolvedValue({}),
    readPickedIds: vi.spyOn(keeperRepository, 'readPickedIds').mockResolvedValue([]),
    pick: vi.spyOn(keeperRepository, 'pick').mockResolvedValue(),
    unpick: vi.spyOn(keeperRepository, 'unpick').mockResolvedValue(),
    isTrashOn: vi.spyOn(assetTrasher, 'isTrashOn').mockResolvedValue(true),
    trash: vi.spyOn(assetTrasher, 'trash').mockResolvedValue(),
    readImage: vi.spyOn(imageReader, 'readImage'),
  }
}
