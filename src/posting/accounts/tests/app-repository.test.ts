// @vitest-environment node
import { rm, writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { PixelfedApp } from '../../pixelfed/models/pixelfed-app'
import { TokenCipher } from '../../secrets'
import type { SqlDatabase } from '../../store'
import { aKeyFile } from '../../testUtils/a-key-file'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AppRepository } from '../app-repository'

const server = 'https://pixelfed.example'

describe('AppRepository', () => {
  let keyFile: string
  let database: SqlDatabase
  let repository: AppRepository

  beforeEach(async () => {
    keyFile = await aKeyFile()
    database = openTestDatabase()
    repository = new AppRepository(database, new TokenCipher(keyFile))
  })

  describe('when an app is saved', () => {
    beforeEach(() => repository.save(new PixelfedApp(server, '7', 'a-secret')))

    it('finds it by its server', async () => {
      expect(await repository.find(server)).toEqual({
        server,
        clientId: '7',
        secret: 'a-secret',
        wasAccepted: false,
      })
    })

    it('finds nothing by another server', async () => {
      expect(await repository.find('https://other.example')).toBeNull()
    })

    it('replaces it when another is saved for that server', async () => {
      await repository.save(new PixelfedApp(server, '8', 'another-secret', true))

      expect(await repository.find(server)).toEqual({
        server,
        clientId: '8',
        secret: 'another-secret',
        wasAccepted: true,
      })
    })

    it('leaves no secret in the table as text', () => {
      expect(JSON.stringify(database.prepare('SELECT * FROM app').all())).not.toContain('a-secret')
    })

    it('finds nothing when the key file was replaced since', async () => {
      await writeFile(keyFile, randomBytes(32).toString('base64'))

      expect(await repository.find(server)).toBeNull()
    })
  })

  it('refuses in requireKey when the key file is missing', async () => {
    await rm(keyFile)

    await expect(repository.requireKey()).rejects.toThrow(PostingRefusal)
  })
})
