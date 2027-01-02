/** The post may exist. */
export class AnswerLost {
  readonly kind = 'lost' as const

  /** Such as "no answer", "status 502" or "no post in the answer". */
  constructor(readonly cause: string) {}
}
