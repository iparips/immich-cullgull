import { vi } from 'vitest'
import { CullAlbum } from '../rules/cull-album'
import { CullState } from '../rules/cull-state'
import { PhotoMarks } from '../rules/photo-marks'
import type { PhotoGroup } from '../rules/photo-group'
import type { CullSession } from '../page/session/cull-session'
import { ReplacedPhotos } from '../page/session/crops/replaced-photos'
import { UndoHistory } from '../page/session/undo/undo-history'
import type { Photo } from '../../shared/wire/models/photo'
import { aPhoto } from '../../shared/testUtils/a-photo'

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
  const album = new CullAlbum(photos, PhotoMarks.build({ pickedIds, culledIds }), new Set())
  return new CullState(album, groups, currentIndex)
}

const aMockChange = () => vi.fn(() => Promise.resolve())

function buildMockChanges() {
  return {
    toggleMark: aMockChange(),
    cull: aMockChange(),
    toggleFavourite: aMockChange(),
    update: vi.fn(),
    moveOn: aMockChange(),
    trashGroupUnpicked: aMockChange(),
    trashUnpicked: vi.fn(() => Promise.resolve(true)),
    trashCulled: aMockChange(),
    archivePhotos: vi.fn(() => Promise.resolve(true)),
    undo: aMockChange(),
    saveCrop: aMockChange(),
    forgetEarlierCrop: vi.fn(),
    addToAlbum: aMockChange(),
    addToNewAlbum: aMockChange(),
    removeFromAlbum: vi.fn(() => Promise.resolve<readonly string[]>([])),
    putBackInAlbum: aMockChange(),
  }
}

/** A session ready to move photos, whose changes are all mocks. */
export function aCullSession(fields: Partial<CullSession> = {}): CullSession {
  return {
    state: aCullState(),
    isAlbumRead: true,
    otherAlbums: {},
    hasOtherAlbumsFailed: false,
    changingAlbums: new Map(),
    hasUnsavedMarks: false,
    isTrashOn: true,
    hasMistralKey: true,
    isMoving: false,
    fullSizePixelBudget: 400_000_000,
    message: null,
    history: new UndoHistory(),
    replacedPhotos: new ReplacedPhotos(),
    earlierCrops: new Map(),
    ...buildMockChanges(),
    ...fields,
  }
}
