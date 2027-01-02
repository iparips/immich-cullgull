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
| Each group that needs the user | Publishing failed or is unknown, a problem stops it, Mistral failed, or there is suggested text to review | Open, or Review |

- Photos given the tag of a published post are in no group either, so they count in the second line. The History still says how many each post has.
- A group has one line, with the first reason that applies, in the order of the table. A problem is anything the group's page lists, such as no caption, text over a limit, or a photo in two groups.
- A group that is being published needs nobody, and has no line. Nor has one whose text Mistral is writing, unless it has a problem other than a missing caption.
- Groups come in the order of the Groups page.
- "Refresh" reads the album again, as on Groups. With no album chosen, the page leads to Groups to choose one.
- A group with none of these reasons is not listed, even when it only waits for "Publish now", per [D18](3-decisions.md).
- With no line, it says "Nothing needs you."
- Each problem also stays where it shows today.

### When Mistral Writes

A tick in Settings, "Suggest text for new groups with Mistral", decides whether it writes without being asked. It starts on. Beside it stands that each new group's photos and descriptions are sent, and that Mistral charges.

With the tick on, Mistral writes in the background, and no page need be open:

| Moment                                                  | What it writes                                            |
|---------------------------------------------------------|-----------------------------------------------------------|
| A group is made under Ungrouped                         | Its caption with hashtags, and alt text for each photo    |
| A group tagged in Immich or Lightroom is first opened   | The same. Its photos may still be being tagged until then |
| Photos are added in Cullgull to a group it wrote for    | Alt text for those photos                                 |
| A group it wrote for is opened with photos new to it    | Alt text for those photos                                 |

- It writes alt text only for photos that will be sent, not for those past the server's limit.
- It fills only what is empty and was never typed in. So a caption that comes back with an old tag stays, and so does a box the user emptied.
- With the tick off, a new group starts empty and nothing is sent. Turning it on later does not send groups that were opened before.
- A group from before this feature gets its text when it is next opened, if it has no caption and no alt text. One that has either waits for the button, per [D19](3-decisions.md). A published group is never sent.

### Asking For Text

A button beside the caption asks Mistral, whatever the tick says. Its label follows what happened before:

| Label                | When                                 |
|----------------------|--------------------------------------|
| Suggest with Mistral | Mistral has written nothing for it   |
| Suggest another      | It has                               |
| Try again            | It failed the last time              |

- "Suggest with Mistral" and "Suggest another" replace the caption, and every alt text the user has not typed or changed. "Try again" asks for what failed.
- "Undo suggestion" then brings back what was there before, with its marks. Text the user changed since stays. It is offered until the next time Mistral writes for the group, or until it is published.
- While Mistral writes, the page says so and the button is off. The user can type, change the photos or leave.
- Without MISTRAL_API_KEY the tick and the button are off, and say why.

### The User's Text Comes First

- Text the user types is never replaced by itself. What is typed while Mistral writes stays, and Mistral's version of it is dropped.
- "Publish now" sends what the page showed, and never text that arrived after. It stops any writing for that group.
- A photo taken out while Mistral writes gets no text. A group left with no photo gets none at all.
- If Mistral fails, or Cullgull stops while it writes, the group and the Inbox say why. Nothing is sent again by itself, since Mistral charges each time.

### Reviewing

1. The Inbox shows the group with "Review the suggested text".
2. On its page, each text Mistral wrote has a blue outline, which goes when the user changes it. Beside the caption stands "Suggested by Mistral. Not reviewed yet." The heading says which one it is, such as "1 of 3 groups to review".
3. "Publish now", once confirmed, ends the review. The marks go, and stay gone if publishing fails.

- Until then the group counts as not reviewed, even when every text was changed.
- New text from Mistral, also for a photo added later, starts a new review.

### What Mistral Gets

- The pictures as they will be posted, with no place, date or name in the files.
- The group's title. For a group without one, the last part of its tag.
- Each photo's description from Immich, where it has one. It is read each time text is asked for, so a later change counts from the next time.
- For a caption, the alt text of its photos, the user's own included.
- Nothing else Immich knows, such as tags, the map position or the names of recognised faces.

### What It Is Asked For

- A caption whose last line is hashtags, which have nothing to do with the tags in Immich that make groups.
- Alt text guided by the photo's own description, and a caption guided by all of them.
- Text that fits the server's limits. They are checked as for typed text.
- No place, name or date that is not in the title or the descriptions. One that is may appear, so the user takes it out if it should not be public.
- The language that [D20](3-decisions.md) settles.

It uses MISTRAL_API_KEY and MISTRAL_MODEL from .env, as summarising screenshots does. README.md says what is sent, and when.

## Out of Scope

[Queue and schedule](../../6-queue-and-schedule/1-requirements/1-requirements.md) merges after this, and [builds what needs both](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two): "Approve for publication" as another end of a review, opening the next group after it, and the Inbox's lines on the Queue.

## References

### Task

- [The wireframes](../../../3-wireframes/1-index.md#reviewing-groups) - open first, for the marks, the labels and [the Inbox](../../../3-wireframes/1-index.md#inbox)
- src/posting/groups/group-changer.ts - open for where a group is made, and where photos join one
- src/posting/publishing/confirmed-post-publisher.ts - open for what "Publish now" saves
- src/shared/mistral/mistral-request-sender.ts - open when asking about a group. A question holds one text or one picture
- src/posting/page/hooks/typed-texts.ts - open when new text arrives. What the tab typed hides it

### Project

- [Shared data](../../../4-architecture/5-shared-data.md) - open when choosing which package keeps what
