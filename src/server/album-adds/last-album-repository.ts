import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

/** The last album this page added to, kept in a file until that is deleted. */
export class LastAlbumRepository {
  constructor(private readonly filePath: string) {}

  /** Null when there is none. */
  async read(): Promise<string | null> {
    const text = await readFile(this.filePath, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return ''
      throw error
    })
    return text.trim() || null
  }

  async write(albumId: string): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true })
    await writeFile(this.filePath, `${albumId}\n`)
  }
}
