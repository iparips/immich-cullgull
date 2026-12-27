import { appendFile, mkdir, readFile } from 'node:fs/promises'
import { dirname } from 'node:path'

/** Looked-at photos, one ID per line in a file, kept until the file is deleted. */
export class LookedAtRepository {
  constructor(private readonly filePath: string) {}

  async readAll(): Promise<Set<string>> {
    const text = await readFile(this.filePath, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return ''
      throw error
    })
    return new Set(text.split('\n').filter((line) => line !== ''))
  }

  async add(photoIds: string[]): Promise<void> {
    if (photoIds.length === 0) return
    await mkdir(dirname(this.filePath), { recursive: true })
    await appendFile(this.filePath, photoIds.map((id) => `${id}\n`).join(''))
  }
}
