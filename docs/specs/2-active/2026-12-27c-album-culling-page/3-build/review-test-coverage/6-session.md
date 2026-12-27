---
created: 2026-12-27
updated: 2026-12-27
---

# Session Coverage

[y] covered directly, [n] not covered, [i] incidental. Most tests run these classes together through useCullSession, in use-cull-session.test.ts.

## SessionOpener

### open

```text
open(albumId)
  [y] album read -> photos show, then names
  [y] album fails -> message
  [y] names fail -> names stay null, message
```

- use-cull-session.test.ts: three tests

## PickSaver

### setPicked

```text
setPicked(photoId, isPicked)
  [y] trashing -> ignored
  [y] shown at once, unsaved until answered
  [y] changes sent in order
  [y] last change fails -> back to what Immich holds, message
  [y] every change fails -> the same
  [y] only an earlier change fails -> last change stays, no message
```

- use-cull-session.test.ts: pending, order and one failure
- pick-saver.test.ts: several changes to one photo

## GroupMover

### moveOn

```text
moveOn()
  [y] no group, or trashing -> nothing
  [y] saved -> next group
  [y] saving fails -> next group, message
```

- use-cull-session.test.ts: three tests, and the test of changes while trashing

## SessionTrasher

### trashRestOfGroup

```text
trashRestOfGroup()
  [y] no group -> nothing sent
  [y] no pick in the group -> nothing sent
  [y] already trashing -> nothing sent
  [y] all moved -> move on, report
  [y] some kept -> stay, reload, name them
  [y] refused -> message, reload
  [y] reload fails -> say to reload the page
```

- use-cull-session.test.ts: one test per branch

### trashSelection

```text
trashSelection(photoIds)
  [y] every pick in the album sent as a keeper
  [y] some kept -> picks ignored until the album is read
  [n] refused -> nothing more to report
```

- use-cull-session.test.ts: two tests

Gaps: the refused case, which SessionTrasher.trash handles for both methods.

## TrashReport And DeleteBlocker

### describe

```text
describe(outcome, photos)
  [y] none kept -> moved count only
  [y] kept -> names, and the cause if any
  [y] over ten -> ten names and a count
```

- trash-report.test.ts and use-cull-session.test.ts

### findReason

```text
findReason(session, planned)
  [y] trashing, trash off, no keeper, nothing to delete,
      picks unsaved, names not read
  [y] none -> null
```

- compare-view.test.tsx covers every reason; review-view.test.tsx all but trashing
