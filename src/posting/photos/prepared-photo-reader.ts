import { ConcurrencyLimiter } from '../../shared/concurrency'
import type { FoundPhoto } from '../immich/models/found-photo'
import type { PhotoPreparer } from './photo-preparer'
import { PhotoRecipe } from './photo-recipe'
import type { PreparedPhotoRepository } from './prepared-photo-repository'

const PREPARED_AT_ONCE = 2

/**
 * Gives the file to send for a photo, making it the first time.
 *
 * Externals:
 * - Immich API: reads
 * - Prepared pictures folder: reads, writes
 */
export class PreparedPhotoReader {
  private readonly limiter = new ConcurrencyLimiter(PREPARED_AT_ONCE)

  constructor(
    private readonly preparer: PhotoPreparer,
    private readonly repository: PreparedPhotoRepository,
  ) {}

  /** From disk, or prepared and saved. */
  async read(photo: FoundPhoto, maxBytes: number): Promise<Buffer> {
    const key = PhotoRecipe.buildKey(photo, maxBytes)
    const saved = await this.repository.read(key)
    return saved ?? this.limiter.run(() => this.prepare(key, photo, maxBytes))
  }

  private async prepare(key: string, photo: FoundPhoto, maxBytes: number): Promise<Buffer> {
    const bytes = await this.preparer.prepare(photo, maxBytes)
    await this.repository.save(key, bytes)
    return bytes
  }
}
