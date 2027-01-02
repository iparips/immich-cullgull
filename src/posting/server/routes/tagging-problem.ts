import type { ImmichError } from '../../../shared/immich'
import type { ImportAfterChange } from '../../groups/models/import-after-change'

const FORBIDDEN = 403
const MOST_NAMES = 3
const ALBUM_NOT_READ =
  'The album could not be read again. Press "Refresh" to see what Immich holds.'

/** What the user has to know after the tags of photos were changed, or should have been. */
export class TaggingProblem {
  /** Null when all went well. refusedNames are file names, in the order of the refusals. */
  static describe(outcome: ImportAfterChange, refusedNames: readonly string[]): string | null {
    const sentences = [
      TaggingProblem.describeChange(outcome, refusedNames),
      outcome.isAlbumRead ? null : ALBUM_NOT_READ,
    ].filter((sentence) => sentence !== null)
    return sentences.length === 0 ? null : sentences.join(' ')
  }

  private static describeChange(
    { tagChange, failure }: ImportAfterChange,
    refusedNames: readonly string[],
  ): string | null {
    if (failure !== null) return TaggingProblem.describeFailure(failure)
    if (refusedNames.length > 0) return TaggingProblem.describeRefusals(refusedNames)
    return tagChange.changedIds.length === 0 ? 'Immich had nothing to change.' : null
  }

  private static describeFailure({ status, message, reason }: ImmichError): string {
    if (status !== FORBIDDEN) return `${message}. Some photos may have changed all the same.`
    const permission = /permission:\s*([\w.]+)/.exec(reason ?? '')?.[1] ?? 'tag.create or tag.asset'
    return `The Immich key for posting lacks ${permission}. Add it to the key in Immich, or tag the photos there.`
  }

  private static describeRefusals(names: readonly string[]): string {
    const photos = names.length === 1 ? '1 photo' : `${names.length} photos`
    const shown = names.slice(0, MOST_NAMES).join(', ')
    const rest = names.length > MOST_NAMES ? ` and ${names.length - MOST_NAMES} more` : ''
    return `Immich refused ${photos}: ${shown}${rest}. They may belong to another user.`
  }
}
