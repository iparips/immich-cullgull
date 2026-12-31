---
created: 2026-12-31
updated: 2026-12-31
---

# Feature Map

How the [requirements](1-requirements.md) split into features. The numbers are the order they were first planned in. The work sequence will say what is built when.

| Feature                                                                          | What the user can do once it is built                                                   | Size |
|----------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|------|
| 1. [Connecting Pixelfed](../6-features/1-connecting-pixelfed/index.md)           | Connect their account on the Posts page, and see when access expires. Built             | M    |
| 2. [Groups and captions](../6-features/2-groups-and-captions/index.md)           | See each group tagged in Immich as it will be posted, and type its caption and alt text | L    |
| 3. [Publishing](../6-features/3-publishing/index.md)                             | Post a group with "Publish now", never twice, and find it in the History                | L    |
| 4. [Settings](../6-features/4-settings/index.md)                                 | Set the Immich key, the album and the tag pattern on the page, not in .env              | M    |
| 5. [Ungrouped](../6-features/5-ungrouped/index.md)                               | Select loose photos in a grid and make them a group, without opening Immich             | L    |
| 6. [Queue and schedule](../6-features/6-queue-and-schedule/index.md)             | Approve many groups ahead, and have one go out at each posting time                     | L    |
| 7. [Suggested text and Inbox](../6-features/7-suggested-text-and-inbox/index.md) | Review text Mistral wrote instead of typing it, and see in one list what needs them     | M    |

Features 1 to 3 give the whole flow: tag photos in Immich, write the text, publish. Each of the others improves it, and is worth having without the rest.

## Where One Stops and the Next Starts

- Tags: Groups and captions reads them. Ungrouped is the only feature that writes them.
- The Immich key: it stays in .env with four permissions until Settings moves it to the page. Ungrouped needs two more, tag.create and tag.asset.
- The Settings page: Settings brings the key, the album, the tag pattern and the sign-in. The posting times come with Queue and schedule, and Mistral's tick with Suggested text and Inbox. Whichever of the three is built first makes the page.
- The buttons on a group's page: "Publish now" comes with Publishing, and "Approve for publication" with Queue and schedule.
- What needs the user: each feature shows its own problems where they happen. The Inbox gathers them in one list.
- Photos given a published tag: the History counts them, until the Inbox lists them.
- The culling grid: Ungrouped moves what both sides use to shared code first, with nothing changed for culling.
