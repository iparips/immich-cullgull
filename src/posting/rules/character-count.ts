export class CharacterCount {
  /** As Pixelfed counts: by code point, so an emoji of one code point is one. */
  static count(text: string): number {
    return [...text].length
  }
}
