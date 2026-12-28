---
created: 2026-12-27
updated: 2026-12-28
---

# Interfaces For Storing Groups

```typescript
// src/page/session/group-repository.ts, new
/** One album's groups, in this browser's localStorage. */
class GroupRepository {
  constructor(private readonly albumId: string, private readonly closedSignal: AbortSignal) {}
  read(): PhotoGroup[] {} // empty when nothing usable is stored
  save(groups: readonly PhotoGroup[]): boolean {} // false when the browser refuses. Writes nothing once closed
}

// src/page/session/cull-session-repository.ts
class CullSessionRepository {
  constructor(onChange: (contents: SessionContents) => void, groupRepository: GroupRepository) {} // gains groupRepository
  openAlbum(contents: AlbumContents, order: PhotoOrder): void {} // new. Reads, trims and sorts the stored groups, in one change
  replaceAlbum(contents: AlbumContents): void {} // loses order, which only the opening passed
  change(changes: Partial<SessionContents>): void {} // same signature, now saves the groups too
}

// src/page/session/cull-session-factory.ts
class CullSessionFactory {
  static open(api: PageApi, albumId: string, onChange: (session: CullSession) => void, closedSignal: AbortSignal): Promise<void> {} // gains closedSignal
}
```

## Construction Sites

SessionOpener.open calls CullSessionRepository.openAlbum in place of replaceAlbum. AlbumReloader.reload keeps calling replaceAlbum when it reads the album again.

The constructor of CullSessionRepository is called in two places:

- CullSessionFactory.open - builds a GroupRepository from its albumId and closedSignal
- src/page/session/tests/mark-saver.test.ts:25 - builds one from any ID, and a signal that never aborts. Its open helper calls openAlbum, with the order "oldest"

CullSessionFactory.open is called by useCullSession, which aborts its signal in the effect's cleanup. These tests call it too, and each passes `new AbortController().signal`:

- src/page/session/tests/cull-session-factory.test.ts:24 and session-culler.test.ts:28
- src/page/session/moves/tests/session-photo-mover.test.ts:30
- src/page/session/undo/tests/session-undoer.test.ts:50
- src/page/session/albums/tests/session-album-adder.test.ts:29, session-album-remover.test.ts:33 and putting-photos-back.test.ts:35
