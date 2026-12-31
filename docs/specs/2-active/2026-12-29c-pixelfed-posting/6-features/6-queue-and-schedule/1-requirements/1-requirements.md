---
created: 2026-12-31
updated: 2026-12-31
---

# The Queue and Its Schedule

Part of the [requirements](../../../2-requirements/1-requirements.md). The user prepares many groups ahead, and Cullgull publishes them one at a time over weeks or months.

## Two Ways Forward

A group's page ends in two buttons of equal weight:

| Button                  | What happens                                                                  |
|-------------------------|-------------------------------------------------------------------------------|
| Approve for publication | The group joins the end of the Queue, and goes out at a posting time          |
| Publish now             | After a confirmation naming the account, the group goes out without the Queue |

- Either one approves the text. Nothing is ever published that the user has not approved with one of them.
- Both are off while something stops the group: no caption, text over a limit, or a photo in two groups.
- Beside them, the page says when the group would go out if it were approved.
- After "Approve for publication", the next group to review opens, so that many can be reviewed in a row. "Undo" takes the approval back.

## Schedule

Settings holds the posting times: one or more days of the week, one time of day, and a time zone. One group goes out at each posting time.

- This feature adds them to the Settings page, whether or not the [Settings](../../4-settings/index.md) feature is built.
- No days are chosen at first. Groups can be approved before then, and the Queue asks for a schedule.

### Time Zone

- The time zone starts as the browser's, and is saved as a place, such as Europe/Paris, not as hours from UTC.
- Posting times follow the saved zone, whatever zone the computer, the container or the browser is in. Travelling changes nothing until the user changes the zone in Settings.
- Every date and time shows in the saved zone and names it, per [Dates and times](../../../2-requirements/1-requirements.md#dates-and-times).
- Changing the zone, like changing the days or the time, gives the queued groups new dates and keeps their order.
- A posting time keeps its clock time when daylight saving changes. A clock time skipped that day goes out as soon as the clock has jumped, and one that comes twice goes out only the first time.

## Queue

A page of its own, listing the approved groups in the order they go out, each with its date and time:

- Dragging a group changes the order. Its menu has "Move to the front", "Move to the end", "Publish now" and "Take out of the Queue".
- Dates belong to places in the Queue, not to groups. Moving, adding or removing one changes the dates of those behind it.
- "Pause" stops scheduled posts and keeps the order. "Resume" gives the groups new dates. "Publish now" works either way.
- A queued group can still be opened and edited, and it stays approved. "Suggest another" takes the approval back, since nobody has read the new text.
- When a queued group's photos change, in Cullgull or in Immich, it leaves the Queue and has to be approved again.
- The page warns when dates fall after the day Pixelfed access expires.

Until [the Inbox](../../7-suggested-text-and-inbox/index.md) is built, what the rules below send there shows in Groups, and what concerns the whole Queue shows on the Queue page.

## At a Posting Time

1. Cullgull reads the album again, and takes the first group in the Queue.
2. A group that can no longer be published goes back to Groups and the Inbox with the reason, and the next one is tried.
3. The group is published as "Publish now" would, with the same protection against double posts, and moves to the History.

The page need not be open, but the computer must be awake and Cullgull running.

### When Something Goes Wrong

- The computer was off or asleep: when Cullgull next runs, one group goes out at once, however many posting times passed. The others move back.
- Pixelfed or Immich cannot be reached, and nothing was posted: Cullgull tries again after 5 minutes, 30 minutes and 2 hours. Then the group is marked failed.
- The server refuses the post, or its result is unknown: the group goes back to Groups and the Inbox. The others keep their times.
- Pixelfed access has expired: the Queue pauses itself in order, and the Inbox asks the user to connect again.

The Inbox also says when the Queue is empty and a schedule is set. Alerts on the phone come later, so until then a failure shows only on the Posts page.
