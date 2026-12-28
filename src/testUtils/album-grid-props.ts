import { vi } from 'vitest'
import { GridArrangement } from '../page/hooks/grid/grid-arrangement'
import { aPageApi } from './a-page-api'

/** What AlbumGrid is given besides its session, with a fresh mock for each callback. */
export function albumGridProps() {
  return {
    viewedId: null,
    returnPlace: null,
    arrangement: new GridArrangement('all', null, false),
    canDeleteUnpicked: true,
    onArrange: vi.fn(),
    onLeave: vi.fn(),
    onCompare: vi.fn(),
    onView: vi.fn(),
    api: aPageApi().api,
    openAlbum: { id: 'album-1', name: 'Holiday' },
    startSelectedIds: [],
    onSummarise: vi.fn(),
  }
}
