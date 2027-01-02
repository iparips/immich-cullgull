---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Page

## Hooks

```typescript
// page/hooks/queueing/use-queue.ts
export interface QueueActions {
  isChanging: boolean
  /** What the server refused last. */
  refusal: string | null
  approve: (group: GroupView, request: PublishRequest) => void
  /** Null when there is nothing to take back. */
  approval: ApprovalNotice | null
  takeOut: (postId: number) => void
  arrange: (postIds: readonly number[]) => void
  pause: () => void
  resume: () => void
  dismiss: (postId: number) => void
  saveTimes: (times: NonNullable<QueueView['times']>) => void
}
export interface ApprovalNotice { text: string; undo: () => void; close: () => void }
/** Shows the view each change answers with. Opens the next group after an approval. */
export function useQueue(api: PostsApi, posts: Posts, times: ZonedTimes): QueueActions {}

// page/hooks/queueing/use-queue-poll.ts
/** Asks for the Queue every 15 seconds, and reads the whole view once it differs. */
export function useQueuePoll(api: PostsApi, view: PostsView | null, showView: (view: PostsView) => void): void {}

// page/hooks/queueing/use-queue-order.ts
export interface QueueOrder extends Drag {
  /** In the order to show, which is the user's while a group is dragged. */
  postIds: readonly number[]
  move: (postId: number, index: number) => void
}
/** Saves the order when a drag ends, and after each step from the keyboard. */
export function useQueueOrder(postIds: readonly number[], saveFn: (postIds: readonly number[]) => void): QueueOrder {}

// page/hooks/reordering/use-drag.ts
export interface DragOptions { attribute: string; onDrop?: () => void } // new
export function useDrag(onDragOver: (draggedId: string, overId: string) => void, options: DragOptions): Drag {} // gains options
```

- useReordering passes data-asset-id to useDrag. useQueueOrder passes data-post-id, and turns the IDs into numbers.
- usePosts calls useQueuePoll beside usePublishingPoll. Its timer does not start anew at a new view, or frequent ones would keep it from ever asking.
- Publishing (Posting) gains buildRequest: (account: PageAccount) => PublishRequest. Publishing.confirm and the approval both send what that gives.
- The folder is queueing, for the reason [the server's](7-server.md) is.

## Words

```typescript
// wire/models/delivery-view.ts, built in DeliveryViewBuilder
export interface DeliveryView { fault: Fault | null } // gains it

// page/queue-places.ts: which groups are queued, and when each goes out.
export class QueuePlaces {
  constructor(private readonly view: PostsView) {}
  /** The groups that are not queued, as Groups lists them. */
  listOpen(): GroupView[] {}
  /** In the order they go out. */
  listQueued(): GroupView[] {}
  isQueued(postId: number): boolean {}
  /** Why it left the Queue by itself, or null. */
  findRemoval(postId: number): QueueView['removals'][number] | null {}
  /** An ISO time. Null for a group that is not queued, and while there are no dates. */
  findDate(postId: number): string | null {}
  /** When a group that joins now would go out, or null. */
  findNextDate(): string | null {}
  /** The next one to review, or null. Goes round to the first. Leaves out those that are publishing or unknown. */
  findNextOpen(postId: number): GroupView | null {}
}

// page/hooks/queueing/queue-text.ts: every sentence of 05-pages.md about the Queue. Over 120 lines, QueueText.describeTurn goes to a class of its own
export class QueueText {
  static describeTimes(times: QueueView['times'], zonedTimes: ZonedTimes): string {}
  static describeCount(view: QueueView, times: ZonedTimes): string {}
  static describePause(view: QueueView, account: PageAccount | null): string | null {}
  static describeTurn(turn: TurnView, times: ZonedTimes): string | null {}
  static describeApproval(name: string, view: QueueView, times: ZonedTimes): string {}
  static describeJoining(view: QueueView, times: ZonedTimes): string {}
  /** That access expires before the last date. Null when it does not. */
  static describeExpiry(view: QueueView, account: PageAccount | null, times: ZonedTimes): string | null {}
  /** When a queued group goes out, or Queued without dates. */
  static describePlace(date: string | null, times: ZonedTimes): string {}
  /** With the name on the Queue page, and "It" on the group's own. */
  static describeRemoval(removal: QueueView['removals'][number], subject: string, times: ZonedTimes): string {}
  /** The lines under the posting times in Settings. */
  static listUpcoming(view: QueueView, times: ZonedTimes): string[] {}
}

// page/zoned-times.ts
export class ZonedTimes {
  constructor(readonly timeZone: string) {} // was private
  /** In the zone saved in Settings, or else in this one. */
  withZoneOf(view: PostsView | null): ZonedTimes {} // new
}
```

## Views

New, in src/posting/page/views. The builder chooses the props, from what [05-pages.md](../05-pages.md) shows.

- queue-pages: queue-page.tsx, queue-heading.tsx, queue-list.tsx, queue-row.tsx, queue-menu.tsx and removal-list.tsx
- settings-pages: settings-page.tsx, moved from views, and posting-times-form.tsx
- sending/approve-row.tsx, which PublishRow (Posting) shows beside its button
- approval-notice.tsx, at the foot of the window, above GroupingNotice (Posting) when both show

Changed:

- App calls useQueue, and passes ZonedTimes.withZoneOf to everything that got times from it.
- useAddress knows #/queue. PageBar gains queuedCount, and isOpenQueued: whether the group that is open is queued. PublishRow and GroupEditor gain queue and view.
- CurrentPage, GroupsPage, UngroupedPage and GroupList take the groups of QueuePlaces.listOpen where they list groups. "Add to" on the Ungrouped page still offers the queued ones.
