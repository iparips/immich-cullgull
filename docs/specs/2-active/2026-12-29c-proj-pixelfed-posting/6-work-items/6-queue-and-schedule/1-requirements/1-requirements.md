---
created: 2026-12-31
updated: 2027-01-02
---

# Requirements: The Queue and Its Schedule

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. [3-decisions.md](3-decisions.md) has what the user settled.

## Motivation

"Publish now" sends one group while the user is at the page. The user wants to prepare many at once: "I want to edit and prep the publication pipeline in bulk ahead of time, and then let it trickle through over the course of weeks or months." So approved groups wait in a Queue, and Cullgull publishes one at each posting time.

## In Scope

### Approve for publication

- A group's page ends in two buttons of equal weight. "Approve for publication" puts the group at the end of the Queue. "Publish now" works as it does today.
- Approving approves the text, and needs no confirmation.
- It is off while a listed problem stops the group, while an order is not saved, and while the group is publishing or unknown. A failed group can be approved.
- Expired access does not turn it off, since the group only joins the Queue.
- Beside the buttons, the page says when the group would go out if it were approved. Without posting times it says so, and links to Settings.
- After approving, the next group in Groups opens, so that many can be reviewed in a row. After the last one the Queue opens. A message says when the approved one goes out, and its "Undo" takes the approval back.

### Posting times

Settings holds them: one or more days of the week, one time of day, and a time zone.

- Settings also says when the next group goes out, and when the last queued one does.
- No days are chosen at first. Groups can be approved before then, and the Queue asks for posting times.
- The time zone starts as the browser's. It is saved as a place, such as Europe/Paris, not as hours from UTC.
- Posting times follow the saved zone, whatever zone the computer, the container or the browser is in.
- Once a zone is saved, every date and time on the Posts page shows in it, per [Dates and times](../../../2-requirements/1-requirements.md#dates-and-times).
- Changing the days, the time or the zone gives the queued groups new dates and keeps their order. Only times after the change count.
- A posting time keeps its clock time when daylight saving changes. A clock time skipped that day goes out as soon as the clock has jumped. One that comes twice goes out only the first time.

### The Queue page

It lists the approved groups in the order they go out, each with its date and time. The bar at the top shows their number.

- Dragging a group changes the order. Its menu has "Move to the front", "Move to the end", "Publish now" and "Take out of the Queue".
- Dates belong to places in the Queue, not to groups. Moving, adding or removing one changes the dates of those behind it.
- "Pause" stops scheduled posts and keeps the order. "Resume" gives the groups new dates, and makes up for no time that passed. "Publish now" works either way.
- "Publish now" in the menu asks for the same confirmation as on the group's page. The group then leaves the Queue. If it fails or is unknown, it is in Groups and is not tried again by itself.
- A line says what the last posting time did, and when it was late. While Cullgull is to try again, it says why and when.
- The page warns when dates fall after the day Pixelfed access expires.
- A queued group that something would stop, such as an empty caption, is marked with the reason.

### A group while it is queued

- It is in the Queue and not in Groups. Its page still opens, and offers "Take out of the Queue" in place of "Approve for publication".
- Its caption, alt text and order can be changed there, and it stays approved.
- It leaves the Queue when its photos change, in Cullgull or in Immich: one joins, one goes, or one is edited. It has to be approved again. The order they were taken in does not count.
- While it is publishing or unknown, its text and order are locked as in Groups, and a change to its photos waits until that is settled. An unknown one can be moved, taken out, or looked for with "Check again".
- A group that leaves the Queue by itself is back in Groups, which says why until it is approved again or published. Groups does not list a group with no photo in the album, so the Queue page names that one until the user presses "Dismiss".

### At a posting time

1. Cullgull reads the album again, and takes the first group in the Queue.
2. A group that something stops goes back to Groups with the reason, and the next one is tried.
3. A group whose text or order was changed after its approval, and in the last five minutes, waits until five minutes after the last change, per [D17](3-decisions.md).
4. The group is published as "Publish now" would, with the same protection against double posts, and moves to the History.

One posting time publishes one group at most. That holds through a restart at any moment, a sleeping computer, a clock change, a retry, and "Publish now" pressed at the same moment. The page need not be open, but the computer must be awake and Cullgull running.

### When something goes wrong

- The computer was off or asleep: when Cullgull next runs, one group goes out at once, however many posting times passed. The others move back.
- A server is at fault, and it is certain that nothing was posted: Cullgull tries again 5 minutes, 30 minutes and 2 hours after the first try. That covers a server that cannot be reached or reports an error of its own, and an Immich that rejects the key. It also covers a stop of Cullgull before the final request.
- After the last try the group stays first in the Queue as unsent, and goes out at the next posting time. The Queue says what was wrong and since when, per [D16](3-decisions.md).
- The group is at fault: it goes back to Groups as failed. That covers a post the server refuses, and a photo that cannot be prepared. Nothing else goes out at that time, and the others keep theirs.
- The answer to the final request is lost: the group keeps its place, and Cullgull looks for the post at the same three times, by the rules of "Check again". Found, it moves to the History. Surely absent, it is sent again at once, or at the next of those times when Cullgull had been stopped meanwhile. Still unsure at the last look, it goes back to Groups as unknown, per [D15](3-decisions.md).
- The next posting time comes before the last try, say after a long sleep: it starts afresh. A lost post is looked for first.
- Access to Pixelfed has expired, was withdrawn or cannot be read: the Queue pauses itself and keeps its order. It starts again when the user connects the same account, unless the user had pressed "Pause".
- The user connects another account while groups are queued: the Queue pauses until "Resume", so that nothing goes to that account unasked.

### What needs the other feature

[Suggested text and Inbox](../../7-suggested-text-and-inbox/1-requirements/1-requirements.md) merges first, and this then joins the two:

- "Approve for publication" clears the marks on suggested text, as "Publish now" does. The next group to open is the next one to review.
- "Suggest another" on a queued group takes the approval back, since nobody has read the new text.
- The Inbox lists each group the Queue sent back, and a group that stays in the Queue as unsent after the last try.
- It also lists a Queue that paused itself, and an empty Queue when there are posting times.
- When nothing needs the user, the Inbox says how many groups are queued and when the last goes out, with "Open Queue".

## Out of Scope

- Alerts on the phone, which a later milestone brings. Until then a failure shows only on the Posts page.

## References

### Task

- [Never posting twice](../../3-publishing/2-design/02-double-posts.md) - open first: what each saved state of a post makes safe
- src/posting/publishing/post-publisher.ts - open for the call the schedule makes. It cannot tell a server out of reach from one that refused
- src/posting/publishing/looking/unknown-post-checker.ts - open for the look after a restart, which has to come before any posting time
- src/posting/groups/album-importer.ts - open for reading the album, one read at a time
- src/posting/page/zoned-times.ts - open for the one place that writes times, in the browser's zone today

### Project

- [The wireframes](../../../3-wireframes/1-index.md#publishing) - open for the Queue, [the posting times](../../../3-wireframes/1-index.md#changing-settings-later), [approving](../../../3-wireframes/1-index.md#reviewing-groups) and [the Inbox](../../../3-wireframes/1-index.md#inbox)
- [What the second to merge builds](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two) - open when joining the Inbox
