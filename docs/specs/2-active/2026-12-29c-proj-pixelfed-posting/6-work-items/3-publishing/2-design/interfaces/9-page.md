---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Page

```typescript
export class PostsApi { // src/posting/page-api/posts-api.ts
  publish(postId: number, request: PublishRequest): Promise<PostsView> {} // new
  checkAgain(postId: number): Promise<PostsView> {} // new
  readDeliveries(): Promise<GroupDelivery[]> {} // new
  static getHistoryPhotoUrl(postId: number, position: number): string {} // new
}
```

## Hooks

Under src/posting/page/hooks/. No folder is named publishing, since a package has that name.

```typescript
export type PageAddress = // use-address.ts
  | { page: 'groups' } | { page: 'ungrouped' } | { page: 'group'; postId: number }
  | { page: 'history'; postId: number | null } | { page: 'settings' } // both new

export interface ReadPostsView { // use-posts-view.ts
  /** Changes the newest view. Does nothing before there is one. */
  updateView: (changeFn: (view: PostsView) => PostsView) => void // new
}
/** Leaves updateView out, as it does replaceView. */
export interface Posts { // use-posts.ts
  /** Each shows the answer, and throws when the server refuses. */
  publish: (postId: number, request: PublishRequest) => Promise<void> // new
  checkAgain: (postId: number) => Promise<void> // new
}

/** Reads the deliveries while a group of the view is publishing or unknown. usePosts calls it. */
export function usePublishingPoll( // sending/use-publishing-poll.ts, new
  api: PostsApi,
  view: PostsView | null,
  reading: Pick<ReadPostsView, 'showView' | 'updateView'>,
): void {}

export type PageAccount = NonNullable<ConnectionView['account']> // sending/use-publishing.ts, new
export interface Publishing {
  /** Whether the confirmation is open. */
  isConfirming: boolean
  /** Until the server answers a publish or a check. */
  isSending: boolean
  /** What the server refused last. */
  refusal: string | null
  /** The photos that go, in order. */
  sentPhotos: readonly GroupPhotoView[]
  askToConfirm: () => void
  cancel: () => void
  /** Sends to the account that the confirmation named. */
  confirm: (account: PageAccount) => void
  checkAgain: () => void
}
export function usePublishing(posts: Posts, group: GroupView, limits: ServerLimits): Publishing {}

/** Turns the address of a group in the history into that of its post there. CurrentPage calls it. */
export function useMoveToHistory(address: PageAddress, view: PostsView | null): void {} // sending/use-move-to-history.ts, new

/** Selects nothing of a locked group. */
export function useGroupPhotos(posts: Posts, group: GroupView): GroupPhotosState {} // use-group-photos.ts, same signature
```

- usePublishingPoll lays the answer over the view when each group has the state shown. Otherwise it reads the view. It drops an answer that the view changed under.
- usePublishing takes sentPhotos from PostChecker.listSentPhotos (Posting).
- useMoveToHistory uses history.replaceState, then dispatches a hashchange, as [the pages](../07-pages.md#addresses-and-the-bar) say.
- GroupDeliveries (Posting, new), in sending/group-deliveries.ts, compares an answer with the view and lays it over.

## Words

```typescript
export class GroupContents { // src/posting/page/group-contents.ts
  static getTitle(named: Pick<GroupView, 'title' | 'name'>): string {} // was a GroupView
  /** While publishing or unknown. */
  static isLocked(group: GroupView): boolean {} // new
}
export class DeliveryLine { // views/sending/delivery-line.ts, new
  /** The words for the end of a group's page. */
  static describe(delivery: DeliveryView, times: ZonedTimes): string {}
  /** The words for its row in Groups. */
  static describeShortly(delivery: DeliveryView): string {}
}
```

## Views

| File in src/posting/page/views | Component         | Props                                                                                    |
|--------------------------------|-------------------|------------------------------------------------------------------------------------------|
| sending/publish-row.tsx        | PublishRow        | group, account, publishing, hasProblem, isReordering, times. New                         |
| sending/publish-dialog.tsx     | PublishDialog     | group, account, limits, publishing. New. GroupEditor renders it                          |
| sending/confirmation-lines.ts  | ConfirmationLines | A class with the words of the confirmation. New                                          |
| history/history-page.tsx       | HistoryPage       | history, openId: number or null, times. New                                              |
| history/history-post.tsx       | HistoryPost       | post: PublishedPostView, times. New                                                      |
| history/earlier-posts.tsx      | EarlierPosts      | posts: readonly EarlierPostView[], times. New                                            |
| settings-page.tsx              | SettingsPage      | None. New                                                                                |
| page-bar.tsx                   | PageBar           | No new one. Marks the page of address                                                    |
| group-pages/group-page.tsx     | GroupPage         | Gains account and times, which it passes on                                              |
| group-pages/group-editor.tsx   | GroupEditor       | Gains account and times. Calls usePublishing, and ends with PublishRow and PublishDialog |
| group-pages/group-photos.tsx   | GroupPhotos       | Gains isLocked and times                                                                 |
| group-pages/photo-card.tsx     | PhotoCard         | Gains isLocked and times. Shows EarlierPosts over the picture                            |
| group-pages/caption-box.tsx    | CaptionBox        | Gains isLocked                                                                           |
| group-pages/saved-text-box.tsx | SavedTextBox      | Gains isReadOnly                                                                         |
| group-pages/group-list.tsx     | GroupList         | No new one. Adds DeliveryLine.describeShortly to a row, in orange when failed or unknown |
| group-pages/group-heading.tsx  | GroupHeading      | The heading and buttons of GroupEditor, moved out of it. New                             |
| current-page.tsx               | CurrentPage       | The page of the address, moved out of App. New                                           |

- App (Posting) passes the account of useConnection (Posting) and its times through CurrentPage. The account is null until it is read, and "Publish now" is disabled meanwhile.
- PhotoCard gets a null onSelect while isLocked, as it does while reordering. "Take out of the group", "Reorder" and "Refresh" are disabled by what they have already.
