import type { ImmichRequestSender } from '../../shared/immich'

interface AssetAnswer {
  exifInfo?: { description?: string | null } | null
}

/**
 * Reads the description the user gave a photo in Immich.
 *
 * Externals:
 * - Immich API: reads
 */
export class DescriptionReader {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** Null when it is absent or blank. Throws ImmichError. */
  async readDescription(assetId: string): Promise<string | null> {
    const asset = await this.sender.sendJson<AssetAnswer>('GET', `/api/assets/${assetId}`)
    return asset.exifInfo?.description?.trim() || null
  }
}
