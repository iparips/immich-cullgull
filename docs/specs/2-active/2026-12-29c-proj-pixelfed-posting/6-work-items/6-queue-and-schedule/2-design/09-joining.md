---
created: 2027-01-02
updated: 2027-01-02
---

# Joining Suggested Text And The Inbox

Built last, once the code of [Suggested text and Inbox](../../7-suggested-text-and-inbox/index.md) is on main. Its design is reviewed but not built as this is written, so check its class names first. The signatures are in [9-joining.md](interfaces/9-joining.md).

## Table of Contents

1. [What Clashes](#what-clashes)
2. [Approving Ends The Review](#approving-ends-the-review)
3. [New Text For A Queued Group](#new-text-for-a-queued-group)
4. [The Inbox](#the-inbox)
5. [A Group's Page](#a-groups-page)
6. [The Docs](#the-docs)

## What Clashes

| Where                       | Settled as                                                                                                            |
|-----------------------------|-----------------------------------------------------------------------------------------------------------------------|
| The migration               | Theirs is the sixth, and this one becomes the seventh. Nobody may have run this branch on a real database before that |
| The settings package        | Holds both. The posting times keep their own table, since three typed columns check more than two texts would         |
| ConfirmedTextSaver          | Takes TextRepository in place of PostRepository, and saves through TextRepository.saveConfirmed                       |
| PostController              | Saves through TextRepository.saveTyped, then calls QueueRepository.markEdited                                         |
| ViewStores and PostServices | Hold the fields of both                                                                                               |
| PostingSide                 | Has server and start alone. Start first calls GroupDrafter.recover, before anything is awaited, then goes on as here  |
| The bar                     | Inbox, Ungrouped, Groups, Queue, History, Settings. An unknown address opens the Inbox                                |
| Settings                    | "Schedule" first, then the tick for Mistral. SettingsPage stays in settings-pages and takes the props of both         |
| usePosts                    | Calls useProgressPoll and useQueuePoll. They stay two, since useQueuePoll does not start anew at a new view           |

## Approving Ends The Review

- QueueApprover.approve calls TextRepository.endReview after PublishGuard.refuseUnready, and before QueueRepository.add. So a refused approval leaves the marks. Nothing is awaited in between.
- ConfirmedPostPublisher.publish calls TextRepository.endReview itself, right after ConfirmedTextSaver.save, as their design has it.
- Ending the review also drops what Mistral is still writing. No unread text can reach a queued group.
- The next group to open is the next one to review, in the order of Groups and round to the first. With none to review it is the next group of Groups, then the Queue.

## New Text For A Queued Group

| What happens                                   | Then                                                                                                    |
|------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| "Suggest another", "Suggest with Mistral"      | SuggestionController.suggest takes the group out of the Queue, before the run starts. No reason is kept |
| A queued group is opened, or its order changes | SuggestionController answers with the view, and GroupDrafter.draftOpened is not called                  |
| Photos are added in Cullgull                   | The import has taken it out already. GroupDrafter.draftAdded then writes for it                         |
| The user types                                 | It stays queued, and waits as [D17](../1-requirements/3-decisions.md) says when it is next              |

The second row matters because "Reorder" can bring a photo with no alt text within the server's limit. Mistral would write for it, and unread text would go out. The text of that photo then stays empty until the user types it or asks.

## The Inbox

These lines join those of [InboxLister.listLines](../../7-suggested-text-and-inbox/2-design/5-pages.md#inbox), in this order:

| Line                                     | Title                  | Reason                                                           | Step          | Place                  |
|------------------------------------------|------------------------|------------------------------------------------------------------|---------------|------------------------|
| The Queue paused itself                  | The Queue is paused    | The text of the pause on the Queue page, without "Paused, since" | Open Queue    | After access           |
| A group stays unsent                     | Its name               | Not sent yet. {trouble} It goes out at the next posting time.    | Open Queue    | After the pause        |
| The Queue is empty, with posting times   | The Queue is empty     | Nothing goes out on {moment}.                                    | Review groups | After the loose photos |
| A group left the Queue, and has no photo | Its name               | It left the Queue. {reason}                                      | Open Queue    | After the empty Queue  |
| A group left the Queue by itself         | Its name, as any group | It left the Queue. {reason}                                      | Open          | Among the groups       |

- The reason of the pause starts with a capital: "Cullgull has lost its access to Pixelfed." or "Another account is connected.", and nothing more.
- A group is unsent from the end of its last try until it goes out, so also while the next posting time tries again. The view shows that as an outcome of unsent, or as an open turn whose troubleSince is before its openedAt. The line names the first queued group.
- "It left the Queue" comes second among a group's reasons, after failed and unknown. So a group the server refused says "Not published."
- A queued group has a line only for a problem that would stop it. One that failed by a server's fault, or that the Queue looks for, needs nobody yet.
- While the Queue is paused, no group is called unsent and the Queue is not called empty. A pause by the user has no line.
- With no line, the page says "Nothing needs you.", then "12 groups are queued. The last goes out on {moment}." with "Open Queue". Without dates it stops after "queued". With no group queued it says neither.

## A Group's Page

- "Approve for publication" joins "Publish now" under the suggested text, and ends the review as it does.
- On a queued group, "This takes it out of the Queue." stands beside "Suggest another".
- ReviewPlace.describe counts over QueuePlaces.listOpen.

## The Docs

- docs/user/posting/index.md: the first paragraph keeps their sentence on Mistral, and says "at once or on a schedule". Under The Inbox, "only waits for "Publish now"" becomes "only waits for you to approve or publish it", and this is added: "It also lists a Queue that paused itself or is empty, and a group that left the Queue or could not be sent."
- There too, "Publishing ends the review." becomes "Approving or publishing ends the review." Under Posting on a Schedule: "- "Suggest another" takes a queued group out of the Queue, since nobody has read the new text. Approve it again."
- README.md:111: "correct the text Mistral suggests or type your own, and publish each group as one post, at once or on a schedule."
- AGENTS.md: the Bun bullet names the packages of both.
- 4-architecture/4-components.md: an arrow from schedule to Drafting, for the end of a review.
