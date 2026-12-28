import type { ImageReader } from '../immich'
import { MistralRequestSender, type MistralSettings } from '../mistral'
import { PickMerger, ScreenshotReader, WeeklyPicksReader } from '../server'
import type { FetchFn } from '../wire/models/fetch-fn'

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
