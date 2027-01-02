---
created: 2027-01-02
updated: 2027-01-02
---

# The Pages

What each page shows and says. The [wireframes](wireframes/01-index.md) draw them. ZonedTimes (Posting) writes every time: {moment} is ZonedTimes.writeMoment, such as Fri 1 January 2027, 18:00 Europe/Paris (UTC+1), and {day} is ZonedTimes.writeDay, such as 1 January 2027 Europe/Paris.

## Table of Contents

1. [Addresses And The Bar](#addresses-and-the-bar)
2. [The End Of A Group's Page](#the-end-of-a-groups-page)
3. [The Confirmation](#the-confirmation)
4. [A Photo That Went Out Before](#a-photo-that-went-out-before)
5. [Titles](#titles)
6. [The History](#the-history)
7. [Settings](#settings)

## Addresses And The Bar

- #/history is the History with its newest post open, and #/history/12 opens the post whose ID is 12. #/settings is Settings.
- PageBar (Posting) gains History and Settings, and marks the page shown.
- #/groups/12 turns into #/history/12 once that post is published, with history.replaceState. A browser then fires no hashchange, which the page follows, so the page dispatches one itself. The gate's security check refuses window.location.replace with an address made at run time. Back then leads to the page before it, not to a group that is gone.

## The End Of A Group's Page

A row of its own after the caption, which [Queue and schedule](../../6-queue-and-schedule/index.md) adds "Approve for publication" to.

| State      | In Groups, after the count               | In the row                                                                                                                                                                 |
|------------|------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| None       | Nothing                                  | "Publish now"                                                                                                                                                              |
| publishing | Sending photo 2 of 4, or Making the post | "Publish now", disabled, and the same words beside it                                                                                                                      |
| failed     | Failed, in orange                        | In orange: Not published. {reason} Then "Publish now"                                                                                                                      |
| unknown    | Unknown, in orange                       | In orange: Cullgull does not know whether Pixelfed made this post. Then the reason, the time to check again when there is one, and "Check again" in place of "Publish now" |

- "Publish now" is disabled while a problem is listed, the access has expired or is unreadable, or the account is not read yet.
- While the photos are being reordered it is disabled too, and beside it stands "Save the order first."
- It reads "Starting" until the server answers, and "Check again" reads "Checking".
- What the server refuses shows above the button. It goes when the button is pressed again.
- While a post is publishing or unknown, the boxes are read-only, "Reorder" and "Refresh" are disabled, and no problem is listed.

While a group is publishing, the page reads GET /api/deliveries a second after each answer. It reads the whole view only when a group changed its state. The view can hold thousands of loose photos, and a new list of them would redraw its grid. While one is unknown, it does so after five seconds, since Cullgull may be looking for it, and may find it. A read that fails is tried again, since Cullgull may be restarting.

## The Confirmation

A dialog over the page, with "Cancel" focused. Escape cancels too.

| Line      | When                              | Says                                                                                |
|-----------|-----------------------------------|-------------------------------------------------------------------------------------|
| Title     | Always                            | Publish {group} to @{username} on {host} now?                                       |
| Photos    | Always                            | {n} photos, public                                                                  |
| Published | A photo that goes went out before | {k} of them were already published                                                  |
| Left out  | The server takes fewer photos     | {m} more will not be sent: the server takes {n} photos. They cannot be added later. |

For one, the last two say "1 of them was already published" and "It cannot be added later."

Its buttons are "Cancel" and "Publish now".

## A Photo That Went Out Before

Over the bottom of its picture: "Already published on", then a link for each earlier post, the newest first. Each link says {day} and opens that post on Pixelfed in a new tab.

## Titles

The confirmation and the History name a group by its title, or by its tag without cullgull/ when it has none. With a title, the History shows the tag beside it, as Groups does.

## The History

The open post comes first:

- Its name, then in green "Published on {moment} to @{username} on {host}, {n} photos".
- Its pictures in the order they were sent, each with the alt text it was sent with under "Alt text", which is closed until it is clicked. Without one, it says "No alt text".
- Its caption, as sent, and "Open on Pixelfed".
- When photos have its tag and were not posted, in orange: "{n} more photos have this tag, and were not posted. To post them, group them under Ungrouped." For one: "1 more photo has this tag, and was not posted. To post it, group it under Ungrouped."

A row for each other post follows, with its name as a link, and "{n} photos, {day}". The heading over them is "Earlier" when the newest post is open, and "Other posts" when another is, or none.

- With nothing published it says "Nothing published yet."
- An address whose post is not in the History says "This post is not in the History." above the rows.
- A picture that does not load says "Immich did not give this picture. Open the post on Pixelfed to see it."

## Settings

A heading, and "Nothing to set here yet." Each later feature adds its own part.
