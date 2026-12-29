import { vi } from 'vitest'
import {
  AddableAlbumReader,
  AlbumWriter,
  ArchiveRepository,
  AssetTrasher,
  FavouriteRepository,
  OtherAlbumsReader,
} from '../../immich'
import {
  AlbumReader,
  AssetSearcher,
  ImageReader,
  ImmichRequestSender,
  TagRepository,
} from '../../../shared/immich'
import { MistralRequestSender, MistralSettings } from '../../../shared/mistral'
import { PhotoIdRepository } from '../../photo-ids'
import { CropServiceFactory } from '../../wiring'
import { AlbumAdder } from '../album-adds/album-adder'
import { AlbumRemover } from '../album-adds/album-remover'
import { RecentAlbumRepository } from '../album-adds/recent-album-repository'
import { FavouritePickRepository } from '../favourite-pick-repository'
import { MarkRepository } from '../mark-repository'
import { PickMerger } from '../weekly-picks/pick-merger'
import { ScreenshotReader } from '../weekly-picks/screenshot-reader'
import { WeeklyPicksReader } from '../weekly-picks/weekly-picks-reader'

function buildServices() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const searcher = new AssetSearcher(sender)
  const favouriteRepository = new FavouriteRepository(sender, searcher)
  const albumReader = new AlbumReader(sender, searcher)
  return {
    markRepository: new MarkRepository(
      new TagRepository(sender, searcher, 'pick'),
      new TagRepository(sender, searcher, 'to-be-deleted'),
      new FavouritePickRepository(favouriteRepository, new PhotoIdRepository('/nowhere')),
    ),
    archiveRepository: new ArchiveRepository(sender, searcher),
    albumReader,
    addableAlbumReader: new AddableAlbumReader(sender),
    otherAlbumsReader: new OtherAlbumsReader(albumReader, searcher),
    assetTrasher: new AssetTrasher(sender),
    imageReader: new ImageReader(sender),
    favouriteRepository,
  }
}

function mockAlbums(services: ReturnType<typeof buildServices>) {
  const { albumReader, addableAlbumReader, otherAlbumsReader } = services
  return {
    listAlbums: vi.spyOn(albumReader, 'listAlbums').mockResolvedValue([]),
    listAddable: vi.spyOn(addableAlbumReader, 'listAddable').mockResolvedValue([]),
    readPhotos: vi.spyOn(albumReader, 'readPhotos').mockResolvedValue([]),
    readOtherAlbums: vi.spyOn(otherAlbumsReader, 'readOtherAlbums').mockResolvedValue({}),
  }
}

function mockMarks(markRepository: MarkRepository) {
  return {
    readMarks: vi
      .spyOn(markRepository, 'readMarks')
      .mockResolvedValue({ pickedIds: [], culledIds: [] }),
    setMark: vi.spyOn(markRepository, 'setMark').mockResolvedValue(),
    removeCulls: vi.spyOn(markRepository, 'removeCulls').mockResolvedValue(),
    restoreCulls: vi.spyOn(markRepository, 'restoreCulls').mockResolvedValue(),
  }
}

/** The services that add photos to an album and take them out, with every method a test may call mocked. */
export function aFakeAlbumAdder() {
  const albumWriter = new AlbumWriter(new ImmichRequestSender('http://immich.test', 'key', vi.fn()))
  const recentAlbumRepository = new RecentAlbumRepository('/nowhere')
  const albumAdder = new AlbumAdder(albumWriter, recentAlbumRepository)
  return {
    recentAlbumRepository,
    albumAdder,
    albumRemover: new AlbumRemover(albumWriter),
    addPhotos: vi.spyOn(albumWriter, 'addPhotos').mockResolvedValue([]),
    removePhotos: vi.spyOn(albumWriter, 'removePhotos').mockResolvedValue([]),
    createAlbum: vi.spyOn(albumWriter, 'createAlbum'),
    readRecentAlbums: vi.spyOn(recentAlbumRepository, 'read').mockResolvedValue([]),
    addRecentAlbum: vi.spyOn(recentAlbumRepository, 'add').mockResolvedValue(),
  }
}

/** The Immich services with every method a test may call replaced by a mock. */
export function aFakeImmich() {
  const services = buildServices()
  const { markRepository, archiveRepository, assetTrasher, imageReader } = services
  const { favouriteRepository } = services
  return {
    ...services,
    ...mockAlbums(services),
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

/** A service whose every method is replaced by a mock. */
export function aFakeCropService() {
  const { addableAlbumReader, markRepository } = buildServices()
  const lookedAtRepository = new PhotoIdRepository('/nowhere')
  const cropService = CropServiceFactory.build(
    new ImmichRequestSender('http://immich.test', 'key', vi.fn()),
    { addableAlbumReader, markRepository, lookedAtRepository },
  )
  return {
    cropService,
    readCropStart: vi.spyOn(cropService, 'readStart'),
    saveCrop: vi.spyOn(cropService, 'save'),
    undoCrop: vi.spyOn(cropService, 'undo'),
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
