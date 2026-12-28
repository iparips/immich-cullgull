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
    setFavourite: vi.spyOn(api, 'setFavourite'),
    markLookedAt: vi.spyOn(api, 'markLookedAt'),
    applyMarks: vi.spyOn(api, 'applyMarks'),
    archive: vi.spyOn(api, 'archive'),
    readWeeklyPicks: vi.spyOn(api, 'readWeeklyPicks'),
    undo: vi.spyOn(api, 'undo'),
    listAddableAlbums: vi.spyOn(api, 'listAddableAlbums'),
    addToAlbum: vi.spyOn(api, 'addToAlbum'),
    addToNewAlbum: vi.spyOn(api, 'addToNewAlbum'),
    downloadFullSize: vi.spyOn(api, 'downloadFullSize'),
  }
}
