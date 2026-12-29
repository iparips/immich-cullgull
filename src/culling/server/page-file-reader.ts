import type { StaticFiles } from '../../shared/server'

export class PageFileReader {
  constructor(private readonly files: StaticFiles) {}

  /** The page for / and the address of any view, or null when there is no such file. */
  read(path: string): Promise<Response | null> {
    return this.files.read(path.startsWith('/album/') ? '/' : path)
  }
}
