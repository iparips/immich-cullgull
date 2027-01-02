import type { SqlDatabase } from '../store'

/**
 * Keeps what the user chose in Settings, by name, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class SettingRepository {
  constructor(private readonly database: SqlDatabase) {}

  /** Null when it was never saved. */
  findValue(name: string): string | null {
    const row = this.database.prepare('SELECT value FROM setting WHERE name = ?').get(name)
    return (row as { value: string } | null | undefined)?.value ?? null
  }

  saveValue(name: string, value: string): void {
    this.database.prepare('INSERT OR REPLACE INTO setting VALUES (?, ?)').run(name, value)
  }
}
