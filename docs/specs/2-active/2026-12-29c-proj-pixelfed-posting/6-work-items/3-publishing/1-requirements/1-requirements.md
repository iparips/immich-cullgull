---
created: 2026-12-31
updated: 2027-01-02
---

# Requirements: Publishing

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. It completes the first release: a group goes from the page to Pixelfed.

## Motivation

The Posts page shows each group as it will be posted, and lets the user write its text. Nothing can be posted yet. A network can lose the answer to a request that worked, so sending a group simply again could put it on Pixelfed twice. The project's [motivation](../../../1-motivation/1-motivation.md) says why posting belongs in Cullgull.

## In Scope

### Publish now

- "Publish now" ends a group's page. It asks once for confirmation, naming the group, the account and the number of photos.
- Confirming approves the text, and sends what the page showed to the account it named. If the photos or the account have changed since, nothing is sent and the page says so.
- Every post is public, and the confirmation says so.
- The page then shows progress. It can be closed meanwhile.
- The button is off while any problem that [Groups and captions](../../2-groups-and-captions/2-design/2-photos-and-text.md#what-stops-a-group) lists stops the group. It is also off while an order is not saved, and when access to Pixelfed has expired or cannot be read.
- From now on, a photo's tag of a published group is no such problem. A tag below the group's own title still is.

### Photos that went out before

- A photo that was published before is marked "Already published on", with the day of each earlier post.
- Each day links to that post on Pixelfed.
- The confirmation says how many such photos will go. They do not stop the group.

### Photos over the server's limit

- The first photos in order go, as many as the server takes. The confirmation says how many stay behind.
- Those left behind count as photos given the tag later. They were not published, and are never marked as if they were.

### Failures

- A post is failed when it is certain that Pixelfed did not make it: the server refused it, or something went wrong before the final request. The page shows the reason, with the server's own message where there is one.
- A failed group can be changed, and "Publish now" pressed again.
- A failed or unknown group stays in Groups, and its row there says which it is. A queued one follows [the Queue](../../6-queue-and-schedule/1-requirements/1-requirements.md#when-something-goes-wrong).

### Never two posts

- A post is unknown when the answer to the final request is lost, or Cullgull stops midway.
- An unknown post cannot be published again until Cullgull has looked for its photos in the recent posts of the account it went to.
- Cullgull looks by itself when a post becomes unknown, and each time it starts. "Check again" on the group's page looks once more.
- Found, the post becomes published. Certainly absent, it becomes failed.
- In any other case it stays unknown, with the reason. That includes a look that fails, one made from another account, and one less than ten minutes after the final request. A missed post is better than a double one.
- All of this holds with no page open, since [the schedule](../../6-queue-and-schedule/index.md) will send groups too.

### While a post is publishing or unknown

- Its caption, alt text and order cannot be changed, and "Refresh" is off on its page.
- A refresh from Groups still follows Immich. It does not change what is being sent.
- The group stays in Groups even when no photo of it is left in the album, so that "Check again" stays within reach.

### History

- The History is a page of its own, newest post first. It holds published posts only.
- One post is open at the top, with its pictures, caption, time, account, number of photos and link. The newest is open at first, and the page of a group that was just published leads to its own.
- Its pictures come from Immich, in the order they were sent. Caption and alt text are those that were sent. A photo Immich no longer has shows a note in its place.
- The copy Cullgull makes of a photo to send it is deleted once the post is published, per [D14](3-decisions.md). One that an unpublished group still uses stays.
- It says how many photos have the tag and were not posted.
- The History outlasts rebuilding the container.

### What joins it to other features

- Every rule of [Ungrouped](../../5-ungrouped/1-requirements/1-requirements.md) that depends on a published group. The [delivery plan](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two) lists them in the first row of its table.
- An empty Settings page in the bar at the top, which later features fill.

## References

### Task

- [Ungrouped's requirements](../../5-ungrouped/1-requirements/1-requirements.md) - open for "Show published", and the rules on adding to a group
- src/posting/rules/post-checker.ts - open for what stops a group today
- src/posting/groups/found-group-writer.ts - open for what a refresh changes
- src/posting/page/views/group-pages/group-page.tsx - open when adding to a group's page

### Project

- [Pixelfed facts](../../../4-architecture/2-pixelfed-facts.md) - open first: how the server treats a repeated post, and what it forgets when
- [The project's wireframes](../../../3-wireframes/1-index.md#publishing) - open for the agreed layout of each state
