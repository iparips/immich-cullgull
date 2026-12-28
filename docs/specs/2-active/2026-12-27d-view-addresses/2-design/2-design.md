---
created: 2026-12-27
updated: 2026-12-28
---

# View Addresses Design

Every class in these design files belongs to this repo, immich-keepers. Marked (new) means this change adds it. Line numbers are those of commit 432f307.

## Goal

Each view of the culling page gets its own address, so the browser's back and forward buttons and a reload work as on any website. Groups are kept in the browser, so a reload loses none. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-addresses.md](3-addresses.md) - what each address looks like, and how it decides what shows
- [8-leaving-a-view.md](8-leaving-a-view.md) - what happens when an address leads nowhere, and where the grid starts again
- [4-groups.md](4-groups.md) - what identifies a group, when groups are stored, and the "Delete group" button
- [interfaces](interfaces/1-index.md) - every new and changed type
- [wireframes](wireframes/1-index.md) - the album grid, the list of albums, and an album that cannot be read
- [5-tasks.md](5-tasks.md) - the build order, the build flag and the README text
- [unit-tests](unit-tests/1-index.md) - the test plan
- [6-decisions.md](6-decisions.md) - D9, settled, and the assumptions

## Behaviour Change

| Concern                                   | Today                                     | New                                                       |
|-------------------------------------------|-------------------------------------------|-----------------------------------------------------------|
| What decides the view                     | React state in App and useScreen          | The address, held by usePageAddress (new)                 |
| Browser's back button                     | Leaves the page                           | Shows what the address before it holds                    |
| Reload                                    | Opens the list of albums, with no groups  | Opens the same view, with every group                     |
| Reload of the weekly picks                | Opens the list of albums                  | Opens the grid, and says why                              |
| Reading an album                          | Once, when it is chosen                   | The same, however many of its views are visited           |
| Which group is compared                   | The one at CullState.currentIndex         | The one whose ID is in the address                        |
| Leaving a group by going back             | Not possible                              | The group stays, and its photos do not count as looked at |
| Closing a group in any other way          | The grid, or the next group with N        | The same, as a new step                                   |
| Filters and "Group by month"              | React state in AlbumScreen                | Parameters at the end of the address                      |
| Dropping an unwanted group                | Reload                                    | "Delete group, keep photos" in the grid                   |
| Server, for a path under /album/          | 404                                       | The page                                                  |
| An album that cannot be read              | Its message, beside an empty grid         | Its message alone. The address and stored groups stay     |
| Log lines                                 | None in the page                          | None added                                                |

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
        Screen->>Screen: remember the next group's photos
        Screen->>Mover: moveOn
        Mover->>Session: change
    else "proposed"
        alt "the user presses Next group"
            User->>Screen: press Next group
            rect rgba(46, 160, 67, 0.35)
                Screen->>Nav: push the next group's address
            end
            Screen->>Mover: moveOn with the group ID
            Mover->>Session: change
            rect rgba(46, 160, 67, 0.35)
                Session->>Store: save
            end
            Note over Screen: after the last group, none is left, so useMissingView pushes the grid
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

- Bringing a finished group back, per D8, or keeping the weekly picks, per D12.
- Sharing groups between browsers, or between two tabs while both are open.
- Keeping the zoom, the grid's selection, the auto group tolerance, or the order of photos, or the filter and order of the list of albums.
- Clearing the stored groups of an album deleted in Immich.

## References

[9-references.md](9-references.md) lists every file the change touches, with its lines.
