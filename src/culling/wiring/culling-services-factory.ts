import { AlbumWriter, ArchiveRepository, AssetTrasher, FavouriteRepository } from '../immich'
import { AssetSearcher, ImageReader, type ImmichRequestSender } from '../../shared/immich'
import type { MistralSettings } from '../../shared/mistral'
import { PhotoIdRepository } from '../photo-ids'
import {
  AlbumAdder,
  AlbumRemover,
  type ApiServices,
  type MarkRepository,
  MoveUndoer,
  PhotoArchiver,
  PhotoMover,
  PhotoTrasher,
  RecentAlbumRepository,
  type ServerConfig,
} from '../server'
import { AlbumReadersFactory } from './album-readers-factory'
import { CropServiceFactory } from './crop-service-factory'
import { MarkRepositoryFactory } from './mark-repository-factory'
import { WeeklyPicksReaderFactory } from './weekly-picks-reader-factory'

/**
 * Builds the services that the culling page's controllers call.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - State folder: reads, writes
 */
export class CullingServicesFactory {
  static build(sender: ImmichRequestSender, config: ServerConfig, repoRoot: string): ApiServices {
    const searcher = new AssetSearcher(sender)
    const albumReaders = AlbumReadersFactory.build(sender, searcher)
    const marks = CullingServicesFactory.buildMarkServices(sender, searcher, repoRoot)
    const { favouriteRepository, markRepository } = marks
    const assetTrasher = new AssetTrasher(sender)
    const photoTrasher = new PhotoTrasher(assetTrasher, albumReaders.albumReader)
    const lookedAtRepository = new PhotoIdRepository(`${repoRoot}/state/looked-at.txt`)
    const shared = { ...albumReaders, markRepository, lookedAtRepository }
    return {
      ...shared,
      favouriteRepository,
      assetTrasher,
      ...CullingServicesFactory.buildImageServices(sender, config.mistral),
      cropService: CropServiceFactory.build(sender, shared),
      ...CullingServicesFactory.buildMoveServices(photoTrasher, markRepository, sender, searcher),
      fullSizePixelBudget: config.fullSizePixelBudget,
      ...CullingServicesFactory.buildAlbumAddServices(new AlbumWriter(sender), repoRoot),
    }
  }

  private static buildMarkServices(
    sender: ImmichRequestSender,
    searcher: AssetSearcher,
    repoRoot: string,
  ) {
    const favouriteRepository = new FavouriteRepository(sender, searcher)
    const unpicked = new PhotoIdRepository(`${repoRoot}/state/unpicked-favourites.txt`)
    const markRepository = MarkRepositoryFactory.build(
      sender,
      searcher,
      favouriteRepository,
      unpicked,
    )
    return { favouriteRepository, markRepository }
  }

  private static buildMoveServices(
    photoTrasher: PhotoTrasher,
    markRepository: MarkRepository,
    sender: ImmichRequestSender,
    searcher: AssetSearcher,
  ) {
    const archiveRepository = new ArchiveRepository(sender, searcher)
    const photoArchiver = new PhotoArchiver(archiveRepository, markRepository)
    return {
      photoMover: new PhotoMover(photoTrasher, markRepository, archiveRepository, photoArchiver),
      moveUndoer: new MoveUndoer(photoTrasher, markRepository, photoArchiver),
    }
  }

  private static buildAlbumAddServices(albumWriter: AlbumWriter, repoRoot: string) {
    const recentAlbumRepository = new RecentAlbumRepository(`${repoRoot}/state/last-album.txt`)
    return {
      recentAlbumRepository,
      albumAdder: new AlbumAdder(albumWriter, recentAlbumRepository),
      albumRemover: new AlbumRemover(albumWriter),
    }
  }

  private static buildImageServices(sender: ImmichRequestSender, mistral: MistralSettings | null) {
    const imageReader = new ImageReader(sender)
    const weeklyPicksReader = WeeklyPicksReaderFactory.build(mistral, imageReader, fetch)
    return { imageReader, weeklyPicksReader }
  }
}
