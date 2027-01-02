---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Joining

Each stub shows the class as both work items leave it. What [Suggested text and Inbox](../../../7-suggested-text-and-inbox/2-design/interfaces/1-index.md) adds is marked theirs.

```typescript
// publishing/confirmed-text-saver.ts
export class ConfirmedTextSaver {
  constructor(private readonly guard: PublishGuard, private readonly texts: TextRepository) {} // was posts
}

// publishing/confirmed-post-publisher.ts
export class ConfirmedPostPublisher {
  constructor(
    private readonly saver: ConfirmedTextSaver,
    private readonly publisher: PostPublisher,
    private readonly texts: TextRepository, // new, to end the review
  ) {}
}

// schedule/queue-approver.ts
export class QueueApprover {
  constructor(
    private readonly saver: ConfirmedTextSaver,
    private readonly guard: PublishGuard,
    private readonly posts: PostRepository,
    private readonly parts: { queue: QueueRepository; queueSwitch: QueueSwitch; deliveries: DeliveryRepository; texts: TextRepository }, // gains texts
  ) {}
}

// queue/queue-repository.ts
export class QueueRepository {
  isQueued(postId: number): boolean {} // new, for SuggestionController
}
```

- ConfirmedTextSaver and ConfirmedPostPublisher are built in PublishingFactory.build and aPublishingSide (testUtils). PublishingParts holds texts in place of posts.
- QueueApprover is built in ScheduleFactory.build and aSchedule (testUtils). ScheduleFactoryParts gains texts.
- SuggestionController (theirs) takes PostServices already, so it needs no new parameter.
- PostingSide loses drafter (theirs), and PostingServerFactory.build calls GroupDrafter.recover in start.

```typescript
// page/queue-places.ts
export class QueuePlaces {
  /** As before, but one to review comes before any other. */
  findNextOpen(postId: number): GroupView | null {}
}

// page/inbox/queue-lines.ts: the lines that are about the Queue, not about one listed group
export class QueueLines { // new
  constructor(private readonly view: PostsView, private readonly times: ZonedTimes) {}
  /** That it paused itself, and the group that stays unsent. */
  listUrgent(): InboxLine[] {}
  /** That it is empty, and each group that left it and has no photo in the album. */
  listOther(): InboxLine[] {}
}

// page/inbox/group-reason-finder.ts
export class GroupReasonFinder {
  constructor(limits: ServerLimits, private readonly places: QueuePlaces) {} // gains places
}

// page/hooks/queueing/queue-text.ts
export class QueueText {
  /** Why it paused itself, as a sentence. Null when it runs, or the user paused it. */
  static describeOwnPause(pausedBy: QueueView['pausedBy']): string | null {} // new
  /** Such as 12 groups are queued. Null when none is. */
  static describeQueued(view: QueueView, times: ZonedTimes): string | null {} // new
}
```

- InboxLister.listLines (theirs) keeps its signature. It builds QueueLines and QueuePlaces from the view, and GroupReasonFinder with them. Its test builds a GroupReasonFinder too.
- InboxPage (theirs) gains queued: string or null, which QueueText.describeQueued gives.
- SuggestionRow (theirs) gains isQueued: boolean, from GroupEditor through CaptionBox.
- SettingsPage takes posts and mistral (theirs), view, queue and times.
