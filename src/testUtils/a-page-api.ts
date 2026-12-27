import { vi } from 'vitest'
import { PageApi } from '../page-api/page-api'

/** A PageApi whose every request a test has to answer. */
export function aPageApi() {
  const api = new PageApi(() => Promise.reject(new Error('No request may leave a test')))
  return {
    api,
    listAlbums: vi.spyOn(api, 'listAlbums'),
    readAlbum: vi.spyOn(api, 'readAlbum'),
    readOtherAlbumNames: vi.spyOn(api, 'readOtherAlbumNames'),
    setMark: vi.spyOn(api, 'setMark'),
    markLookedAt: vi.spyOn(api, 'markLookedAt'),
    trash: vi.spyOn(api, 'trash'),
    trashCulled: vi.spyOn(api, 'trashCulled'),
    restore: vi.spyOn(api, 'restore'),
    downloadFullSize: vi.spyOn(api, 'downloadFullSize'),
  }
}
