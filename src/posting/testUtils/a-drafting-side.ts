import { vi } from 'vitest'
import { MistralRequestSender, MistralSettings } from '../../shared/mistral'
import {
  AltTextWriter,
  CaptionWriter,
  DraftPlanReader,
  DraftRunner,
  GroupDrafter,
  type TrendingTagFinder,
} from '../drafting'
import type { DescriptionReader } from '../immich'
import type { PreparedPhotoReader } from '../photos'
import type { SqlDatabase } from '../store'
import { TextRepository } from '../suggestions'
import { aFoundGroup, aFoundPhoto } from './a-found-photo'
import { aConnectedReader } from './a-view-reader'
import { aFakeMistral } from './fake-mistral'
import { buildGroupStores } from './group-stores'
import { openTestDatabase } from './open-test-database'
import { buildViewStores } from './view-stores'

const TRAMS = 'cullgull/2026-12/trams'

/** Makes the group of that tag hold those photos, in that order, and every other group none. */
export function saveGroup(
  database: SqlDatabase,
  assetIds: readonly string[],
  tagName = TRAMS,
): void {
  const photos = assetIds.map((assetId) => aFoundPhoto({ assetId }))
  buildGroupStores(database).posts.saveFound([aFoundGroup({ tagName, photos })])
}

/** Holds post 1, a new group of those photos with no text. */
export function aDatabaseWithGroup(...assetIds: readonly string[]): SqlDatabase {
  const database = openTestDatabase()
  saveGroup(database, assetIds)
  return database
}

/** What Mistral is given besides the post: no description, one picture and one trending tag. */
function buildSources() {
  return {
    readDescriptionFn: vi.fn<DescriptionReader['readDescription']>().mockResolvedValue(null),
    prepareFn: vi.fn<PreparedPhotoReader['read']>().mockResolvedValue(Buffer.from('a picture')),
    findTagsFn: vi.fn<TrendingTagFinder['findTags']>().mockResolvedValue(['night']),
  }
}

/** The real writers, with what they read from mocks. */
export function buildWriters(mistral = aFakeMistral()) {
  const sources = buildSources()
  const sender = new MistralRequestSender(new MistralSettings('key', 'a-model'), mistral.fetchFn)
  const descriptions = {
    readDescription: sources.readDescriptionFn,
  } as unknown as DescriptionReader
  const prepared = { read: sources.prepareFn } as unknown as PreparedPhotoReader
  const tagFinder = { findTags: sources.findTagsFn } as unknown as TrendingTagFinder
  const altTexts = new AltTextWriter(descriptions, prepared, sender)
  return {
    ...sources,
    mistral,
    writers: { altTexts, captions: new CaptionWriter(descriptions, tagFinder, sender) },
  }
}

/** The real drafter over that database. Making a second one over it is a restart. */
export async function aDraftingSide(database: SqlDatabase, hasKey = true) {
  const stores = buildViewStores(database, hasKey)
  const texts = new TextRepository(database, stores.posts)
  const { accounts } = await aConnectedReader(database, stores)
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  const { writers, ...sources } = buildWriters()
  const reader = new DraftPlanReader(stores, accounts)
  const keepers = { suggestions: stores.suggestions, texts }
  const runner = new DraftRunner(reader, writers, keepers, logger)
  const drafting = { runner: hasKey ? runner : null, logger }
  const drafter = new GroupDrafter(reader, stores.suggestions, stores.suggestionSettings, drafting)
  /** Of post 1: the caption, then each alt text in order. */
  const readTexts = () => {
    const post = stores.posts.findPost(1)
    return [post?.caption, ...(post?.photos ?? []).map(({ altText }) => altText)]
  }
  return { ...sources, ...stores, texts, reader, runner, drafter, logger, readTexts }
}

export type DraftingSide = Awaited<ReturnType<typeof aDraftingSide>>
