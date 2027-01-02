---
created: 2027-01-02
updated: 2027-01-02
---

# Design: Suggested Text and the Inbox

What the [requirements](../1-requirements/1-requirements.md) ask for, in three parts: who may write a text, how Mistral is asked, and what the page shows. Every class named here is Posting's unless marked otherwise.

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Packages](#packages)
4. [Behaviour Sequence](#behaviour-sequence)
5. [Where The Details Are](#where-the-details-are)
6. [Out Of Scope](#out-of-scope)

## Goal

Mistral fills in the text of a new group in the background, and the user corrects it. One page lists what needs the user.

## Behaviour Change

| Concern              | Today                                        | New                                                                          |
|----------------------|----------------------------------------------|------------------------------------------------------------------------------|
| Text of a new group  | Empty until typed                            | Written by Mistral in the background, and marked until reviewed              |
| Who wrote a text     | Not kept                                     | Kept for each text, with the one before for "Undo suggestion"                |
| A typed text         | Saved as it is                               | The same, and Mistral then leaves it alone                                   |
| "Publish now"        | Saves what was confirmed, then publishes     | The same, and it ends the review and any writing in one step between the two |
| A stop midway        | Only publishing is recovered                 | Text being written is marked failed at the next start                        |
| First page           | Groups                                       | Inbox                                                                        |
| Settings             | Empty                                        | The tick for Mistral                                                         |
| What leaves          | Photos and text to Pixelfed on "Publish now" | Also pictures, titles, descriptions and alt text to Mistral                  |
| Requests to Pixelfed | Sign-in, limits, publishing                  | Also the trending tags, before each caption                                  |
| Database             | Five migrations                              | Six                                                                          |

## Packages

Two are split as deliveries and publishing are: one keeps the state, and the other acts on it. The project's architecture calls both drafting.

| Package     | New or changed | Holds                                                                         |
|-------------|----------------|-------------------------------------------------------------------------------|
| settings    | new            | The setting table, and Mistral's tick                                         |
| suggestions | new            | Who wrote each text, what is awaited, and the review                          |
| drafting    | new            | Decides what to ask, asks it, and hands the answers to suggestions            |
| immich      | changed        | DescriptionReader reads a photo's description                                 |
| pixelfed    | changed        | TrendingTagReader reads the trending tags                                     |
| publishing  | changed        | ConfirmedPostPublisher saves through suggestions, which ends the review       |
| posts-view  | changed        | Each group says what was suggested, and how far the writing is                |
| server      | changed        | SuggestionController and SettingsController                                   |
| page        | changed        | The Inbox, the marks, the button and the tick                                 |
| mistral     | changed        | In Shared. A question can hold text and a picture, and the settings read .env |

- suggestions uses groups and store. drafting, publishing and posts-view use suggestions, and it uses none of them.
- Nothing in groups changes. GroupChanger.makeGroup and GroupChanger.addPhotos stay as they are, and GroupingController calls drafting after them.

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Page as Posts Page
    participant GC as GroupingController
    participant Drafter as GroupDrafter
    participant Runner as DraftRunner
    participant Store as SuggestionRepository, TextRepository
    participant Out as Immich, Pixelfed, Mistral

    Page->>GC: POST /api/posts
    GC->>GC: GroupChanger.makeGroup
    alt Today
        GC-->>Page: view, with empty boxes
    else New
        rect rgba(46, 160, 67, 0.35)
        GC->>Drafter: draftMade(postId)
        Drafter->>Store: begin(postId, texts)
        Drafter-)Runner: run, not awaited
        end
        GC-->>Page: view, with the group being written
        Note over Runner,Out: One text at a time, alt texts first, then the caption
        rect rgba(46, 160, 67, 0.35)
        Runner->>Store: read what is still awaited
        Runner->>Out: ask for one text
        end
        alt Answered, and still awaited
            rect rgba(46, 160, 67, 0.35)
            Runner->>Store: saveSuggested
            end
        else Typed, taken out or published meanwhile
            Note over Runner: The answer is dropped
        else Failed
            rect rgba(46, 160, 67, 0.35)
            Runner->>Store: fail, with the reason
            end
        end
        rect rgba(46, 160, 67, 0.35)
        Page->>GC: GET /api/suggestions, every 2 seconds while one is written
        end
    end
```

Green: calls the change adds.

## Where The Details Are

- [3-keeping-text.md](3-keeping-text.md) - the states, who may write a text, and every race
- [4-asking-mistral.md](4-asking-mistral.md) - when it is asked, the questions, the trending tags, the failures and the log
- [5-pages.md](5-pages.md) - the Inbox, a group's page, Settings and the poll
- [interfaces](interfaces/1-index.md) - every signature
- [unit-tests](unit-tests/01-index.md) - every test
- [wireframes](wireframes/1-index.md) - every view that changes
- [6-docs.md](6-docs.md) - the text the docs gain
- [7-tasks.md](7-tasks.md) - the commits in order, with the lines each one changes
- [8-decisions.md](8-decisions.md) - assumptions, and the choices this design closed

## Out Of Scope

- All that the delivery plan leaves to [the second to merge](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two). [3-keeping-text.md](3-keeping-text.md#what-the-queue-joins-onto) and [5-pages.md](5-pages.md#inbox) say where it joins.
- Trending tags of another platform than Pixelfed. TrendingTagFinder is the one place that would ask for them.
