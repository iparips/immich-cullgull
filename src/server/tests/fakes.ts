import { vi } from 'vitest'
import {
  AlbumReader,
  ArchiveRepository,
  AssetSearcher,
  AssetTrasher,
  FavouriteReader,
  ImageReader,
  ImmichRequestSender,
  TagRepository,
} from '../../immich'
import { PhotoIdRepository } from '../../photo-ids'
import { FavouritePickRepository } from '../favourite-pick-repository'
import { MarkRepository } from '../mark-repository'

function buildServices() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  return {
    markRepository: new MarkRepository(
      new TagRepository(sender, searcher, 'pick'),
      new TagRepository(sender, searcher, 'to-be-deleted'),
      new FavouritePickRepository(
        new FavouriteReader(sender, searcher),
        new PhotoIdRepository('/nowhere'),
      ),
      new TagRepository(sender, searcher, 'to-be-archived'),
    ),
    archiveRepository: new ArchiveRepository(searcher),
    albumReader: new AlbumReader(sender, searcher),
    assetTrasher: new AssetTrasher(sender),
    imageReader: new ImageReader(sender),
  }
}

/** The Immich services with every method a test may call replaced by a mock. */
export function aFakeImmich() {
  const services = buildServices()
  const { albumReader, markRepository, archiveRepository, assetTrasher, imageReader } = services
  return {
    ...services,
    listAlbums: vi.spyOn(albumReader, 'listAlbums').mockResolvedValue([]),
    readPhotos: vi.spyOn(albumReader, 'readPhotos').mockResolvedValue([]),
    readOtherAlbumNames: vi.spyOn(albumReader, 'readOtherAlbumNames').mockResolvedValue({}),
    readMarks: vi
      .spyOn(markRepository, 'readMarks')
      .mockResolvedValue({ pickedIds: [], culledIds: [], toArchiveIds: [] }),
    setMark: vi.spyOn(markRepository, 'setMark').mockResolvedValue(),
    readArchivedIds: vi.spyOn(archiveRepository, 'readArchivedIds').mockResolvedValue([]),
    isTrashOn: vi.spyOn(assetTrasher, 'isTrashOn').mockResolvedValue(true),
    trash: vi.spyOn(assetTrasher, 'trash').mockResolvedValue(),
    readImage: vi.spyOn(imageReader, 'readImage'),
  }
}
