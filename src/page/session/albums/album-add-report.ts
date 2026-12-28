import type {
  AlbumAddOutcome,
  PhotoRefusal,
} from '../../../wire/models/album-adds/album-add-outcome'
import { countPhotos } from '../moves/move-report'

/** Says what an add did. Leaves out a count of zero. */
export class AlbumAddReport {
  static describe(albumName: string, outcome: AlbumAddOutcome): string {
    const { addedCount, alreadyInCount, refusals, rememberFailure } = outcome
    const added = addedCount > 0 ? `${countPhotos(addedCount)} added` : 'Nothing was added'
    return [
      `${added} to "${albumName}".`,
      alreadyInCount > 0 && `${countPhotos(alreadyInCount)} already in it.`,
      ...refusals.map(AlbumAddReport.describeRefusal),
      rememberFailure !== null && 'The page could not remember this album for next time.',
    ]
      .filter(Boolean)
      .join(' ')
  }

  private static describeRefusal({ reason, count }: PhotoRefusal): string {
    const refused = `Immich refused ${countPhotos(count)}`
    if (reason === null) return `${refused} without saying why.`
    if (reason !== 'no_permission') return `${refused}: ${reason}.`
    return `${refused}, which ${count === 1 ? 'is' : 'are'} gone or not yours to share.`
  }
}
