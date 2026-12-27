---
created: 2026-12-27
updated: 2026-12-27
---

# What The View Addresses Spec Will Find Changed

The spec 2026-12-27d-view-addresses is built after this one. Its design was written against commit a695f47, so its line numbers are out of date too. Its builder will find these differences.

## Names

| Its design says                                                  | It will find                                                                          |
|------------------------------------------------------------------|---------------------------------------------------------------------------------------|
| SessionTrasher, src/page/session/session-trasher.ts              | SessionPhotoMover, src/page/session/moves/session-photo-mover.ts                      |
| CullSession.trashRestOfGroup and SessionTrasher.trashRestOfGroup | CullSession.finishGroup and SessionPhotoMover.finishGroup, which gain groupId instead |
| SessionTrasher calling CullSessionRepository.replaceAlbum        | AlbumReloader.reload calling it, for SessionPhotoMover, MoveSender and SessionUndoer  |
| isTrashing                                                       | isMoving                                                                              |
| "sends nothing to be trashed"                                    | PageApi.applyMarks is not called                                                      |

## The Timeline

- "Photos not in an album" is gone. "All photos in the timeline" replaced it before this spec, and its constant is TIMELINE_ID, whose value is timeline. Its address would be /album/timeline.
- NO_ALBUM in src/page/views/album-picker.tsx is now TIMELINE.

## Behaviour

- Finishing a group no longer needs a pick, so a group can end with unmarked photos still in the album.
- SessionPhotoMover.finishGroup drops the group before its photos leave the album. A groupId must keep that order.
- An archived photo leaves the album as a trashed one does. An address naming it opens the grid, as for a deleted photo, and the reason given there should cover both.
- After an undo, photos return but their group does not.
- SessionContents has lastMove in place of trashedIds. The undo reloads the album through CullSessionRepository.replaceAlbum, so stored groups are kept as they are after a delete.

## Tests And README

- aCullSession in src/testUtils/a-cull-session.ts has the new names, and lastMove: null.
- src/page/hooks/tests/use-cull-session.test.ts loses its trashing block to src/page/session/moves/tests/session-photo-mover.test.ts.
- The README gains a section "Finishing A Group" after Archiving. The sections that design adds after Keyboard Shortcuts still fit.
