---
created: 2026-12-27
updated: 2026-12-27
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
  openAlbum(contents: AlbumContents): void {} // new. Reads, trims and sorts the stored groups, in one change
  change(changes: Partial<SessionContents>): void {} // same signature, now saves the groups too
}
```

```typescript
// src/page/session/cull-session-factory.ts
class CullSessionFactory {
  static open(api: PageApi, albumId: string, onChange: (session: CullSession) => void, closedSignal: AbortSignal): Promise<void> {} // gains closedSignal
}
```

CullSessionFactory.open is called by useCullSession, which aborts its signal in the effect's cleanup, and by cull-session-factory.test.ts, which passes one that never aborts.

The constructor of CullSessionRepository is called in two places:

- CullSessionFactory.open - builds a GroupRepository from its albumId and closedSignal
- src/page/session/tests/mark-saver.test.ts:19 - builds one from any ID, and a signal that never aborts

SessionOpener.open calls CullSessionRepository.openAlbum in place of replaceAlbum. SessionTrasher keeps calling replaceAlbum when it reads the album again.
