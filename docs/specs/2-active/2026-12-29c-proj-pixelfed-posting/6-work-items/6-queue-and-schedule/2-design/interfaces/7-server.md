---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Server

```typescript
// server/controllers/queue/queue-controller.ts
export class QueueController { readonly routes: readonly PostingRoute[]; constructor(private readonly services: PostServices) {} }
// server/controllers/queue/posting-times-controller.ts
export class PostingTimesController { readonly routes: readonly PostingRoute[]; constructor(private readonly services: PostServices) {} }
```

The routes are in [4-queue.md](../4-queue.md#the-requests). Each answers with PostsViewReader.read (Posting), but for GET /api/queue, which answers with QueueViewReader.read.

```typescript
// server/controllers/post-services.ts
export interface PostServices {
  queue: QueueRepository // the five below are new
  queueSwitch: QueueSwitch
  queueView: QueueViewReader
  approver: QueueApprover
  postingTimes: PostingTimesRepository
}

// server/controllers/request-texts.ts
export class RequestTexts {
  /** Throws BadRequest when it is not a list of whole numbers. */
  static readNumbers(request: Request, name: string): Promise<readonly number[]> {} // new
}

// server/controllers/connection-controller.ts
export class ConnectionController {
  constructor(
    connector: AccountConnector,
    statusReader: AccountStatusReader,
    signIns: SignInRepository,
    after: { logger: Logger; queueSwitch: QueueSwitch }, // was logger
  ) {}
}
```

Changed without a new signature:

- ConnectionController calls QueueSwitch.handleSignIn once an account is connected.
- PostController.saveCaption, saveAltText and saveOrder call QueueRepository.markEdited after the save.
- PublishController.publish calls QueueRepository.remove once the publish has started.
- QueueController refuses to take out a group whose delivery is publishing, with PostingRefusal.locked.
- PostingTimesController calls QueueSwitch.restart after the save.

ConnectionController is built in PostingServerFactory.buildConnectionController and connection-controller.test.ts.

## Wiring

```typescript
// wiring/queue-factory.ts
export class QueueFactory {
  /** Needs the stores of groups and deliveries, which exist before the importer and the view. */
  static build(database: SqlDatabase, accounts: AccountRepository, stores: GroupStores & { deliveries: DeliveryRepository }): QueueParts {}
}
export interface QueueParts extends QueueStores {
  postingTimes: PostingTimesRepository
  queueSwitch: QueueSwitch
  reconciler: QueueReconciler
  queueView: QueueViewReader
}

// wiring/schedule-factory.ts
export class ScheduleFactory {
  static build(parts: ScheduleFactoryParts): SchedulePulse {}
}

// wiring/publishing-factory.ts: also gives postPublisher, guard and saver, for the schedule
// wiring/posting-side.ts
export interface PostingSide {
  server: PostingServer
  /** Looks for the posts cut off by the last stop, then starts the schedule. Never throws. */
  start: () => Promise<void> // in place of checker
}
```

- src/main.ts calls `void postingSide?.start()` where it called UnknownPostChecker.recover, after Bun.serve has the port.
- One AlbumImporter serves the page and the schedule, as PostServicesFactory.buildGroupServices says today. It returns the importer too.
- ScheduleFactoryParts is what PostServicesFactory and PublishingFactory return that the schedule's constructors name.

## Test Utilities

- src/posting/testUtils/queue-parts.ts: buildQueueParts(database, stores, nowFn) gives the real QueueParts over a database.
- src/posting/testUtils/a-schedule.ts: aSchedule(database, fetchFn, nowFn) builds aPublishingSide and the real schedule over it. Its importer is the real AlbumImporter with a fake GroupReader, whose readGroups a test can make fail or answer with other photos. Making a second one over the same database is a restart.
- aFakePostServices gains the five services as mocks, aPostsApi the new calls, and aPostsView a queue. aQueueView builds one that is empty, with no posting times.
