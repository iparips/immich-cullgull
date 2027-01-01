// @vitest-environment node
import { randomBytes } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import { ServerLimits } from '../../pixelfed/models/server-limits'
import { TokenCipher } from '../../secrets'
import type { SqlDatabase } from '../../store'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AccountRepository } from '../account-repository'

const server = 'https://pixelfed.example'
const account = {
  server,
  id: '1',
  username: 'ada',
  expiresAt: '2027-05-01T10:00:00.000Z',
  limits: new ServerLimits(500, 4, 15_000_000, 1000),
}

describe('AccountRepository', () => {
  let keyFile: string
  let database: SqlDatabase
  let repository: AccountRepository

  beforeEach(async () => {
    keyFile = await aKeyFile()
    database = openTestDatabase()
    repository = new AccountRepository(database, new TokenCipher(keyFile))
  })

  describe('when nothing is saved', () => {
    it('finds no account', () => {
      expect(repository.find()).toBeNull()
    })

    it('opens no session', async () => {
      expect(await repository.openSession()).toBeNull()
    })
  })

  describe('when an account is saved', () => {
    beforeEach(() => repository.save(account, 'a-token'))

    it('finds it, with its limits', () => {
      expect(repository.find()).toEqual(account)
    })

    it('opens a session with its server and token', async () => {
      expect(await repository.openSession()).toEqual({ server, token: 'a-token' })
    })

    it('leaves no token in the table as text', () => {
      const rows = database.prepare('SELECT * FROM account').all()

      expect(JSON.stringify(rows)).not.toContain('a-token')
    })

    it('changes the limits alone from saveLimits, and its token still opens', async () => {
      repository.saveLimits(new ServerLimits(2000, 20, 8_000_000, 500))

      expect(repository.find()).toEqual({
        ...account,
        limits: {
          maxCharacters: 2000,
          maxPhotos: 20,
          maxPhotoBytes: 8_000_000,
          maxAltCharacters: 500,
        },
      })
      expect(await repository.openSession()).toEqual({ server, token: 'a-token' })
    })

    it('replaces it when another is saved', async () => {
      const other = aPixelfedAccount({ server: 'https://other.example', username: 'grace' })

      await repository.save(other, 'another-token')

      expect(repository.find()).toEqual(other)
      expect(database.prepare('SELECT * FROM account').all()).toHaveLength(1)
    })

    describe('and the key file was replaced since', () => {
      beforeEach(() => writeFile(keyFile, randomBytes(32).toString('base64')))

      it('still finds the account', () => {
        expect(repository.find()).toEqual(account)
      })

      it('opens no session', async () => {
        expect(await repository.openSession()).toBeNull()
      })
    })
  })
})
