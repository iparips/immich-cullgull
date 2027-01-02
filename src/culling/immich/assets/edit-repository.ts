import type { PhotoEdit } from '../../wire/models/crops/photo-edit'
import { ImmichError, type ImmichRequestSender } from '../../../shared/immich'

/**
 * Reads and replaces the edits Immich keeps beside a photo, whose file they leave alone.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class EditRepository {
  constructor(private readonly sender: ImmichRequestSender) {}

  /** In the order Immich applies them. */
  async read(photoId: string): Promise<PhotoEdit[]> {
    const { edits } = await this.sender
      .sendJson<{ edits: PhotoEdit[] }>('GET', EditRepository.getPath(photoId))
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, { 403: 'The API key lacks asset.edit.get.' }),
      )
    // Each comes with an ID, which Immich does not take back.
    return edits.map(({ action, parameters }) => ({ action, parameters }) as PhotoEdit)
  }

  async replace(photoId: string, edits: readonly PhotoEdit[]): Promise<void> {
    if (edits.length === 0) return this.deleteAll(photoId)
    await this.sender
      .sendJson('PUT', EditRepository.getPath(photoId), { edits })
      .catch((error: unknown) => EditRepository.throwRefusal(error, 'asset.edit.create'))
  }

  private async deleteAll(photoId: string): Promise<void> {
    await this.sender
      .sendJson('DELETE', EditRepository.getPath(photoId))
      .catch((error: unknown) => EditRepository.throwRefusal(error, 'asset.edit.delete'))
  }

  private static throwRefusal(error: unknown, permission: string): never {
    const reason = error instanceof ImmichError ? error.reason : null
    return ImmichError.throwExplained(error, {
      400: `Immich refused the crop: ${reason ?? 'it did not say why'}.`,
      403: `The API key lacks ${permission}.`,
    })
  }

  private static getPath(photoId: string): string {
    return `/api/assets/${photoId}/edits`
  }
}
