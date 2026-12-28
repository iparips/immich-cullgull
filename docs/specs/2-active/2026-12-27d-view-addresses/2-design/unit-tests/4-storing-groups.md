---
created: 2026-12-27
updated: 2026-12-28
---

# Tests For Storing Groups

## Table of Contents

1. [GroupRepository](#grouprepository)
2. [CullSessionRepository.openAlbum and SessionOpener.open](#cullsessionrepositoryopenalbum-and-sessionopeneropen)
3. [CullSessionRepository.replaceAlbum](#cullsessionrepositoryreplacealbum)
4. [CullSessionRepository.change](#cullsessionrepositorychange)
5. [CullSessionFactory.open](#cullsessionfactoryopen)
6. [useCullSession](#usecullsession)

## GroupRepository

Test file: src/page/session/tests/group-repository.test.ts (new)

### read

```text
parse the album's entry, or none when it is missing, malformed or refused
remember its text
```

```text
groups were saved for the album
  returns them with the same ids, photos and isMadeByHand
groups were saved for another album
  returns none
the entry is not JSON or not a list of groups, or the browser refuses localStorage
  returns none
```

### save

```text
text = the groups as JSON, or null when there are none
same text as last time: true, writing nothing
closed: true, writing nothing
null: remove the entry, otherwise set it
refused: false
```

```text
no groups are left
  removes the entry
the groups are the same as those read, and another tab has changed the entry
  leaves the entry as the other tab wrote it
the album has been closed
  leaves the entry as it was
the browser refuses to store them
  returns false, then true when asked again with the same groups
```

The browser's refusal is `vi.spyOn(window, 'localStorage', 'get')` that throws, undone by vi.restoreAllMocks. So GroupRepository reads window.localStorage at each use, and never keeps it.

## CullSessionRepository.openAlbum and SessionOpener.open

Test file: src/page/hooks/tests/kept-groups.test.ts (new)

```text
groups = stored groups less photos no longer in the album
isAlbumRead = true, passed on in one change
```

```text
groups were kept from an earlier visit
  has them once the album is read, with none selected
one of their photos has gone from the album
  leaves it out, in the stored groups too
they were stored newest first
  has them oldest first
the album cannot be read
  isAlbumRead is false, and the stored groups are unchanged
```

## CullSessionRepository.replaceAlbum

Test file: src/page/session/tests/cull-session-factory.test.ts. It loses its order parameter, and its existing tests of reading the album again stay as they are.

## CullSessionRepository.change

Test file: src/page/hooks/tests/kept-groups.test.ts (new)

```text
a new state, and the album is read: save its groups
refused: add to the message
```

```text
photos are grouped
  stores the group
a group is finished
  removes it from the stored groups
a photo is picked
  leaves the entry as another tab wrote it
the browser refuses to store the groups
  says that a reload will lose them, and still has them
```

## CullSessionFactory.open

Test file: src/page/session/tests/cull-session-factory.test.ts. It only builds the GroupRepository for its album, which the tests above reach. Its tests, and the six other files that call it, change only in passing a signal.

## useCullSession

Test file: src/page/hooks/tests/kept-groups.test.ts (new)

```text
open with a signal, aborted on closing
```

```text
the hook unmounts while a group's unpicked photos are being deleted, then the delete ends
  leaves the stored groups as they were
```
