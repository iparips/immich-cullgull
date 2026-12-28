---
created: 2026-12-28
updated: 2026-12-28
---

# Routes And Wiring

## Tags And Factories

Step 2. The two tag names are literals in src/main.ts today, and step 4 needs them for the levelled file. src/server/index.ts exports both.

```typescript
// src/server/mark-tags.ts
export const PICK_TAG = 'pick'
export const CULL_TAG = 'to-be-deleted'

// src/wiring/mark-repository-factory.ts, buildMarkRepository of src/main.ts moved
export class MarkRepositoryFactory {
  static build(sender: ImmichRequestSender, searcher: AssetSearcher, favouriteRepository: FavouriteRepository, unpickedFavourites: PhotoIdRepository): MarkRepository {}
}
```

Step 3, with the last three of its services used from step 4.

```typescript
// src/wiring/crop-service-factory.ts
export interface CropServices {
  albumReader: AlbumReader
  markRepository: MarkRepository
  lookedAtRepository: PhotoIdRepository
}
export class CropServiceFactory {
  static build(sender: ImmichRequestSender, services: CropServices): CropService {} // services from step 4
}
```

buildRoutes in src/main.ts is at the limit of 20 lines, and the file at 120. So buildMarkServices(sender, searcher) returns favouriteRepository and markRepository, and buildRoutes gives one object of albumReader, markRepository and lookedAtRepository both to CropServiceFactory.build and to the routes. CropServiceFactory.build makes its own AssetReader, EditRepository, AssetUploader, ImageReader, AssetSearcher, ArchiveRepository, AssetTrasher and AlbumWriter, since none of them holds state.

## Routes

Step 3.

```typescript
// src/server/routes/crop-routes.ts
export class CropRoutes {
  readonly routes: readonly Route[]
  constructor(private readonly services: ApiServices) {}
}

// src/server/routes/crop-bodies.ts
/** Checks what the page sends, and throws BadRequest. */
export class CropBodies {
  static checkRequest(body: Partial<Record<keyof CropRequest, unknown>>): CropRequest {}
  static checkUndo(body: Partial<Record<'kind' | 'edits' | 'original', unknown>>): CropUndoRequest {}
}

// src/server/routes/route.ts
interface ApiServices {
  cropService: CropService // new
}
```

| Route                   | Body            | Answer      |
|-------------------------|-----------------|-------------|
| GET /api/crops/ID       | -               | CropStart   |
| POST /api/crops/ID      | CropRequest     | CropOutcome |
| POST /api/crops/ID/undo | CropUndoRequest | UndoneCrop  |

- ApiRoutes adds CropRoutes to its list. ApiServices is built in src/main.ts, and in src/server/tests/fakes.ts and the route tests that spread it, which gain a CropService whose methods are mocks.
- Every ID is checked with RequestIds.check, those in ReplacedOriginal.albums included.
- RequestMarks.check (new), in src/server/routes/request-marks.ts, checks a mark for CropBodies and for the route that sets one.
- CropBodies.checkUndo passes on only the fields of a PhotoEdit it knows.

## Refusals And The Log

PageServer.answerError answers 409 for a CropRefusal, as it does for a MoveRefusal. AnswerLogger.log hands every answer to CropLogger.log (new), in src/server/crops/crop-logger.ts, which writes the lines in [6-tasks.md](../6-tasks.md#logging). Both take the Logger type of src/server/logger.ts (new). CropLogger.log reads the kind, the new ID and the failure from the answer, and the ID before the crop from the path.
