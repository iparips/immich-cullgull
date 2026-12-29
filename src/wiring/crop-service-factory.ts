import {
  type AlbumReader,
  AlbumWriter,
  ArchiveRepository,
  AssetReader,
  AssetSearcher,
  AssetTrasher,
  AssetUploader,
  EditRepository,
  ImageReader,
  type ImmichRequestSender,
  WholePictureReader,
} from '../immich'
import type { PhotoIdRepository } from '../photo-ids'
import {
  CropService,
  CropSourceReader,
  DetailsCopier,
  LevelledPhotoMaker,
  type MarkRepository,
  NewPhotoRepository,
  OriginalRetirer,
  PhotoEditor,
  PhotoReplacer,
  RedrawWaiter,
} from '../server'

export interface CropServices {
  albumReader: AlbumReader
  markRepository: MarkRepository
  lookedAtRepository: PhotoIdRepository
}

export class CropServiceFactory {
  static build(sender: ImmichRequestSender, services: CropServices): CropService {
    const assetReader = new AssetReader(sender)
    const editRepository = new EditRepository(sender)
    return new CropService(
      new CropSourceReader(assetReader, editRepository),
      new PhotoEditor(editRepository, new RedrawWaiter(assetReader)),
      CropServiceFactory.buildReplacer(sender, assetReader, services),
    )
  }

  private static buildReplacer(
    sender: ImmichRequestSender,
    assetReader: AssetReader,
    { albumReader, markRepository, lookedAtRepository }: CropServices,
  ): PhotoReplacer {
    const albumWriter = new AlbumWriter(sender)
    const archiveRepository = new ArchiveRepository(sender, new AssetSearcher(sender))
    return new PhotoReplacer(
      new LevelledPhotoMaker(new WholePictureReader(new ImageReader(sender))),
      new NewPhotoRepository(new AssetUploader(sender), assetReader, new AssetTrasher(sender)),
      new DetailsCopier(albumReader, albumWriter, markRepository, lookedAtRepository),
      new OriginalRetirer(archiveRepository, markRepository, albumWriter, assetReader),
    )
  }
}
