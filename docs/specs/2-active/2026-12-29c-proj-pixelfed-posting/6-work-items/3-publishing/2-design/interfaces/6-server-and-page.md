---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: Server and Page

## Server

```typescript
export interface PostServices { // src/posting/server/routes/post-services.ts
  deliveries: DeliveryRepository // new
  publisher: ConfirmedPostPublisher // new
  checker: UnknownPostChecker // new
  imageReader: ImageReader // new, and Ungrouped adds the same: keep one
}
export class PublishRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/publish-routes.ts, new
/** The pictures of a published post, as Immich has them. */
export class HistoryPhotoRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/history-photo-routes.ts, new
export class PublishRequestReader { // routes/publish-request-reader.ts, new, static
  /** Throws BadRequest when a field is missing or is not text. */
  static read(request: Request): Promise<ConfirmedPost> {}
}
/** What src/main.ts gets, in place of the server alone. */
export interface PostingSide { server: PostingServer; checker: UnknownPostChecker } // wiring/posting-side.ts, new
export class PostingServerFactory {
  static build(parts: PostingParts): PostingSide {} // was PostingServer
}
export class PublishingFactory { // wiring/publishing-factory.ts, new, static
  static build(parts: PublishingParts): Pick<PostServices, 'publisher' | 'checker'> {}
}
export interface PublishingParts { // wiring/publishing-factory.ts, new
  accounts: AccountRepository
  posts: PostRepository
  deliveries: DeliveryRepository
  viewReader: PostsViewReader
  preparedReader: PreparedPhotoReader
  preparedRepository: PreparedPhotoRepository
  sender: PixelfedRequestSender
  logger: Logger
}
export class PostServicesFactory {
  static build(parts: PostingParts, accounts: AccountRepository, sender: PixelfedRequestSender): PostServices {} // sender was limits
}
```

PostingServerFactory.build (Posting) makes the one PixelfedRequestSender (Posting), and hands it to PostingServerFactory.buildClients and to PostServicesFactory.build. The latter makes its own LimitsReader (Posting) from it.

| Construction site                                                | What it gains                                                                                                      |
|------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| src/posting/wiring/post-services-factory.ts:14-35                | deliveries in the stores of PostsViewReader, PublishingFactory, and the ImageReader it makes, in what it returns   |
| src/posting/wiring/posting-server-factory.ts:39-55 and 67-77     | PublishRoutes, HistoryPhotoRoutes, PostingSide and the shared sender                                               |
| src/main.ts:23-36, 42 and 49                                     | Reads server and checker from the answer                                                                           |
| src/posting/wiring/tests/posting-server-factory.test.ts:13-22    | Reads server from the answer                                                                                       |
| src/posting/posts-view/tests/posts-view-reader.test.ts:47-51     | A DeliveryRepository in its stores. Its cases that compare a whole view or group gain the new fields               |
| aFakePostServices in src/posting/testUtils/fake-post-services.ts | deliveries.isLocked, deliveries.findDelivery, publisher.publish, checker.check and imageReader.readImage, as mocks |
| aPhotoView, aGroupView and aPostsView in a-posts-view.ts         | earlierPosts: [], delivery: null and history: []                                                                   |
| aPostsApi in a-posts-api.ts                                      | publish and checkAgain, answering with the same view                                                               |
| src/posting/page/views/group-pages/tests/render-posts.tsx        | An account in the connection it gives, unless a test says otherwise                                                |
| groups-page.test.tsx beside it, the case on the bar's link       | Looks for Groups by name, since the bar has three links                                                            |

| Route                                   | Body           | Answer                                                   |
|-----------------------------------------|----------------|----------------------------------------------------------|
| POST /api/posts/{id}/publish            | PublishRequest | 202 with PostsView, once the attempt is saved            |
| POST /api/posts/{id}/check              | None           | PostsView, after UnknownPostChecker.check (Posting, new) |
| GET /api/deliveries                     | -              | GroupDelivery[], one for each post that is not published |
| GET /api/history/{id}/photos/{position} | -              | The picture from Immich, or 404                          |

- PostRoutes (Posting) refuses a caption, an alt text and an order with 409 when DeliveryRepository.isLocked (Posting, new) says so. It reads the body first, and has no await between that check and the save.
- HistoryPhotoRoutes (Posting, new) takes the asset ID and isEdited from that upload of the attempt that made the post. It then asks ImageReader.readImage (Shared) for the preview, and passes on content-type and cache-control. It answers 404 for a post not published or a position it lacks, and asks Immich nothing.
- PhotoRoutes (Posting) does not change. A key of a published post's photo gives 404, unless a group has the photo too.

src/main.ts calls UnknownPostChecker.recover (Posting, new) straight after Bun.serve returns, before any request can be handled. A second copy of Cullgull started by mistake then fails to open the port, and never touches the first one's posts.

## Page

```typescript
export class PostsApi { // src/posting/page-api/posts-api.ts
  publish(postId: number, request: PublishRequest): Promise<PostsView> {} // new
  checkAgain(postId: number): Promise<PostsView> {} // new
  readDeliveries(): Promise<GroupDelivery[]> {} // new
  static getHistoryPhotoUrl(postId: number, position: number): string {} // new
}
export interface Posts { // src/posting/page/hooks/use-posts.ts
  /** Each shows the answer, and throws when the server refuses. */
  publish: (postId: number, request: PublishRequest) => Promise<void> // new
  checkAgain: (postId: number) => Promise<void> // new
}
export type PageAddress = // src/posting/page/hooks/use-address.ts
  | { page: 'groups' } | { page: 'group'; postId: number }
  | { page: 'history'; postId: number | null } | { page: 'settings' } // both new
```

New under src/posting/page/. No folder is named publishing, since a package has that name:

- hooks/sending/use-publishing.ts: usePublishing(posts, group, account) holds the open dialog, sends the confirmed post or the check, and keeps what the server refused. account is that of ConnectionView (Posting). The photos that go are PostChecker.listSentPhotos (Posting) over the limits in posts.view.
- hooks/sending/use-publishing-poll.ts: usePublishingPoll(api, view, reading) reads the deliveries while a group is publishing or unknown. When each has the state shown, it lays them over the view, and otherwise reads the view. usePosts calls it. usePostsView (Posting) gains updateView, which changes the newest view.
- hooks/sending/use-move-to-history.ts: useMoveToHistory(address, view) replaces the address of a group that was published, with window.location.replace.
- views/sending/publish-row.tsx: PublishRow, the row at the end of a group's page.
- views/sending/publish-dialog.tsx: PublishDialog, a dialog element.
- views/sending/delivery-line.ts: DeliveryLine.describe(delivery, times), the words for the row, and DeliveryLine.describeShortly(delivery), those for Groups.
- views/history/history-page.tsx, history-post.tsx and earlier-posts.tsx: HistoryPage, HistoryPost, and EarlierPosts over a photo.
- views/settings-page.tsx: SettingsPage.

Changed:

- App (Posting) gives GroupPage (Posting) the account of the connection, and PageBar (Posting) the page shown. It shows HistoryPage and SettingsPage.
- useReordering (Posting) moves up from GroupPhotos (Posting) to GroupPage, which passes it down, so that PublishRow knows of an order not saved. GroupPage calls it with no photos when there is no group.
- GroupPhotos, PhotoCard, CaptionBox and SavedTextBox (Posting) gain isLocked, which makes the boxes read-only. ReorderButton and RefreshButton (Posting) are disabled by the isDisabled they have.
- GroupList (Posting) adds DeliveryLine's words to a row, in orange when failed or unknown.
