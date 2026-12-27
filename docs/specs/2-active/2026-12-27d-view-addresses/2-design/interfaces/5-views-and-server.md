---
created: 2026-12-27
updated: 2026-12-27
---

# View And Server Interfaces

## The Views

```typescript
// src/page/views/album-view.tsx
function AlbumView(props: { api: PageApi; navigation: AlbumNavigation }): JSX.Element {} // took album

// src/page/views/album-picker.tsx
interface AlbumPickerProps {
  notice: string | null // new, shown as an alert under the heading
}
```

- AlbumScreen takes isUnpickedOnly and year from the address's filter. AlbumGrid's onYearChange is useScreen's chooseYear.
- App calls usePageAddress. It renders AlbumView, keyed by albumId, or AlbumPicker when the address is null.
- AlbumPicker's onChoose pushes AlbumAddress.build with the chosen ID.
- AlbumView shows PageNavigation.notice as an alert beside the session's message.
- src/page/main.tsx and the props of AlbumGrid, PhotoView and CompareView, onCompare aside, are unchanged.

## The Server

```typescript
// src/server/static-files.ts
class StaticFiles {
  read(path: string): Promise<Response | null> {} // same signature. Gives index.html for / and any path under /album/
}
```
