export class SingleLineText {
  /** Trims the text, and makes each run of white space one space. */
  static build(text: string): string {
    return text.trim().replace(/\s+/g, ' ')
  }
}
