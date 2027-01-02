---
created: 2027-01-02
updated: 2027-01-02
---

# Pages

What the page does, beside the [wireframes](wireframes/1-index.md). Every class is Posting's. The page runs in the browser, so it imports only models from suggestions and settings.

## Inbox

InboxLister.listLines (new) builds the lines from the view and the account. App counts them for the bar, and InboxPage (new) shows them. An InboxLine (new) holds only text and its next step, so a feature that adds a kind of line changes InboxLister alone.

| Line   | Title                              | Reason                                                      | Step                            |
|--------|------------------------------------|-------------------------------------------------------------|---------------------------------|
| Access | Access to pixelfed.example         | What AccountSummary says of the state                       | Connect again, as in the header |
| Loose  | 212 photos in no group             | 3 have a tag that fits no group. Nothing when there is none | Group them, to Ungrouped        |
| Group  | Its title, or its name without one | The first below                                             | Open, or Review                 |

GroupReasonFinder.find (new) gives a group's reason, or null:

1. Failed: "Not published." with the reason. Unknown: what DeliveryLine.describeShortly says, with "Check again" on its page.
2. Publishing: null.
3. Writing: the first problem other than PostProblems.noCaption, or null.
4. Mistral failed and one of awaitedKeys is still empty: the failure.
5. The first problem of PostChecker.findProblems.
6. To review: "Review the suggested text", with the step "Review".

- The tags that fit no group are counted over strayTags. The count is never shown above the number of loose photos.
- The first line's button is blue. A group's line shows its first photo.
- With no album chosen, the page says "Choose the album to post from under Groups.", with a link, above any line on access.
- With no line, and an album, it says "Nothing needs you."
- PageBar puts Inbox first. The address #/inbox names it, and so does any address that is not known.

## A Group's Page

- Opening it sends POST /api/posts/{id}/opened, and again when the group's photos or their order change. It is not sent for a locked group. A failure is not shown, since the button remains. A group that stops being locked while it is open is told of then.
- The button stands above the caption at the right, with "Undo suggestion" beside it when there is something to undo. Both are off while the group is locked, reordered or empty.
- The label is "Try again" after a failure, "Suggest another" once Mistral has written, and "Suggest with Mistral" before.
- While Mistral writes, the button is off, and "Mistral is writing. 3 texts to go." stands beside it. With none to go, such as when the user typed the rest, the count is left out.
- After a failure, the failure stands there as a warning.
- Without a key, the button is off, and "Add MISTRAL_API_KEY to .env to use this." stands there.
- "Suggested by Mistral. Not reviewed yet." stands beside Caption while the group is to review.
- A box whose text is suggested has a blue outline and the description "Suggested by Mistral" for a screen reader. What the user types takes it off at once.
- "Publish now" sends the texts as they were when it was pressed. A suggestion that comes while the confirmation is open is not sent, and the confirmed texts replace it.
- The heading gains ", 1 of 3 groups to review", in the order of the Groups page. ReviewPlace.describe (new) writes it.

## Typed Text And New Suggestions

Today TypedTexts keeps all this tab typed until the page reloads, and lays it over the server's view. That would hide a new suggestion, and could send old text over a newer one. From now on it holds only what is not saved yet.

- usePosts.saveText (new) saves a text. Once the server has it, SavedTextWriter.write (new) puts it into the view, and TypedTexts.forget (new) drops the typed one, unless the user has typed on.
- SavedTextWriter.write does to the view what TextRepository.saveTyped did on the server. A text equal to the view's changes nothing. Any other takes its mark off and is no longer awaited. A failed group with nothing awaited any more becomes idle, so the failure goes from its page and the Inbox.
- TypedTexts.layOver does the same for text not saved yet.
- "Suggest" sends this tab's unsaved texts of the group along, and no other. The server saves them before it asks, and the page forgets them once it answers. So a tab showing old text cannot put it back.
- "Undo suggestion" needs nothing more. Text typed since is the user's on the server too.

Three gaps are left, each a moment long and each keeping text from a person over Mistral's:

- A save failed, and "Suggest another" then saved the same text. Leaving the box repeats the save, and can put it back over the suggestion.
- The user types and deletes a character just as a suggestion arrives that the page does not show yet. The box counts as emptied by the user.
- A view that left the server just before a save can arrive just after it, and show the older text until the next view.

## Following The Writing

usePublishingPoll becomes useProgressPoll, one timer for both, since two would restart each other at each new view.

- It waits 1 second while a group is publishing, 2 while one is written, and 5 while one is unknown. The shortest wins.
- It reads GET /api/deliveries and GET /api/suggestions together. The second gives each group being written, with the number of its rows that are awaited.
- GroupSuggestions.hasProgressOf (new) compares that with awaitedCount of the view usePosts keeps, before unsaved text is laid over it. Both count the same rows, and on any difference the whole view is read again. "3 texts to go" counts awaitedKeys instead, which leaves out photos that are gone or past the limit.

## Settings

A tick, "Suggest text for new groups with Mistral". Under it: "Sends each new group's photos and descriptions to Mistral, which charges." Without a key it is off and not ticked, and the line says "Add MISTRAL_API_KEY to .env to use this."

PUT /api/settings/suggestions saves it and answers with the view. On a failure the tick goes back, and the reason shows under it.
