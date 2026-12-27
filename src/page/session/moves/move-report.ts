import type { Photo } from '../../../wire/models/photo'
import type { MoveOutcome } from '../../../wire/models/move-outcome'

const MOST_NAMES = 10

const countPhotos = (count: number) => `${count} ${count === 1 ? 'photo' : 'photos'}`

/** Says what a move did, naming the photos it left in the album. */
export class MoveReport {
  static describe({ trashedIds, keptIds, failure }: MoveOutcome, photos: readonly Photo[]): string {
    const moved =
      trashedIds.length === 0
        ? 'Nothing was moved.'
        : `${countPhotos(trashedIds.length)} moved to Immich's trash.`
    if (keptIds.length === 0) return moved
    const names = MoveReport.listNames(new Set(keptIds), photos)
    const cause = failure === null ? '' : ` ${failure}`
    return `${moved} ${countPhotos(keptIds.length)} still in the album: ${names}.${cause}`
  }

  static describeRestore(photoCount: number): string {
    return `${countPhotos(photoCount)} restored from Immich's trash.`
  }

  private static listNames(ids: Set<string>, photos: readonly Photo[]): string {
    const names = photos.filter(({ id }) => ids.has(id)).map(({ fileName }) => fileName)
    const unlisted = names.length - MOST_NAMES
    const listed = names.slice(0, MOST_NAMES).join(', ')
    return unlisted > 0 ? `${listed} and ${unlisted} more` : listed
  }
}
