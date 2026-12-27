/** Where a month's photos start in the grid's list. */
export class PhotoMonth {
  constructor(
    readonly start: number,
    /** Such as "March 2024". */
    readonly label: string,
  ) {}
}
