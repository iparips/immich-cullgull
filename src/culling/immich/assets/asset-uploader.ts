import { ImmichError, type ImmichRequestSender } from '../../../shared/immich'

const OK = 200

export interface NewAsset {
  fileName: string
  jpeg: Uint8Array
  takenAt: string
  isFavourite: boolean
}

/**
 * Uploads a new photo to Immich.
 *
 * Externals:
 * - Immich API: writes
 */
export class AssetUploader {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Returns its ID. */
  async upload(asset: NewAsset): Promise<string> {
    const { id, status } = await this.sender
      .sendForm<{ id: string; status: string }>('/api/assets', AssetUploader.buildForm(asset))
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, { 403: 'The API key lacks asset.upload.' }),
      )
    if (status !== 'duplicate') return id
    throw new ImmichError('Immich took the new photo for one it already has.', OK)
  }

  private static buildForm({ fileName, jpeg, takenAt, isFavourite }: NewAsset): FormData {
    const form = new FormData()
    const file = new Blob([new Uint8Array(jpeg)], { type: 'image/jpeg' })
    form.append('assetData', file, fileName)
    form.append('fileCreatedAt', takenAt)
    form.append('fileModifiedAt', takenAt)
    form.append('isFavorite', String(isFavourite))
    return form
  }
}
