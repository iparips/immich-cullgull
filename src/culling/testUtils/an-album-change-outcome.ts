import type { AlbumChangeOutcome } from '../wire/models/album-adds/album-change-outcome'

/** Changes no photo, unless given some. */
export function anAlbumChangeOutcome(fields: Partial<AlbumChangeOutcome> = {}): AlbumChangeOutcome {
  return {
    albumId: 'album-2',
    changedIds: [],
    unchangedIds: [],
    refusals: [],
    failure: null,
    ...fields,
  }
}
