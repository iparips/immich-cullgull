import type { ImageReader } from '../../../shared/immich'
import { JsonQuestion, type MistralRequestSender } from '../../../shared/mistral'
import type { SentScreenshot } from '../../wire/models/weekly-picks'
import { ScreenshotAnswer, type ScreenshotOutcome } from './screenshot-answer'

/**
 * Has Mistral read one screenshot, and checks what it answers.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 */
export class ScreenshotReader {
  constructor(
    private readonly imageReader: ImageReader,
    private readonly sender: MistralRequestSender,
  ) {}

  /** One screenshot in a request, so the answer can only be about the ID given here. */
  async read({ id, isEdited }: SentScreenshot, signal: AbortSignal): Promise<ScreenshotOutcome> {
    const image = await this.imageReader.readImage(id, 'preview', isEdited, signal)
    const question = new JsonQuestion(
      ScreenshotAnswer.INSTRUCTIONS,
      { imageUrl: await ScreenshotReader.buildDataUrl(image) },
      'screenshot',
      ScreenshotAnswer.SCHEMA,
    )
    return ScreenshotAnswer.check(await this.sender.askForJson(question, signal), id)
  }

  private static async buildDataUrl(image: Response): Promise<string> {
    const base64 = Buffer.from(await image.arrayBuffer()).toString('base64')
    return `data:${image.headers.get('content-type')};base64,${base64}`
  }
}
