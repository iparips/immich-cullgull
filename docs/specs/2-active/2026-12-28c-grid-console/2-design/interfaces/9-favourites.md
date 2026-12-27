---
created: 2026-12-28
updated: 2026-12-28
---

# Favourite Interfaces

## How A Change Is Saved

A photo's mark and its favourite are saved through one queue, MarkSaver's, so that they reach Immich in the order pressed. A delete already waits for that queue through hasUnsavedMarks.

- Making a favourite also picks the photo. The pick is saved as a tag first, so it holds even where the page had remembered the photo as an unpicked favourite.
- Taking it off a picked photo saves the pick as a tag first too. Many favourites are picked only because they are favourites, and would otherwise lose the pick on the next reload. This is option 1 of D8.
- Taking it off a photo with any other mark saves the favourite alone.
- If the pick is saved and the favourite then fails, the photo goes back to its old favourite and keeps the pick, which is what Immich holds.

## Immich And The Server

```typescript
// src/immich/favourite-repository.ts, renamed from favourite-reader.ts
export class FavouriteRepository { // was FavouriteReader
  /** PATCH /api/assets with ids and isFavorite. */
  setFavourite(photoId: string, isFavourite: boolean): Promise<void> {} // new
}

// src/server/routes/route.ts
export interface ApiServices {
  favouriteRepository: FavouriteRepository // new, last
}
```

- PhotoRoutes gains PUT /api/favourites/:id with a body of isFavourite. It answers 204, or 400 when the ID is not valid or isFavourite is not a boolean.
- main.ts builds one FavouriteRepository, for ApiRoutes and for FavouritePickRepository. The fakes in src/server/tests/fakes.ts do the same.
- FavouritePickRepository and MarkRepository change only by the new name. The comment on FavouritePickRepository says that the favourite never changes. It becomes "since unpicking leaves the favourite itself alone".

## The Page's Data

```typescript
// src/page-api/page-api.ts
export class PageApi {
  setFavourite(photoId: string, isFavourite: boolean): Promise<void> {} // new
}

// src/culling/cull-album.ts
export class CullAlbum {
  isFavourite(photoId: string): boolean {} // new, and CullAlbum.getToggledMark uses it
  /** Leaves the marks alone. */
  setFavourite(photoId: string, isFavourite: boolean): CullAlbum {} // new
}

// src/page/session/mark-saver.ts
interface SavedPhoto { // new
  mark: PhotoMark
  isFavourite: boolean
}
export class MarkSaver {
  toggleFavourite(photoId: string): Promise<void> {} // new
}

// src/page/session/cull-session.ts
export interface CullSession {
  /** Picks a photo it makes a favourite. */
  toggleFavourite(photoId: string): Promise<void> // new
}
```

- MarkSaver.savedMarks holds a SavedPhoto for each photo, where it held a mark. A failure puts back both.
- MarkSaver.toggleFavourite does nothing while photos move, as MarkSaver.toggle does.
- CullAlbum is near the limit of 120 lines. If it goes over, the year methods are the part to move out.
- aCullSession and aPageApi in src/testUtils gain the new methods.

## The Views

```typescript
// src/page/views/sections/photo-plan-section.tsx
interface PhotoPlanSectionProps {
  isFavourite: boolean // new
  onToggleFavourite: () => void // new
}

// src/page/views/side-by-side/favourite-button.tsx
/** Its clicks are handled by the list, which reads data-action. */
export function FavouriteButton(props: { isFavourite: boolean }): JSX.Element {} // new
```

- FavouriteButton is named "Favourite", with aria-pressed. PhotoTile shows it with the other mark buttons, and FavouriteStar where hasMarkButtons is false.
- PhotoActions.toggleFavourite() and CompareActions.toggleFavourite(photoId) (both new) call CullSession.toggleFavourite. Each has F in its shortcuts.
