import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { ConcurrencyLimiter } from '../../../shared/concurrency'

/** More than the menu shows, since it leaves out those that hold the photos already. */
const MOST_KEPT = 10

/**
 * Keeps the albums this page last added to, one ID per line in a file, until that is deleted.
 *
 * Externals:
 * - State folder: reads, writes
 */
export class RecentAlbumRepository {
  /** One at a time, or two adds that end together would each write without the other. */
  private readonly queue = new ConcurrencyLimiter(1)

  constructor(private readonly filePath: string) {}

  /** The latest first. */
  async read(): Promise<string[]> {
    const text = await readFile(this.filePath, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return ''
      throw error
    })
    return text.split('\n').filter((line) => line !== '')
  }

  /** Puts the album first, and forgets the oldest beyond MOST_KEPT. */
  async add(albumId: string): Promise<void> {
    await this.queue.run(async () => {
      const others = (await this.read()).filter((id) => id !== albumId)
      const kept = [albumId, ...others].slice(0, MOST_KEPT)
      await mkdir(dirname(this.filePath), { recursive: true })
      await writeFile(this.filePath, kept.map((id) => `${id}\n`).join(''))
    })
  }
}
