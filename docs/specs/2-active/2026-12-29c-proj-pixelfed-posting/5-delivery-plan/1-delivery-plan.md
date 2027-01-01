---
created: 2027-01-01
updated: 2027-01-02
---

# Delivery Plan

The order the work is built in, and why. A work item is a feature, or enabling work: a change the user does not see, which a feature needs. [The feature map](../2-requirements/2-feature-map.md) says what each one holds.

## Releases

| Order | Work item                                                                       | What the user can do after it                       | First step                                      |
|-------|---------------------------------------------------------------------------------|-----------------------------------------------------|-------------------------------------------------|
| 1     | [Connecting Pixelfed](../6-work-items/1-connecting-pixelfed/index.md)           | Connect their account                               | Built                                           |
| 2     | [Groups and captions](../6-work-items/2-groups-and-captions/index.md)           | See groups as they will be posted, and write text   | Built                                           |
| 3     | [Shared grid](../6-work-items/8-shared-grid/index.md)                           | Nothing new. It makes Ungrouped possible            | Built                                           |
| 4     | [Ungrouped](../6-work-items/5-ungrouped/index.md)                               | Group photos without opening Immich                 | Review the requirements                         |
| 5     | [Publishing](../6-work-items/3-publishing/index.md)                             | Post a group. The first release is complete         | Review the requirements, then revise the design |
| 6     | [Suggested text and Inbox](../6-work-items/7-suggested-text-and-inbox/index.md) | Review text instead of writing it                   | Review the requirements                         |
| 7     | [Queue and schedule](../6-work-items/6-queue-and-schedule/index.md)             | Approve many groups, and let them go out over weeks | Review the requirements                         |
| 8     | [Settings](../6-work-items/4-settings/index.md)                                 | Change the key and the tag pattern on the page      | Review the requirements                         |

The first five are the first release: the first version in which the user can take photos from Immich to Pixelfed without leaving Cullgull, one post at a time. Built one at a time, they follow the order [P1](../2-requirements/4-decisions.md#p1-into-which-features-is-the-work-split-resolved-2027-01-01) settled. [P3](2-decisions.md) settled the order of the last three.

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
    Grid["8. Shared Grid [Shared, Enabling]"]

    Groups -->|"account, text limits"| Connecting
    Ungrouped -->|"album, finding groups"| Groups
    Ungrouped -->|"grid, selection, menu"| Grid
    Publishing -->|"access to the account"| Connecting
    Publishing -->|"prepared photos, text"| Groups
    Publishing -->|"groups to publish"| Ungrouped
    Settings -->|"sign-in"| Connecting
    Settings -->|"album, tag pattern"| Groups
    Settings -->|"tag pattern in the slug"| Ungrouped
    Settings -->|"Settings page"| Publishing
    Queue -->|"groups and their text"| Groups
    Queue -->|"sending a group once, Settings page"| Publishing
    Suggested -->|"prepared photos, text"| Groups
    Suggested -->|"the moment a group is made"| Ungrouped
    Suggested -->|"failed and unknown posts, Settings page"| Publishing

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef first fill:#0d47a1,stroke:#90caf9,color:#ffffff
    classDef after fill:#8a3b00,stroke:#ffb74d,color:#ffffff
    class Connecting,Groups,Grid built
    class Ungrouped,Publishing first
    class Queue,Suggested,Settings after
```

Arrows: uses-relationship (client to supplier). Each points from a work item to one it uses, labelled with what it uses. Queue and schedule points to Publishing, so Publishing has to be built first. What is built first is therefore on the right.

Colours: Green: built. Blue: the rest of the first release. Orange: after the first release.

| Work item                   | Input                                              | Output                                                                                                      |
|-----------------------------|----------------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| 1. Connecting Pixelfed      | - Pixelfed server address                          | - Connected account                                                                                         |
| 2. Groups and Captions      | - Immich album with group tags                     | - Groups page: all groups<br>- Group page: photos, caption, alt text                                        |
| 8. Shared Grid              | - Culling's grid, selection and menu               | - The same grid, ready for the Ungrouped page<br>- Nothing new for the user                                 |
| 5. Ungrouped                | - Immich album                                     | - Ungrouped page: loose photos<br>- Making a group from selected photos                                     |
| 3. Publishing               | - Group with a caption<br>- Connected account      | - "Publish now" button<br>- Post on Pixelfed<br>- History page                                              |
| 7. Suggested Text and Inbox | - New groups                                       | - Caption, hashtags and alt text written by Mistral<br>- Inbox page: what needs the user                    |
| 6. Queue and Schedule       | - Groups with captions<br>- Posting days and time  | - "Approve for publication" button<br>- Queue page: what goes out when<br>- Posts that go out by themselves |
| 4. Settings                 | - Immich key, album, tag pattern, Pixelfed account | - Settings page: all of them in one place                                                                   |

## Parallel Sessions

Two build sessions at a time is the plan. Time runs from left to right, and each row is one session.

| Session                         | Round 1                                         | Round 2                                          | Round 3                                             | Round 4                                      |
|---------------------------------|-------------------------------------------------|--------------------------------------------------|-----------------------------------------------------|----------------------------------------------|
| A                               | 2. Groups and captions                          | 3. Publishing, which merges second               | 7. Suggested text and Inbox, which merges first     | 4. Settings                                  |
| B                               | 8. Shared grid, then the design of 5. Ungrouped | 5. Ungrouped, which merges first                 | 6. Queue and schedule, which merges second          | -                                            |
| What the user can do by the end | See groups, and write their text                | Group photos and publish them: the first release | Have Mistral write the text, and post on a schedule | Change the key and the tag pattern on a page |

- Each session has a checkout and a branch of its own, taken from main.
- From round 2, a session's requirements and design land on main as they are reviewed, so the other session can read them. Its build stays on the branch until it is reviewed and merged.
- Each cell is a design, a build and a review, one after the other. The requirements and design of a later feature can be written earlier.
- A round ends when both are reviewed and merged. The next one starts from the merged code.
- Publishing uses Ungrouped only once both are in use. To build and test it, a group tagged by hand in Immich is enough.
- [P3](2-decisions.md) puts Mistral's text before the schedule, so in round 3 it merges first.

### The Second To Merge Joins The Two

It takes in the first one's code, then builds what needs both, before its own review. So that work has an owner and a review.

| Round | Built by           | What needs both                                                                                                                                                                                                              |
|-------|--------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 2     | Publishing         | "Show published" under Ungrouped. A photo given a published tag later shows there, and grouping it takes the old tag off. A published group can no longer be added to or taken from, and its slug is refused for a new group |
| 2     | Publishing         | The empty Settings page, which both sessions of round 3 add to                                                                                                                                                               |
| 3     | Queue and schedule | "Approve for publication" at the end of a review. "Suggest another" takes an approval back                                                                                                                                   |
| 3     | Queue and schedule | In the Inbox: groups the Queue sent back, an empty Queue, and one that paused itself                                                                                                                                         |

Both sessions of a round change the page of a group, the code that reads groups and the database. The second to merge settles any clash, and takes the next free number for its change to the database's tables. Two changes with one number would leave the later one out.

### Why Not One Or Three

- One session takes seven turns instead of four rounds, in the order of the [releases](#releases).
- Three would save one more round, by building Settings in round 3. But it changes the page the other two are adding to, and the user would have three features to review at once.
- More than three gains nothing. Groups and captions, Publishing, then Suggested text or the Queue have to follow each other, so three rounds is the least.

## Left For A Later Feature

- Settings replaces the fixed shape cullgull/year-month/title with the user's pattern, in both Groups and captions and Ungrouped.
