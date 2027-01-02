---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: What Works On The Queue

In src/posting/queue/ too, over the repositories of [4-queue.md](4-queue.md).

```typescript
export class QueueSwitch { // queue-switch.ts: starts and stops the Queue.
  constructor(
    private readonly stores: QueueStores,
    private readonly accounts: AccountRepository,
    private readonly nowFn: () => number,
  ) {}
  pause(by: PausedBy): void {}
  /** For the account connected now. Throws PostingRefusal without one. */
  resume(): void {}
  /** After new posting times: closes an open turn, and counts from now. */
  restart(): void {}
  /** After a sign-in. */
  handleSignIn(): void {}
  /** Before a try. True when it had to pause, since another account is connected. */
  pauseForOtherAccount(): boolean {}
  /** Before a group joins. An empty Queue takes the account connected now, and counts from now. */
  prepareForGroup(): void {}
}

export class QueueReconciler implements ImportListener { // queue-reconciler.ts
  constructor(
    private readonly queue: QueueRepository,
    private readonly posts: PostRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}
  /** Takes out each group whose photos changed, and says why. */
  handleImported(): void {}
  /** Takes out each group that an attempt since its approval settled. */
  dropSent(): void {}
}

export class QueueViewReader { // queue-view-reader.ts
  constructor(
    private readonly stores: QueueStores,
    private readonly times: PostingTimesRepository,
    private readonly posts: PostRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}
  read(): QueueView {}
}

export interface QueueStores { queue: QueueRepository; turns: TurnRepository; states: QueueStateRepository }
```

## Groups And The View

```typescript
// groups/models/import-listener.ts
export interface ImportListener { handleImported(): void }

// groups/album-importer.ts: calls the listener last in AlbumImporter.readAndSave, with nothing awaited after the first save
export class AlbumImporter {
  constructor(reader: GroupReader, stores: GroupStores, nowFn: () => number, listener: ImportListener) {} // gains listener
}

// posts-view/posts-view-reader.ts: PostsViewReader.read adds queue: this.stores.queueView.read()
export interface ViewStores extends GroupStores { queueView: QueueViewReader } // new field
```

- AlbumImporter is built in PostServicesFactory.buildGroupServices, which passes QueueReconciler, and in album-importer.test.ts and group-changer.test.ts, which pass a mock.
- ViewStores is built in PostServicesFactory.buildStores, aViewReader and aPublishingSide (testUtils), and posts-view-reader.test.ts. The last three call buildQueueParts (testUtils, new).

```typescript
// wire/models/queue-view.ts
export interface QueueView {
  /** In the order they go out. */
  postIds: readonly number[]
  /** One for each place, and one for a group that would join. Empty while paused or without posting times. */
  dates: readonly string[]
  times: { weekdays: readonly number[]; clockTime: string; timeZone: string } | null
  pausedBy: 'user' | 'access' | 'account' | null
  /** name is the title, or the tag without cullgull/. */
  removals: readonly { postId: number; name: string; reason: string; removedAt: string }[]
  turn: TurnView | null
}
export interface TurnView { // the fields of Turn but firstTryAt, and with name as in removals, or null
  dueAt: string; openedAt: string; nextTryAt: string | null; waitsFor: 'server' | 'edit' | null
  trouble: string | null; troubleSince: string | null; outcome: TurnOutcome | null
  postId: number | null; name: string | null; endedAt: string | null
}
// wire/models/posts-view.ts: PostsView gains queue: QueueView. groups still holds the queued ones.
```
