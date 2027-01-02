/** An imageUrl is a data URL. */
export type QuestionContent =
  { text: string } | { imageUrl: string } | { text: string; imageUrl: string }

export class JsonQuestion {
  constructor(
    readonly instructions: string,
    readonly content: QuestionContent,
    readonly schemaName: string,
    readonly schema: object,
  ) {}
}
