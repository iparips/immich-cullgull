---
created: 2026-12-29
updated: 2027-01-01
---

# Design: Groups, Captions and Prepared Photos

## Table of Contents

1. [Goal](#goal)
2. [Reading The Groups](#reading-the-groups)
3. [Behaviour Change](#behaviour-change)
4. [Behaviour Sequence](#behaviour-sequence)
5. [Logging](#logging)
6. [Out Of Scope](#out-of-scope)

## Goal

The Posts page shows each group of photos sharing a tag such as cullgull/2026-12/lisbon-trams in one Immich album, as it will be sent. The user types a caption and alt text, and the page says what would stop the group from being published.

- [2-photos-and-text.md](2-photos-and-text.md) - how a photo is prepared, how text is saved, and what stops a group
- [7-pages.md](7-pages.md) - what each page shows and says, where later features add to it, and how times are written
- [interfaces](interfaces/1-index.md) - every class, type and changed signature
- [unit-tests](unit-tests/1-index.md) - the test plan
- [3-tasks-and-docs.md](3-tasks-and-docs.md) - the commits, the source lines, and the text of the docs
- [4-decisions.md](4-decisions.md) - one settled decision, on the shape of the tags, and the assumptions
- [wireframes](wireframes/1-index.md) - Groups before and after an album is chosen, and the page of a group

It builds on [Connecting Pixelfed](../../1-connecting-pixelfed/index.md). Groups show once an account has been connected, even if its access has expired since. Before that, the page has no limits to hold them to.

## Reading The Groups

"Refresh", and choosing an album, read Immich and save what was found. Loading the page shows the groups saved then, and changes nothing. Only the list of albums, and pictures not prepared yet, need Immich. When the list cannot be read, the page shows why beside the album box, and the groups stay.

- TagPattern (Posting, new) is the one place that knows the shape cullgull/{year}-{month}/{title}. It answers which group a tag belongs to, and gives the name, the shape and the example the page shows. [Settings](../../4-settings/index.md) later builds it from what the user saved.
- PostTagReader (Posting, new) lists the tag cullgull and every tag under it. GroupReader (Posting, new) then searches the album once per tag, four at a time.
- Archived photos stay out, as on the culling page. A photo that culling replaced by a rotated copy is in the archive, so only the copy is posted.
- A tag that fits the shape is a group: cullgull/2026-12/lisbon-trams is the group 2026-12/lisbon-trams. One that does not, such as cullgull/trams or cullgull/2026-13/trams, never is.
- Immich answers a search for a tag with the photos of the tags under it too. A photo tagged cullgull/2026-12/lisbon-trams/night is therefore in the group 2026-12/lisbon-trams, and stops it, per [D2](4-decisions.md).
- A photo found under cullgull and in no group is a stray. It is counted once, under the deepest tag that holds it. Of two as deep, the first by name counts it.
- Photos are in the order taken. Two taken at the same moment go by ID.
- Videos are counted for their group, and nothing else about them is kept. They are never strays.
- A tag with no photo and no video in the album shows no group. Its caption is kept, and returns with its photos.

A saved group is found again by its tag's name, or else by its tag's ID. Immich deletes an empty tag and gives a new ID to one made again, so the name comes first. The ID catches a tag that was renamed. Either way the tag keeps its one post.

"Refresh" also reads the server's limits again. If Pixelfed does not answer, the groups still update.

## Behaviour Change

| Concern              | After Connecting Pixelfed | New                                                       |
|----------------------|---------------------------|-----------------------------------------------------------|
| Posts page           | Shows the account         | Also a bar, Groups, and a page for each group             |
| Day access expires   | 3 August 2027             | 3 August 2027 Europe/Paris                                |
| Requests to Immich   | None from the Posts page  | Albums, tags, searches and previews, with the posting key |
| Requests to Pixelfed | Only when connecting      | Also the limits, on "Refresh" and on choosing an album    |
| Files written        | The database              | Also state/posting/prepared/                              |
| Culling page         | As before                 | The same                                                  |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Page as Posts page [Posting]
    participant Server as PostingServer [Posting]
    participant Refresher as GroupRefresher [Posting, new]
    participant Reader as GroupReader [Posting, new]
    participant Store as PostRepository [Posting, new]
    participant Photos as PreparedPhotoReader [Posting, new]
    participant Immich as Immich server [Immich]

    alt Today
        Page->>Server: GET /api/connection
        Server-->>Page: the account alone
    else New
        rect rgba(46, 160, 67, 0.35)
            Page->>Server: POST /api/refresh
            Server->>Refresher: refresh
            Refresher->>Reader: readGroups
            Reader->>Immich: GET /api/tags
            Reader->>Immich: POST /api/search/metadata, once per tag
            Reader-->>Refresher: groups and strays
            Refresher->>Store: saveFound
            Server-->>Page: PostsView
            Page->>Server: GET /api/photos/{key}
            Server->>Photos: read
        end
        alt The file is not made yet
            rect rgba(46, 160, 67, 0.35)
                Photos->>Immich: GET thumbnail, size=preview
                Immich-->>Photos: preview
                Note over Photos: prepares it, then saves it under its key
            end
        else It is on disk
            Note over Photos: reads the file
        end
        rect rgba(46, 160, 67, 0.35)
            Server-->>Page: the JPEG
        end
    end
```

Green: calls the change adds.

## Logging

| Priority | Point                | Level | Message shape                               |
|----------|----------------------|-------|---------------------------------------------|
| 1        | PostingServer.handle | ERROR | Immich call failed, as it already logs them |
| 2        | PostRoutes, refresh  | WARN  | Limits not read: status {status}            |
| 2        | PostRoutes, refresh  | INFO  | Album read: {count} groups, {count} photos  |

Choosing an album logs the same two lines as refreshing. Tag names, file names and captions are not logged.

## Out Of Scope

- Every button in the table of [the page of a group](7-pages.md#the-page-of-a-group).
- Reordering photos. They go in the order taken.
