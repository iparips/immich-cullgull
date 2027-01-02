import type {
  AddableAlbumReader,
  AssetTrasher,
  FavouriteRepository,
  OtherAlbumsReader,
} from '../../immich'
import type { AlbumReader, ImageReader } from '../../../shared/immich'
import type { PhotoIdRepository } from '../../photo-ids'
import type { ImageSize } from '../../../shared/wire/models/image-size'
import type { AlbumAdder } from '../album-adds/album-adder'
import type { AlbumRemover } from '../album-adds/album-remover'
import type { RecentAlbumRepository } from '../album-adds/recent-album-repository'
import type { CropService } from '../crops/crop-service'
import type { MarkRepository } from '../mark-repository'
import type { MoveUndoer } from '../moves/move-undoer'
import type { PhotoMover } from '../moves/photo-mover'
import type { WeeklyPicksReader } from '../weekly-picks/weekly-picks-reader'

export interface ApiServices {
  albumReader: AlbumReader
  addableAlbumReader: AddableAlbumReader
  otherAlbumsReader: OtherAlbumsReader
  markRepository: MarkRepository
  assetTrasher: AssetTrasher
  imageReader: ImageReader
  lookedAtRepository: PhotoIdRepository
  photoMover: PhotoMover
  moveUndoer: MoveUndoer
  fullSizePixelBudget: number
  favouriteRepository: FavouriteRepository
  albumAdder: AlbumAdder
  recentAlbumRepository: RecentAlbumRepository
  albumRemover: AlbumRemover
  /** Null without a Mistral API key. */
  weeklyPicksReader: WeeklyPicksReader | null
  cropService: CropService
}

export interface Route {
  method: string
  path: RegExp
  answerFn: (request: Request, id: string, size: ImageSize) => Promise<Response>
}
