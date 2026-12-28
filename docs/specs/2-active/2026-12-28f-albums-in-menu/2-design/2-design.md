---
created: 2026-12-28
updated: 2026-12-28
---

# Albums In The Menu Design

Every class in these design files belongs to this repo's culling page or its server, unless said otherwise. Marked (new) means this change adds it. Paths and line numbers are those of commit fde4abd.

## Table Of Contents

1. [Goal](#goal)
2. [The Other Design Files](#the-other-design-files)
3. [Behaviour Change](#behaviour-change)
4. [Taking Photos Out And Putting Them Back](#taking-photos-out-and-putting-them-back)
5. [Out Of Scope](#out-of-scope)
6. [References](#references)

## Goal

Each card in the grid lists the photo's other albums. The right-click menu lists every album the photos are in, takes the photos out of one when it is unticked, and the undo button puts them back. The [requirements](../1-requirements/1-requirements.md) hold the scope.

## The Other Design Files

- [3-the-card.md](3-the-card.md) - which lines a card shows, and how they are fitted
- [4-the-menu.md](4-the-menu.md) - the ticked albums, the albums to add to, the messages, the keys and the layout
- [5-overlapping-changes.md](5-overlapping-changes.md) - what each part of the page shows while a request is under way and after a refusal
- [wireframes](wireframes/1-index.md) - the grid with its lists, and the menu over it
- [interfaces](interfaces/1-index.md) - every new and changed type, and the server's log
- [unit-tests](unit-tests/1-index.md) - the test plan
- [6-tasks.md](6-tasks.md) - the build order, and what to check by hand while building
- [7-readme-text.md](7-readme-text.md) - the README's new text
- [8-decisions.md](8-decisions.md) - the assumptions. No decision is open

## Behaviour Change

| Concern             | Today                           | New                                                     |
|---------------------|---------------------------------|---------------------------------------------------------|
| Albums on a card    | One line, cut off               | One on each line, with a count of those that do not fit |
| Right-click menu    | Albums to add to                | Also the albums the photos are in, each with a tick     |
| Albums to add to    | All but the open one            | Also leaves out those holding all the photos            |
| Photos in an album  | Only added                      | Also taken out, and put back                            |
| Undo button         | Culls, deletes and archives     | Also removals from an album                             |
| What the page reads | Names of other albums, by photo | IDs and names, by photo                                 |
| API key             | Eleven permissions              | Twelve, with albumAsset.delete                          |
| Server's log        | Counts of moves and adds        | Also the counts of each removal and each put-back       |

## Taking Photos Out And Putting Them Back

```mermaid
sequenceDiagram
    actor User
    participant Menu as AlbumMenu [Culling Page]
    participant Undoer as SessionUndoer [Culling Page]
    participant Remover as SessionAlbumRemover [Culling Page, new]
    participant Server as AlbumRemover [Page Server, new]
    participant Immich as Albums API [Immich]

    alt "today"
        User->>Menu: choose an album to add to
        Note over Menu: closes, and SessionAlbumAdder adds the photos
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            User->>Menu: untick an album
            Menu->>Remover: remove
            Note over Remover: the tick goes at once, and cards and grid wait for the answer
            Remover->>Server: remove
            Server->>Immich: DELETE album assets
            alt "Immich answers for each photo"
                Immich-->>Server: PhotoAnswer list
                Server-->>Remover: AlbumChangeOutcome
                Note over Remover: cards and grid drop what came out, and the undo button gains it
            else "Immich refuses the whole request"
                Immich-->>Server: ImmichError with a status
                Server-->>Remover: AlbumChangeOutcome with a failure
                Note over Remover: the tick returns, and the page says why
            else "Immich does not answer"
                Server-->>Remover: error
                Note over Remover: the tick returns, and the page says so
            end
            alt "the album is ticked again"
                User->>Menu: tick the album
                Menu->>Remover: putBack
            else "the undo button or Z"
                User->>Undoer: undo
                Undoer->>Remover: putBack
            end
            Remover->>Server: putBack
            Server->>Immich: PUT album assets
            Immich-->>Server: PhotoAnswer list
            Server-->>Remover: AlbumChangeOutcome
            Note over Remover: an answer takes the removal off the undo button, refused or not
            Note over Remover: the open album is then read again, so photos return with their marks
        end
    end
```

Green: calls the change adds. Every call to AlbumRemover (Page Server, new) goes through PageApi and AlbumRemovalRoutes (new).

## Out Of Scope

- Undoing an add to an album.
- A menu for photos opened alone or side by side, and for the weekly picks.
- What a card says when the other albums could not be read. It goes on saying "Checking other albums", as it does today.
- Showing the progress of a large removal.

## References

[Source references](interfaces/1-index.md#source-references) lists each site the change touches, with its lines.

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D6
- [Album menu design](../../../3-archive/2026-12-28e-add-to-album-menu/2-design/2-design.md) - the menu this extends
- [Immich v4.0.1, album service](https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/album.service.ts) - AlbumService.addAssets and AlbumService.removeAssets (Immich)
