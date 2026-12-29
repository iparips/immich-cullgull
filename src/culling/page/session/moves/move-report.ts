import type { Photo } from '../../../../shared/wire/models/photo'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { PhotoMove } from './photo-move'

const MOST_NAMES = 10

export const countPhotos = (count: number) => `${count} ${count === 1 ? 'photo' : 'photos'}`

/** Says what a move did, naming the photos it left in the album. */
export class MoveReport {
  static describe(outcome: MoveOutcome, photos: readonly Photo[]): string {
    const { trashedIds, archivedIds, keptIds, failure } = outcome
    const moved = MoveReport.joinCounts([
      [archivedIds.length, 'archived.'],
      [trashedIds.length, "moved to Immich's trash."],
    ])
    const names = MoveReport.listNames(new Set(keptIds), photos)
    const kept = MoveReport.joinCounts([[keptIds.length, `still in the album: ${names}.`]])
    return [moved || 'Nothing was moved.', kept, failure].filter(Boolean).join(' ')
  }

  static describeUndo({ trashedIds, archivedIds }: PhotoMove): string {
    return MoveReport.joinCounts([
      [trashedIds.length, "restored from Immich's trash."],
      [archivedIds.length, 'taken out of the archive.'],
    ])
  }

  /** Leaves out a count of zero. */
  private static joinCounts(counts: [number, string][]): string {
    return counts
      .filter(([count]) => count > 0)
      .map(([count, text]) => `${countPhotos(count)} ${text}`)
      .join(' ')
  }

  private static listNames(ids: Set<string>, photos: readonly Photo[]): string {
    const names = photos.filter(({ id }) => ids.has(id)).map(({ fileName }) => fileName)
    const unlisted = names.length - MOST_NAMES
    const listed = names.slice(0, MOST_NAMES).join(', ')
    return unlisted > 0 ? `${listed} and ${unlisted} more` : listed
  }
}
