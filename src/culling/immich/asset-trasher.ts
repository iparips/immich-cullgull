import type { ImmichRequestSender } from '../../shared/immich'

/**
 * Moves photos to Immich's trash and back, and says whether the trash is on.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class AssetTrasher {
  constructor(private readonly sender: ImmichRequestSender) {}

  async isTrashOn(): Promise<boolean> {
    const { trash } = await this.sender.sendJson<{ trash: boolean }>('GET', '/api/server/features')
    return trash
  }

  async trash(photoIds: string[]): Promise<void> {
    await this.sender.sendJson('DELETE', '/api/assets', { ids: photoIds })
  }

  /** Photos not in the trash are left as they are. */
  async restore(photoIds: string[]): Promise<void> {
    await this.sender.sendJson('POST', '/api/trash/restore/assets', { ids: photoIds })
  }
}
