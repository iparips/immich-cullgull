import type { AlbumReader, AssetTrasher, ImageReader } from '../../immich'
import type { PhotoIdRepository } from '../../photo-ids'
import type { ImageSize } from '../../wire/models/image-size'
import type { MarkRepository } from '../mark-repository'
import type { PhotoTrasher } from '../moves/photo-trasher'
import type { PhotoMover } from '../moves/photo-mover'

export interface ApiServices {
  albumReader: AlbumReader
  markRepository: MarkRepository
  assetTrasher: AssetTrasher
  imageReader: ImageReader
  lookedAtRepository: PhotoIdRepository
  photoTrasher: PhotoTrasher
  photoMover: PhotoMover
  fullSizePixelBudget: number
}

export interface Route {
  method: string
  path: RegExp
  answerFn: (request: Request, id: string, size: ImageSize) => Promise<Response>
}
