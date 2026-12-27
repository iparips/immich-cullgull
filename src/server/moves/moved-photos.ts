export class MovedPhotos {
  constructor(
    readonly movedIds: string[],
    /** Null when every photo sent has moved. */
    readonly failure: string | null,
  ) {}
}
