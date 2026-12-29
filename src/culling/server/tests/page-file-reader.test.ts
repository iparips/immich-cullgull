// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PageFileReader } from '../page-file-reader'
import { StaticFiles } from '../../../shared/server'

describe('PageFileReader', () => {
  describe('read', () => {
    let folder: string
    let files: PageFileReader

    beforeAll(async () => {
      folder = await mkdtemp(join(tmpdir(), 'page-file-reader-'))
      await writeFile(join(folder, 'index.html'), '<h1>Page</h1>')
      files = new PageFileReader(new StaticFiles(folder))
    })

    afterAll(() => rm(folder, { recursive: true }))

    it('returns index.html as a page for the address of a photo in an album', async () => {
      const response = await files.read('/album/album-1/photo/photo-1')

      expect(await response?.text()).toBe('<h1>Page</h1>')
      expect(response?.headers.get('content-type')).toBe('text/html; charset=utf-8')
    })

    it('returns null for a path that only starts with the word', async () => {
      expect(await files.read('/albums')).toBeNull()
    })
  })
})
