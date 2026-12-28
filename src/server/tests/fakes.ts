import { vi } from 'vitest'
import {
  AlbumReader,
  ArchiveRepository,
  AssetSearcher,
  AssetTrasher,
  FavouriteRepository,
  ImageReader,
  ImmichRequestSender,
  TagRepository,
} from '../../immich'
import { MistralRequestSender, MistralSettings } from '../../mistral'
import { PhotoIdRepository } from '../../photo-ids'
import { FavouritePickRepository } from '../favourite-pick-repository'
import { MarkRepository } from '../mark-repository'
import { PickMerger } from '../weekly-picks/pick-merger'
import { ScreenshotReader } from '../weekly-picks/screenshot-reader'
import { WeeklyPicksReader } from '../weekly-picks/weekly-picks-reader'

function buildServices() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  const favouriteRepository = new FavouriteRepository(sender, searcher)
  return {
    markRepository: new MarkRepository(
      new TagRepository(sender, searcher, 'pick'),
      new TagRepository(sender, searcher, 'to-be-deleted'),
      new FavouritePickRepository(favouriteRepository, new PhotoIdRepository('/nowhere')),
      new TagRepository(sender, searcher, 'to-be-archived'),
    ),
    archiveRepository: new ArchiveRepository(sender, searcher),
    albumReader: new AlbumReader(sender, searcher),
    assetTrasher: new AssetTrasher(sender),
    imageReader: new ImageReader(sender),
    favouriteRepository,
  }
}

function mockMarks(markRepository: MarkRepository) {
  return {
    readMarks: vi
      .spyOn(markRepository, 'readMarks')
      .mockResolvedValue({ pickedIds: [], culledIds: [], toArchiveIds: [] }),
    setMark: vi.spyOn(markRepository, 'setMark').mockResolvedValue(),
    removeArchivedMarks: vi.spyOn(markRepository, 'removeArchivedMarks').mockResolvedValue(),
    restoreMark: vi.spyOn(markRepository, 'restoreMark').mockResolvedValue(),
  }
}

/** The Immich services with every method a test may call replaced by a mock. */
export function aFakeImmich() {
  const services = buildServices()
  const { albumReader, markRepository, archiveRepository, assetTrasher, imageReader } = services
  const { favouriteRepository } = services
  return {
    ...services,
    listAlbums: vi.spyOn(albumReader, 'listAlbums').mockResolvedValue([]),
    readPhotos: vi.spyOn(albumReader, 'readPhotos').mockResolvedValue([]),
    readOtherAlbumNames: vi.spyOn(albumReader, 'readOtherAlbumNames').mockResolvedValue({}),
    ...mockMarks(markRepository),
    readArchivedIds: vi.spyOn(archiveRepository, 'readArchivedIds').mockResolvedValue([]),
    archive: vi.spyOn(archiveRepository, 'archive').mockResolvedValue(),
    unarchive: vi.spyOn(archiveRepository, 'unarchive').mockResolvedValue(),
    isTrashOn: vi.spyOn(assetTrasher, 'isTrashOn').mockResolvedValue(true),
    trash: vi.spyOn(assetTrasher, 'trash').mockResolvedValue(),
    restore: vi.spyOn(assetTrasher, 'restore').mockResolvedValue(),
    setFavourite: vi.spyOn(favouriteRepository, 'setFavourite').mockResolvedValue(),
    readImage: vi.spyOn(imageReader, 'readImage'),
  }
}

/** A Mistral client whose one method is replaced by a mock. */
export function aFakeMistral() {
  const sender = new MistralRequestSender(new MistralSettings('key', 'model'), vi.fn())
  return { sender, askForJson: vi.spyOn(sender, 'askForJson') }
}

/** A reader of screenshots whose read method is replaced by a mock. */
export function aFakeWeeklyPicksReader(imageReader: ImageReader): WeeklyPicksReader {
  const { sender } = aFakeMistral()
  const screenshotReader = new ScreenshotReader(imageReader, sender)
  const reader = new WeeklyPicksReader(screenshotReader, new PickMerger(sender))
  vi.spyOn(reader, 'read')
  return reader
}
