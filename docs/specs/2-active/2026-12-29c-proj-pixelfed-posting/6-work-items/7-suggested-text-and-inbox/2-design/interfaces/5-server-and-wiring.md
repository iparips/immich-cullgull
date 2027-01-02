---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Server And Wiring

## The View

```typescript
// src/posting/wire/models/suggestion-view.ts
export interface SuggestionView {
  state: 'idle' | 'writing' | 'failed'
  failure: string | null
  /** Every row awaited, as GroupProgress counts them. */
  awaitedCount: number
  /** Those of the caption and the photos that will be sent. */
  awaitedKeys: readonly TextKey[]
  isCaptionSuggested: boolean
  isToReview: boolean
  hasWritten: boolean
  canUndo: boolean
}
export interface GroupProgress { postId: number; awaitedCount: number } // group-progress.ts
export interface SuggestionRequest { // suggestion-request.ts
  isAgain: boolean // true for "Try again"
  /** What this tab typed and has not saved. key is null for the caption. */
  unsaved: readonly { key: TextKey; text: string }[]
}
// src/posting/wire/models/posts-view.ts
export interface GroupPhotoView { isSuggested: boolean } // gains it
export interface GroupView { suggestion: SuggestionView | null } // gains it. Null for a new group
export interface PostsView { mistral: MistralView } // gains it

// src/posting/posts-view
export interface ViewStores extends GroupStores { // posts-view-reader.ts
  deliveries: DeliveryRepository
  suggestions: SuggestionRepository // new
  suggestionSettings: SuggestionSettings // new
}
export class GroupViewBuilder { // group-view-builder.ts
  constructor(
    pattern: TagPattern,
    limits: ServerLimits, // in place of maxBytes
    published: readonly PublishedPost[],
    suggestions: ReadonlyMap<number, Suggestion>, // new, by post ID
  ) {}
}
export class SuggestionViewBuilder { // suggestion-view-builder.ts, static, new
  /** Idle when it failed and awaitedKeys is empty. */
  static build(sentIds: readonly string[], suggestion: Suggestion | null): SuggestionView | null {}
  /** Whether that photo's text is Mistral's, and not reviewed. */
  static isSuggested(suggestion: Suggestion | null, key: TextKey): boolean {}
}
```

PostsViewReader.readPosts builds the GroupViewBuilder, with the map from SuggestionRepository.listSuggestions. group-view-builder.test.ts:21 builds one too, with an empty map.

A ViewStores is built in four places. Each takes new SuggestionRepository(database) and new SuggestionSettings(new SettingRepository(database), hasKey):

| Site                                                      | hasKey                        |
|-----------------------------------------------------------|-------------------------------|
| StoresFactory.buildStores                                 | parts.config.mistral !== null |
| src/posting/testUtils/a-view-reader.ts                    | false                         |
| src/posting/testUtils/a-publishing-side.ts                | false                         |
| src/posting/posts-view/tests/posts-view-reader.test.ts:66 | true                          |

Those in tests go through buildViewStores (new, src/posting/testUtils/view-stores.ts).

## Publishing

```typescript
export class ConfirmedPostPublisher { // src/posting/publishing/confirmed-post-publisher.ts
  constructor(guard: PublishGuard, texts: TextRepository, publisher: PostPublisher) {} // texts replaces posts
}
```

Built in PublishingFactory.build, whose PublishingParts takes texts in place of posts, and in a-publishing-side.ts:102.

## Controllers

```typescript
export interface PostServices { // post-services.ts, gains
  texts: TextRepository
  suggestions: SuggestionRepository
  suggestionSettings: SuggestionSettings
  drafter: GroupDrafter
}
export class SuggestionController { // suggesting/suggestion-controller.ts, new
  constructor(services: PostServices) {}
  readonly routes: readonly PostingRoute[]
}
export class SuggestionRequestReader { // suggesting/suggestion-request-reader.ts, static, new
  /** Throws BadRequest when a field is missing or is not text. */
  static read(request: Request): Promise<SuggestionRequest> {}
}
export class SettingsController { // settings-controller.ts, new
  constructor(services: PostServices) {}
  readonly routes: readonly PostingRoute[]
}
```

| Route                                 | Answer          | Does                                                                                                                      |
|---------------------------------------|-----------------|---------------------------------------------------------------------------------------------------------------------------|
| POST /api/posts/{id}/opened           | PostsView       | GroupDrafter.draftOpened                                                                                                  |
| POST /api/posts/{id}/suggestions      | PostsView, 202  | SuggestionController.suggest: refuses a locked post, saves what was unsaved, then GroupDrafter.draftAgain or draftAnother |
| POST /api/posts/{id}/suggestions/undo | PostsView       | Refuses a locked post, then TextRepository.undo                                                                           |
| GET /api/suggestions                  | GroupProgress[] | One for each post being written                                                                                           |
| PUT /api/settings/suggestions         | PostsView       | SuggestionSettings.saveIsOn, from {isOn: boolean}                                                                         |

- SuggestionController.suggest awaits only the body. From the lock to the run's start nothing is awaited.
- PostController.saveCaption and PostController.saveAltText call TextRepository.saveTyped.
- The folder is suggesting, since the lint rule on imports takes any folder named suggestions for the package.
- GroupingController calls GroupDrafter.draftMade and GroupDrafter.draftAdded when the change did not fail, before it reads the view.

## Wiring

- StoresFactory (new, src/posting/wiring/stores-factory.ts) has static buildStores(parts: PostingParts): ViewStores and buildKeepers, taken out of PostServicesFactory to keep it under 120 lines.
- DraftingFactory (new, src/posting/wiring/drafting-factory.ts) has static build(parts: DraftingParts): GroupDrafter. Its runner is null when PostingConfig.mistral is.
- DraftingParts holds config, fetchFn and logger of PostingParts, the ViewStores, the accounts, the PreparedPhotoReader, the PixelfedRequestSender, and texts.
- PostingSide gains drafter. main.ts calls postingSide?.drafter.recover() right after Bun.serve, before the checker's recover, so no request can start a run first.
