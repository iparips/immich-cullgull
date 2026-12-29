import { vi } from 'vitest'
import { CropFrame, PhotoTurn } from '../../../../cropping'
import { AlbumWriter, AssetReader, AssetUploader, WholePictureReader } from '../../../../immich'
import { ImmichRequestSender } from '../../../../../shared/immich'
import type { AssetDetails } from '../../../../immich/models/asset-details'
import { PhotoIdRepository } from '../../../../photo-ids'
import { aCropDetails } from '../../../../testUtils/a-crop-details'
import { aFakeImmich } from '../../../tests/fakes'
import type { CropSource } from '../../crop-source-reader'
import { DetailsCopier } from '../details-copier'
import { LevelledPhotoMaker } from '../levelled-photo-maker'
import { NewPhotoRepository } from '../new-photo-repository'
import { OriginalRetirer } from '../original-retirer'

const SIZE = { width: 4000, height: 3000 }

export const A_FRAME = CropFrame.cover(SIZE).setTilt(2).fitInside(SIZE)

/** What Immich says of a photo that is to be levelled. */
export function aCropSource(fields: Partial<AssetDetails> = {}): CropSource {
  const details = aCropDetails(fields)
  return { details, wholeSize: SIZE, edits: [], turn: new PhotoTurn(false, 0) }
}

/** The Immich services that replace a photo, with every method a test may call mocked. */
export function aFakeReplacingImmich() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  const immich = aFakeImmich()
  const wholePictureReader = new WholePictureReader(immich.imageReader)
  return {
    ...immich,
    ...mockAssets(sender),
    ...mockAlbums(sender),
    ...mockLookedAt(),
    wholePictureReader,
    retire: vi.spyOn(immich.archiveRepository, 'retire').mockResolvedValue(),
    reinstate: vi.spyOn(immich.archiveRepository, 'reinstate').mockResolvedValue(),
    listAddableOf: vi.spyOn(immich.addableAlbumReader, 'listAddableOf').mockResolvedValue([]),
    readWholePicture: vi.spyOn(wholePictureReader, 'readWholePicture'),
  }
}

function mockAssets(sender: ImmichRequestSender) {
  const assetReader = new AssetReader(sender)
  const assetUploader = new AssetUploader(sender)
  return {
    assetReader,
    assetUploader,
    readAsset: vi.spyOn(assetReader, 'read').mockResolvedValue(aCropDetails()),
    upload: vi.spyOn(assetUploader, 'upload').mockResolvedValue('photo-2'),
  }
}

function mockAlbums(sender: ImmichRequestSender) {
  const albumWriter = new AlbumWriter(sender)
  return {
    albumWriter,
    addPhotos: vi.spyOn(albumWriter, 'addPhotos').mockResolvedValue([]),
    removePhotos: vi.spyOn(albumWriter, 'removePhotos').mockResolvedValue([]),
  }
}

function mockLookedAt() {
  const lookedAtRepository = new PhotoIdRepository('/nowhere')
  return {
    lookedAtRepository,
    readLookedAt: vi.spyOn(lookedAtRepository, 'readAll').mockResolvedValue(new Set()),
    addLookedAt: vi.spyOn(lookedAtRepository, 'add').mockResolvedValue(),
  }
}

/** Every part of a PhotoReplacer, on those services. */
export function buildReplacerParts(fake: ReturnType<typeof aFakeReplacingImmich>) {
  const { addableAlbumReader, albumWriter, markRepository, lookedAtRepository, assetReader } = fake
  const { wholePictureReader, assetUploader, assetTrasher, archiveRepository } = fake
  return {
    maker: new LevelledPhotoMaker(wholePictureReader),
    newPhotos: new NewPhotoRepository(assetUploader, assetReader, assetTrasher),
    copier: new DetailsCopier(addableAlbumReader, albumWriter, markRepository, lookedAtRepository),
    retirer: new OriginalRetirer(archiveRepository, markRepository, albumWriter, assetReader),
  }
}
