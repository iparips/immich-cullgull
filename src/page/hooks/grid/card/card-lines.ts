export class CardLines {
  /** In pixels. The view sets it as the line height, so that both agree. */
  static readonly LINE_HEIGHT = 17

  /** The lines for two or more names, already in order. */
  static build(
    names: readonly string[],
    lineCount: number,
    isShortFn: (name: string) => boolean,
  ): string[] {
    const shortIndex = names.findIndex(isShortFn)
    const hasShort = shortIndex !== -1
    const first = hasShort ? CardLines.buildFirstLine(names[shortIndex]) : 'Also in:'
    const rest = names.filter((_, index) => index !== shortIndex).map((name) => `- ${name}`)
    const lines = [first, ...rest]
    if (lines.length <= lineCount) return lines
    // Its lines would name no album.
    if (lineCount === 1 || (lineCount === 2 && !hasShort))
      return [`In ${names.length} other albums`]
    const shown = lines.slice(0, lineCount - 1)
    return [...shown, `and ${lines.length - shown.length} more`]
  }

  static buildFirstLine(name: string): string {
    return `Also in: - ${name}`
  }
}
