---
created: 2027-01-02
updated: 2027-01-02
---

# The Pages

Every time is written by ZonedTimes (Posting), with its zone, as {moment} and {day} stand for here. The texts win over the [wireframes](wireframes/01-index.md) where they differ.

## Table of Contents

1. [The Bar](#the-bar)
2. [The Queue Page](#the-queue-page)
3. [What The Latest Posting Time Did](#what-the-latest-posting-time-did)
4. [A Group's Page](#a-groups-page)
5. [Groups](#groups)
6. [Settings](#settings)
7. [Staying Up To Date](#staying-up-to-date)

## The Bar

Ungrouped 212, Groups, Queue 12, History, Settings. The page of a queued group counts as Queue.

## The Queue Page

From the top:

1. The posting times, such as "Monday, Wednesday and Friday at 18:00 Europe/Paris", or "Every day at 18:00 Europe/Paris". Beside it "Schedule", which leads to Settings, and "Pause" or "Resume".
2. The pause, when there is one:
   - By the user: "Paused. Nothing goes out."
   - Lost access: "Paused, since Cullgull has lost its access to Pixelfed. Connect again, and the Queue goes on."
   - Another account: "Paused, since another account is connected. Press "Resume" to post these groups to @{username} on {host}."
3. "12 groups. The last goes out on {moment}." Without dates only "12 groups."
4. In orange, when a date is later than the day access expires: "Access to Pixelfed expires on {day}. Connect again before then, or the groups after it wait."
5. The line on the latest posting time, as below.
6. Each group that left and is not in the album: "{name} left the Queue on {moment}. {reason}" with "Dismiss".
7. The groups. Each row has the handle, the title, which leads to its page, its date and a menu button of three dots.

- Without posting times, the first line is "No posting times yet.", and "Choose posting times" is the main button, which leads to Settings.
- An empty Queue says "No group is queued. Approve one on its page, under Groups."
- The first problem that would stop a group shows in orange under its title. So does "Unknown", with the reason.
- A group being sent shows its progress in place of its date, and has no handle and no menu.
- The menu has "Move to the front", "Move to the end", "Publish now" and "Take out of the Queue". An unknown group has "Check again" in place of "Publish now".
- "Publish now" opens the same confirmation as on the group's page. It is off while a problem stops the group, and without access.
- The handle works with the mouse and the arrow keys, as the photos' does. The order is saved on each drop.

## What The Latest Posting Time Did

| Outcome                     | Line                                                                                                                            | Orange |
|-----------------------------|---------------------------------------------------------------------------------------------------------------------------------|--------|
| Waits for a server          | {name} has not gone out yet. {trouble} Cullgull tries again on {moment}.                                                        | Yes    |
| Waits for an edit           | The next group was changed just now. It goes out on {moment}, unless it changes again.                                          | No     |
| published                   | {name} was published on {moment}.                                                                                               | No     |
| published, opened late      | Cullgull was not running on {moment due}. {name} was published on {moment}.                                                     | No     |
| refused                     | {name} was not published on {moment due}. Open it to see why.                                                                   | Yes    |
| unsent                      | No group went out on {moment due}. {trouble} This has lasted since {moment}. The first group goes out at the next posting time. | Yes    |
| unknown                     | Cullgull does not know whether {name} was published on {moment due}. Open it to check.                                          | Yes    |
| none                        | No group went out on {moment due}. None of them could. Each says why under Groups.                                              | Yes    |
| access, closed, or none yet | No line                                                                                                                         | -      |

- {name} leads to the group or to its post in the History. Before a try has begun, the line starts with "The next group".
- Opened late is more than five minutes after the time was due.
- {trouble} is the failure's own text, such as "Could not reach pixelfed.example." A lost answer gives the doubt's.

## A Group's Page

It ends in "Approve for publication" and "Publish now", both blue, then one line:

| State                       | Line                                                                                                     |
|-----------------------------|----------------------------------------------------------------------------------------------------------|
| With posting times          | Would go out on {moment}                                                                                 |
| Without                     | Approved groups wait until you choose posting times. With "Choose posting times", to Settings            |
| While the Queue is paused   | The Queue is paused.                                                                                     |
| Queued                      | Goes out on {moment}, or Queued without dates. "Take out of the Queue" replaces the first button         |
| It left the Queue by itself | Above the buttons, in orange: It left the Queue on {moment}. {reason} Approve it again when it is right. |

- "Approve for publication" is off while a problem is listed, the photos are being reordered, or a request runs. It stays on when access has expired, but is off while no account was ever connected.
- While the group is publishing or unknown, neither "Approve for publication" nor "Take out of the Queue" shows, but for an unknown one that is queued.
- A queued group that failed by a server's fault does not show "Not published.", by DeliveryView.fault. The Queue page says what goes on.
- Approving opens the next group of Groups, round to the first, and the Queue after the last. The notice at the foot says "{name} goes out on {moment}" with "Undo" and "Close". Without dates it says "{name} is in the Queue".
- "Undo" stays until it is closed, another group is approved, or the page is reloaded.

## Groups

Queued groups are left out. A group that left the Queue by itself has "left the Queue" in orange on its row. When every group is queued, the page says "Every group is in the Queue." with "Open Queue".

## Settings

Under "Schedule": "Post on" with a tick box for each day from Monday, "At" with a time box, and "Time zone" with a list.

- Each change is saved at once, and "Saved" or "Not saved. {reason}" shows below.
- Before the first save, no day is ticked, the time is 18:00, and the zone is the browser's. The list holds the zones the browser knows, its own and the saved one, since a browser can leave its own out.
- An empty time box saves nothing.
- Below, with a day chosen: "One group goes out each time. Next: {moment}." With groups queued also "With 12 groups queued, the last goes out on {moment}."
- While paused: "The Queue is paused."

## Staying Up To Date

useQueuePoll (Posting, new) asks for the Queue every 15 seconds, and compares it with the one shown as JSON. Only when they differ does it read the whole view. An answer that arrives after a change of the user's is dropped, as usePublishingPoll (Posting) does.

Until the first view arrives, times show in the browser's zone. They always name it.
