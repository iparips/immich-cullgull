---
created: 2027-01-02
updated: 2027-01-02
---

# Build Test Coverage: Publishing

Coverage is strong: every scenario in the test plan has a test, and two small branches have none. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A heading with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Page["Pages, usePublishing, usePublishingPoll, useShownPhotos [Posting, new in part]<br/>Responsibility: confirm, follow and show what was published"]
    Routes["PublishRoutes, HistoryPhotoRoutes, PostRoutes [Posting, new in part]<br/>Responsibility: answer the page"]
    Publisher["ConfirmedPostPublisher, PostPublisher, PublishGuard [Posting, new]<br/>Responsibility: refuse, or begin one attempt"]
    Runner["AttemptRunner, PhotoSender, PublishedRecorder [Posting, new]<br/>Responsibility: send a post once, and save how it ended"]
    Look["UnknownPostChecker, LostPostFinder [Posting, new]<br/>Responsibility: settle a post nobody knows the fate of"]
    Client["MediaUploader, PostCreator, RecentPostReader, UploadChecker [Posting, new]<br/>Responsibility: make each request to Pixelfed"]
    Deliveries["DeliveryRepository, AttemptFinder, PublishedUploads [Posting, new]<br/>Responsibility: keep how far each post has come"]
    Views["PostsViewReader, PostSorter, HistoryBuilder [Posting, new in part]<br/>Responsibility: tell groups from the history"]
    Groups["GroupRegrouper, GroupingChecker, LoosePhotoReader [Posting, new in part]<br/>Responsibility: close published groups, and free their other photos"]

    Page --> Routes
    Routes --> Publisher
    Routes --> Look
    Routes --> Views
    Routes --> Groups
    Publisher --> Runner
    Publisher --> Look
    Publisher --> Views
    Publisher --> Deliveries
    Runner --> Client
    Runner --> Deliveries
    Look --> Client
    Look --> Deliveries
    Look --> Runner
    Views --> Deliveries
    Views --> Groups
    Groups --> Deliveries
```

Arrows: uses-relationship (client to supplier).

## Pixelfed Client And Deliveries

### MediaUploader.upload, PostCreator.create, RecentPostReader.readPage, UploadChecker.isUnused and RemotePost.read

```text
[y] an upload with alt text, with none, and an answer with no ID
[y] the final request: made, each certain refusal, each uncertain status, no answer, no post in the answer, sent once only
[y] a page of posts, the page before a post, no list, a post that cannot be read
[y] an upload unused, gone, refused, or not in the answer
```

### DeliveryRepository, AttemptFinder, PublishedUploads and PostingSchema.migrate

```text
[y] begin from no state and from failed, and refused from each other state
[y] each save, an attempt that is no longer the last, a post settled already
[y] media of an earlier attempt, of none, and of an attempt on another server
[y] a stop makes publishing unknown; a database one version behind
```

## Publishing And Looking For A Lost Post

### PublishGuard, PostPublisher.publish, ConfirmedPostPublisher.publish and PostContent

```text
[y] each refusal of the design's table, and that nothing is then saved or sent
[y] text changed while the session opens; a refresh meanwhile; two publishes at once
[n] PublishGuard.planPhoto: a photo that left the view since the group was read -> notHere
```

Gaps: the last line cannot happen while the group and the photo are read with nothing awaited in between.

### AttemptRunner.run, PhotoSender.send, PublishedRecorder.record, FailureMessages and PublishingLogger

```text
[y] uploads saved before the next request, and create_sent_at before the final one
[y] failed at each step before the final request, and when create_sent_at cannot be saved
[y] refused, lost, not saved, and made by an earlier attempt
[y] files deleted, kept for another group, or not deletable; no text or name in the log
```

### LostPostFinder.find, UnknownPostChecker.check, UnknownPostChecker.recover and a crash after each save

```text
[y] found on the first or second page; a clock an hour behind; a day too old; 25 pages
[y] under ten minutes, also by the start of the look; upload unused, taken, or two hours old; never sent
[y] another account, no access, an account replaced meanwhile; published again meanwhile
[y] five kinds of crash, each leaving one post at most
```

## Groups, Views And Server

### GroupRegrouper.regroup, GroupingChecker, LoosePhotoReader, PostSorter, GroupViewBuilder, HistoryBuilder, PostsViewReader, PublishRoutes, PublishRequestReader.read, HistoryPhotoRoutes, PostRoutes and PostingServerFactory.build

```text
[y] the old tag comes off a photo left out, stays on one that was sent or refused, and a failure is thrown
[y] closed groups refuse each change; photos loose, published, or in a group
[y] groups and history told apart, in order, with the photos not posted counted
[i] GroupViewBuilder.build: a photo only a failed attempt uploaded -> no earlier post, through PostSorter
[y] each route, a body without a field, a locked post, a picture not held, a post cut off by a stop
```

## Page

### PublishRow, PublishDialog, EarlierPosts, HistoryPage, GroupList, PageBar, usePublishingPoll, useMoveToHistory and useShownPhotos

```text
[y] each state of a group, the dialog's lines, a refusal, text just typed, photos that went out before
[y] the poll's pauses, a failed read, an answer too late; the move to the history; the closed slugs
[n] useShownPhotos: two photos taken at the same moment -> by ID
```

Gaps: without that order, a loose and a published photo of one moment could only swap places in the grid.
