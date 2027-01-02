import { PixelfedSession } from '../pixelfed/models/pixelfed-session'
import { ServerLimits } from '../pixelfed/models/server-limits'
import type { TokenCipher } from '../secrets'
import type { SqlDatabase } from '../store'
import type { PixelfedAccount } from './models/pixelfed-account'

const PLATFORM = 'pixelfed'
const INSERT = `INSERT OR REPLACE INTO account (
  platform, server, account_id, username, sealed_token, expires_at,
  max_characters, max_photos, max_photo_bytes, max_alt_characters
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
const UPDATE_LIMITS = `UPDATE account SET
  max_characters = ?, max_photos = ?, max_photo_bytes = ?, max_alt_characters = ?
  WHERE platform = ?`

interface AccountRow {
  server: string
  account_id: string
  username: string
  sealed_token: string
  expires_at: string
  max_characters: number
  max_photos: number
  max_photo_bytes: number
  max_alt_characters: number
}

/**
 * Keeps the one connected account in the database, with its token sealed.
 *
 * Externals:
 * - Posting database: reads, writes
 * - Key file: reads
 */
export class AccountRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly cipher: TokenCipher,
  ) {}

  find(): PixelfedAccount | null {
    const row = this.findRow()
    return row ? AccountRepository.buildAccount(row) : null
  }

  /** Null when there is no account, or the key does not open its token. */
  async openSession(): Promise<PixelfedSession | null> {
    const row = this.findRow()
    if (!row) return null
    const purpose = AccountRepository.buildPurpose(row.server)
    const token = await this.cipher.open(row.sealed_token, purpose)
    return token === null ? null : new PixelfedSession(row.server, token)
  }

  /** Replaces the account stored before. */
  async save(account: PixelfedAccount, token: string): Promise<void> {
    const { server, id, username, expiresAt, limits } = account
    const sealedToken = await this.cipher.seal(token, AccountRepository.buildPurpose(server))
    const { maxCharacters, maxPhotos, maxPhotoBytes, maxAltCharacters } = limits
    const limitValues = [maxCharacters, maxPhotos, maxPhotoBytes, maxAltCharacters]
    this.database
      .prepare(INSERT)
      .run(PLATFORM, server, id, username, sealedToken, expiresAt, ...limitValues)
  }

  /** Changes nothing else of the account, its sealed token included. */
  saveLimits({ maxCharacters, maxPhotos, maxPhotoBytes, maxAltCharacters }: ServerLimits): void {
    this.database
      .prepare(UPDATE_LIMITS)
      .run(maxCharacters, maxPhotos, maxPhotoBytes, maxAltCharacters, PLATFORM)
  }

  private findRow(): AccountRow | null {
    const statement = this.database.prepare('SELECT * FROM account WHERE platform = ?')
    return (statement.get(PLATFORM) as AccountRow | null | undefined) ?? null
  }

  private static buildAccount(row: AccountRow): PixelfedAccount {
    return {
      server: row.server,
      id: row.account_id,
      username: row.username,
      expiresAt: row.expires_at,
      limits: new ServerLimits(
        row.max_characters,
        row.max_photos,
        row.max_photo_bytes,
        row.max_alt_characters,
      ),
    }
  }

  private static buildPurpose(server: string): string {
    return `access-token ${server}`
  }
}
