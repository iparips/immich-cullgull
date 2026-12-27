---
created: 2026-12-27
updated: 2026-12-27
---

# Archiving Design

Every class in these design files belongs to this repo, immich-keepers, unless another system is named. Marked (new) means this change adds it. Line numbers are those of commit 68ea140.

## Goal

Archive becomes a mark, saved as a tag like a cull. One button finishes a group by archiving and deleting what the marks say, and one undo takes back the last press. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-finishing-a-group.md](3-finishing-a-group.md) - what the button does and says, which half goes first, the recheck, failures and undo
- [interfaces](interfaces/1-index.md) - every new and changed type
- [unit-tests](unit-tests/1-index.md) - the test plan
- [4-tasks.md](4-tasks.md) - the build order and the log lines
- [5-readme.md](5-readme.md) - the README text
- [6-view-addresses.md](6-view-addresses.md) - what the builder of the view addresses spec will find changed
- [7-decisions.md](7-decisions.md) - no open decision, and the assumptions

## Behaviour Change

| Concern                           | Today                              | New                                                         |
|-----------------------------------|------------------------------------|-------------------------------------------------------------|
| Pressing Archive on a photo       | Immich archives it at once         | It gets the tag "to-be-archived", and its pick or cull goes |
| Tag of a cull                     | cull                               | to-be-deleted                                               |
| Archived photos in an album       | Shown, labelled Archived           | Not shown, as in the timeline                               |
| Finishing a group                 | Deletes the rest, and needs a pick | Follows the marks, per D4                                   |
| Finishing without a pick          | Not possible                       | Deletes only the culled, archives only the marked           |
| Archiving from the grid           | Not possible                       | All selected photos, or all marked ones                     |
| Undo                              | Restores the last delete           | Takes back the last delete, archive or both, marks included |
| Requests that move photos         | trash and trash-culled             | apply-marks and archive                                     |
| Request that undoes               | restore, with photo IDs            | undo, with photo IDs and the marks to put back              |
| What a move answers               | movedIds, keptIds and failure      | trashedIds, archivedIds, keptIds and failure                |
| Immich call that archives         | PATCH /api/assets/ID, one photo    | PATCH /api/assets, up to 500 photos                         |
| Trash off, or other albums unread | Every delete button is disabled    | The same, but a button that only archives still works       |
| Log line of a move                | Trashed: album, moved, kept        | Moved: album, trashed, archived, kept                       |

## Finishing A Group

```mermaid
sequenceDiagram
    actor User
    participant Session as SessionPhotoMover [Culling Page, was SessionTrasher]
    participant Mover as PhotoMover [Culling Server, was RestTrasher]
    participant Marks as MarkRepository [Culling Server]
    participant Archiver as PhotoArchiver [Culling Server, new]
    participant Trasher as PhotoTrasher [Culling Server]

    alt "today"
        User->>Session: trashRestOfGroup
        Session->>Mover: trash
        Mover->>Marks: readMarks
        Mover->>Trasher: trash
        Mover-->>Session: TrashOutcome
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            User->>Session: finishGroup
            Session->>Mover: applyMarks
        end
        Mover->>Marks: readMarks
        Note over Mover: acts only where the page and Immich agree
        alt "refused"
            Note over Mover: no pick is left, or the trash is off
            Mover-->>Session: MoveRefusal, nothing moved
        else "allowed"
            rect rgba(46, 160, 67, 0.35)
                Mover->>Archiver: archive
                Archiver->>Marks: removeArchivedMarks
                Archiver-->>Mover: MovedPhotos
            end
            alt "archiving failed"
                Note over Mover: deletes nothing
                Mover-->>Session: MoveOutcome with the failure
            else "archiving worked"
                Mover->>Trasher: trash
                Trasher-->>Mover: MovedPhotos
                Mover-->>Session: MoveOutcome
            end
        end
        Note over Session: moves on when nothing asked for was kept
    end
```

Green: calls the change adds.

## Out Of Scope

- Undoing more than the last press.
- Bringing back a finished group with the undo. Its photos return, still counted as looked at, as they do after "Undo delete" today.
- A shortcut or a button on each photo for archiving in the grid. The requirements ask only for the two toolbar buttons.
- Photos a partner shares into the timeline, per the requirements' assumptions.

## References

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D6
- src/server/mark-repository.ts:24-38 and 44-51 - reads and changes marks
- src/server/rest-trasher.ts:15-28 - rechecks the marks before a delete
- src/server/photo-trasher.ts:20-31, 34-38, 46-55 and 58-73 - batches, and works out what moved after a failure
- src/server/page-server.ts:8 and 43-48 - logs a move
- src/server/routes/album-routes.ts:34-49, 57-72 and src/server/routes/photo-routes.ts:7, 23, 48-52 - the routes
- src/immich/scope-filter.ts:6-9, src/immich/archive-repository.ts:20-30 and src/immich/tag-repository.ts:35-64 - the calls to Immich
- src/main.ts:38-68 - builds the services
- src/culling/group-rest.ts:4-24 and src/culling/photo-marks.ts:3-42 - the marks, and what a group's button takes
- src/page/session/session-trasher.ts:16-100, src/page/session/trash-report.ts:9-27 and src/page/session/delete-blocker.ts:9-24 - send a delete, undo it and report it
- src/page/session/cull-session-factory.ts:34-53 - builds the session's changes
- src/page/hooks/side-by-side/compare-actions.ts:22-30 and src/page/views/side-by-side/compare-toolbar.tsx:11-40 - the button that finishes a group
- src/page/views/grid/grid-toolbar.tsx:6-66 and src/page/views/undo-trash-button.tsx:4-12 - the grid's buttons, and the undo
