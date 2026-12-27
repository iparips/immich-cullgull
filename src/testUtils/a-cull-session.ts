import { vi } from 'vitest'
import { CullAlbum } from '../culling/cull-album'
import { CullState } from '../culling/cull-state'
import type { PhotoGroup } from '../culling/photo-group'
import type { CullSession } from '../page/session/cull-session'
import type { Photo } from '../wire/models/photo'
import { aPhoto } from './a-photo'

interface StateFields {
  photos?: Photo[]
  pickedIds?: string[]
  culledIds?: string[]
  groups?: PhotoGroup[]
  currentIndex?: number | null
}

export function aCullState({
  photos = ['a', 'b', 'c'].map((id) => aPhoto({ id, fileName: `${id}.jpg` })),
  pickedIds = [],
  culledIds = [],
  groups = [],
  currentIndex = null,
}: StateFields = {}): CullState {
  const album = new CullAlbum(photos, new Set(pickedIds), new Set(), new Set(culledIds))
  return new CullState(album, groups, currentIndex)
}

/** A session ready to trash, whose changes are all mocks. */
export function aCullSession(fields: Partial<CullSession> = {}): CullSession {
  return {
    state: aCullState(),
    otherAlbumNames: {},
    hasUnsavedMarks: false,
    isTrashOn: true,
    isTrashing: false,
    fullSizePixelBudget: 400_000_000,
    message: null,
    trashedIds: [],
    toggleMark: vi.fn(() => Promise.resolve()),
    update: vi.fn(),
    moveOn: vi.fn(() => Promise.resolve()),
    trashRestOfGroup: vi.fn(() => Promise.resolve()),
    trashSelection: vi.fn(() => Promise.resolve()),
    trashCulled: vi.fn(() => Promise.resolve()),
    undoTrash: vi.fn(() => Promise.resolve()),
    ...fields,
  }
}
