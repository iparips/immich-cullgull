import { ConcurrencyLimiter } from '../../../shared/concurrency'
import type { SentScreenshot, WeeklyPicks } from '../../wire/models/weekly-picks'
import type { PickMerger } from './pick-merger'
import type { ScreenshotOutcome } from './screenshot-answer'
import type { ScreenshotReader } from './screenshot-reader'

const SCREENSHOTS_AT_ONCE = 4

/**
 * Reads screenshots a few at a time into one list of picks and quotes.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 */
export class WeeklyPicksReader {
  constructor(
    private readonly screenshotReader: ScreenshotReader,
    private readonly pickMerger: PickMerger,
  ) {}

  /** Stops every request under way at the first that fails. */
  async read(screenshots: readonly SentScreenshot[], signal: AbortSignal): Promise<WeeklyPicks> {
    return this.mergeAndSort(screenshots, await this.readEach(screenshots, signal), signal)
  }

  private readEach(
    screenshots: readonly SentScreenshot[],
    signal: AbortSignal,
  ): Promise<ScreenshotOutcome[]> {
    const limiter = new ConcurrencyLimiter(SCREENSHOTS_AT_ONCE)
    const failureController = new AbortController()
    const eitherSignal = AbortSignal.any([signal, failureController.signal])
    const readings = screenshots.map((screenshot) =>
      limiter.run(() =>
        this.readOne(screenshot, eitherSignal).catch((error: unknown) => {
          // Here, before the limiter starts the next one.
          failureController.abort(error)
          throw error
        }),
      ),
    )
    return Promise.all(readings)
  }

  private async readOne(
    screenshot: SentScreenshot,
    signal: AbortSignal,
  ): Promise<ScreenshotOutcome> {
    signal.throwIfAborted()
    return this.screenshotReader.read(screenshot, signal)
  }

  private async mergeAndSort(
    screenshots: readonly SentScreenshot[],
    outcomes: ScreenshotOutcome[],
    signal: AbortSignal,
  ): Promise<WeeklyPicks> {
    const found = outcomes.filter((outcome) => typeof outcome === 'object')
    const picks = found.flatMap((outcome) => ('pick' in outcome ? [outcome.pick] : []))
    const quotes = found.flatMap((outcome) => ('quote' in outcome ? [outcome.quote] : []))
    const listIds = (wanted: ScreenshotOutcome) =>
      screenshots.filter((_, index) => outcomes[index] === wanted).map(({ id }) => id)
    return {
      ...(await this.pickMerger.mergeRepeats(picks, signal)),
      quotes,
      nothingFoundIds: listIds('nothing-found'),
      unusableIds: listIds('unusable'),
    }
  }
}
