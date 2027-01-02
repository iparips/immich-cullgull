---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Schedule

New in src/posting/schedule/. context bundles the logger and the clock, since ESLint allows a constructor four parameters.

```typescript
export class QueueApprover { // queue-approver.ts
  constructor(
    private readonly saver: ConfirmedTextSaver,
    private readonly guard: PublishGuard,
    private readonly posts: PostRepository,
    private readonly parts: { queue: QueueRepository; queueSwitch: QueueSwitch; deliveries: DeliveryRepository },
  ) {}
  /** Awaits nothing. Throws PostingRefusal. */
  approve(postId: number, confirmed: ConfirmedPost): void {}
}

export class RetryTimes { // retry-times.ts
  /** The first of 5 minutes, 30 minutes and 2 hours after the first try that is later than now, or null. */
  static findNext(firstTryMs: number, nowMs: number): number | null {}
}

// models/turn-step.ts: what a turn does next
export type TurnStep =
  | { readonly kind: 'wait' }
  | { readonly kind: 'try' }
  | { readonly kind: 'look'; readonly postId: number }
  | EndStep
export interface EndStep {
  readonly kind: 'end'
  readonly outcome: TurnOutcome
  readonly postId: number | null
}

// models/turn-facts.ts: what is saved when a turn is planned
export class TurnFacts {
  constructor(
    readonly turn: Turn,
    /** The post whose last attempt serves the turn's posting time. */
    readonly sent: Delivery | null,
    /** The first queued post that is unknown. */
    readonly lostPostId: number | null,
    readonly isSentQueued: boolean,
  ) {}
}

export class TurnPlanner { // turn-planner.ts
  /** The first rule that fits. */
  static plan(facts: TurnFacts, nowMs: number): TurnStep {}
}

export interface ScheduleParts { // models/schedule-parts.ts
  queue: QueueRepository
  turns: TurnRepository
  queueSwitch: QueueSwitch
  deliveries: DeliveryRepository
}

export class TurnTrier { // turn-trier.ts: one try of a posting time.
  constructor(
    private readonly parts: ScheduleParts,
    private readonly steps: {
      importer: AlbumImporter
      accounts: AccountRepository
      publisher: PostPublisher
    },
    private readonly logger: ScheduleLogger,
    private readonly nowFn: () => number,
  ) {}
  /** Resolves once the attempt, and any look after it, is over. Saves what went wrong. */
  tryNext(turn: Turn): Promise<void> {}
}

export class TurnRunner { // turn-runner.ts: takes a turn as far as it can go now.
  constructor(
    private readonly parts: ScheduleParts,
    private readonly trier: TurnTrier,
    private readonly checker: UnknownPostChecker,
    private readonly context: { logger: ScheduleLogger; nowFn: () => number },
  ) {}
  /** Plans and acts until the turn waits or has ended. */
  run(): Promise<void> {}
}

export class ScheduleRunner { // schedule-runner.ts
  constructor(
    private readonly stores: QueueStores,
    private readonly times: PostingTimesRepository,
    private readonly steps: { reconciler: QueueReconciler; turnRunner: TurnRunner },
    private readonly context: { logger: ScheduleLogger; nowFn: () => number },
  ) {}
  /** Opens the turn of a posting time that has come, and carries on with the one that is open. */
  runDue(): Promise<void> {}
}

export class SchedulePulse { // schedule-pulse.ts
  constructor(private readonly runner: ScheduleRunner, private readonly logger: ScheduleLogger) {}
  /** At once, and again 15 seconds after each end, for as long as the process lives. An error is logged. */
  start(): void {}
}

export class ScheduleLogger { // schedule-logger.ts
  constructor(private readonly logger: Logger) {}
  logOpened(turn: Turn): void {}
  logEnded(turn: Turn, step: EndStep): void {}
  logAlbumNotRead(dueAt: string, cause: string): void {}
  logStopped(postId: number): void {}
  logFailed(error: unknown): void {}
}
```

- TurnRunner.run removes the post from the Queue when a turn ends as published, refused or unknown. For access it calls QueueSwitch.pause.
- TurnRunner.run stops after 20 steps and throws, so that a mistake in the rules shows in the log and cannot hold up the server.
- publishing/index.ts also exports ErrorCause (Posting), for the cause in the log, and ConfirmedTextSaver.
- An error of the album that is not ImmichError, say a full disk, counts as trouble too: "Something went wrong. The server log names the error."
- TurnTrier.tryNext handles PublishRefusal alone. Any other error of PostPublisher.start reaches SchedulePulse, which logs it. The saved next try still holds.
