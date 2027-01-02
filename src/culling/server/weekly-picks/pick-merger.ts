import { JsonQuestion, type MistralRequestSender } from '../../../shared/mistral'
import type { WeeklyPick, WeeklyPicks } from '../../wire/models/weekly-picks'
import { MergeAnswer, type Repeat } from './merge-answer'

type MergedPicks = Pick<WeeklyPicks, 'picks' | 'isMerged'>

/**
 * Joins picks that name the same thing into one, by asking Mistral which do.
 *
 * Externals:
 * - Mistral API: reads
 */
export class PickMerger {
  constructor(private readonly sender: MistralRequestSender) {}

  /** Asks nothing for fewer than two picks. */
  async mergeRepeats(picks: WeeklyPick[], signal: AbortSignal): Promise<MergedPicks> {
    if (picks.length < 2) return { picks, isMerged: true }
    const answer = await this.sender.askForJson(PickMerger.buildQuestion(picks), signal)
    const repeats = MergeAnswer.check(answer, picks.length)
    if (!repeats) return { picks, isMerged: false }
    return { picks: PickMerger.joinRepeats(picks, repeats), isMerged: true }
  }

  private static buildQuestion(picks: WeeklyPick[]): JsonQuestion {
    const entries = picks.map(({ name, points }, index) => ({ number: index + 1, name, points }))
    return new JsonQuestion(
      MergeAnswer.INSTRUCTIONS,
      { text: JSON.stringify(entries) },
      'repeats',
      MergeAnswer.SCHEMA,
    )
  }

  private static joinRepeats(picks: WeeklyPick[], repeats: Repeat[]): WeeklyPick[] {
    return picks.flatMap((pick, index) => {
      const repeat = repeats.find(({ numbers }) => numbers.includes(index + 1))
      if (!repeat) return [pick]
      const isFirst = Math.min(...repeat.numbers) === index + 1
      return isFirst ? [PickMerger.join(picks, repeat)] : []
    })
  }

  private static join(picks: WeeklyPick[], { numbers, name, points }: Repeat): WeeklyPick {
    const entries = picks.filter((_, index) => numbers.includes(index + 1))
    return {
      name,
      points,
      address: entries.find(({ address }) => address)?.address ?? null,
      photoIds: entries.flatMap(({ photoIds }) => photoIds),
    }
  }
}
