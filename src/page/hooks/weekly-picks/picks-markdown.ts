import type { Quote, WeeklyPick, WeeklyPicks } from '../../../wire/models/weekly-picks'

/** A pick or a quote. */
export interface MarkdownEntry {
  /** Several lines for a pick. */
  text: string
  /** Every screenshot of it. */
  photoIds: readonly string[]
}

// Obsidian reads two of = or % as a mark, and one as text.
const MARKDOWN_CHARACTER = /[\\`*_[\]<#$~]|=(?==)|%(?=%)/g

/** The list as it is pasted into Obsidian. */
export class PicksMarkdown {
  /** With a blank line between any two. */
  static build(entries: readonly MarkdownEntry[]): string {
    return entries.map(({ text }) => text).join('\n\n')
  }

  /** Empty with no picks and no quotes. */
  static buildEntries({ picks, quotes }: WeeklyPicks): MarkdownEntry[] {
    return [
      ...picks.map((pick) => PicksMarkdown.buildPick(pick)),
      ...quotes.map((quote) => PicksMarkdown.buildQuote(quote)),
    ]
  }

  /** The name, then its address when there is one, then its points. */
  private static buildPick({ name, points, address, photoIds }: WeeklyPick): MarkdownEntry {
    const bullets = [...(address === null ? [] : [address]), ...points.map(PicksMarkdown.escape)]
    const lines = [PicksMarkdown.escape(name), ...bullets.map((bullet) => `- ${bullet}`)]
    return { text: lines.join('\n'), photoIds }
  }

  private static buildQuote(quote: Quote): MarkdownEntry {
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
