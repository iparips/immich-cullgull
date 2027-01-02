---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces: The Server

```typescript
export interface PostServices { // src/posting/server/routes/post-services.ts
  deliveries: DeliveryRepository // new
  publisher: ConfirmedPostPublisher // new
  checker: UnknownPostChecker // new
}
export class PublishRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/sending/publish-routes.ts, new
/** The pictures of a published post, as Immich has them. */
export class HistoryPhotoRoutes { constructor(services: PostServices) {} readonly routes: readonly PostingRoute[] } // routes/sending/history-photo-routes.ts, new
export class PublishRequestReader { // routes/sending/publish-request-reader.ts, new, static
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

| Construction site                                                   | What it gains                                                                                                          |
|---------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------|
| src/posting/wiring/post-services-factory.ts:53-71 and 91-97         | deliveries, in the stores of PostsViewReader and in what it returns, and PublishingFactory                             |
| src/posting/wiring/posting-server-factory.ts:53-68, 80-87 and 89-98 | PublishRoutes, HistoryPhotoRoutes, PostingSide and the shared sender                                                   |
| src/main.ts:5, 23-36, 42 and 49                                     | Reads server and checker from the answer                                                                               |
| src/posting/wiring/tests/posting-server-factory.test.ts:52          | Reads server from the answer                                                                                           |
| src/posting/posts-view/tests/posts-view-reader.test.ts:51-53        | A DeliveryRepository in its stores. Its cases that compare a whole view or group gain the new fields                   |
| aFakePostServices in src/posting/testUtils/fake-post-services.ts    | deliveries.isLocked, deliveries.findDelivery, deliveries.listDeliveries, publisher.publish and checker.check, as mocks |
| aPhotoView, aGroupView and aPostsView in a-posts-view.ts            | earlierPosts: [], delivery: null and history: []                                                                       |
| aPostsApi in a-posts-api.ts                                         | publish and checkAgain, answering with the same view, and readDeliveries, answering with the deliveries of its groups  |
| src/posting/page/views/group-pages/tests/render-posts.tsx:23        | An account in the connection it gives, unless a test says otherwise                                                    |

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

- src/posting/posts-view/index.ts exports DeliveryViewBuilder (Posting, new), which PublishRoutes (Posting, new) uses for GET /api/deliveries. The lint rule refuses a deeper import.
- The three new files go in routes/sending, as routes holds 11 files already.
