// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RecentAlbumRepository } from '../recent-album-repository'

describe('RecentAlbumRepository', () => {
  let folder: string
  let filePath: string

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'recent-albums-'))
    filePath = join(folder, 'last-album.txt')
  })

  afterEach(() => rm(folder, { recursive: true }))

  describe('read', () => {
    it('returns none when there is no file yet', async () => {
      expect(await new RecentAlbumRepository(filePath).read()).toEqual([])
    })

    it('returns the IDs in the order of their lines', async () => {
      await writeFile(filePath, 'album-2\nalbum-1\n')

      expect(await new RecentAlbumRepository(filePath).read()).toEqual(['album-2', 'album-1'])
    })

    it('rejects when the file is there but cannot be read', async () => {
      await expect(new RecentAlbumRepository(folder).read()).rejects.toThrow('EISDIR')
    })
  })

  describe('add', () => {
    it('creates the folder and file on first use', async () => {
      const repository = new RecentAlbumRepository(join(folder, 'state', 'last-album.txt'))

      await repository.add('album-1')

      expect(await repository.read()).toEqual(['album-1'])
    })

    it('moves an album added to again to the front, and lists it once', async () => {
      await writeFile(filePath, 'album-2\nalbum-1\n')
      const repository = new RecentAlbumRepository(filePath)

      await repository.add('album-1')

      expect(await repository.read()).toEqual(['album-1', 'album-2'])
    })

    it('forgets the oldest beyond ten', async () => {
      const ids = Array.from({ length: 10 }, (_, index) => `album-${index}`)
      await writeFile(filePath, ids.join('\n'))
      const repository = new RecentAlbumRepository(filePath)

      await repository.add('new')

      expect(await repository.read()).toEqual(['new', ...ids.slice(0, 9)])
    })

    it('keeps both of two albums added to at once', async () => {
      const repository = new RecentAlbumRepository(filePath)

      await Promise.all([repository.add('album-1'), repository.add('album-2')])

      expect(await repository.read()).toEqual(['album-2', 'album-1'])
    })
  })
})
