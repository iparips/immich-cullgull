import type { Quote, WeeklyPick, WeeklyPicks } from '../../../wire/models/weekly-picks'

export interface MarkdownLine {
  text: string
  /** None for a blank line. */
  photoIds: readonly string[]
}

// Obsidian reads two of = or % as a mark, and one as text.
const MARKDOWN_CHARACTER = /[\\`*_[\]<#$~]|=(?==)|%(?=%)/g

const BLANK_LINE: MarkdownLine = { text: '', photoIds: [] }

/** The list as it is pasted into Obsidian. */
export class PicksMarkdown {
  static build(lines: readonly MarkdownLine[]): string {
    return lines.map(({ text }) => text).join('\n')
  }

  /** Empty with no picks and no quotes. */
  static buildLines({ picks, quotes }: WeeklyPicks): MarkdownLine[] {
    const blocks = [
      ...picks.map((pick) => PicksMarkdown.buildPickLines(pick)),
      ...quotes.map((quote) => [PicksMarkdown.buildQuoteLine(quote)]),
    ]
    return blocks.flatMap((block, index) => (index > 0 ? [BLANK_LINE, ...block] : block))
  }

  /** The name, then its address or else its source, then its points. */
  private static buildPickLines({ name, points, address, source, photoIds }: WeeklyPick) {
    const origin = address ?? (source === null ? null : PicksMarkdown.escape(source))
    const bullets = [...(origin === null ? [] : [origin]), ...points.map(PicksMarkdown.escape)]
    const texts = [PicksMarkdown.escape(name), ...bullets.map((bullet) => `- ${bullet}`)]
    return texts.map((text) => ({ text, photoIds }))
  }

  private static buildQuoteLine(quote: Quote): MarkdownLine {
    const author = quote.author === null ? '' : ` - ${PicksMarkdown.escape(quote.author)}`
    const words = `"${PicksMarkdown.escape(quote.text)}"`
    const text = `${words}${author}${PicksMarkdown.describeOrigin(quote)}`
    return { text, photoIds: quote.photoIds }
  }

  private static describeOrigin({ address, source }: Quote): string {
    if (address !== null) return ` (${address})`
    return source === null ? '' : ` (${PicksMarkdown.escape(source)})`
  }

  private static escape(text: string): string {
    return text.replace(MARKDOWN_CHARACTER, '\\$&')
  }
}
