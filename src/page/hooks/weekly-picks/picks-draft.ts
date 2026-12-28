import type { WeeklyPicks } from '../../../wire/models/weekly-picks'
import { type MarkdownEntry, PicksMarkdown } from './picks-markdown'

/** The list as the user has changed it. */
export class PicksDraft {
  private constructor(
    /** Without the screenshots the user excluded. */
    readonly weeklyPicks: WeeklyPicks,
    /** One for each pick and quote, with its text as the user has it. */
    readonly entries: readonly MarkdownEntry[],
    readonly excludedIds: readonly string[],
  ) {}

  static start(weeklyPicks: WeeklyPicks): PicksDraft {
    return new PicksDraft(weeklyPicks, PicksMarkdown.buildEntries(weeklyPicks), [])
  }

  /** What is copied, without a text the user emptied. */
  get text(): string {
    return PicksMarkdown.build(this.entries.filter(({ text }) => text.trim() !== ''))
  }

  /** Every screenshot the user has not excluded, whatever it gave. */
  get photoIds(): string[] {
    const { nothingFoundIds, unusableIds } = this.weeklyPicks
    const foundIds = this.entries.flatMap(({ photoIds }) => photoIds)
    return [...foundIds, ...nothingFoundIds, ...unusableIds]
  }

  write(index: number, text: string): PicksDraft {
    const entries = this.entries.map((entry, at) => (at === index ? { ...entry, text } : entry))
    return new PicksDraft(this.weeklyPicks, entries, this.excludedIds)
  }

  /** Takes its text along, unless another screenshot shows the same thing. */
  exclude(photoId: string): PicksDraft {
    const isOther = (id: string) => id !== photoId
    const takeOut = <T extends { photoIds: readonly string[] }>(items: readonly T[]) =>
      items
        .map((item) => ({ ...item, photoIds: item.photoIds.filter(isOther) }))
        .filter(({ photoIds }) => photoIds.length > 0)
    const { picks, quotes, nothingFoundIds, unusableIds } = this.weeklyPicks
    const weeklyPicks = {
      ...this.weeklyPicks,
      picks: takeOut(picks),
      quotes: takeOut(quotes),
      nothingFoundIds: nothingFoundIds.filter(isOther),
      unusableIds: unusableIds.filter(isOther),
    }
    return new PicksDraft(weeklyPicks, takeOut(this.entries), [...this.excludedIds, photoId])
  }
}
