---
created: 2027-01-02
updated: 2027-01-02
---

# The Docs

The text to write in commit 11. What is not named stays.

## docs/user/posting/index.md

The first line becomes:

> The Posts page publishes groups of your photos to Pixelfed, at once or on a schedule. It is optional, and works only on the computer Cullgull runs on.

Under Connecting Your Account, "in your browser's time zone" becomes "in the time zone you chose under Settings, or else your browser's". "Connecting another account replaces the first." gains: "If groups are queued, the Queue pauses, so that nothing goes to the new account unasked. Press "Resume" to post them there."

Before The History, a new section:

```markdown
## Posting on a Schedule

1. Under Settings, tick the days to post on, and choose a time and a time zone.
2. On a group's page, press "Approve for publication". It joins the end of the Queue, and the next group opens.
3. At each posting time the first group in the Queue goes out. The page can be closed.

Your computer has to be awake, and Cullgull running. If it was off, one group goes out when it is back, however many posting times passed.

- Drag a group in the Queue, or use its menu, to change the order. The dates belong to the places, so they follow.
- "Pause" stops the schedule and keeps the order. "Publish now" still works.
- You can go on changing the text and the order of a queued group. If it is next, it waits until you have left it alone for five minutes.
- If its photos change, it leaves the Queue, and its page says why. Approve it again.
- A posting time keeps its clock time when daylight saving changes. A time that is skipped that day goes out as the clock jumps, and one that comes twice goes out the first time.
```

Under When Publishing Goes Wrong, at the end:

```markdown
At a posting time nobody is there to press a button, so the Queue does this by itself:

- Immich or your server cannot be reached: it tries again after 5 minutes, 30 minutes and 2 hours. Then the group stays first, and goes out at the next posting time.
- Your server refuses the post: the group goes back to Groups with the reason. Nothing else goes out at that time.
- The answer is lost: it looks for the post at the same times, and sends the group again only when it is sure there is none. If it never is, the group goes back to Groups as unknown.
- Access has ended: the Queue pauses until you connect again.
```

In the table of What Is Kept, the first row also holds "the Queue and your posting times".

## README.md

- Line 111: "publish them as one post" becomes "publish each group as one post, at once or on a schedule".
- Line 130: "and only when you press "Publish now"" becomes "when you press "Publish now", or at a posting time once you approved it".

## AGENTS.md

The list of what runs in Bun gains, for src/posting: settings, queue and schedule.

## How Double Posts Are Prevented

In 3-publishing/2-design/02-double-posts.md:

- Under Looking For A Lost Post: "looks once when a post becomes unknown, once at each start, on "Check again", and at each retry of a posting time".
- Under The Gap That Is Left: "and the user or the schedule then published again".
- The entry in its table of contents and the link in 01-design.md:41 follow the new heading below.

"What The Schedule Will Use" becomes "What The Schedule Uses":

> [Queue and schedule](../../6-queue-and-schedule/index.md) calls PostPublisher.start with a post's ID and the posting time, after reading the album again.
>
> - It throws PostingRefusal when the group cannot go. Nothing was sent, and no state is saved. PublishRefusal says whether the access or the group is why.
> - DeliveryRepository.begin refuses a second group for one posting time. [One Group For Each Posting Time](../../6-queue-and-schedule/2-design/03-one-group-per-time.md) says what else rests on it.
> - A failed post keeps whose fault it was, which decides if the schedule tries again.
> - PublishStarted.finished settles once the attempt is over, and the look after it. The post's state then says how it ended.

## The Project's Sections

In 4-architecture/4-components.md:

- schedule becomes two boxes. "queue [Posting]: keeps the approved groups, their order and the pause" and "schedule [Posting]: approves groups, and publishes one at each posting time".
- Arrows: Routes to both. queue to Settings, Groups, Accounts, Publishing and Store. schedule to queue, Settings, Groups, Accounts and Publishing. groups to queue, for posts-view. The arrow from schedule to Alerts moves with it.
- settings, queue and schedule turn green.

In 4-architecture/5-shared-data.md, "Approved groups and their order" is kept by queue.

In 4-architecture/3-containers.md, "Partly built" also names the Queue and the posting times.
