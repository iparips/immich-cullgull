import type { Quote, WeeklyPick, WeeklyPicks } from '../../../wire/models/weekly-picks'

export interface MarkdownLine {
  text: string
  /** None for a tag or a blank line. */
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
    const pickLines = picks.map((pick) => PicksMarkdown.buildPickLine(pick))
    const quoteLines = quotes.map((quote) => PicksMarkdown.buildQuoteLine(quote))
    return [
      ...PicksMarkdown.putUnderTag('#picks', pickLines),
      ...(picks.length > 0 && quotes.length > 0 ? [BLANK_LINE] : []),
      ...PicksMarkdown.putUnderTag('#quotes', quoteLines),
    ]
  }

  private static putUnderTag(tag: string, lines: MarkdownLine[]): MarkdownLine[] {
    return lines.length > 0 ? [{ text: tag, photoIds: [] }, ...lines] : []
  }

  private static buildPickLine(pick: WeeklyPick): MarkdownLine {
    const [name, summary] = [pick.name, pick.summary].map(PicksMarkdown.escape)
    const text = `- ${name}: ${summary}${PicksMarkdown.describeOrigin(pick)}`
    return { text, photoIds: pick.photoIds }
  }

  private static buildQuoteLine(quote: Quote): MarkdownLine {
    const author = quote.author === null ? '' : ` - ${PicksMarkdown.escape(quote.author)}`
    const words = `- "${PicksMarkdown.escape(quote.text)}"`
    const text = `${words}${author}${PicksMarkdown.describeOrigin(quote)}`
    return { text, photoIds: quote.photoIds }
  }

  private static describeOrigin({ address, source }: WeeklyPick | Quote): string {
    if (address !== null) return ` (${address})`
    return source === null ? '' : ` (${PicksMarkdown.escape(source)})`
  }

  private static escape(text: string): string {
    return text.replace(MARKDOWN_CHARACTER, '\\$&')
  }
}
