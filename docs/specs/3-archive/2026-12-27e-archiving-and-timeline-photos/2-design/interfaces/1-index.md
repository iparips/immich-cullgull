---
created: 2026-12-27
updated: 2026-12-27
---

# Interfaces

Every new and changed type, in build order within each file. A trailing comment says new, or what changed.

- [2-shared.md](2-shared.md) - what the server and page send each other, and the marks and groups
- [3-immich-and-marks.md](3-immich-and-marks.md) - the calls to Immich, and reading and changing marks
- [4-moves-and-routes.md](4-moves-and-routes.md) - archiving, trashing and undoing on the server, its routes and wiring
- [5-session.md](5-session.md) - the open album's session, which sends a move and shows what came of it
- [6-views.md](6-views.md) - the buttons and labels

## Renames And Moves

Step 1 of [the build order](../4-tasks.md) makes these alone. A test file follows its class, into the tests folder beside it.

| Today                                                 | Becomes                                                          |
|-------------------------------------------------------|------------------------------------------------------------------|
| RestTrasher, src/server/rest-trasher.ts               | PhotoMover, src/server/moves/photo-mover.ts                      |
| TrashRefusal, src/server/trash-refusal.ts             | MoveRefusal, src/server/moves/move-refusal.ts                    |
| PhotoTrasher, src/server/photo-trasher.ts             | the same name, src/server/moves/photo-trasher.ts                 |
| ApiServices.restTrasher                               | ApiServices.photoMover                                           |
| SessionTrasher, src/page/session/session-trasher.ts   | SessionPhotoMover, src/page/session/moves/session-photo-mover.ts |
| TrashReport, src/page/session/trash-report.ts         | MoveReport, src/page/session/moves/move-report.ts                |
| DeleteBlocker, src/page/session/delete-blocker.ts     | MoveBlocker, src/page/session/moves/move-blocker.ts              |
| UndoTrashButton, src/page/views/undo-trash-button.tsx | UndoButton, src/page/views/undo-button.tsx                       |
| SessionContents.isTrashing                            | SessionContents.isMoving                                         |
| CullSession.trashRestOfGroup                          | CullSession.finishGroup                                          |
| CullSession.trashRestOf                               | CullSession.trashUnpicked                                        |
| CullSession.undoTrash                                 | CullSession.undo                                                 |
| Comparison.trashRest                                  | Comparison.finish                                                |
| CompareActions.deleteRest and findDeleteBlocker       | CompareActions.finish and findFinishBlocker                      |

src/server and src/page/session would each pass ten files with this change, so the classes that move photos get a moves folder in both. No package index is added: src/server/index.ts exports PhotoArchiver (new), PhotoMover, PhotoTrasher and MoveUndoer (new) from there.

GroupMover keeps its name and place. It moves on to the next group, and moves no photo.
