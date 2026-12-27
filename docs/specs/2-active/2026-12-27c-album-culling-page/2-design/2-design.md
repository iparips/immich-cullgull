---
created: 2026-12-27
updated: 2026-12-27
---

# Album Culling Page Design

A local web page and its own small server, in a new public repo named immich-keepers. Every class in these design files belongs to that repo unless Immich is named beside it, and its paths start at that repo's root.

## Goal

The user compares similar photos from an Immich album side by side, picks the keepers and trashes the rest. The [requirements](../1-requirements/1-requirements.md) hold the scope, and [6-decisions.md](6-decisions.md) the stack choice and assumptions.

### The Other Design Files

- [3-server-and-immich.md](3-server-and-immich.md) - the server's routes, the Immich calls, trashing and logging
- [4-loading-and-zoom.md](4-loading-and-zoom.md) - how photos load, what stays in memory, and zoom in step
- [interfaces/1-index.md](interfaces/1-index.md) - every new type, and the keyboard shortcuts
- [5-tasks.md](5-tasks.md) - repo setup, build order and the README
- [unit-tests/01-index.md](unit-tests/01-index.md) - the test plan

## How It Runs

- The page runs on its own, not from Immich's Compose file. `bun start` at the root of immich-keepers builds the page and serves it at http://localhost:2285, until the user stops it with Ctrl-C.
- Immich needs nothing from it, so Immich starts and upgrades whether or not the page exists.
- Its server listens on 127.0.0.1 only. Nothing outside this computer can reach it.
- One Bun process serves the built page and passes a fixed list of calls to Immich. Immich allows cross-origin calls only in development mode, so the browser cannot call it directly.

### The API Key

- It sits in .env at the root of the new repo, beside the Immich address and the optional FULL_SIZE_MEMORY_GB. Git ignores that file, and Bun loads it at start.
- A .env.example is committed with placeholders.
- Only the server reads it, and adds it to calls to Immich. No response, page file or log line carries it.
- The page can ask only for the routes in [3-server-and-immich.md](3-server-and-immich.md). There is no general pass-through to Immich.
- Any website open in the browser could try to call localhost:2285. The server refuses a request whose Host is not its own address, and a change whose Origin is not its own page.

### Where Each Thing Is Remembered

| What              | Where                                     | Lasts                       |
|-------------------|-------------------------------------------|-----------------------------|
| Picks             | Immich, as the tag "pick"                 | Until unpicked              |
| Looked-at photos  | state/looked-at.txt beside the server     | Until the file is deleted   |
| Groups and hidden | The page's memory                         | While the page is open      |
| API key           | .env beside the server                    | Until the user changes it   |

Looked-at photos do not go in Immich. A second tag would clutter its tag list, and each tag change makes Immich rewrite a photo's .xmp file. Browser storage was rejected because clearing site data would lose it. The file holds one photo ID per line and git ignores the folder.

### A Public Repo

- The licence is MIT: a LICENSE file, and the license field in package.json.
- Nothing personal is committed: no key, private address, real photo, album name or path from a real setup. Tests and screenshots use made-up photos.
- No code is copied from other culling tools, though how they behave can be looked at. GitHub finds no licence for rrajath/immich-cull, and miklos-szel/immich-cull is GPL-3.0.

## Culling A Group

```mermaid
sequenceDiagram
    actor User
    participant Page as CompareView [Culling Page, new]
    participant Loader as FullSizeLoader [Culling Page, new]
    participant Server as PageServer [Culling Page, new]
    participant Trasher as RestTrasher [Culling Page, new]
    participant Api as Immich API [Immich]

    User->>Page: open group
    Page->>Loader: open
    Loader->>Server: GET full-size, 4 at a time
    Server->>Api: GET thumbnail, size fullsize
    Loader-->>Page: decoded photos, as each is ready
    User->>Page: pick
    Page->>Server: PUT picks
    Server->>Api: PUT tags, then PUT tag assets
    User->>Page: delete the rest
    Page->>Server: POST trash
    Server->>Trasher: trash
    Trasher->>Api: GET server features
    Trasher->>Api: POST search, picked photos in the album
    alt "trash is off or no keeper is still picked"
        Trasher-->>Page: refusal, nothing trashed
    else "allowed"
        Note over Trasher: leaves out any photo picked since the page loaded
        Trasher->>Api: DELETE assets, 500 at a time
        alt "every photo moved"
            Trasher-->>Page: TrashOutcome
            Page->>Server: POST looked-at
            Page->>Loader: close
            Note over Page: opens the next group
        else "some were kept"
            Note over Trasher: after a failed batch, reads the album again to see what moved
            Trasher-->>Page: TrashOutcome with moved and kept photos
            Note over Page: stays on the group, names the kept photos and reloads the album
        end
    end
```

Every call is new.

## Out Of Scope

- Loading the next group's photos ahead of time.
- Lining up photos by hand when their framing differs.
- Undoing a trash from the page. The README says how to restore in Immich.

## References

The [requirements](../1-requirements/1-requirements.md) and [their decisions](../1-requirements/decisions/1-index.md) hold what is being built.

These are in a separate private repo:

- An earlier Immich client - the paged album read to follow
- Its README - the key setup wording to follow
- Immich's Compose file - the ports Immich uses

In Immich v4.0.1's source, read app.common.ts, services/asset-media.service.ts, services/asset.service.ts, services/tag.service.ts and dtos/search.dto.ts, under server/src.
