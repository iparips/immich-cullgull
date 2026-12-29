import { PixelfedApp } from '../pixelfed/models/pixelfed-app'
import type { TokenCipher } from '../secrets'
import type { SqlDatabase } from '../store'

interface AppRow {
  client_id: string
  sealed_secret: string
}

/** Cullgull's registration with each server, kept in the database. */
export class AppRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly cipher: TokenCipher,
  ) {}

  /** Null when none is stored, or the key does not open its secret. */
  async find(server: string): Promise<PixelfedApp | null> {
    const row = this.database
      .prepare('SELECT client_id, sealed_secret FROM app WHERE server = ?')
      .get(server) as AppRow | null | undefined
    if (!row) return null
    const secret = await this.cipher.open(row.sealed_secret, AppRepository.buildPurpose(server))
    return secret === null ? null : new PixelfedApp(server, row.client_id, secret)
  }

  /** Replaces the one stored for the same server. */
  async save({ server, clientId, secret }: PixelfedApp): Promise<void> {
    const sealedSecret = await this.cipher.seal(secret, AppRepository.buildPurpose(server))
    this.database
      .prepare('INSERT OR REPLACE INTO app (server, client_id, sealed_secret) VALUES (?, ?, ?)')
      .run(server, clientId, sealedSecret)
  }

  /** Throws PostingRefusal when nothing could be sealed. Checked before asking a server for an app. */
  requireKey(): Promise<void> {
    return this.cipher.requireKey()
  }

  private static buildPurpose(server: string): string {
    return `app-secret ${server}`
  }
}
