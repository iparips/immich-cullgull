// @vitest-environment node
import { mkdtemp, readdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { PreparedPhotoRepository } from '../prepared-photo-repository'

describe('PreparedPhotoRepository', () => {
  let folder: string
  let repository: PreparedPhotoRepository

  beforeEach(async () => {
    folder = join(await mkdtemp(join(tmpdir(), 'cullgull-prepared-')), 'prepared')
    repository = new PreparedPhotoRepository(folder)
  })

  it('reads null for a key never saved', async () => {
    expect(await repository.read('a')).toBeNull()
  })

  it('reads the same bytes once saved, having made the folder', async () => {
    await repository.save('a', Buffer.from('a picture'))

    expect(await repository.read('a')).toEqual(Buffer.from('a picture'))
    expect(await readdir(folder)).toEqual(['a.jpg'])
  })

  describe('deleteAllBut', () => {
    it('keeps the files of the keys given, and deletes the rest', async () => {
      await repository.save('a', Buffer.from('a picture'))
      await repository.save('b', Buffer.from('another'))
      await writeFile(join(folder, 'a.being-written.part'), '')

      await repository.deleteAllBut(new Set(['a']))

      expect((await readdir(folder)).sort()).toEqual(['a.being-written.part', 'a.jpg'])
    })

    it('does nothing when there is no folder', async () => {
      await expect(repository.deleteAllBut(new Set())).resolves.toBeUndefined()
    })
  })
})
