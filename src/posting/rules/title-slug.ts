const MARKS_ON_LATIN = /(\p{Script=Latin})\p{M}+/gu
/** What makes an emoji of a character is a mark too, and would stay in the slug unseen. */
const MARKS_OF_EMOJI = /[\p{Variation_Selector}\p{Me}]/gu
const SEPARATORS = /[^\p{L}\p{M}\p{N}]+/gu
const HYPHENS_AT_ENDS = /^-|-$/g

/** The part of a tag made from a title. */
export class TitleSlug {
  /** Such as night-market. Empty when the title has no letter or number. */
  static build(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(MARKS_ON_LATIN, '$1')
      .normalize('NFC')
      .replace(MARKS_OF_EMOJI, '')
      .replace(SEPARATORS, '-')
      .replace(HYPHENS_AT_ENDS, '')
  }
}
