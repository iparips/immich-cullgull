---
created: 2026-12-31
updated: 2027-01-02
---

# Requirements: Suggested Text and the Inbox

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. Mistral writes the text of each group, and one page lists what needs the user.

## Motivation

Today the user types a caption for each group, and alt text for each of its photos. Correcting text is quicker than writing it. What needs the user is also spread out. Loose photos are under Ungrouped, and each group's problems on its own page.

## In Scope

### Inbox

A page of its own, first in the bar at the top, with the number of its lines beside its name. The Posts page opens on it when its address names no page.

It lists these, in this order, under "What needs you":

| Line                           | Reason shown                                                                                              | Button          |
|--------------------------------|-----------------------------------------------------------------------------------------------------------|-----------------|
| Access to Pixelfed             | It ends within 14 days, has ended, or cannot be read                                                      | Connect again   |
| Photos in no group             | How many there are, and how many of them have a tag that fits no group                                    | Group them      |
| Each group that needs the user | Publishing failed or is unknown, Mistral failed, a problem stops it, or there is suggested text to review | Open, or Review |

- The second line counts what the bar shows beside Ungrouped, so photos published before are left out. Photos given the tag of a published post count, and the History still says how many each post has.
- A group has one line, with the first reason that applies, in the order of the table. A problem is anything the group's page lists, such as no caption, text over a limit, or a photo in two groups.
- Mistral's failure is a reason while a text it was to write is still empty.
- A group that is being published needs nobody, and has no line. Nor has one whose text Mistral is writing, unless it has a problem other than a missing caption.
- Groups come in the order of the Groups page.
- "Refresh" reads the album again, as on Groups. With no album chosen, the page leads to Groups to choose one.
- A group with none of these reasons is not listed, even when it only waits for "Publish now", per [D18](3-decisions.md).
- With no line, it says "Nothing needs you."
- Each problem also stays where it shows today.

### When Mistral Writes

A tick in Settings, "Suggest text for new groups with Mistral", decides whether it writes without being asked. It starts on. Beside it stands that each new group's photos and descriptions are sent, and that Mistral charges.

With the tick on, Mistral writes in the background, and no page need be open:

| Moment                                                                                                 | What it writes                                                    |
|--------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------|
| A group is made under Ungrouped                                                                        | Its caption with hashtags, and alt text for each photo            |
| Any other group is first opened                                                                        | The same. Photos tagged in Immich may still be joining until then |
| Photos are added in Cullgull to a group it wrote for                                                   | Alt text for those photos                                         |
| A group it wrote for is opened with photos it has not seen, or that "Reorder" brought within the limit | Alt text for those photos                                         |

- It writes alt text only for photos that will be sent, not for those past the server's limit.
- It fills only what is empty and was never typed in. So a caption that comes back with an old tag stays, and so does a box the user emptied.
- With the tick off, a new group starts empty and nothing is sent. Turning it on later sends a group when it is first opened, and never one that was opened before.
- A group from before this feature gets its text when it is next opened, if it has no caption and no alt text. One that has either waits for the button, per [D19](3-decisions.md). A published group is never sent.

### Asking For Text

A button beside the caption asks Mistral, whatever the tick says. Its label follows what happened before:

| Label                | When                               |
|----------------------|------------------------------------|
| Suggest with Mistral | Mistral has written nothing for it |
| Suggest another      | It has                             |
| Try again            | It failed the last time            |

- "Suggest with Mistral" and "Suggest another" replace the caption, and every alt text the user has not typed or changed. "Try again" asks for what failed.
- "Suggest another" gives other words than the last time, for the same photos.
- "Undo suggestion" then brings back what was there before, with its marks. Text the user changed since stays. It is offered until the next time Mistral writes for the group, or until it is published.
- While Mistral writes, the page says so and the button is off. The user can type, change the photos or leave.
- Without MISTRAL_API_KEY the tick and the button are off, and say why.

### The User's Text Comes First

- Text the user types is never replaced by itself. What is typed while Mistral writes stays, and Mistral's version of it is dropped.
- "Publish now" sends what the page showed, and never text that arrived after. It stops any writing for that group.
- A photo taken out while Mistral writes gets no text. A group left with no photo gets none at all.
- If Mistral fails, or Cullgull stops while it writes, the group and the Inbox say why. A failure comes after the two more tries that every question to Mistral gets. Then nothing is sent again by itself, since Mistral charges each time.

### Reviewing

1. The Inbox shows the group with "Review the suggested text".
2. On its page, each text Mistral wrote has a blue outline, which goes when the user changes it. Beside the caption stands "Suggested by Mistral. Not reviewed yet." The heading says which one it is, such as "1 of 3 groups to review".
3. "Publish now", once confirmed, ends the review. The marks go, and stay gone if publishing fails.

- Until then the group counts as not reviewed, even when every text was changed.
- New text from Mistral, also for a photo added later, starts a new review.

### What Mistral Gets And Writes

[4-what-mistral-gets.md](4-what-mistral-gets.md) lists what is sent and what is asked for, trending tags included.

## Out of Scope

[Queue and schedule](../../6-queue-and-schedule/1-requirements/1-requirements.md) merges after this, and [builds what needs both](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two): "Approve for publication" as another end of a review, opening the next group after it, and the Inbox's lines on the Queue.

## References

### Task

- [The wireframes](../../../3-wireframes/1-index.md#reviewing-groups) - open first, for the marks, the labels and [the Inbox](../../../3-wireframes/1-index.md#inbox)
- src/posting/groups/group-changer.ts - open for where a group is made, and where photos join one
- src/posting/publishing/confirmed-post-publisher.ts - open for what "Publish now" saves
- src/shared/mistral/mistral-request-sender.ts - open when asking about a group. A question holds one text or one picture, and the temperature is fixed at 0, which repeats an answer
- src/posting/page/hooks/typed-texts.ts - open when new text arrives. What the tab typed hides it

### Project

- [Shared data](../../../4-architecture/5-shared-data.md) - open when choosing which package keeps what
