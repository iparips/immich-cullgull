import { PixelfedApp } from '../pixelfed/models/pixelfed-app'
import type { TokenCipher } from '../secrets'
import type { SqlDatabase } from '../store'

const INSERT = `INSERT OR REPLACE INTO app (server, client_id, sealed_secret, was_accepted)
  VALUES (?, ?, ?, ?)`

interface AppRow {
  client_id: string
  sealed_secret: string
  was_accepted: number
}

/**
 * Keeps Cullgull's registration with each server in the database, with its secret sealed.
 *
 * Externals:
 * - Posting database: reads, writes
 * - Key file: reads
 */
export class AppRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly cipher: TokenCipher,
  ) {}

  /** Null when none is stored, or the key does not open its secret. */
  async find(server: string): Promise<PixelfedApp | null> {
    const row = this.database
      .prepare('SELECT client_id, sealed_secret, was_accepted FROM app WHERE server = ?')
      .get(server) as AppRow | null | undefined
    if (!row) return null
    const secret = await this.cipher.open(row.sealed_secret, AppRepository.buildPurpose(server))
    if (secret === null) return null
    return new PixelfedApp(server, row.client_id, secret, row.was_accepted === 1)
  }

  /** Replaces the one stored for the same server. */
  async save({ server, clientId, secret, wasAccepted }: PixelfedApp): Promise<void> {
    const sealedSecret = await this.cipher.seal(secret, AppRepository.buildPurpose(server))
    this.database.prepare(INSERT).run(server, clientId, sealedSecret, wasAccepted ? 1 : 0)
  }

  /** Throws PostingRefusal when nothing could be sealed. Checked before asking a server for an app. */
  requireKey(): Promise<void> {
    return this.cipher.requireKey()
  }

  private static buildPurpose(server: string): string {
    return `app-secret ${server}`
  }
}
