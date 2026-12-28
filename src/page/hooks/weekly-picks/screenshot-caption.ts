import type { WeeklyPicks } from '../../../wire/models/weekly-picks'

/** What a screenshot gave, and whether that is a pick or a quote. */
export class ScreenshotCaption {
  constructor(
    readonly text: string,
    readonly isFound: boolean,
  ) {}

  static build({ picks, quotes, nothingFoundIds }: WeeklyPicks, photoId: string) {
    const isOf = ({ photoIds }: { photoIds: string[] }) => photoIds.includes(photoId)
    const pick = picks.find(isOf)
    if (pick) return new ScreenshotCaption(pick.name, true)
    const quote = quotes.find(isOf)
    if (quote) return new ScreenshotCaption(ScreenshotCaption.describeQuote(quote.author), true)
    const isNothing = nothingFoundIds.includes(photoId)
    return new ScreenshotCaption(isNothing ? 'Nothing found' : 'Answer could not be used', false)
  }

  private static describeQuote(author: string | null): string {
    return author === null ? 'Quote' : `Quote by ${author}`
  }
}
