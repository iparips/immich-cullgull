---
created: 2026-12-28
updated: 2026-12-28
---

# Grid Console Design

Every class in these design files belongs to this repo's culling page, unless said otherwise. Marked (new) means this change adds it. Line numbers are those of commit 2d04855.

## Goal

The page's controls are sorted into View, Plan, Commit and Undo, and deleting is split so that each button does one thing. The grid can show months, and closing a group returns to that group. Favourites can be changed when viewing photos. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [wireframes](wireframes/1-index.md) - what the three views and the shortcuts pane look like
- [3-month-headings.md](3-month-headings.md) - where each heading and row sits, the arrow keys, and scrolling to a photo not drawn
- [4-closing-a-group.md](4-closing-a-group.md) - splitting the delete, how a group closes, and where the grid then shows
- [5-controls.md](5-controls.md) - the console, the top menu, what Enter opens, and the shortcuts pane
- [interfaces](interfaces/1-index.md) - every new and changed type
- [unit-tests](unit-tests/01-index.md) - the test plan
- [6-tasks.md](6-tasks.md) - the build order, in four parts that can each ship alone
- [7-readme-text.md](7-readme-text.md) - the README's new text
- [8-decisions.md](8-decisions.md) - D7 and D8, settled, and the assumptions

## Behaviour Change

| Concern                          | Today                                         | New                                                            |
|----------------------------------|-----------------------------------------------|----------------------------------------------------------------|
| Grid controls                    | One wrapping row over the photos              | A console on the right, in four named sections                 |
| A button with nothing to act on  | Missing, or disabled                          | Always there, disabled                                         |
| Marks filter                     | All or unpicked                               | All, unpicked or picked                                        |
| Position of a photo in the grid  | From one row height and one number per row    | The same, plus the headings and short rows above it            |
| Up and down where a row is short | No move past the last row's end               | The last photo of the short row                                |
| Enter in the grid                | Selected photos, else a group                 | Selected photos, else the selected or next group, else a photo |
| F in the grid                    | Views or compares                             | Nothing                                                        |
| Enter after clicking a button    | Presses that button again                     | Does what Enter does on the page                               |
| Side by side, deleting           | One button deletes, archives and moves on     | Three buttons, one act each                                    |
| After deleting the unpicked      | The next group opens                          | The grid shows, at the group just closed                       |
| After deleting the culled        | The next group opens                          | The group stays, and closes once empty                         |
| Ungrouping a group's last photo  | An empty group stays on screen                | The group closes                                               |
| Grid after leaving a group       | Scrolled to the next group                    | At the group just closed, per D7                               |
| Undo button                      | In the header of every view, when it can undo | In the Undo section, in the grid and side by side              |
| "Choose another album"           | In every view                                 | Not side by side                                               |
| The session's message            | Above the grid, out of sight once scrolled    | At the foot of the console. The other views keep it on top     |
| Shortcuts                        | In the README                                 | Also in a pane on ?, built from the keys themselves            |
| Favourites                       | Shown with a star, never changed              | Changed with F or a button, except in the grid                 |
| Requests to the server           | One may archive and trash                     | Each does one of the two. One new request changes a favourite  |
| Log lines                        | None in the page                              | None added                                                     |

## Deleting The Unpicked Of A Group

```mermaid
sequenceDiagram
    actor User
    participant Actions as CompareActions [Culling Page]
    participant Comp as GroupComparison [Culling Page]
    participant Mover as SessionPhotoMover [Culling Page]
    participant Group as GroupMover [Culling Page]
    participant Screen as useScreen [Culling Page]
    participant Scroller as GridScroller [Culling Page]

    alt "today"
        User->>Actions: finish
        Actions->>Comp: finish
        Comp->>Mover: finishGroup
        Note over Mover: archives the marked, trashes the rest
        Mover->>Group: moveOn
        Note over Screen: shows whichever group is now current
    else "proposed"
        User->>Actions: Shift and D
        rect rgba(46, 160, 67, 0.35)
            Actions->>Comp: trashUnpicked
            Comp->>Mover: trashGroupUnpicked
        end
        Note over Mover: trashes the unpicked and the culled, archives nothing
        alt "every photo moved"
            Mover->>Group: moveOn
            Note over Mover,Group: the state changes at once, and the looked-at request follows
            Note over Screen: the current group shares no photo with the one opened, so the grid shows
            rect rgba(46, 160, 67, 0.35)
                Screen->>Scroller: settle with a GridPlace
            end
            Note over Scroller: puts the held row back at its height, then checks the group is in view
        else "some photos were kept"
            Note over Mover: reloads the album and names them, as today
            Note over Screen: the same group still shows
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- A heading that stays on screen while its month scrolls. The requirements ask for a heading above each month's photos only.
- Putting restored photos back into the group they were deleted from. Undo returns them to the album, as now.
- Keys while the year, the order or the gap field has the focus. They still go to that field.
- The server's request that can archive and trash at once. Only favourites change the server, and the page now always sends it with nothing to archive.
- [View addresses](../../../3-archive/2026-12-27d-view-addresses/2-design/2-design.md). Whichever spec is built second must be brought up to date first, as 6-tasks.md says.

## References

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D6
- src/page/hooks/grid/drawing/grid-rows.ts:13-26 - every position comes from one row height
- src/page/hooks/grid/drawing/grid-screen.ts:18-27 - takes the element before the list as a toolbar over the photos
- src/page/hooks/grid/drawing/grid-scroller.ts:13-21 and 46-57 - scrolls to a new focus, or holds a photo
- src/page/hooks/grid/drawing/drawn-photos.ts:16-28 - the range drawn, and the height either side
- src/page/hooks/use-photo-list.ts:10-29 and 60-64 - the focus, and the count of photos in the first row drawn
- src/page/hooks/use-shortcuts.ts:9-39 - the keys, and leaving Enter and Space to a button
- src/page/hooks/use-screen.ts:21-65 - which view shows, and which photos are compared
- src/page/hooks/grid/grid-actions.ts:46-58 and 73-100 - what the grid's keys open
- src/page/hooks/grid/use-album-grid.ts:19-70 - the focus at the start, and the photos listed
- src/page/session/moves/session-photo-mover.ts:19-47 - the deletes and archives
- src/page/session/group-mover.ts:11-22 - the state change, then the request
- src/culling/cull-state.ts:60-78 - CullState.replaceCurrentGroup, and CullState.replaceAlbum, which selects the next group when the current one empties
- src/culling/cull-album.ts:76-85 - the filter by mark
- src/page/views/album-view.tsx:14-81 - the header, the message and the choice of view
- src/page/views/photo/photo-toolbar.tsx:10-34 and src/page/views/side-by-side/compare-toolbar.tsx:11-43 - the two menus
- src/page/styles.css:125-159 - the toolbar and the grid
