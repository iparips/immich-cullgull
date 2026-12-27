// @vitest-environment node
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LookedAtRepository } from '../looked-at-repository'

describe('LookedAtRepository', () => {
  let folder: string
  let filePath: string

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'looked-at-'))
    filePath = join(folder, 'looked-at.txt')
  })

  afterEach(() => rm(folder, { recursive: true }))

  describe('readAll', () => {
    it('returns an empty set when there is no file yet', async () => {
      expect(await new LookedAtRepository(filePath).readAll()).toEqual(new Set())
    })

    it('returns each ID once when one repeats and the last line is blank', async () => {
      await writeFile(filePath, 'a\nb\na\n')

      expect(await new LookedAtRepository(filePath).readAll()).toEqual(new Set(['a', 'b']))
    })

    it('rejects when the file is there but cannot be read', async () => {
      await expect(new LookedAtRepository(folder).readAll()).rejects.toThrow('EISDIR')
    })
  })

  describe('add', () => {
    it('creates the folder and file on first use', async () => {
      const newPath = join(folder, 'state', 'looked-at.txt')

      await new LookedAtRepository(newPath).add(['a', 'b'])

      expect(await readFile(newPath, 'utf8')).toBe('a\nb\n')
    })

    it('keeps the IDs already in the file and adds the new ones', async () => {
      await writeFile(filePath, 'a\n')

      await new LookedAtRepository(filePath).add(['b'])

      expect(await readFile(filePath, 'utf8')).toBe('a\nb\n')
    })

    it('writes nothing when no IDs are given', async () => {
      await new LookedAtRepository(filePath).add([])

      await expect(access(filePath)).rejects.toThrow('ENOENT')
    })
  })
})
