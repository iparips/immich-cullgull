---
created: 2026-12-29
updated: 2026-12-31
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

The Posts page shows each group of photos sharing a tag such as cullgull/2026-12/lisbon-trams in one Immich album, as it will be sent. The user types a caption and alt text, and the page says what would stop the group from being published. Nothing is published yet. Each picture can already be saved from the page and posted by hand.

- [2-photos-and-text.md](2-photos-and-text.md) - how a photo is prepared, how text is saved, and what stops a group from being published
- [interfaces](interfaces/1-index.md) - every class, type and changed signature
- [unit-tests](unit-tests/1-index.md) - the test plan
- [3-tasks-and-docs.md](3-tasks-and-docs.md) - the commits, the source lines, and the text of the docs
- [4-decisions.md](4-decisions.md) - one settled decision, on the shape of the tags, and the assumptions
- [wireframes](wireframes/1-index.md) - the page with a group open, and before an album is chosen

It builds on [sub-spec 1](../../1-connecting-pixelfed/index.md). Groups show once an account has been connected, even if its access has expired since. Before that, the page has no limits to hold them to.

## Reading The Groups

"Refresh", and choosing an album, read Immich and save what was found. Loading the page shows the groups saved then, and changes nothing. Only the list of albums, and pictures not prepared yet, need Immich. When the list cannot be read, the page shows why beside the album box, and the groups stay.

- GroupReader (Posting, new) lists the tag cullgull and every tag under it, then searches the album once per tag, four at a time.
- Archived photos stay out, as on the culling page. A photo that culling replaced by a rotated copy is in the archive, so only the copy is posted.
- A tag two levels below cullgull is a group, per [D2](4-decisions.md): cullgull/2026-12/lisbon-trams is the group 2026-12/lisbon-trams.
- Immich answers a search for a tag with the photos of the tags under it too. A photo tagged cullgull/2026-12/lisbon-trams/night is therefore in the group 2026-12/lisbon-trams, and stops it as a photo with two tags.
- A photo found under cullgull or cullgull/2026-12, and in no group, is a stray. The page counts the strays of each such tag, the deepest one that holds the photo.
- Photos are in the order taken. Two taken at the same moment go by ID.
- A tag with no photos in the album shows no group. Its caption is kept, and returns with its photos.

A saved group is found again by its tag's name, or else by its tag's ID. Immich deletes an empty tag and gives a new ID to one made again, so the name comes first. The ID catches a tag that was renamed. Either way the tag keeps its one post.

Beside "Refresh", the page says "Read from Immich at {time}". For each tag with strays, it says under that: "{n} photos are tagged {tag}, which has no title. Tag them like cullgull/2026-12/lisbon-trams, then press "Refresh"." For one photo it says "1 photo is tagged" and "Tag it".

Before an album is chosen, it says "Choose the album to post from. Photos outside it are never shown here.", and "Refresh" is disabled.

Refresh also reads the server's limits again. If Pixelfed does not answer, the groups still update, and the page says "Could not read the limits of {host}. The ones shown are from an earlier refresh."

## Behaviour Change

| Concern              | After sub-spec 1         | New                                                       |
|----------------------|--------------------------|-----------------------------------------------------------|
| Posts page           | Shows the account        | Also the album, its groups, their photos and text         |
| Requests to Immich   | None from the Posts page | Albums, tags, searches and previews, with the posting key |
| Requests to Pixelfed | Only when connecting     | Also the limits, on Refresh                               |
| Files written        | The database             | Also state/posting/prepared/                              |
| Culling page         | As before                | The same                                                  |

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
            Reader-->>Refresher: groups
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

| Priority | Point                | Level | Message shape                              |
|----------|----------------------|-------|--------------------------------------------|
| 1        | PostingServer.handle | ERROR | Immich call failed, as in sub-spec 1       |
| 2        | PostRoutes, refresh  | WARN  | Limits not read: status {status}           |
| 2        | PostRoutes, refresh  | INFO  | Album read: {count} groups, {count} photos |

Tag names, file names and captions are not logged.

## Out Of Scope

- Publishing, states and the history, which are [sub-spec 3](../../3-publishing/index.md).
- Reordering photos, or taking one out of a group on the page. Both are done with tags in Immich.
