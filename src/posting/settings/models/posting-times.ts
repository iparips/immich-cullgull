export class PostingTimes {
  constructor(
    /** 0 for Sunday to 6, ascending, each once. Empty when no day is chosen. */
    readonly weekdays: readonly number[],
    /** Such as 18:00. */
    readonly clockTime: string,
    /** Such as Europe/Paris. */
    readonly timeZone: string,
  ) {}
}
