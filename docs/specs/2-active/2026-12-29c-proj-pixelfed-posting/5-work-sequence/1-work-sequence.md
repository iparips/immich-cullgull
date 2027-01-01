---
created: 2027-01-01
updated: 2027-01-01
---

# Work Sequence

The order the features are built in, and why. [The feature map](../2-requirements/2-feature-map.md) says what each one holds.

## Releases

| Order | Feature                                                                       | What the user can do after it                       | First step              |
|-------|-------------------------------------------------------------------------------|-----------------------------------------------------|-------------------------|
| 1     | [Connecting Pixelfed](../6-features/1-connecting-pixelfed/index.md)           | Connect their account                               | Built                   |
| 2     | [Groups and captions](../6-features/2-groups-and-captions/index.md)           | See groups as they will be posted, and write text   | Revise the design       |
| 3     | [Ungrouped](../6-features/5-ungrouped/index.md)                               | Group photos without opening Immich                 | Settle D9, then design  |
| 4     | [Publishing](../6-features/3-publishing/index.md)                             | Post a group. The first release is complete         | Revise the design       |
| 5     | [Queue and schedule](../6-features/6-queue-and-schedule/index.md)             | Approve many groups, and let them go out over weeks | Review the requirements |
| 6     | [Suggested text and Inbox](../6-features/7-suggested-text-and-inbox/index.md) | Review text instead of writing it                   | Review the requirements |
| 7     | [Settings](../6-features/4-settings/index.md)                                 | Change the key and the tag pattern on the page      | Review the requirements |

The first four are the first release, in the order [P1](../2-requirements/4-decisions.md#p1-into-which-features-is-the-work-split-resolved-2027-01-01) settled. The order of the last three is proposed in [P3](2-decisions.md).

## What Needs What

```mermaid
flowchart LR
    Connecting["1. Connecting Pixelfed [Posting]"]
    Groups["2. Groups And Captions [Posting]"]
    Ungrouped["5. Ungrouped [Posting]"]
    Publishing["3. Publishing [Posting]"]
    Queue["6. Queue And Schedule [Posting]"]
    Suggested["7. Suggested Text And Inbox [Posting]"]
    Settings["4. Settings [Posting]"]

    Groups -->|"account, text limits"| Connecting
    Ungrouped -->|"album, finding groups"| Groups
    Publishing -->|"prepared photos, text"| Groups
    Publishing -->|"groups to publish"| Ungrouped
    Settings -->|"album, tag pattern"| Groups
    Queue -->|"sending a group once"| Publishing
    Suggested -->|"the moment a group is made"| Ungrouped
    Suggested -->|"failed and unknown posts"| Publishing

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef first fill:#0d47a1,stroke:#90caf9,color:#ffffff
    classDef after fill:#8a3b00,stroke:#ffb74d,color:#ffffff
    class Connecting built
    class Groups,Ungrouped,Publishing first
    class Queue,Suggested,Settings after
```

Arrows: uses-relationship (client to supplier). Each points from a feature to one it uses, labelled with what it uses. Queue and schedule points to Publishing, so Publishing has to be built first. What is built first is therefore on the right.

Colours: Green: built. Blue: the rest of the first release. Orange: after the first release.

| Feature                     | Input                                              | Output                                                                                                      |
|-----------------------------|----------------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| 1. Connecting Pixelfed      | - Pixelfed server address                          | - Connected account                                                                                         |
| 2. Groups and Captions      | - Immich album with group tags                     | - Groups page: all groups<br>- Group page: photos, caption, alt text                                        |
| 5. Ungrouped                | - Immich album                                     | - Ungrouped page: loose photos<br>- Making a group from selected photos                                     |
| 3. Publishing               | - Group with a caption<br>- Connected account      | - "Publish now" button<br>- Post on Pixelfed<br>- History page                                              |
| 6. Queue and Schedule       | - Groups with captions<br>- Posting days and time  | - "Approve for publication" button<br>- Queue page: what goes out when<br>- Posts that go out by themselves |
| 7. Suggested Text and Inbox | - New groups                                       | - Caption, hashtags and alt text written by Mistral<br>- Inbox page: what needs the user                    |
| 4. Settings                 | - Immich key, album, tag pattern, Pixelfed account | - Settings page: all of them in one place                                                                   |

## Chains

1. Connecting Pixelfed, Groups and captions, Ungrouped, Publishing, Queue and schedule
2. Connecting Pixelfed, Groups and captions, Ungrouped, Publishing, Suggested text and Inbox
3. Connecting Pixelfed, Groups and captions, Settings

Four features are left in each of the two longest chains, so no amount of parallel work makes the project shorter than that.

## Streams

One stream is the plan. The first release has to be built in order. After it, two streams can run:

| Stream | Features in order                  | Waits for                                                       |
|--------|------------------------------------|-----------------------------------------------------------------|
| A      | Queue and schedule                 | Publishing                                                      |
| B      | Suggested text and Inbox, Settings | Publishing, and the Settings page that Queue and schedule makes |

- Each stream needs a checkout of its own.
- Queue and schedule makes the Settings page first, for the posting times. Stream B starts once that is merged.
- Both streams add to the group's page and the database, so the second to finish merges those.
- Ungrouped moves the culling grid to shared code. No culling work should be under way then.

## Left For A Later Feature

- Publishing adds to Ungrouped what it cannot know before: that a tag was already published, so the dialog asks for another slug.
- Queue and schedule adds "Approve for publication" to the group's page, and takes an approval back when a group's photos change.
- Settings replaces the fixed shape cullgull/year-month/title with the user's pattern, in both Groups and captions and Ungrouped.
