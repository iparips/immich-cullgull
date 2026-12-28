---
created: 2026-12-27
updated: 2026-12-28
---

# View And Server Interfaces

## The Views

```typescript
// src/page/views/album-view.tsx
interface AlbumViewProps {
  api: PageApi
  navigation: AlbumNavigation // took album
  knownName: string | null // new. App's, when the album was chosen in the list
}

// src/page/views/album-screen.tsx, new. AlbumScreen and WeeklyPicksScreen move here
interface AlbumScreenProps {
  api: PageApi
  session: CullSession
  navigation: AlbumNavigation // new
  name: string // album is replaced by its name, or "Album" until it is known
}

// src/page/views/album-picker.tsx
interface AlbumPickerProps {
  notice: string | null // new, shown as an alert under the heading
}

// src/page/views/grid/album-grid.tsx, and GridConsoleProps in console/grid-console.tsx
interface AlbumGridProps extends AlbumGridPorts {
  notice: string | null // new. GridConsole shows it as an alert in its foot, above the session's message
}
```

- App calls usePageAddress. It renders AlbumView, keyed by albumId, or AlbumPicker when the address is null.
- App keeps the ChosenAlbum that AlbumPicker's onChoose gives it, and pushes AlbumAddress.build with its ID.
- AlbumView calls useAlbumName. It shows AlbumScreen once isAlbumRead is true, and until then the heading, with the session's message or "Reading photos".
- AlbumScreen passes AlbumAddress.arrangement on as arrangement, and AlbumNavigator.arrange as onArrange. AlbumGrid's openAlbum is the address's album ID with the name.
- PhotoView's onClose, onShow and onCompare come from AlbumNavigator, and its onArchived goes. WeeklyPicksView's onClose is AlbumNavigator.closeView.
- src/page/main.tsx is unchanged, as are the props of CompareView and WeeklyPicksView.
- albumGridProps in src/testUtils/album-grid-props.ts gains notice: null.

## The Server

```typescript
// src/server/static-files.ts
class StaticFiles {
  read(path: string): Promise<Response | null> {} // same signature. Gives index.html for / and any path under /album/
}
```
