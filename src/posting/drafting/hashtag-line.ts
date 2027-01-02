const LEADING_SIGNS = /^#+/
/** Marks belong to the letters of some scripts. */
const WORD = /^[\p{L}\p{M}\p{N}_]+$/u
const DIGITS = /^\p{N}+$/u

export class HashtagLine {
  /** Such as #tram #night. Leaves out what Pixelfed would not link. Empty when no tag is left. */
  static build(hashtags: readonly string[]): string {
    const names = hashtags
      .map((hashtag) => hashtag.trim().replace(LEADING_SIGNS, ''))
      .filter((name) => WORD.test(name) && !DIGITS.test(name))
    const lowerCase = names.map((name) => name.toLowerCase())
    return names
      .filter((_, index) => lowerCase.indexOf(lowerCase[index]) === index)
      .map((name) => `#${name}`)
      .join(' ')
  }
}
