---
created: 2027-01-02
updated: 2027-01-02
---

# Design: Ungrouped

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Behaviour Sequence](#behaviour-sequence)
4. [Logging](#logging)
5. [Out Of Scope](#out-of-scope)
6. [References](#references)

## Goal

The Posts page shows the album's photos that are in no group, and makes groups of them by tagging them in Immich. It is the first change posting makes to the user's Immich library.

- [3-tagging.md](3-tagging.md) - what a refresh keeps, what is written to Immich, what happens when it fails half-way, and how "Undo" works
- [4-pages.md](4-pages.md) - what each page shows and says
- [interfaces](interfaces/1-index.md) - every class, type and changed signature
- [unit-tests](unit-tests/1-index.md) - the test plan
- [wireframes](wireframes/1-index.md) - every view this changes
- [5-tasks-and-docs.md](5-tasks-and-docs.md) - the commits, the source lines, and the text of the docs
- [6-decisions.md](6-decisions.md) - two departures from the agreed wireframe, and the assumptions

It builds on [Groups and captions](../../2-groups-and-captions/index.md) and [Shared grid](../../8-shared-grid/index.md), which are both built.

## Behaviour Change

| Concern            | Today                                        | New                                                                    |
|--------------------|----------------------------------------------|------------------------------------------------------------------------|
| Making a group     | Tag in Immich or Lightroom, then "Refresh"   | Also by selecting photos under Ungrouped                               |
| Requests to Immich | Reads only                                   | Also creates a tag, and puts it on photos or takes it off              |
| Immich key         | album.read, asset.read, asset.view, tag.read | Also tag.create and tag.asset. Without them, only the new actions fail |
| A refresh          | One search per tag under cullgull            | The same, and one search of the whole album                            |
| Name of a group    | Its tag without cullgull/                    | Its title, with the tag beside it. Without a title, as today           |
| Database           | Migration 3                                  | Migration 4: a title on each post, and the photos of the album         |
| Pictures           | Prepared ones, by key                        | Also thumbnails and previews of any photo of the album                 |
| Bar at the top     | Groups                                       | Ungrouped with its count, then Groups. Groups still opens first        |
| Keys               | None                                         | On Ungrouped and on a group's page. ? lists them                       |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Page as Posts page [Posting]
    participant Routes as GroupingRoutes [Posting, new]
    participant Changer as GroupChanger [Posting, new]
    participant Store as PostRepository [Posting]
    participant Importer as AlbumImporter [Posting, new]
    participant Tagger as GroupTagger [Posting, new]
    participant Immich as Immich server [Immich]

    alt Today
        Note over Page,Immich: The user tags photos in Immich
        Page->>Immich: no request
    else New
        rect rgba(46, 160, 67, 0.35)
            Page->>Routes: POST /api/posts
            Routes->>Changer: makeGroup
            Changer->>Store: savePost
            Note over Store: Not listed until a photo is found with the tag
            Changer->>Importer: importAfter
            Importer->>Tagger: tag
            Tagger->>Immich: PUT /api/tags
            Tagger->>Immich: PUT /api/tags/{id}/assets
        end
        alt Immich takes some or all photos
            rect rgba(46, 160, 67, 0.35)
                Immich-->>Tagger: one answer per photo
                Tagger-->>Importer: TagChange
            end
        else Immich refuses the call or stops answering
            rect rgba(46, 160, 67, 0.35)
                Tagger-->>Importer: ImmichError
                Note over Importer: Kept, not thrown
            end
        end
        rect rgba(46, 160, 67, 0.35)
            Note over Importer: The album is read again in every case
            Importer->>Immich: GET /api/tags, then the searches
            Importer->>Store: saveFound
            Importer-->>Changer: ImportAfterChange
            Changer-->>Routes: GroupChange
            Routes-->>Page: GroupingAnswer
        end
    end
```

Green: calls the change adds.

## Logging

No line names a photo, a title or a tag.

| Priority | Point                         | Level | Message shape                                              |
|----------|-------------------------------|-------|------------------------------------------------------------|
| 1        | GroupingRoutes, after failure | WARN  | Tags not changed: post {id}, status {status}               |
| 1        | GroupingRoutes, album unread  | WARN  | Album not read after a change: post {id}                   |
| 2        | GroupingRoutes, each change   | INFO  | Tags changed: {action}, post {id}, {n} photos, {m} refused |
| 3        | PostingServer, a refusal      | WARN  | As today: Refused: {method} {path}, status {status}        |

{action} is make, add, undo or take out.

## Out Of Scope

- All that depends on a published group, which [Publishing](../../3-publishing/index.md) builds. [Room For Publishing](3-tagging.md#room-for-publishing) says where it fits.
- Renaming a group, or changing its title, on the page. A tag is renamed in Immich, as today.
- Deleting an empty tag, which needs the permission tag.delete.
- Zooming in the large view.

## References

- [Requirements](../1-requirements/1-requirements.md)
- [For Ungrouped](../../8-shared-grid/1-design/2-design.md#for-ungrouped) - what the shared grid leaves to this page
- [5-tasks-and-docs.md](5-tasks-and-docs.md#the-commits) - every source line touched, by commit
