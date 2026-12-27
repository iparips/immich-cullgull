import { vi } from 'vitest'
import {
  AlbumReader,
  AssetSearcher,
  AssetTrasher,
  ImageReader,
  ImmichRequestSender,
  PickRepository,
} from '../../immich'

function buildServices() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  return {
    albumReader: new AlbumReader(sender, searcher),
    pickRepository: new PickRepository(sender, searcher),
    assetTrasher: new AssetTrasher(sender),
    imageReader: new ImageReader(sender),
  }
}

/** The Immich services with every method a test may call replaced by a mock. */
export function aFakeImmich() {
  const services = buildServices()
  const { albumReader, pickRepository, assetTrasher, imageReader } = services
  return {
    ...services,
    listAlbums: vi.spyOn(albumReader, 'listAlbums').mockResolvedValue([]),
    readPhotos: vi.spyOn(albumReader, 'readPhotos').mockResolvedValue([]),
    readOtherAlbumNames: vi.spyOn(albumReader, 'readOtherAlbumNames').mockResolvedValue({}),
    readPickedIds: vi.spyOn(pickRepository, 'readPickedIds').mockResolvedValue([]),
    pick: vi.spyOn(pickRepository, 'pick').mockResolvedValue(),
    unpick: vi.spyOn(pickRepository, 'unpick').mockResolvedValue(),
    isTrashOn: vi.spyOn(assetTrasher, 'isTrashOn').mockResolvedValue(true),
    trash: vi.spyOn(assetTrasher, 'trash').mockResolvedValue(),
    readImage: vi.spyOn(imageReader, 'readImage'),
  }
}
