import type { PhotoAnswer } from '../../immich'
import type { PhotoRefusal } from '../../wire/models/album-adds/album-add-outcome'

/** Immich's answers for the photos of one request, sorted by what became of each. */
export class PhotoAnswers {
  /** unchangedError is Immich's word for a photo that was already where it was wanted. */
  constructor(
    private readonly answers: readonly PhotoAnswer[],
    private readonly unchangedError: 'duplicate' | 'not_found',
  ) {}

  getChangedIds(): string[] {
    return this.answers.filter(({ success }) => success).map(({ id }) => id)
  }

  getUnchangedIds(): string[] {
    return this.answers.filter((answer) => this.isUnchanged(answer)).map(({ id }) => id)
  }

  countRefusals(): PhotoRefusal[] {
    const refused = this.answers.filter((answer) => !answer.success && !this.isUnchanged(answer))
    const byReason = Map.groupBy(refused, ({ error }) => error ?? null)
    return [...byReason].map(([reason, { length }]) => ({ reason, count: length }))
  }

  private isUnchanged({ error }: PhotoAnswer): boolean {
    return error === this.unchangedError
  }
}
