export class JsonQuestion {
  /** An imageUrl is a data URL. */
  constructor(
    readonly instructions: string,
    readonly content: { text: string } | { imageUrl: string },
    readonly schemaName: string,
    readonly schema: object,
  ) {}
}
