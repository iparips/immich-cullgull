import type { AlbumChangeOutcome } from '../../../wire/models/album-adds/album-change-outcome'
import { countPhotos } from '../moves/move-report'
import { PhotoRefusals } from './photo-refusals'

/** Says what became of photos taken out of an album or put back. Leaves out a count of zero. */
export class AlbumRemovalReport {
  static describeRemoval(
    albumName: string,
    { changedIds, unchangedIds, refusals, failure }: AlbumChangeOutcome,
    askedCount: number,
  ): string {
    if (failure !== null) {
      return `Immich refused to take ${countPhotos(askedCount)} out of "${albumName}". ${failure}`
    }
    const { length: goneCount } = unchangedIds
    const removed = changedIds.length > 0 ? countPhotos(changedIds.length) : 'Nothing was'
    return [
      `${removed} taken out of "${albumName}".`,
      goneCount > 0 && `${countPhotos(goneCount)} had already left it.`,
      ...refusals.map((refusal) => PhotoRefusals.describe(refusal, 'not yours to take out')),
    ]
      .filter(Boolean)
      .join(' ')
  }

  static describePutBack(
    albumName: string,
    { changedIds, unchangedIds, refusals, failure }: AlbumChangeOutcome,
    askedCount: number,
  ): string {
    if (failure !== null) {
      return `Immich refused to put ${countPhotos(askedCount)} back in "${albumName}". ${failure}`
    }
    const { length: alreadyInCount } = unchangedIds
    const returned = changedIds.length > 0 ? countPhotos(changedIds.length) : 'Nothing was'
    return [
      `${returned} put back in "${albumName}".`,
      alreadyInCount > 0 && `${countPhotos(alreadyInCount)} already in it.`,
      ...refusals.map((refusal) => PhotoRefusals.describe(refusal, 'gone or not yours to share')),
    ]
      .filter(Boolean)
      .join(' ')
  }
}
