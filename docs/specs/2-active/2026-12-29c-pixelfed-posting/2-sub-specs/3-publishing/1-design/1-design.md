---
created: 2026-12-29
updated: 2026-12-31
---

# Design: Publishing and the History

## Goal

"Publish" sends a group to Pixelfed as one public post, and never as two. The history keeps what was posted, with its link.

- [2-double-posts.md](2-double-posts.md) - what is saved around each request, what each state means after a crash, and how a lost post is looked for. Read this first
- [interfaces](interfaces/1-index.md) - every class, type and changed signature, and the log lines
- [unit-tests](unit-tests/1-index.md) - the test plan
- [3-tasks-and-docs.md](3-tasks-and-docs.md) - the commits, the source lines, and the text of the docs
- [4-decisions.md](4-decisions.md) - assumptions only
- [wireframes](wireframes/1-index.md) - the confirmation, a post whose fate is unknown, and the history

It builds on [sub-spec 2](../../2-groups-and-captions/index.md).

## From The Button To The Post

1. "Publish" opens a dialog: "Publish {group} to @{username} on {host}?", then "{n} photos, public". "Publish now" sends the caption, the alt texts and the picture keys on the screen.
2. The server refuses with 409, before sending anything, in three cases. The keys are not the ones it holds, PostChecker (Posting) finds a problem, or the account's access has expired or cannot be read.
3. It saves the texts, marks the post as publishing and answers. The work goes on without the page, so closing the tab does not stop it.
4. While a group is publishing, the page reads GET /api/posts every second. It shows "Sending photo 2 of 4", then "Making the post".
5. The group ends as published, failed or unknown.

| State      | In the list of groups                    | Under the caption                                                                                                                                                                       |
|------------|------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| publishing | Sending photo 2 of 4, or Making the post | The same, beside the disabled "Publish"                                                                                                                                                 |
| failed     | Failed                                   | Not published. {host} said: {server's message}. For any other failure, "Not published." and the reason                                                                                  |
| unknown    | Unknown                                  | Cullgull does not know whether Pixelfed made this post. It cannot be published until that is settled. Then the reason, "Check again after {time}." when there is one, and "Check again" |

A post chosen in the history shows "Published on {day} at {time} to @{username}, {n} photos", "Open on Pixelfed", its caption, and "An earlier try failed: {reason}" when one did.

When photos were given its tag after it was published, it also shows "{n} more photos have this tag, and will not be posted. Give them a new title." Refresh counts them. For one photo it says "1 more photo has this tag" and "Give it".

A row of the history reads "{n} photos, {day}" under the group's name.

"Publish" is disabled while a group has a problem, is publishing, or is unknown. A published group moves to the history and leaves the list.

## Behaviour Change

| Concern              | After sub-spec 2           | New                                                                   |
|----------------------|----------------------------|-----------------------------------------------------------------------|
| Outcome for a group  | Shown only                 | Published, failed or unknown                                          |
| Requests to Pixelfed | Connecting, and the limits | Also uploads, the post, and reads of the account's posts and uploads  |
| Refresh              | Updates every group        | Leaves the photos and text of a publishing, unknown or published post |
| Editing text         | Always                     | Refused while a post is publishing or unknown                         |
| At start             | Opens the database         | Also marks interrupted posts unknown, then looks for each             |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Page as Posts page [Posting]
    participant Publisher as PostPublisher [Posting, new]
    participant Store as DeliveryRepository [Posting, new]
    participant Finder as LostPostFinder [Posting, new]
    participant Pixelfed as Pixelfed server [Pixelfed]

    alt Today
        Note over Page: shows the group, and has no Publish button
    else New
        rect rgba(46, 160, 67, 0.35)
            Page->>Publisher: publish
            Note over Publisher: reads every prepared file first
            Publisher->>Store: begin
            Publisher-->>Page: 202
            Publisher->>Pixelfed: GET /api/v1/accounts/verify_credentials
            loop "each photo"
                Publisher->>Pixelfed: POST /api/v2/media
                Pixelfed-->>Publisher: media ID
                Publisher->>Store: saveUpload
            end
            Publisher->>Store: markCreateSent
            Publisher->>Pixelfed: POST /api/v1/statuses
        end
        alt Post made
            rect rgba(46, 160, 67, 0.35)
                Pixelfed-->>Publisher: post
                Publisher->>Store: markPublished
            end
        else Refused
            rect rgba(46, 160, 67, 0.35)
                Pixelfed-->>Publisher: 4xx
                Publisher->>Store: markFailed
            end
        else Answer lost
            rect rgba(46, 160, 67, 0.35)
                Publisher->>Store: markUnknown
                Publisher->>Finder: find
                Finder->>Pixelfed: GET /api/v1/accounts/ID/statuses
            end
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- Retrying without the user, and checking an unknown post again without them, past the one look when it becomes unknown and one at each start.
- Deleting or editing a post on Pixelfed.
- Stopping a publish under way.
