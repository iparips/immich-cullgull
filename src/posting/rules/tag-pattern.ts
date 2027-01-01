const START = 'cullgull'
/** Takes in the tags below a group's too. */
const GROUP_TAG = new RegExp(`^${START}/\\d{4}-(?:0[1-9]|1[0-2])/[^/]+`)

/** Which group a tag belongs to. The one place that knows the shape. */
export class TagPattern {
  readonly shape = `${START}/{year}-{month}/{title}`
  readonly example = `${START}/2026-12/lisbon-trams`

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
}
