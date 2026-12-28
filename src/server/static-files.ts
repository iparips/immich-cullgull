import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
}

export class StaticFiles {
  private readonly folder: string

  constructor(folder: string) {
    this.folder = resolve(folder)
  }

  /** The page for / and the address of any view, or null when there is no such file. */
  async read(path: string): Promise<Response | null> {
    const filePath = resolve(this.folder, `.${StaticFiles.isPage(path) ? '/index.html' : path}`)
    if (!filePath.startsWith(this.folder + sep)) return null
    const contents = await readFile(filePath).catch(() => null)
    if (contents === null) return null
    const contentType = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream'
    return new Response(new Uint8Array(contents), { headers: { 'content-type': contentType } })
  }

  private static isPage(path: string): boolean {
    return path === '/' || path.startsWith('/album/')
  }
}
