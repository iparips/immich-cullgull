// @vitest-environment node
import { writeFile } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aKeyFile } from '../../testUtils/a-key-file'
import { TokenCipher } from '../token-cipher'

describe('TokenCipher', () => {
  describe('when the key file is present', () => {
    let cipher: TokenCipher

    beforeEach(async () => {
      cipher = new TokenCipher(await aKeyFile())
    })

    it('opens what it sealed when the purpose is the same', async () => {
      const sealed = await cipher.seal('a token', 'access-token')

      expect(await cipher.open(sealed, 'access-token')).toBe('a token')
    })

    it('seals the same text differently each time', async () => {
      const first = await cipher.seal('a token', 'access-token')
      const second = await cipher.seal('a token', 'access-token')

      expect(first).not.toBe(second)
    })

    it('opens nothing for another purpose', async () => {
      const sealed = await cipher.seal('a token', 'access-token')

      expect(await cipher.open(sealed, 'app-secret')).toBeNull()
    })

    it('opens nothing when a character was changed', async () => {
      const sealed = await cipher.seal('a token', 'access-token')
      const dataStart = sealed.lastIndexOf('.') + 1
      const other = sealed[dataStart] === 'A' ? 'B' : 'A'
      const changed = sealed.slice(0, dataStart) + other + sealed.slice(dataStart + 1)

      expect(await cipher.open(changed, 'access-token')).toBeNull()
    })

    it('opens nothing under another key', async () => {
      const sealed = await cipher.seal('a token', 'access-token')
      const cipherWithAnotherKey = new TokenCipher(await aKeyFile())

      expect(await cipherWithAnotherKey.open(sealed, 'access-token')).toBeNull()
    })

    it('opens nothing from text that was never sealed', async () => {
      expect(await cipher.open('a token', 'access-token')).toBeNull()
    })
  })

  describe('when the key file is missing', () => {
    const cipher = new TokenCipher('/nowhere/posting.key')
    const refusal = new PostingRefusal(
      'secrets/posting.key is missing. Run make start, then connect again.',
    )

    it('refuses to seal, naming make start', async () => {
      await expect(cipher.seal('a token', 'access-token')).rejects.toThrow(refusal)
    })

    it('refuses in requireKey, naming make start', async () => {
      await expect(cipher.requireKey()).rejects.toThrow(refusal)
    })

    it('opens nothing', async () => {
      expect(await cipher.open('v1.a.b.c', 'access-token')).toBeNull()
    })
  })

  it('refuses to seal when the key file has the wrong length', async () => {
    const path = await aKeyFile()
    await writeFile(path, Buffer.from('short').toString('base64'))

    await expect(new TokenCipher(path).seal('a token', 'access-token')).rejects.toThrow(
      new PostingRefusal(
        'secrets/posting.key is damaged. Delete it, run make start, then connect again.',
      ),
    )
  })
})
