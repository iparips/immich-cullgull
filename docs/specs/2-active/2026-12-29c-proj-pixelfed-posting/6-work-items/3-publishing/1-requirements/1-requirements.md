---
created: 2026-12-31
updated: 2026-12-31
---

# Requirements: Publishing

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. It completes the first release: a group goes from the page to Pixelfed.

## In Scope

### Publish now

- "Publish now" on a group's page asks once for confirmation, naming the account, then shows progress. Pressing it approves the text.
- It is off while something stops the group: no caption, text over a limit, or a photo in two unpublished groups.
- A photo that went out before is marked "Already published on", with the date of each earlier post, which links to it on Pixelfed. The confirmation says how many such photos the group holds. Neither stops it.
- The page can be closed while it works.

### Failures and double posts

- A refusal by the server marks the post failed, with the server's message, and the user can approve it or press "Publish now" again.
- When the answer to the final request is lost, or Cullgull stops midway, the post is marked unknown, not failed.
- An unknown post cannot be published again until Cullgull has looked for its photos in the account's recent posts. Found, it becomes published. Absent, it can be published again.
- If that look fails, the post stays unknown, and the page offers "Check again". A missed post is better than a double one.

### History

- A page of its own. Each published post keeps its time, caption and link. A failed or unknown one keeps its status and last error, and stays in Groups. It outlasts rebuilding the container.
- Photos given a published tag later are not posted, and the History says how many there are, until [the Inbox](../../7-suggested-text-and-inbox/index.md) lists them.

### What Joins It To Other Features

- Under [Ungrouped](../../5-ungrouped/1-requirements/1-requirements.md): "Show published", and every rule there that depends on a group being published.
- An empty Settings page in the bar at the top, which later features fill.

## Assumptions

- Every post is public. The user has an account to share photos from, and deletes a post on Pixelfed if it is wrong. If test posts should stay hidden, the page needs a choice of who can see each one.
