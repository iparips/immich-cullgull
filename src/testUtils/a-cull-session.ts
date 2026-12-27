import { vi } from 'vitest'
import { CullAlbum } from '../culling/cull-album'
import { CullState } from '../culling/cull-state'
import { PhotoMarks } from '../culling/photo-marks'
import type { PhotoGroup } from '../culling/photo-group'
import type { CullSession } from '../page/session/cull-session'
import type { Photo } from '../wire/models/photo'
import { aPhoto } from './a-photo'

interface StateFields {
  photos?: Photo[]
  pickedIds?: string[]
  culledIds?: string[]
  archivedIds?: string[]
  groups?: PhotoGroup[]
  currentIndex?: number | null
}

export function aCullState({
  photos = ['a', 'b', 'c'].map((id) => aPhoto({ id, fileName: `${id}.jpg` })),
  pickedIds = [],
  culledIds = [],
  archivedIds = [],
  groups = [],
  currentIndex = null,
}: StateFields = {}): CullState {
  const album = new CullAlbum(
    photos,
    PhotoMarks.build({ pickedIds, culledIds, archivedIds }),
    new Set(),
  )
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
    trashRestOf: vi.fn(() => Promise.resolve()),
    trashCulled: vi.fn(() => Promise.resolve()),
    undoTrash: vi.fn(() => Promise.resolve()),
    ...fields,
  }
}
