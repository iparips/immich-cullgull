import { PostingRefusal } from '../../models/posting-refusal'

/** What stops a group: the access to Pixelfed, or a problem of its own. */
export type RefusalKind = 'access' | 'group'

/** Why a group cannot go out now. */
export class PublishRefusal extends PostingRefusal {
  constructor(
    readonly kind: RefusalKind,
    message: string,
  ) {
    super(message)
  }
}
