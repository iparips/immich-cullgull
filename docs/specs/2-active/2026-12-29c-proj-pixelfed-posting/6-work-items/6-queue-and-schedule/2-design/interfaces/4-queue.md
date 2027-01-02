---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Queue

New in src/posting/queue/. Models are in its models folder. Times are ISO texts.

```typescript
export class ApprovedPhotos { // approved-photos.ts
  constructor(/** asset ID to picture version */ readonly versions: Readonly<Record<string, string>>) {}
  static buildFrom(post: Post): ApprovedPhotos {}
  /** In the words the page shows. Null when they are the same pictures. */
  describeChange(now: ApprovedPhotos): string | null {}
}

export class QueueEntry { // models/queue-entry.ts
  constructor(
    readonly postId: number,
    readonly photos: ApprovedPhotos,
    /** Its last attempt when it was approved, or null. A later one was made while it was queued. */
    readonly lastAttemptId: number | null,
    /** When its text or order last changed since the approval, or null. */
    readonly editedAt: string | null,
  ) {}
}

export class QueueRemoval { // models/queue-removal.ts
  constructor(readonly postId: number, readonly reason: string, readonly removedAt: string) {}
}

export type PausedBy = 'user' | 'access' | 'account'

export class QueueState { // models/queue-state.ts
  constructor(
    /** Null while it runs. */
    readonly pausedBy: PausedBy | null,
    /** Only posting times later than this are due. Null until a group was approved. */
    readonly countFrom: string | null,
    /** The one the groups were approved for. */
    readonly account: { server: string; id: string } | null,
  ) {}
}

export type TurnOutcome = 'published' | 'refused' | 'unsent' | 'unknown' | 'none' | 'access' | 'closed'

/** The handling of one posting time. An interface, since ESLint allows a constructor four parameters. */
export interface Turn { // models/turn.ts
  readonly dueAt: string
  readonly openedAt: string
  readonly firstTryAt: string | null
  readonly nextTryAt: string | null
  readonly waitsFor: 'server' | 'edit' | null
  readonly trouble: string | null
  readonly troubleSince: string | null
  /** Null while it is open. */
  readonly outcome: TurnOutcome | null
  /** The post it ended with. */
  readonly postId: number | null
  readonly endedAt: string | null
}
```

```typescript
export class QueueRepository { // queue-repository.ts
  constructor(private readonly database: SqlDatabase, private readonly nowFn: () => number) {}
  /** In the order they go out. */
  list(): QueueEntry[] {}
  /** At the end. One that is queued keeps its place. Deletes the reason it left for before. */
  add(postId: number, photos: ApprovedPhotos, lastAttemptId: number | null): void {}
  /** With a reason, the page shows why. */
  remove(postId: number, reason: string | null = null): void {}
  /** Those it does not name go last, and those not queued are ignored. */
  arrange(postIds: readonly number[]): void {}
  /** Does nothing for one that is not queued. */
  markEdited(postId: number): void {}
  listRemovals(): QueueRemoval[] {}
  dismiss(postId: number): void {}
}

export class TurnRepository { // turn-repository.ts
  constructor(private readonly database: SqlDatabase, private readonly nowFn: () => number) {}
  /** The latest, open or ended. */
  find(): Turn | null {}
  /** Replaces the latest, and counts from now, in one transaction. */
  open(dueAt: string): Turn {}
  /** The five below change nothing unless the open turn has that posting time. */
  /** Waits for nothing any more, until TurnRepository.saveNextTry or saveTrouble says so. */
  saveTry(dueAt: string, firstTryAt: string, nextTryAt: string | null): void {}
  saveNextTry(dueAt: string, nextTryAt: string, waitsFor: Turn['waitsFor']): void {}
  /** Waits for the server. Keeps the time of the first trouble. */
  saveTrouble(dueAt: string, trouble: string): void {}
  isOpen(dueAt: string): boolean {}
  end(dueAt: string, outcome: TurnOutcome, postId: number | null): void {}
}

export class QueueStateRepository { // queue-state-repository.ts
  constructor(private readonly database: SqlDatabase) {}
  /** Running, with nothing counted and no account, until something is saved. */
  find(): QueueState {}
  save(state: QueueState): void {}
}
```

```typescript
// page-api/posts-api.ts
export class PostsApi {
  readQueue(): Promise<QueueView> {} // the eight below are new
  approve(postId: number, request: PublishRequest): Promise<PostsView> {}
  takeOutOfQueue(postId: number): Promise<PostsView> {}
  saveQueueOrder(postIds: readonly number[]): Promise<PostsView> {}
  pauseQueue(): Promise<PostsView> {}
  resumeQueue(): Promise<PostsView> {}
  dismissRemoval(postId: number): Promise<PostsView> {}
  savePostingTimes(times: NonNullable<QueueView['times']>): Promise<PostsView> {}
}
```
