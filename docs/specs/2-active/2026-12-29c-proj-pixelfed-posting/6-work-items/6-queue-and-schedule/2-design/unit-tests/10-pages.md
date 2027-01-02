---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Pages

Each renders the whole page with renderPosts, from page/views/group-pages/tests/render-posts.tsx.

page/views/queue-pages/tests/queue-page.test.tsx

```text
twelve groups with posting times
  shows each with its date, and when the last goes out
each item of the menu
  sends its request
a group with no caption
  shows the problem, and "Publish now" is off
paused by each of the three
  says why, and offers "Resume"
a group that is being sent
  shows its progress, with no handle and no menu
an unknown group
  has "Check again" in its menu, and no "Publish now"
access expires before the last date
  warns, and does not once it is renewed
a group that left and is not in the album
  is named, until "Dismiss"
```

page/views/group-pages/tests/approve.test.tsx

```text
approved
  sends what is on the screen, opens the next group, and shows the notice
"Undo" there
  takes it out
the last group approved
  opens the Queue
a problem, or the photos being reordered
  turns the button off
access has expired
  leaves it on, and "Publish now" off
a queued group that failed by a server's fault
  does not say "Not published."
a group that is publishing, or unknown and not queued
  shows neither "Approve for publication" nor "Take out of the Queue"
an unknown one that is queued
  offers "Take out of the Queue" beside "Check again"
a queued group
  offers to take it out, and says when it goes out
one that left the Queue
  says why
```

page/views/settings-pages/tests/posting-times-form.test.tsx

```text
nothing saved yet
  shows no day, 18:00 and the browser's zone
a day ticked
  saves all three, and shows when the next group goes out
refused
  says that it is not saved
```

groups-page.test.tsx gains a queued group that is left out, one that left the Queue, and every group queued. page-bar.test.tsx gains the number. app.test.tsx gains times in the saved zone.
