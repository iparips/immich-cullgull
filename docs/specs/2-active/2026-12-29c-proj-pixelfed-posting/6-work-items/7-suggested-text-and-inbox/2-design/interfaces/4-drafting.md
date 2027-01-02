---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Drafting

## What It Reads

```typescript
// src/posting/immich
export class DescriptionReader { // description-reader.ts
  constructor(sender: ImmichRequestSender) {}
  /** exifInfo.description of GET /api/assets/{id}. Null when it is absent or blank. Throws ImmichError. */
  readDescription(assetId: string): Promise<string | null> {}
}
// src/posting/pixelfed
export class TrendingTagReader { // trending-tag-reader.ts
  constructor(sender: PixelfedRequestSender) {}
  /** Without #, most used first. Throws PixelfedError, also when the answer is no list. */
  readTags(session: PixelfedSession): Promise<string[]> {}
}
// src/posting/models/posting-refusal.ts
export class PostingRefusal {
  static noMistral(): PostingRefusal {} // new: Add MISTRAL_API_KEY to .env to use this.
}
// src/posting/rules/post-checker.ts
export class PostChecker {
  /** The first photos in order, as many as the server takes. */
  listSentPhotos<P>({ photos }: { readonly photos: readonly P[] }): readonly P[] {} // takes any photos
}
```

## src/posting/drafting

```typescript
export class DraftPlan { // models/draft-plan.ts
  /** suggestion is null for a new post with no text typed. All four are readonly. */
  constructor(post: Post, sentPhotos: readonly PostPhoto[], limits: ServerLimits, suggestion: Suggestion | null) {}
  /** The post's own title, or the last part of its tag. */
  getTitle(): string {}
  isNew(): boolean {}
  isDrafted(): boolean {} // whether Mistral was ever asked about it
  isWriting(): boolean {}
  isWrittenBy(run: SuggestionRun): boolean {} // the post's last run, and not over
  listKeys(): TextKey[] {} // the caption and every photo that will be sent
  /** Whether that text is still to be written, by that run. */
  isAwaiting(run: SuggestionRun, key: TextKey): boolean {}
  findAwaitedPhoto(run: SuggestionRun): PostPhoto | null {}
  listUntouched(): TextKey[] {}
  listUnseen(): TextKey[] {}
  /** Failed, with a text of a sent photo or the caption still awaited. */
  hasFailed(): boolean {}
  listReplaceable(): TextKey[] {}
  findLastSuggestion(key: TextKey): string | null {}
}
export interface DraftStores { // draft-plan-reader.ts
  posts: PostRepository
  deliveries: DeliveryRepository
  suggestions: SuggestionRepository
}
export class DraftPlanReader {
  constructor(stores: DraftStores, accounts: AccountRepository) {}
  /** Null when the post is not there, is locked or has no photo, or no account gives limits. */
  read(postId: number): DraftPlan | null {}
}
export class UnusableAnswer extends Error {} // models/unusable-answer.ts
export class DraftAnswer { // draft-answer.ts, static
  static readonly ALT_TEXT_SCHEMA: object
  static readonly CAPTION_SCHEMA: object
  /** Trimmed. Throws UnusableAnswer when it is blank or no text. */
  static readAltText(answer: unknown): string {}
  /** With its line of hashtags. Throws as readAltText does. */
  static readCaption(answer: unknown): string {}
}
export class HashtagLine { // hashtag-line.ts, static
  /** Empty when no tag is left. */
  static build(hashtags: readonly string[]): string {}
}
export class AltTextWriter { // alt-text-writer.ts
  constructor(descriptions: DescriptionReader, prepared: PreparedPhotoReader, sender: MistralRequestSender) {}
  write(plan: DraftPlan, photo: PostPhoto): Promise<string> {}
}
export class CaptionWriter { // caption-writer.ts
  constructor(descriptions: DescriptionReader, tagFinder: TrendingTagFinder, sender: MistralRequestSender) {}
  write(plan: DraftPlan): Promise<string> {}
}
export class TrendingTagFinder { // trending-tag-finder.ts
  constructor(accounts: AccountRepository, reader: TrendingTagReader, logger: Logger) {}
  /** None when they cannot be read. Never throws. */
  findTags(): Promise<string[]> {}
}
export class DraftFailure { // draft-failure.ts, static
  static readonly interrupted: string
  static describe(error: unknown): string {}
  /** The error's name and status, and never its message. */
  static describeForLog(error: unknown): string {}
}
export interface DraftWriters { altTexts: AltTextWriter; captions: CaptionWriter } // draft-runner.ts
export interface DraftKeepers { suggestions: SuggestionRepository; texts: TextRepository }
export class DraftRunner {
  constructor(reader: DraftPlanReader, writers: DraftWriters, keepers: DraftKeepers, logger: Logger) {}
  /** Writes what is awaited, one text at a time, two groups at once. Never rejects. */
  run(run: SuggestionRun): Promise<void> {}
}
export class GroupDrafter { // group-drafter.ts
  constructor(reader: DraftPlanReader, suggestions: SuggestionRepository, settings: SuggestionSettings, drafting: Drafting) {}
  draftMade(postId: number): Promise<void> {}
  draftOpened(postId: number): Promise<void> {}
  draftAdded(postId: number, assetIds: readonly string[]): Promise<void> {}
  /** Throws PostingRefusal at once without a key, or for a post that cannot be drafted. */
  draftAnother(postId: number): Promise<void> {}
  /** Throws as draftAnother does. Does nothing for a post that is not failed. */
  draftAgain(postId: number): Promise<void> {}
  /** Runs once, after the server has its port. */
  recover(): void {}
}
export interface Drafting { runner: DraftRunner | null; logger: Logger } // null without a key
```

The state is saved before GroupDrafter's methods return. Each promise settles when the writing is over, and never rejects. Controllers ignore it, and tests await it.
