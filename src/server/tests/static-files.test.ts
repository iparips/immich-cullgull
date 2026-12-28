// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { StaticFiles } from '../static-files'

describe('StaticFiles', () => {
  describe('read', () => {
    let parent: string
    let files: StaticFiles

    beforeAll(async () => {
      parent = await mkdtemp(join(tmpdir(), 'static-files-'))
      await mkdir(join(parent, 'dist'))
      await writeFile(join(parent, 'dist', 'index.html'), '<h1>Page</h1>')
      await writeFile(join(parent, 'dist', 'main.js'), 'start()')
      await writeFile(join(parent, 'dist', 'logo.bin'), 'logo')
      await writeFile(join(parent, 'secret.txt'), 'secret')
      files = new StaticFiles(join(parent, 'dist'))
    })

    afterAll(() => rm(parent, { recursive: true }))

    it('returns index.html for the root path', async () => {
      const response = await files.read('/')

      expect(await response?.text()).toBe('<h1>Page</h1>')
    })

    it('returns index.html as a page for the address of a photo in an album', async () => {
      const response = await files.read('/album/album-1/photo/photo-1')

      expect(await response?.text()).toBe('<h1>Page</h1>')
      expect(response?.headers.get('content-type')).toBe('text/html; charset=utf-8')
    })

    it('returns null for a path that only starts with the word', async () => {
      expect(await files.read('/albums')).toBeNull()
    })

    it('returns a built script with a JavaScript content type', async () => {
      const response = await files.read('/main.js')

      expect(await response?.text()).toBe('start()')
      expect(response?.headers.get('content-type')).toBe('text/javascript; charset=utf-8')
    })

    it('returns a file of an unlisted kind as plain bytes', async () => {
      const response = await files.read('/logo.bin')

      expect(response?.headers.get('content-type')).toBe('application/octet-stream')
    })

    it('returns null when there is no such file', async () => {
      expect(await files.read('/missing.js')).toBeNull()
    })

    it('returns null when the path climbs out of the folder', async () => {
      expect(await files.read('/../secret.txt')).toBeNull()
    })
  })
})
