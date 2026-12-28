export class JsonText {
  /** Null when the text is not JSON. */
  static parse(text: string): unknown {
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  }
}
