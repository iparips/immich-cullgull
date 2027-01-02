import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { PostingRefusal } from '../models/posting-refusal'

const ALGORITHM = 'aes-256-gcm'
const VERSION = 'v1'
const KEY_BYTES = 32
const NONCE_BYTES = 12
const TAG_BYTES = 16

/**
 * Seals text for one purpose, so that a sealed value is of no use in another's place.
 *
 * Externals:
 * - Key file: reads
 */
export class TokenCipher {
  constructor(private readonly keyFilePath: string) {}

  /** Throws PostingRefusal when the key file is missing or is not 32 bytes. */
  async requireKey(): Promise<void> {
    await this.readRequiredKey()
  }

  /** Throws as requireKey does. */
  async seal(text: string, purpose: string): Promise<string> {
    const key = await this.readRequiredKey()
    const nonce = randomBytes(NONCE_BYTES)
    const cipher = createCipheriv(ALGORITHM, key, nonce).setAAD(Buffer.from(purpose))
    const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
    const parts = [nonce, cipher.getAuthTag(), data].map((part) => part.toString('base64url'))
    return [VERSION, ...parts].join('.')
  }

  /** Null when the key is missing, is another key, or the purpose differs. */
  async open(sealed: string, purpose: string): Promise<string | null> {
    const key = await this.readKey()
    if (key?.length !== KEY_BYTES) return null
    try {
      return TokenCipher.decipher(sealed, purpose, key)
    } catch {
      return null
    }
  }

  private static decipher(sealed: string, purpose: string, key: Buffer): string {
    const [nonce, tag, data] = sealed
      .split('.')
      .slice(1)
      .map((part) => Buffer.from(part, 'base64url'))
    const decipher = createDecipheriv(ALGORITHM, key, nonce, { authTagLength: TAG_BYTES })
    decipher.setAAD(Buffer.from(purpose)).setAuthTag(tag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
  }

  private async readRequiredKey(): Promise<Buffer> {
    const key = await this.readKey()
    if (key === null) {
      throw new PostingRefusal(
        'secrets/posting.key is missing. Run make start, then connect again.',
      )
    }
    if (key.length === KEY_BYTES) return key
    throw new PostingRefusal(
      'secrets/posting.key is damaged. Delete it, run make start, then connect again.',
    )
  }

  /** Read on each call, so that a restored file works at once. Null when it is missing. */
  private async readKey(): Promise<Buffer | null> {
    const contents = await readFile(this.keyFilePath, 'utf8').catch(() => null)
    return contents === null ? null : Buffer.from(contents, 'base64')
  }
}
