import { ImmichRequestSender } from '../../shared/immich'
import { MistralRequestSender } from '../../shared/mistral'
import type { AccountRepository } from '../accounts'
import {
  AltTextWriter,
  CaptionWriter,
  DraftPlanReader,
  DraftRunner,
  GroupDrafter,
  TrendingTagFinder,
} from '../drafting'
import { DescriptionReader } from '../immich'
import type { PreparedPhotoReader } from '../photos'
import { type PixelfedRequestSender, TrendingTagReader } from '../pixelfed'
import type { ViewStores } from '../posts-view'
import type { TextRepository } from '../suggestions'
import type { PostingParts } from './posting-parts'

export interface DraftingParts extends Pick<PostingParts, 'config' | 'fetchFn' | 'logger'> {
  stores: ViewStores
  accounts: AccountRepository
  preparedReader: PreparedPhotoReader
  sender: PixelfedRequestSender
  texts: TextRepository
}

/**
 * Builds what has Mistral write for a group.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class DraftingFactory {
  static build(parts: DraftingParts): GroupDrafter {
    const { stores, accounts, logger } = parts
    const reader = new DraftPlanReader(stores, accounts)
    const runner = DraftingFactory.buildRunner(parts, reader)
    const { suggestions, suggestionSettings } = stores
    return new GroupDrafter(reader, suggestions, suggestionSettings, { runner, logger })
  }

  /** Null without a key. */
  private static buildRunner(parts: DraftingParts, reader: DraftPlanReader): DraftRunner | null {
    const { config, fetchFn, logger, stores, accounts, texts } = parts
    if (config.mistral === null) return null
    const mistral = new MistralRequestSender(config.mistral, fetchFn)
    const immich = new ImmichRequestSender(config.immichUrl, config.immichApiKey, fetchFn)
    const descriptions = new DescriptionReader(immich)
    const tagFinder = new TrendingTagFinder(accounts, new TrendingTagReader(parts.sender), logger)
    const writers = {
      altTexts: new AltTextWriter(descriptions, parts.preparedReader, mistral),
      captions: new CaptionWriter(descriptions, tagFinder, mistral),
    }
    return new DraftRunner(reader, writers, { suggestions: stores.suggestions, texts }, logger)
  }
}
