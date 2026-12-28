import type { PhotoRefusal } from '../../../wire/models/album-adds/album-add-outcome'
import { countPhotos } from '../moves/move-report'

export class PhotoRefusals {
  /** notAllowed says what no_permission means here, such as "gone or not yours to share". */
  static describe({ reason, count }: PhotoRefusal, notAllowed: string): string {
    const refused = `Immich refused ${countPhotos(count)}`
    if (reason === null) return `${refused} without saying why.`
    if (reason !== 'no_permission') return `${refused}: ${reason}.`
    return `${refused}, which ${count === 1 ? 'is' : 'are'} ${notAllowed}.`
  }
}
