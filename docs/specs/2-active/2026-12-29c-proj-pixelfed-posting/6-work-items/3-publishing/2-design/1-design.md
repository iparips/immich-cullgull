---
created: 2026-12-29
updated: 2027-01-02
---

# Design: Publishing and the History

## Table of Contents

1. [Goal](#goal)
2. [From The Button To The Post](#from-the-button-to-the-post)
3. [Behaviour Change](#behaviour-change)
4. [Behaviour Sequence](#behaviour-sequence)
5. [What Waits For Ungrouped](#what-waits-for-ungrouped)
6. [Out Of Scope](#out-of-scope)

## Goal

"Publish now" sends a group to Pixelfed as one public post, and never as two. The History keeps what was posted, with its link.

- [2-double-posts.md](2-double-posts.md) - what is saved around each request, what each state means after a crash, and how a lost post is looked for. Read this first
- [8-groups-and-history.md](8-groups-and-history.md) - which posts are groups, which are the History, and what of each is kept
- [7-pages.md](7-pages.md) - what each page shows and says
- [interfaces](interfaces/1-index.md) - every class, type and changed signature, and the log lines
- [unit-tests](unit-tests/1-index.md) - the test plan
- [3-tasks-and-docs.md](3-tasks-and-docs.md) and [9-docs.md](9-docs.md) - the commits with their source lines, and the text of the docs
- [4-decisions.md](4-decisions.md) - assumptions only
- [wireframes](wireframes/1-index.md) - each state of a group's page, the History and Settings

It builds on [Connecting Pixelfed](../../1-connecting-pixelfed/index.md) and [Groups and captions](../../2-groups-and-captions/index.md).

## From The Button To The Post

1. The page sends what it showed: the account, the caption, and each photo that goes with its alt text and picture key.
2. ConfirmedPostPublisher (Posting, new) refuses with 409 when the account or those photos are no longer the ones the server holds. Otherwise it saves the texts that were confirmed.
3. PostPublisher (Posting, new) publishes the group as the database holds it. PublishGuard (Posting, new) refuses when PostChecker (Posting) finds a problem, or the access has expired or cannot be read. It also refuses when what was confirmed changed in the meantime.
4. In the same step, with nothing able to run in between, the post is saved as publishing. The server answers 202, and the rest goes on without the page.
5. AttemptRunner (Posting, new) has every picture prepared, reads the account, uploads each photo, then makes the post.
6. The post ends as published, failed or unknown. Once it is published, the prepared files that no group uses are deleted. When it is unknown, UnknownPostChecker (Posting, new) looks for it at once.

Steps 1 and 2 are the page's own. Steps 3 to 6 need no page and no confirmation, and [the schedule will use them](2-double-posts.md#what-the-schedule-will-use).

## Behaviour Change

| Concern              | After Groups and captions                           | New                                                                  |
|----------------------|-----------------------------------------------------|----------------------------------------------------------------------|
| Outcome for a group  | Shown only                                          | Published, failed or unknown                                         |
| Requests to Pixelfed | Connecting, and the limits                          | Also uploads, the post, and reads of the account's posts and uploads |
| Groups               | Every group in the album                            | Without the published ones, and with every publishing or unknown one |
| A second group's tag | Always stops a group                                | Only when that group is not published                                |
| Text and order       | Can always be changed                               | Refused while a post is publishing or unknown                        |
| Prepared files       | Deleted by the next refresh once no group uses them | Also deleted as soon as their post is published                      |
| The bar              | Groups                                              | Groups, History, Settings                                            |
| At start             | Opens the database                                  | Also marks interrupted posts unknown, then looks for each            |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Page as Posts page [Posting]
    participant Confirmed as ConfirmedPostPublisher [Posting, new]
    participant Publisher as PostPublisher [Posting, new]
    participant Store as DeliveryRepository [Posting, new]
    participant Runner as AttemptRunner [Posting, new]
    participant Checker as UnknownPostChecker [Posting, new]
    participant Pixelfed as Pixelfed server [Pixelfed]

    alt Today
        Note over Page: shows the group, and has no button to publish it
    else New
        rect rgba(46, 160, 67, 0.35)
            Page->>Confirmed: publish
            Note over Confirmed: saves the texts that were confirmed
            Confirmed->>Publisher: publish
            Publisher->>Store: begin
            Publisher-->>Page: 202
            Publisher->>Runner: run
            Note over Runner: has every picture prepared before the first request
            Runner->>Pixelfed: GET /api/v1/accounts/verify_credentials
            loop "each photo"
                Runner->>Pixelfed: POST /api/v2/media
                Runner->>Store: saveUpload
            end
            Runner->>Store: markCreateSent
            Runner->>Pixelfed: POST /api/v1/statuses
        end
        alt Post made
            rect rgba(46, 160, 67, 0.35)
                Runner->>Store: markPublished
                Note over Runner: deletes the prepared files no group uses
            end
        else Refused
            rect rgba(46, 160, 67, 0.35)
                Runner->>Store: markFailed
            end
        else Answer lost
            rect rgba(46, 160, 67, 0.35)
                Runner->>Store: markUnknown
                Publisher->>Checker: check
                Checker->>Pixelfed: GET /api/v1/accounts/ID/statuses
            end
        end
    end
```

Green: calls the change adds.

## What Waits For Ungrouped

[Ungrouped](../../5-ungrouped/index.md) merges first, and is not designed yet. What needs both is therefore not designed here either. The delivery plan [lists it](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two): "Show published", grouping a photo that has a published tag, and refusing changes to a published group.

It will stand on two things in [8-groups-and-history.md](8-groups-and-history.md): which photos were published and when, and which photos have a published tag and were not. Group names follow too, since Ungrouped gives a group a plain title.

## Out Of Scope

- Checking an unknown post again without the user, past the one look when it becomes unknown and one at each start.
- Stopping a publish under way.
