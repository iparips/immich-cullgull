import { JsonQuestion, type MistralRequestSender } from '../../shared/mistral'
import type { PostPhoto } from '../groups/models/post-photo'
import type { DescriptionReader } from '../immich'
import { DraftAnswer } from './draft-answer'
import type { DraftPlan } from './models/draft-plan'
import type { TrendingTagFinder } from './trending-tag-finder'

const TIMEOUT_MS = 120_000
const INSTRUCTIONS = [
  'Write a caption for a post of these photos, in the voice of the person who took them:',
  'one to three short sentences, with no hashtags in it.',
  'Then list hashtags. Take every one of trendingTags that fits what the photos show, spelt as',
  'given, and leave out the others, however popular. A trending tag that names a place, a person',
  'or an event fits only if the title or a description names it. Add five to eight of your own.',
  'Name a place, a person or a date only if the title or a description does.',
  'Write Australian English. Caption and hashtags together take at most longestText characters.',
  'If lastText is given, say it in other words.',
].join(' ')

/**
 * Has Mistral write the caption of a group, from text alone.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 * - Pixelfed API: reads
 * - Posting database: reads
 * - Key file: reads
 */
export class CaptionWriter {
  constructor(
    private readonly descriptions: DescriptionReader,
    private readonly tagFinder: TrendingTagFinder,
    private readonly sender: MistralRequestSender,
  ) {}

  async write(plan: DraftPlan): Promise<string> {
    const facts = {
      title: plan.getTitle(),
      photos: await Promise.all(plan.sentPhotos.map((photo) => this.describePhoto(photo))),
      trendingTags: await this.tagFinder.findTags(),
      longestText: plan.limits.maxCharacters,
      lastText: plan.findLastSuggestion(null) ?? undefined,
    }
    const question = new JsonQuestion(
      INSTRUCTIONS,
      { text: JSON.stringify(facts) },
      'caption',
      DraftAnswer.CAPTION_SCHEMA,
    )
    const answer = await this.sender.askForJson(question, AbortSignal.timeout(TIMEOUT_MS))
    return DraftAnswer.readCaption(answer)
  }

  private async describePhoto({ found, altText }: PostPhoto) {
    const description = await this.descriptions.readDescription(found.assetId)
    return { description: description ?? undefined, altText }
  }
}
