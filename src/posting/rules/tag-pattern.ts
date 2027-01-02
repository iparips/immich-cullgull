import { TitleSlug } from './title-slug'

const START = 'cullgull'
/** Takes in the tags below a group's too. */
const GROUP_TAG = new RegExp(`^${START}/\\d{4}-(?:0[1-9]|1[0-2])/[^/]+`)

/** Which group a tag belongs to. The one place that knows the shape. */
export class TagPattern {
  readonly shape = `${START}/{year}-{month}/{title}`
  readonly example = `${START}/2026-12/lisbon-trams`
  /** Such as 2026-12/lisbon-trams. */
  readonly exampleSlug = this.getShortName(this.example)

  /** Whether it is cullgull, or under it. */
  isUnderStart(tagName: string): boolean {
    return tagName === START || tagName.startsWith(`${START}/`)
  }

  /** The tag itself when it fits the shape, or the one above it that does. Null when neither. */
  findGroupTag(tagName: string): string | null {
    return GROUP_TAG.exec(tagName)?.[0] ?? null
  }

  /** Without cullgull/, such as 2026-12/lisbon-trams. */
  getShortName(tagName: string): string {
    return tagName.slice(START.length + 1)
  }

  /** Such as 2026-12/night-market. Empty when the title leaves nothing. The month is the browser's. */
  buildSlug(title: string, takenAt: Date): string {
    const titleSlug = TitleSlug.build(title)
    if (titleSlug === '') return ''
    const month = String(takenAt.getMonth() + 1).padStart(2, '0')
    return `${takenAt.getFullYear()}-${month}/${titleSlug}`
  }

  /** The slug of the title, ending in -2, -3 and so on when a tag in takenTagNames has it already. */
  buildUntakenSlug(title: string, takenAt: Date, takenTagNames: readonly string[]): string {
    const slug = this.buildSlug(title, takenAt)
    const isTaken = (candidate: string) => takenTagNames.includes(this.buildTagName(candidate))
    if (slug === '' || !isTaken(slug)) return slug
    // One tag has the slug itself, so the others cannot fill as many numbers as there are tags.
    const numbered = takenTagNames.map((_, index) => `${slug}-${index + 2}`)
    return numbered.find((candidate) => !isTaken(candidate)) ?? slug
  }

  /** The full name, such as cullgull/2026-12/night-market. */
  buildTagName(slug: string): string {
    return `${START}/${slug}`
  }

  /** Whether a full name is a group's own tag, and not one below it. */
  fits(tagName: string): boolean {
    return this.findGroupTag(tagName) === tagName
  }
}
