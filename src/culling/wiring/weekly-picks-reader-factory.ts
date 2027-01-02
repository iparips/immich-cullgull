import type { ImageReader } from '../../shared/immich'
import { MistralRequestSender, type MistralSettings } from '../../shared/mistral'
import { PickMerger, ScreenshotReader, WeeklyPicksReader } from '../server'
import type { FetchFn } from '../../shared/wire/models/fetch-fn'

/**
 * Builds what reads screenshots into picks.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 */
export class WeeklyPicksReaderFactory {
  /** Null without a Mistral API key. */
  static build(
    settings: MistralSettings | null,
    imageReader: ImageReader,
    fetchFn: FetchFn,
  ): WeeklyPicksReader | null {
    if (!settings) return null
    const sender = new MistralRequestSender(settings, fetchFn)
    return new WeeklyPicksReader(new ScreenshotReader(imageReader, sender), new PickMerger(sender))
  }
}
