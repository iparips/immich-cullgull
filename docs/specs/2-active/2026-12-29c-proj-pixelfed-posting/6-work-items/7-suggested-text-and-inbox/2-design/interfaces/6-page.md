---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Page

```typescript
// src/posting/page-api/posts-api.ts
export class PostsApi { // all new
  openGroup(postId: number): Promise<PostsView> {}
  suggest(postId: number, request: SuggestionRequest): Promise<PostsView> {}
  undoSuggestion(postId: number): Promise<PostsView> {}
  readSuggestions(): Promise<GroupProgress[]> {}
  saveSuggests(isOn: boolean): Promise<PostsView> {}
}
```

## src/posting/page/inbox

```typescript
/** href is null for the line that connects again. */
export interface InboxStep { label: string; href: string | null } // inbox-line.ts
export class InboxLine {
  /** All readonly. reason is null when the title says it all. */
  constructor(title: string, reason: string | null, step: InboxStep, pictureKey: string | null = null) {}
}
export class GroupReason { // group-reason.ts
  constructor(readonly text: string, readonly isReview: boolean) {}
}
export class GroupReasonFinder { // group-reason-finder.ts
  constructor(limits: ServerLimits) {} // the rules index exports PostProblems for it
  /** The first thing that needs the user. Null when nothing does. */
  find(group: GroupView): GroupReason | null {}
}
export class InboxLister { // inbox-lister.ts
  constructor(limits: ServerLimits, times: ZonedTimes) {}
  /** account is null until it is read. */
  listLines(view: PostsView, account: PageAccount | null): InboxLine[] {}
}
```

## src/posting/page

```typescript
export class ReviewPlace { // review-place.ts, static
  /** Such as 1 of 3 groups to review. Null when this one is not to review. */
  static describe(groups: readonly GroupView[], postId: number): string | null {}
}
export class MistralLine { // mistral-line.ts, static
  static readonly noKey: string
  /** That it is writing, or why it failed. Null when there is nothing to say. */
  static describe(suggestion: SuggestionView | null): string | null {}
}
export class AccessLine { // access-line.ts, static. Takes STATUS_LINES out of account-summary.tsx
  static describe(account: PageAccount, times: ZonedTimes): string {}
}
```

## Hooks, in src/posting/page/hooks

```typescript
export class TypedTexts { // typed-texts.ts
  forget(postId: number, key: TextKey, saved: string): TypedTexts {} // new. Drops it when it still equals the one saved
  listUnsaved(postId: number): SuggestionRequest['unsaved'] {} // new
}
export interface TypedTextsState { forget: (postId: number, key: TextKey, saved: string) => void } // gains it
export class SavedTextWriter { // saved-text-writer.ts, static
  /** The view as the server has it once the text is saved. */
  static write(view: PostsView, postId: number, key: TextKey, text: string): PostsView {}
}
export function useGroupTexts(api: PostsApi, reading: Reading): GroupTexts {} // use-group-texts.ts: typed, saveText, suggest
export function useSending(): Sending {} // sending/use-sending.ts, out of usePublishing. useSuggesting shares it
export interface Posts { // use-posts.ts, gains
  saveText: (postId: number, key: TextKey, text: string) => Promise<void> // then shows it. Throws when it was not saved
  suggest: (postId: number, isAgain: boolean) => Promise<void>
  undoSuggestion: (postId: number) => Promise<void>
  openGroup: (postId: number) => void // shows what the server did. Never throws
  saveSuggests: (isOn: boolean) => Promise<void>
}
export type PageAddress = { page: 'inbox' } // use-address.ts, gains it
export class GroupSuggestions { // suggesting/group-suggestions.ts
  constructor(progress: readonly GroupProgress[]) {}
  hasProgressOf(view: PostsView): boolean {}
}
export function useProgressPoll(api: PostsApi, view: PostsView | null, reading: Reading): void {} // sending/use-progress-poll.ts, was usePublishingPoll
/** Tells the server that the group is open, again when its photos or their order change. */
export function useOpenedGroup(posts: Posts, group: GroupView): void {} // suggesting/use-opened-group.ts
export interface Suggesting { // suggesting/use-suggesting.ts
  isSending: boolean
  refusal: string | null
  suggest: () => void
  undo: () => void
}
export function useSuggesting(posts: Posts, group: GroupView): Suggesting {}
```

## Views, in src/posting/page/views

```typescript
export function InboxPage(props: InboxPageProps): ReactNode {} // inbox-pages/inbox-page.tsx
interface InboxPageProps { posts: Posts; view: PostsView; connection: Connection; lines: readonly InboxLine[] }
export function InboxRow(props: InboxRowProps): ReactNode {} // inbox-pages/inbox-row.tsx, one line and its button
export function SuggestionRow(props: SuggestionRowProps): ReactNode {} // suggesting/suggestion-row.tsx
interface SuggestionRowProps { posts: Posts; group: GroupView; hasKey: boolean; isDisabled: boolean }
export function SettingsPage(props: { posts: Posts; mistral: MistralView }): ReactNode {} // gains both
```

| Changed      | Gains                                                                                        |
|--------------|----------------------------------------------------------------------------------------------|
| App          | Builds the lines with InboxLister, for PageBar and CurrentPage                               |
| PageBar      | inboxCount: number                                                                           |
| CurrentPage  | lines and connection, and the cases inbox and settings                                       |
| GroupEditor  | view: PostsView, for ReviewPlace and hasKey. CurrentPage already passes it                   |
| GroupHeading | reviewPlace: string or null                                                                  |
| CaptionBox   | mistral: MistralView and isReordering: boolean, for SuggestionRow. Saves with Posts.saveText |
| PhotoCard    | Saves with Posts.saveText                                                                    |
| DeliveryLine | describeFailure, for GroupReasonFinder too                                                    |
| SavedTextBox | isSuggested: boolean, from CaptionBox and PhotoCard                                          |
