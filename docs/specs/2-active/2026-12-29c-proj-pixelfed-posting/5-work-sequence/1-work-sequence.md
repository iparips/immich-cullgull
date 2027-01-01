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
| 3     | [Ungrouped](../6-features/5-ungrouped/index.md)                               | Group photos without opening Immich                 | Review the requirements |
| 4     | [Publishing](../6-features/3-publishing/index.md)                             | Post a group. The first release is complete         | Revise the design       |
| 5     | [Suggested text and Inbox](../6-features/7-suggested-text-and-inbox/index.md) | Review text instead of writing it                   | Review the requirements |
| 6     | [Queue and schedule](../6-features/6-queue-and-schedule/index.md)             | Approve many groups, and let them go out over weeks | Review the requirements |
| 7     | [Settings](../6-features/4-settings/index.md)                                 | Change the key and the tag pattern on the page      | Review the requirements |

The first four are the first release: the first version in which the user can take photos from Immich to Pixelfed without leaving Cullgull, one post at a time. Built one at a time, they follow the order [P1](../2-requirements/4-decisions.md#p1-into-which-features-is-the-work-split-resolved-2027-01-01) settled. [P3](2-decisions.md) settled the order of the last three.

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
| 7. Suggested Text and Inbox | - New groups                                       | - Caption, hashtags and alt text written by Mistral<br>- Inbox page: what needs the user                    |
| 6. Queue and Schedule       | - Groups with captions<br>- Posting days and time  | - "Approve for publication" button<br>- Queue page: what goes out when<br>- Posts that go out by themselves |
| 4. Settings                 | - Immich key, album, tag pattern, Pixelfed account | - Settings page: all of them in one place                                                                   |

## Parallel Sessions

Two build sessions at a time is the plan. Time runs from left to right, and each row is one session working in a checkout of its own.

| Session                         | Round 1                                                     | Round 2                                          | Round 3                                             | Round 4                                      |
|---------------------------------|-------------------------------------------------------------|--------------------------------------------------|-----------------------------------------------------|----------------------------------------------|
| A                               | Groups and captions                                         | Publishing                                       | Suggested text and Inbox                            | Settings                                     |
| B                               | Ungrouped: design, and move the culling grid to shared code | Ungrouped: the rest                              | Queue and schedule                                  | -                                            |
| What the user can do by the end | See groups, and write their text                            | Group photos and publish them: the first release | Have Mistral write the text, and post on a schedule | Change the key and the tag pattern on a page |

- A round ends when both sessions are reviewed and merged. The next one starts from the merged code.
- Each cell is a feature's design, build and review, one after the other. The requirements and design of a later feature can be written earlier.
- Round 1: Ungrouped cannot go further until Groups and captions can find the groups in the album. No culling work should be under way while the grid moves.
- Round 2: Publishing uses Ungrouped only once both are in use. To build and test it, a group tagged by hand in Immich is enough.
- Round 2 ends with Publishing adding an empty Settings page, so that both sessions of round 3 can add to it.
- Rounds 2 and 3: both sessions add to the database and the pages of groups, so the second to finish merges those.

### Why Not One Or Three

- One session takes six rounds instead of four, in the order of the [releases](#releases).
- Three would save one more round, by building Settings in round 3. But it moves the sign-in and the album, and changes the page the other two are adding to. The user would also have three features to review at once.
- More than three gains nothing. Groups and captions, Publishing, then Suggested text or the Queue have to follow each other, so three rounds is the least.

## Left For A Later Feature

- Publishing adds to Ungrouped what it cannot know before: that a tag was already published, so the dialog asks for another slug.
- "Show published" under Ungrouped needs to know what was published, so it is added once both Ungrouped and Publishing are merged, at the end of round 2.
- Until Queue and schedule is built, a review of Mistral's text ends in "Publish now" alone. It adds "Approve for publication" to the group's page, and takes an approval back when a group's photos change.
- Settings replaces the fixed shape cullgull/year-month/title with the user's pattern, in both Groups and captions and Ungrouped.
