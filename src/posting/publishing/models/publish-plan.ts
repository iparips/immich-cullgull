import type { PixelfedAccount } from '../../accounts/models/pixelfed-account'
import type { PixelfedSession } from '../../pixelfed/models/pixelfed-session'
import type { PlannedPhoto } from './planned-photo'

export class PublishPlan {
  constructor(
    readonly account: PixelfedAccount,
    readonly session: PixelfedSession,
    readonly caption: string,
    readonly photos: readonly PlannedPhoto[],
  ) {}
}
