import { JsonQuestion, type MistralRequestSender } from '../../shared/mistral'
import type { PostPhoto } from '../groups/models/post-photo'
import type { DescriptionReader } from '../immich'
import type { PreparedPhotoReader } from '../photos'
import { DraftAnswer } from './draft-answer'
import type { DraftPlan } from './models/draft-plan'

const TIMEOUT_MS = 120_000
const INSTRUCTIONS = [
  'Write alt text for this photo, for people who cannot see it.',
  'Say what it shows in one or two plain sentences, without "photo of".',
  'Use the description when it says more than the picture shows.',
  'Name a place, a person or a date only if the title or the description does.',
  'Write Australian English, in at most longestText characters.',
  'If lastText is given, say it in other words.',
].join(' ')

/**
 * Has Mistral write the alt text of one photo.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 * - Prepared pictures folder: reads, writes
 */
export class AltTextWriter {
  constructor(
    private readonly descriptions: DescriptionReader,
    private readonly prepared: PreparedPhotoReader,
    private readonly sender: MistralRequestSender,
  ) {}

  /** One photo in a question, so the answer can only be about it. */
  async write(plan: DraftPlan, { found }: PostPhoto): Promise<string> {
    const facts = {
      title: plan.getTitle(),
      description: (await this.descriptions.readDescription(found.assetId)) ?? undefined,
      longestText: plan.limits.maxAltCharacters,
      lastText: plan.findLastSuggestion(found.assetId) ?? undefined,
    }
    // As it will be posted, so a crop shows, and no place or date goes along.
    const picture = await this.prepared.read(found, plan.limits.maxPhotoBytes)
    const imageUrl = `data:image/jpeg;base64,${picture.toString('base64')}`
    const content = { text: JSON.stringify(facts), imageUrl }
    const question = new JsonQuestion(
      INSTRUCTIONS,
      content,
      'alt_text',
      DraftAnswer.ALT_TEXT_SCHEMA,
    )
    const answer = await this.sender.askForJson(question, AbortSignal.timeout(TIMEOUT_MS))
    return DraftAnswer.readAltText(answer)
  }
}
