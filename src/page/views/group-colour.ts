// styles.css names this many, group-colour-0 upwards.
const COLOUR_COUNT = 8

export class GroupColour {
  /** The colours repeat in turn, so groups next to each other always differ. */
  static getClassName(groupIndex: number): string {
    return `group-colour-${groupIndex % COLOUR_COUNT}`
  }
}
