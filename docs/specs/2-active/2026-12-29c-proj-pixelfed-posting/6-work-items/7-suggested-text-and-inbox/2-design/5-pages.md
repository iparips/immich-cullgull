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
4. Mistral failed and a text it was to write is still empty: the failure.
5. The first problem of PostChecker.findProblems.
6. To review: "Review the suggested text", with the step "Review".

- The tags that fit no group are counted over strayTags. The count is never shown above the number of loose photos.
- The first line's button is blue. A group's line shows its first photo.
- With no album chosen, the page says "Choose the album to post from under Groups.", with a link, above any line on access.
- With no line, and an album, it says "Nothing needs you."
- PageBar puts Inbox first. The address #/inbox names it, and so does any address that is not known.

## A Group's Page

- Opening it sends POST /api/posts/{id}/opened, and again when the group's photos or their order change. It is not sent for a locked group. A failure is not shown, since the button remains.
- The button stands above the caption at the right, with "Undo suggestion" beside it when there is something to undo. Both are off while the group is locked, reordered or empty.
- The label is "Try again" after a failure, "Suggest another" once Mistral has written, and "Suggest with Mistral" before.
- While Mistral writes, the button is off, and "Mistral is writing. 3 texts to go." stands beside it.
- After a failure, the failure stands there as a warning.
- Without a key, the button is off, and "Add MISTRAL_API_KEY to .env to use this." stands there.
- "Suggested by Mistral. Not reviewed yet." stands beside Caption while the group is to review.
- A box whose text is suggested has a blue outline and the description "Suggested by Mistral" for a screen reader. What the user types takes it off at once.
- The heading gains ", 1 of 3 groups to review", in the order of the Groups page. ReviewPlace.describe (new) writes it.

## Typed Text And New Suggestions

TypedTexts lays what this tab typed over the server's view until the page reloads. That would hide a new caption.

- "Suggest" sends every text on the screen along, so that a save still waiting is not lost. The server saves them before it asks.
- Once the server answers, TypedTexts.forget (new) drops each typed text that equals the one sent. Text typed since then stays, and its own save tells the server.
- TypedTexts.layOver takes the mark off a text it covers.
- "Undo suggestion" needs nothing more. Text typed since is the user's on the server too.

One gap is left. When a save fails, the button is pressed, and the save is repeated on leaving the box, the old text can come back over a suggestion. It is the user's own text, so this is accepted.

## Following The Writing

usePublishingPoll becomes useProgressPoll, one timer for both, since two would restart each other at each new view.

- It waits 1 second while a group is publishing, 2 while one is written, and 5 while one is unknown. The shortest wins.
- It reads GET /api/deliveries and GET /api/suggestions together. The second gives each group being written, with the number of texts to go.
- GroupSuggestions.hasProgressOf (new) compares that with the view. On any difference the whole view is read again, as for a changed delivery.

## Settings

A tick, "Suggest text for new groups with Mistral". Under it: "Sends each new group's photos and descriptions to Mistral, which charges." Without a key it is off and not ticked, and the line says "Add MISTRAL_API_KEY to .env to use this."

PUT /api/settings/suggestions saves it and answers with the view. On a failure the tick goes back, and the reason shows under it.
