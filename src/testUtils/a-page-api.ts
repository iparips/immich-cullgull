import { vi } from 'vitest'
import { PageApi } from '../page-api/page-api'

function spyOnAlbumChanges(api: PageApi) {
  return {
    listAddableAlbums: vi.spyOn(api, 'listAddableAlbums'),
    addToAlbum: vi.spyOn(api, 'addToAlbum'),
    addToNewAlbum: vi.spyOn(api, 'addToNewAlbum'),
    removeFromAlbum: vi.spyOn(api, 'removeFromAlbum'),
    putBackInAlbum: vi.spyOn(api, 'putBackInAlbum'),
  }
}

function spyOnCrops(api: PageApi) {
  return {
    readCropStart: vi.spyOn(api, 'readCropStart'),
    saveCrop: vi.spyOn(api, 'saveCrop'),
    undoCrop: vi.spyOn(api, 'undoCrop'),
  }
}

/** A PageApi whose every request a test has to answer. */
export function aPageApi() {
  const api = new PageApi(() => Promise.reject(new Error('No request may leave a test')))
  return {
    api,
    listAlbums: vi.spyOn(api, 'listAlbums'),
    readAlbum: vi.spyOn(api, 'readAlbum'),
    readOtherAlbums: vi.spyOn(api, 'readOtherAlbums'),
    setMark: vi.spyOn(api, 'setMark'),
    setFavourite: vi.spyOn(api, 'setFavourite'),
    markLookedAt: vi.spyOn(api, 'markLookedAt'),
    applyMarks: vi.spyOn(api, 'applyMarks'),
    archive: vi.spyOn(api, 'archive'),
    readWeeklyPicks: vi.spyOn(api, 'readWeeklyPicks'),
    undo: vi.spyOn(api, 'undo'),
    ...spyOnAlbumChanges(api),
    ...spyOnCrops(api),
    downloadFullSize: vi.spyOn(api, 'downloadFullSize'),
  }
}
