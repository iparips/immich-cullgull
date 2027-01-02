---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Server

```typescript
// server/controllers/queueing/queue-controller.ts
export class QueueController { readonly routes: readonly PostingRoute[]; constructor(private readonly services: PostServices) {} }
// server/controllers/queueing/posting-times-controller.ts
export class PostingTimesController { readonly routes: readonly PostingRoute[]; constructor(private readonly services: PostServices) {} }
```

The routes are in [04-queue.md](../04-queue.md#the-requests). Each answers with PostsViewReader.read (Posting), but for GET /api/queue, which answers with QueueViewReader.read.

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

The folder is queueing, since the lint rule on imports takes any folder named queue for the package.

## Wiring

```typescript
// wiring/queue-factory.ts
export class QueueFactory { static build(stores: QueueFactoryParts): QueueParts {} }
export interface QueueFactoryParts { database: SqlDatabase; accounts: AccountRepository; posts: PostRepository; deliveries: DeliveryRepository }
export interface QueueParts extends QueueStores {
  postingTimes: PostingTimesRepository
  queueSwitch: QueueSwitch
  reconciler: QueueReconciler
  queueView: QueueViewReader
}

// wiring/schedule-factory.ts
export class ScheduleFactory {
  static build(parts: ScheduleFactoryParts): { approver: QueueApprover; pulse: SchedulePulse } {}
}
export interface ScheduleFactoryParts {
  queueParts: QueueParts
  publishing: PublishingServices
  importer: AlbumImporter
  accounts: AccountRepository
  posts: PostRepository
  deliveries: DeliveryRepository
  logger: Logger
}

// wiring/publishing-factory.ts
export interface PublishingServices extends Pick<PostServices, 'publisher' | 'checker'> {
  postPublisher: PostPublisher
  guard: PublishGuard
  saver: ConfirmedTextSaver
}
export class PublishingFactory { static build(parts: PublishingParts): PublishingServices {} } // was the Pick alone

// wiring/post-services-factory.ts
export class PostServicesFactory {
  static build(parts: PostingParts, accounts: AccountRepository, sender: PixelfedRequestSender): PostSideParts {} // was PostServices
}
export interface PostSideParts { services: PostServices; pulse: SchedulePulse }

// wiring/posting-side.ts
export interface PostingSide {
  server: PostingServer
  /** Looks for the posts cut off by the last stop, then starts the schedule. Never throws. */
  start: () => Promise<void> // in place of checker
}
```

- PostServicesFactory.build makes the stores of groups and deliveries, then QueueParts from them, then ViewStores from both. So PostServicesFactory.buildStores gives ViewStores without queueView, and PostServicesFactory.build adds it.
- One AlbumImporter serves the page and the schedule. PostServicesFactory.buildGroupServices makes it with the reconciler, and now returns it too.
- PostingServerFactory.build calls PostServicesFactory.build, and is where PostingSide.start is made.
- src/main.ts calls `void postingSide?.start()` where it called UnknownPostChecker.recover, after Bun.serve has the port.

## Test Utilities

- src/posting/testUtils/queue-parts.ts: buildQueueParts(parts: QueueFactoryParts, nowFn) gives the real QueueParts on the test's clock.
- src/posting/testUtils/a-schedule.ts: aSchedule(database, fetchFn, nowFn) builds aPublishingSide and the real schedule over it. Its importer is the real AlbumImporter with a fake GroupReader, whose readGroups a test can make fail or answer with other photos. Making a second one over the same database is a restart. aPublishingSide gives back more for it: its ViewStores, QueueParts, AccountRepository and ConfirmedTextSaver.
- aFakePostServices gains the five services as mocks, aPostsApi the new calls, and aPostsView a queue. aQueueView builds one that is empty, with no posting times.
