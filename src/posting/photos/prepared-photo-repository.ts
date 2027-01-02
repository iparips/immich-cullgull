import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Keeps the files as they are sent, in a folder under their keys.
 *
 * Externals:
 * - Prepared pictures folder: reads, writes
 */
export class PreparedPhotoRepository {
  constructor(private readonly folder: string) {}

  /** Null when it has not been prepared. */
  async read(key: string): Promise<Buffer | null> {
    return readFile(this.getPath(key)).catch(() => null)
  }

  /** Writes beside the name, then renames, so that no half-written file has a key. */
  async save(key: string, bytes: Buffer): Promise<void> {
    await mkdir(this.folder, { recursive: true })
    const partPath = join(this.folder, `${key}.${crypto.randomUUID()}.part`)
    await writeFile(partPath, bytes)
    await rename(partPath, this.getPath(key))
  }

  /** Keeps a file still being written under one of the keys. */
  async deleteAllBut(keys: ReadonlySet<string>): Promise<void> {
    const names = await readdir(this.folder).catch(() => [])
    const unused = names.filter((name) => !keys.has(name.split('.')[0]))
    await Promise.all(unused.map((name) => rm(join(this.folder, name), { force: true })))
  }

  private getPath(key: string): string {
    return join(this.folder, `${key}.jpg`)
  }
}
