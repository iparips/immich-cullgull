---
created: 2026-12-28
updated: 2026-12-28
---

# Album Menu Design

Every class in these design files belongs to this repo's culling page or its server, unless said otherwise. Marked (new) means this change adds it. This change is built after the [grid console](../../../3-archive/2026-12-28c-grid-console/index.md), which is part-built on the branch grid-console. Line numbers are those of commit 2c16c43 on that branch.

## Goal

The user right-clicks photos in the grid and adds them to an album, from a menu whose first entry is the last album used here. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-adding-photos.md](3-adding-photos.md) - which albums are offered, the last album, making a new one, refusals, and the names under each photo
- [4-the-menu.md](4-the-menu.md) - opening, closing, the keys, the layout, and the other specs this one meets
- [wireframes](wireframes/1-index.md) - the menu over the grid, and its form for a new album
- [interfaces](interfaces/1-index.md) - every new and changed type, and the server's log
- [unit-tests](unit-tests/1-index.md) - the test plan
- [5-tasks.md](5-tasks.md) - the build order, and what to check by hand while building
- [6-readme-text.md](6-readme-text.md) - the README's new text
- [7-decisions.md](7-decisions.md) - the assumptions. No decision is open

## Behaviour Change

| Concern                | Today                               | New                                                     |
|------------------------|-------------------------------------|---------------------------------------------------------|
| Right-click on a photo | The browser's own menu              | The album menu. Between photos, still the browser's own |
| Albums in Immich       | Only read                           | Photos are added, and albums made                       |
| API key                | Nine permissions                    | Eleven, with album.create and albumAsset.create         |
| State folder           | Two lists of photo IDs              | Also last-album.txt, holding one album ID               |
| Names of other albums  | Read once, when the album opens     | Also gain each album added to here                      |
| Server's log           | Moves, refusals and Immich's errors | The counts of each add as well                          |

## Adding Photos To An Album

```mermaid
sequenceDiagram
    actor User
    participant Menu as AlbumMenu [Culling Page, new]
    participant Session as SessionAlbumAdder [Culling Page, new]
    participant Adder as AlbumAdder [Page Server, new]
    participant Last as LastAlbumRepository [Page Server, new]
    participant Immich as Albums API [Immich]

    alt "today"
        Note over User: right-click opens the browser menu
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            User->>Menu: contextmenu
            Menu->>Last: read
            Menu->>Immich: GET albums, owned then shared
            Note over Menu: both go through the page server
            User->>Menu: choose an album, or name a new one
            alt "an album that exists"
                Menu->>Session: addToAlbum
                Session->>Adder: addToAlbum
                Adder->>Immich: PUT assets
                Immich-->>Adder: an answer for each photo
            else "a new album"
                Menu->>Session: addToNewAlbum
                Session->>Adder: addToNewAlbum
                Adder->>Immich: POST album with the photos
                Immich-->>Adder: the album and its photo count
            end
            alt "Immich refuses the whole request"
                Adder-->>Session: ImmichError
                Note over Session: says why, and the last album stays as it was
            else "at least one photo is added"
                Adder->>Last: write
                Adder-->>Session: AlbumAddOutcome
                Note over Session: reports the counts and adds the name under the photos
            else "no photo is added"
                Adder-->>Session: AlbumAddOutcome
                Note over Session: says they were in it already, or refused
            end
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- Opening the menu from the keyboard.
- Undoing an add, per [the assumptions](../1-requirements/decisions/3-assumptions.md).
- Showing progress while a large add runs.

## References

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D4
- src/immich/album-reader.ts:12-33 - reads the list of albums, and drops the updated date
- src/immich/asset-trasher.ts:11-18 and src/immich/immich-request-sender.ts:32-50 - the shape of a write to Immich, and its errors
- src/photo-ids/photo-id-repository.ts:8-20 - reads and writes a file in the state folder
- src/server/routes/route.ts:8-17, src/server/routes/api-routes.ts:10-12 and src/server/routes/request-ids.ts:7-27 - the services, the list of routes, and the checks on IDs
- src/server/page-server.ts:8 and 32-50 - logs moves
- src/main.ts:64-81 - builds the services
- src/page-api/page-api.ts:15-41 and 56-64 - the page's requests
- src/page/session/cull-session-repository.ts:17-49, src/page/session/session-opener.ts:23-31 and src/page/session/cull-session-factory.ts:12-52 - the session, the reading of names, and the wiring
- src/page/session/moves/move-report.ts:7 - countPhotos
- src/page/hooks/use-photo-list.ts:77-83 - finds the photo clicked
- src/page/hooks/shortcuts/use-shortcuts.ts:22-39 - listens for keys on the window
- src/page/hooks/albums/album-sorter.ts:21-30 - sorts names Z to A
- src/page/views/album-view.tsx:76-89, src/page/views/grid/album-grid.tsx:6-32 and src/page/views/grid/photo-cells.tsx:26-50 - the grid and its list
- src/page/views/shortcuts-pane.tsx:5-26 - the page's other dialog
- src/page/views/grid/console/grid-console.tsx:40 - shows the message
- src/page/styles.css:212-217 and 399-409 - the message's place, and the style of every dialog
- src/testUtils/album-grid-props.ts - the props every AlbumGrid test starts from
