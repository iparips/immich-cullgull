export class SingleLineText {
  /** Trims the text, and makes each run of white space one space. */
  static build(text: string): string {
    return text.trim().replace(/\s+/g, ' ')
  }

  /** Leaves out the blank ones. Null when it is not a list of strings. */
  static buildList(texts: unknown): string[] | null {
    if (!Array.isArray(texts) || !texts.every((text) => typeof text === 'string')) return null
    return texts.map((text) => SingleLineText.build(text)).filter((text) => text !== '')
  }
}
