import type { AlbumAddOutcome } from '../../../wire/models/album-adds/album-add-outcome'
import { countPhotos } from '../moves/move-report'
import { PhotoRefusals } from './photo-refusals'

/** Says what an add did. Leaves out a count of zero. */
export class AlbumAddReport {
  static describe(albumName: string, outcome: AlbumAddOutcome): string {
    const { addedCount, alreadyInCount, refusals, rememberFailure } = outcome
    const added = addedCount > 0 ? `${countPhotos(addedCount)} added` : 'Nothing was added'
    return [
      `${added} to "${albumName}".`,
      alreadyInCount > 0 && `${countPhotos(alreadyInCount)} already in it.`,
      ...refusals.map((refusal) => PhotoRefusals.describe(refusal, 'gone or not yours to share')),
      rememberFailure !== null && 'The page could not remember this album for next time.',
    ]
      .filter(Boolean)
      .join(' ')
  }
}
