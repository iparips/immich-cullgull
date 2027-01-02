import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { Quantity } from '../../quantity'

/** What the confirmation warns of. */
export class ConfirmationLines {
  static describePublished(count: number): string {
    const number = Quantity.writeNumber(count)
    return `${number} of them ${count === 1 ? 'was' : 'were'} already published`
  }

  static describeLeftOut(count: number, { maxPhotos }: ServerLimits): string {
    const most = Quantity.write(maxPhotos, 'photo')
    const left = `${Quantity.writeNumber(count)} more will not be sent: the server takes ${most}.`
    return `${left} ${count === 1 ? 'It' : 'They'} cannot be added later.`
  }
}
