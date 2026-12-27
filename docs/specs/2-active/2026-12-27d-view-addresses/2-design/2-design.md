---
created: 2026-12-27
updated: 2026-12-27
---

# View Addresses Design

Every class in these design files belongs to this repo, immich-keepers. Marked (new) means this change adds it. Line numbers are those of commit a695f47.

## Goal

Each view of the culling page gets its own address, so the browser's back and forward buttons and a reload work as on any website. Groups are kept in the browser, so a reload loses none. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-addresses.md](3-addresses.md) - what each address looks like, how it decides what shows, and what happens when it leads nowhere
- [4-groups.md](4-groups.md) - what identifies a group, when groups are stored, read and dropped, and the "Delete group" button
- [interfaces](interfaces/1-index.md) - every new and changed type
- [5-tasks.md](5-tasks.md) - the build order, the build flag and the README text
- [unit-tests](unit-tests/1-index.md) - the test plan
- [6-decisions.md](6-decisions.md) - one open decision, and the assumptions

## Behaviour Change

| Concern                         | Today                                            | New                                                                |
|---------------------------------|--------------------------------------------------|--------------------------------------------------------------------|
| What decides the view           | React state in App and useScreen                 | The address, held by usePageAddress (new)                          |
| Browser's back button           | Leaves the page                                  | Shows what the address before it holds                             |
| Reload                          | Opens the list of albums, with no groups         | Opens the same view, with every group                              |
| Reading an album                | Once, when it is chosen                          | The same: once, however many of its views are visited              |
| Which group is compared         | The one at CullState.currentIndex                | The one whose ID is in the address                                 |
| Leaving a group by going back   | Not possible                                     | The group stays, and its photos do not count as looked at          |
| After "Next group"              | The next group shows                             | The same, as a new step                                            |
| Ungrouping a group's last photo | An empty group stays on screen                   | The group is dropped, and the grid shows                           |
| "Show unpicked", and the year   | React state in AlbumScreen                       | Part of the address, the year subject to D9                        |
| Dropping an unwanted group      | Reload                                           | "Delete group, keep photos" in the grid                            |
| Server, for a path under /album | 404                                              | The page                                                           |
| An album that cannot be read    | Its message, above an empty grid                 | Its message alone. The address and the stored groups stay          |
| Log lines                       | None in the page                                 | None added                                                         |

## Finishing Or Leaving A Group

```mermaid
sequenceDiagram
    actor User
    participant Nav as usePageAddress [Culling Page, new]
    participant Screen as useScreen [Culling Page]
    participant Mover as GroupMover [Culling Page]
    participant Session as CullSessionRepository [Culling Page]
    participant Store as GroupRepository [Culling Page, new]

    alt "today"
        User->>Screen: press Next group
        Screen->>Mover: moveOn
        Mover->>Session: change
        Note over Screen: shows whichever group is now current
    else "proposed"
        alt "the user presses Next group"
            User->>Screen: press Next group
            Screen->>Mover: moveOn with the group ID
            Mover->>Session: change
            rect rgba(46, 160, 67, 0.35)
                Session->>Store: save
                Note over Screen: the group on screen has gone, so it was finished here
                Screen->>Nav: push the next group, or the grid
            end
        else "the user goes back"
            rect rgba(46, 160, 67, 0.35)
                User->>Nav: popstate
                Nav-->>Screen: the address before
            end
            alt "it names a group that exists"
                Note over Screen: shows it, and the group left behind stays
            else "it names a finished group"
                rect rgba(46, 160, 67, 0.35)
                    Screen->>Nav: replace with the grid, saying why
                end
            end
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- Bringing a finished group back, per D8.
- Sharing groups between browsers, or between two tabs while both are open.
- Keeping the zoom, the grid's selection, the gap in seconds, or the order of photos, or the filter and order of the list of albums.
- Clearing the stored groups of an album deleted in Immich.

## References

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D8
- src/page/hooks/use-screen.ts:21-43 - holds the view today, and is rewritten
- src/page/views/app.tsx:6-13 - holds the chosen album today
- src/page/views/album-view.tsx:14-81 - the heading, the messages, the choice of view and the key on CompareView
- src/culling/cull-state.ts:45-63 and 90-93 - finds groups by place
- src/culling/time-grouper.ts:21-27 and src/culling/cull-state.ts:30 - build groups
- src/page/session/cull-session-repository.ts:17-46 - every change to groups passes through its change method
- src/page/session/session-opener.ts:11-19 - reads the album, and is where stored groups join it
- src/page/hooks/use-cull-session.ts:10-12 - opens the session, and never closes it
- src/page/session/group-mover.ts:11-22 and src/page/session/session-trasher.ts:16-23 - finish a group
- src/page/hooks/grid/grid-actions.ts:52-57 and 95-99, and src/page/hooks/photo/photo-actions.ts:49-54 - open and select groups
- src/server/static-files.ts:18-20 - turns a path into a file
- package.json, the build script - loads the script and styles by relative path
