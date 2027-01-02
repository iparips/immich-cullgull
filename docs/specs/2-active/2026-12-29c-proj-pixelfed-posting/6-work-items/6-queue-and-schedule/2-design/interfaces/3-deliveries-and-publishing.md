---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Deliveries And Publishing

## Deliveries

```typescript
// deliveries/models/fault.ts: whose fault a failure was. absent is a look that found no post.
export type Fault = 'server' | 'group' | 'access' | 'absent'

// deliveries/models/new-attempt.ts
export class NewAttempt { // new
  constructor(
    readonly caption: string,
    readonly photoCount: number,
    /** The posting time it serves, an ISO time. Null for one by hand. */
    readonly scheduledFor: string | null,
  ) {}
}

// deliveries/models/attempt.ts
export interface Attempt {
  readonly scheduledFor: string | null // new
}

// deliveries/models/delivery.ts
export interface Delivery {
  /** Null unless failed, and for a failure from before faults were kept. */
  readonly fault: Fault | null // new
}

// deliveries/delivery-repository.ts
export class DeliveryRepository {
  /** Also throws when another post that has not failed served the same posting time last. */
  begin(postId: number, account: AttemptAccount, attempt: NewAttempt): Delivery {} // was caption, photoCount
  /** The post whose last attempt serves that posting time. One that has not failed comes first, then the latest attempt. */
  findByPostingTime(scheduledFor: string): Delivery | null {} // new
  markFailed(postId: number, attemptId: number, failure: string, fault: Fault | null = null): void {} // gains fault
}
```

- DeliveryRows (Posting) reads both new columns.
- DeliveryRepository.begin clears fault as it clears failure, and so does every change of state but to failed.
- PostPublisher (Posting) alone calls DeliveryRepository.begin. The tests that call it, listed in the [tasks](../06-tasks.md), pass aNewAttempt (testUtils, new), by hand unless told otherwise. aDelivery and anAttempt gain the new fields as null.

## Publishing

```typescript
// publishing/failures/attempt-faults.ts. ErrorCause and FailureMessages move there first, or publishing has over ten files
export class AttemptFaults {
  /** In the prepare step an error without a code means a picture that cannot be made: the group's. */
  static find(step: PublishStep, error: unknown): Fault {}
}

// publishing/models/attempt-failure.ts
export class AttemptFailure extends Error {
  constructor(
    readonly step: PublishStep,
    message: string,
    readonly loggedCause: string,
    readonly fault: Fault, // new
  ) {}
  static buildFrom(step: PublishStep, error: unknown, server: string): AttemptFailure {} // finds the fault
}
```

Of its two other construction sites, both in PhotoSender (Posting), the one for another account passes access, and the one for an upload AttemptFaults.find('upload', error).

```typescript
// publishing/models/publish-refusal.ts: why a group cannot go out now.
export type RefusalKind = 'access' | 'group'
export class PublishRefusal extends PostingRefusal {
  constructor(readonly kind: RefusalKind, message: string) {}
}

// publishing/publish-guard.ts
export class PublishGuard {
  /** As before, but a refusal for the access or the group is a PublishRefusal. */
  check(postId: number, session: PixelfedSession | null, confirmed: ConfirmedPost | null): PublishPlan {}
  /** Throws PostingRefusal when it is locked, and PublishRefusal when a problem stops it. Asks nothing of the access. */
  refuseUnready(postId: number): void {} // new
}

// publishing/models/publish-order.ts
export class PublishOrder {
  constructor(
    readonly postId: number,
    /** Null when nobody is at the page. */
    readonly confirmed: ConfirmedPost | null,
    /** An ISO time. Null for one by hand. */
    readonly scheduledFor: string | null,
  ) {}
}

// publishing/post-publisher.ts
export class PostPublisher {
  /** As before. Opens the session, then calls PostPublisher.start. */
  publish(postId: number, confirmed?: ConfirmedPost): Promise<PublishStarted> {}
  /** Saves the attempt before it returns. Throws PostingRefusal, which is a PublishRefusal unless the group is locked. */
  start(order: PublishOrder, session: PixelfedSession | null): PublishStarted {} // new
}

export class ConfirmedTextSaver { // new, publishing/confirmed-text-saver.ts
  constructor(private readonly guard: PublishGuard, private readonly posts: PostRepository) {}
  /** Throws PostingRefusal when the account or the photos are no longer those. */
  save(postId: number, confirmed: ConfirmedPost): void {}
}
export class ConfirmedPostPublisher {
  constructor(private readonly saver: ConfirmedTextSaver, private readonly publisher: PostPublisher) {} // was guard, posts, publisher
}
```

- PublishGuard.check gives access for no access, expired access and another account, and group for a problem. A locked group, one that is not there and another text stay a plain PostingRefusal. The messages stay as they are.
- ConfirmedPostPublisher is built in PublishingFactory.build and in aPublishingSide (testUtils).
- UnknownPostChecker.check (Posting) passes absent to DeliveryRepository.markFailed. AttemptRunner (Posting) passes AttemptFailure.fault.
