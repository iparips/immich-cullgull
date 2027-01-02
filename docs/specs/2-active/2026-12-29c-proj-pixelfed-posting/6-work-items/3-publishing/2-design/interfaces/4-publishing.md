---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: Publishing

New in src/posting/publishing/.

```typescript
export class ContentPhoto { // models/content-photo.ts
  constructor(readonly assetId: string, readonly altText: string, readonly preparedKey: string) {}
}
/** What goes to Pixelfed: the caption, and the photos that go, in order. */
export class PostContent { // models/post-content.ts
  constructor(readonly caption: string, readonly photos: readonly ContentPhoto[]) {}
  /** Without the photos past the server's limit. */
  static buildFrom(group: GroupView, limits: ServerLimits): PostContent {}
  /** The same pictures in the same order, whatever the text. */
  hasPhotosOf(other: PostContent): boolean {}
  isSameAs(other: PostContent): boolean {}
}
/** What was on the screen when the user confirmed. host is such as pixelfed.example. */
export class ConfirmedPost { // models/confirmed-post.ts
  constructor(readonly username: string, readonly host: string, readonly content: PostContent) {}
}
export class PlannedPhoto { // models/planned-photo.ts
  /** found and maxBytes are what PreparedPhotoReader.read takes. */
  constructor(readonly content: ContentPhoto, readonly found: FoundPhoto, readonly maxBytes: number) {}
}
export class PublishPlan { // models/publish-plan.ts
  constructor(
    readonly account: PixelfedAccount,
    readonly session: PixelfedSession,
    readonly caption: string,
    readonly photos: readonly PlannedPhoto[],
  ) {}
}
export class PublishGuard { // publish-guard.ts
  constructor(viewReader: PostsViewReader, accounts: AccountRepository, nowFn: () => number) {}
  /** Throws PostingRefusal when the account or the photos are not those confirmed, or it is no group that can go. */
  refuseOtherPhotos(postId: number, confirmed: ConfirmedPost): void {}
  /** Throws PostingRefusal with the first reason not to publish. Null for confirmed when nobody is at the page. */
  check(postId: number, session: PixelfedSession | null, confirmed: ConfirmedPost | null): PublishPlan {}
}
export class PreparedFile { // models/prepared-file.ts
  constructor(readonly photo: PlannedPhoto, readonly upload: UploadFile) {}
}
export class PreparedFileReader { // prepared-file-reader.ts
  constructor(private readonly preparedReader: PreparedPhotoReader) {}
  /** In order. Throws what PreparedPhotoReader.read throws. */
  readFiles(photos: readonly PlannedPhoto[]): Promise<PreparedFile[]> {}
}
export class PublishJob { // models/publish-job.ts
  constructor(
    readonly delivery: Delivery,
    readonly session: PixelfedSession,
    readonly photos: readonly PlannedPhoto[],
  ) {}
}
export class AttemptFailure extends Error { // models/attempt-failure.ts
  /** message is for the page, and loggedCause for the log. */
  constructor(readonly step: PublishStep, message: string, readonly loggedCause: string) {}
  static buildFrom(step: PublishStep, error: unknown, server: string): AttemptFailure {}
}
export interface PhotoSenderSteps { files: PreparedFileReader; accounts: AccountReader; uploader: MediaUploader } // photo-sender.ts
export class PhotoSender {
  constructor(steps: PhotoSenderSteps, deliveries: DeliveryRepository) {}
  /** All that comes before the final request. Throws AttemptFailure at the first step that fails. */
  send(job: PublishJob): Promise<NewPost> {}
}
export interface AttemptSteps { // attempt-runner.ts
  photoSender: PhotoSender
  creator: PostCreator
  recorder: PublishedRecorder // in 5-looking.md
}
export class AttemptRunner {
  constructor(steps: AttemptSteps, deliveries: DeliveryRepository, logger: PublishingLogger) {}
  /** Runs the delivery's last attempt. Never throws. Leaves the post published, failed or unknown. */
  run(job: PublishJob): Promise<void> {}
}
export class FailureMessages { // failure-messages.ts, static
  /** Such as pixelfed.example said: Daily limit reached. Without the server's words, the error's own message. */
  static describe(error: unknown, server: string): string {}
  /** Such as Photo 2 was not sent. pixelfed.example answered 500. */
  static describePhoto(position: number, error: unknown, server: string): string {}
}
export interface PublishSteps { // post-publisher.ts
  guard: PublishGuard
  runner: AttemptRunner
  checker: UnknownPostChecker
}
export class PostPublisher {
  constructor(steps: PublishSteps, accounts: AccountRepository, deliveries: DeliveryRepository) {}
  /** The group as the database holds it. Resolves once the attempt is saved, before anything is sent. Throws PostingRefusal. */
  publish(postId: number, confirmed?: ConfirmedPost): Promise<PublishStarted> {}
}
export class PublishStarted { // models/publish-started.ts
  /** Settles when the attempt, and any look after it, is over. Never rejects. */
  constructor(readonly finished: Promise<void>) {}
}
export class ConfirmedPostPublisher { // confirmed-post-publisher.ts
  constructor(guard: PublishGuard, posts: PostRepository, publisher: PostPublisher) {}
  /** Saves the texts that were confirmed, then publishes. Throws as PostPublisher.publish does. */
  publish(postId: number, confirmed: ConfirmedPost): Promise<PublishStarted> {}
}
```

- PostPublisher.publish (Posting, new) awaits AccountRepository.openSession (Posting) first, and nothing else. PublishGuard.check and DeliveryRepository.begin (Posting, new) then run with no await between them, so nothing can change the group after the last look at it.
- The text is locked from then on, and the plan holds the photos. A refresh during the attempt changes neither.
- Something can change while the session is opened, after the texts were saved. So PublishGuard.check compares the whole content and the account with what was confirmed.
- The route ignores PublishStarted.finished (Posting, new), and tests await it. An uploaded file is named photo-{position}.jpg.

AttemptRunner.run keeps what comes before the final request apart from what comes after. An error before it gives failed, and no error after it can, but for a refusal by Pixelfed.

PublishGuard.check also refuses a session for another server than the account's, as another account than the one confirmed. PostPublisher.publish ends with UnknownPostChecker.checkIfUnknown (Posting, new), which looks only when the attempt left the post unknown.

When the token turns out to belong to another account, the attempt fails before any upload with "{host} says this access is for another account. Connect yours again."

FailureMessages.describe (Posting, new) gives the own message of a PostingRefusal (Posting) or an ImmichError (Shared). For an error that is neither of those nor a PixelfedError (Posting), it says "Something went wrong. The server log names the error." An error AttemptRunner.run did not expect, such as a full disk, becomes failed before the final request was sent and unknown after. If that cannot be saved either, the post stays publishing, and the next start makes it unknown.

AttemptRunner.run saves one of two doubts, each with no time to check again, since the look follows at once. A lost answer gives "{host} did not say whether it made the post." A published state that could not be saved gives "Cullgull could not save the answer."

## What Is Refused

| Case                                        | Message                                                                              |
|---------------------------------------------|--------------------------------------------------------------------------------------|
| No such group                               | PostingRefusal.notHere (Posting), as for saving its text                             |
| Publishing or unknown                       | This post can no longer be changed here.                                             |
| Other photos, or another order              | The photos have changed since this page showed them. Check them, then publish again. |
| Another account than the one confirmed      | Another account is connected now. Reload the page, then publish again.               |
| A problem of PostChecker.findProblems       | The first problem's own message                                                      |
| Access expired or unreadable, or no account | Connect your Pixelfed account again, then publish.                                   |
| The text changed after it was confirmed     | This group changed just now. Check it, then publish again.                           |
