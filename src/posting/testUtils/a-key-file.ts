import { randomBytes } from 'node:crypto'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** The path of a new file holding a random key. */
export async function aKeyFile(): Promise<string> {
  const path = join(await mkdtemp(join(tmpdir(), 'cullgull-key-')), 'posting.key')
  await writeFile(path, `${randomBytes(32).toString('base64')}\n`)
  return path
}
