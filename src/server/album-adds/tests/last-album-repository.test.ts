// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LastAlbumRepository } from '../last-album-repository'

describe('LastAlbumRepository', () => {
  let folder: string
  let filePath: string

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'last-album-'))
    filePath = join(folder, 'last-album.txt')
  })

  afterEach(() => rm(folder, { recursive: true }))

  describe('read', () => {
    it('returns null when there is no file yet', async () => {
      expect(await new LastAlbumRepository(filePath).read()).toBeNull()
    })

    it('returns null when the file is empty', async () => {
      await writeFile(filePath, '')

      expect(await new LastAlbumRepository(filePath).read()).toBeNull()
    })

    it('returns the ID without its line break', async () => {
      await writeFile(filePath, 'album-1\n')

      expect(await new LastAlbumRepository(filePath).read()).toBe('album-1')
    })

    it('rejects when the file is there but cannot be read', async () => {
      await expect(new LastAlbumRepository(folder).read()).rejects.toThrow('EISDIR')
    })
  })

  describe('write', () => {
    it('creates the folder and file on first use', async () => {
      const repository = new LastAlbumRepository(join(folder, 'state', 'last-album.txt'))

      await repository.write('album-1')

      expect(await repository.read()).toBe('album-1')
    })

    it('replaces the earlier ID', async () => {
      const repository = new LastAlbumRepository(filePath)
      await repository.write('album-1')

      await repository.write('album-2')

      expect(await repository.read()).toBe('album-2')
    })
  })
})
