---
created: 2026-12-31
updated: 2027-01-02
---

# Feature Map

How the [requirements](1-requirements.md) split into features. The numbers are the order they were first planned in. [The delivery plan](../5-delivery-plan/1-delivery-plan.md) says what is built when.

| Feature                                                                          | What the user can do once it is built                                                   | Size |
|----------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|------|
| 1. [Connecting Pixelfed](../6-work-items/1-connecting-pixelfed/index.md)           | Connect their account on the Posts page, and see when access expires. Built             | M    |
| 2. [Groups and captions](../6-work-items/2-groups-and-captions/index.md)           | See each group tagged in Immich as it will be posted, and type its caption and alt text | L    |
| 3. [Publishing](../6-work-items/3-publishing/index.md)                             | Post a group with "Publish now", never twice, and find it in the History                | L    |
| 4. [Settings](../6-work-items/4-settings/index.md)                                 | Change the Immich key and the tag pattern on the page, beside the album and the sign-in | M    |
| 5. [Ungrouped](../6-work-items/5-ungrouped/index.md)                               | Select loose photos in a grid and make them a group, without opening Immich             | L    |
| 6. [Queue and schedule](../6-work-items/6-queue-and-schedule/index.md)             | Approve many groups ahead, and have one go out at each posting time                     | L    |
| 7. [Suggested text and Inbox](../6-work-items/7-suggested-text-and-inbox/index.md) | Review text Mistral wrote instead of typing it, and see in one list what needs them     | M    |

The first release is built in this order, per [P1](4-decisions.md#p1-into-which-features-is-the-work-split-resolved-2027-01-01): Connecting Pixelfed, Groups and captions, Ungrouped, Publishing. It gives the whole flow: group photos in Cullgull, write the text, publish. Each of the others improves it, and is worth having without the rest.

## Where One Stops and the Next Starts

- Tags: Groups and captions reads them. Ungrouped is the only feature that writes them.
- The bar that leads from page to page: Groups and captions brings it, with Groups as its only entry. Each later page joins it. The account stays beside it until Settings moves the sign-in to its page.
- The album: Groups and captions adds the choice and keeps it. Settings moves only the control to its page.
- Time zones: Groups and captions brings the way times are written, and corrects the day access expires, which is built without a zone. Queue and schedule adds the saved zone.
- The Immich key: it stays in .env with four permissions until Settings moves it to the page. Ungrouped needs two more, tag.create and tag.asset.
- The Settings page: Publishing adds it, empty. Settings brings the key, the album, the tag pattern and the sign-in, Queue and schedule the posting times, and Suggested text and Inbox Mistral's tick.
- The buttons on a group's page: "Publish now" comes with Publishing, and "Approve for publication" with Queue and schedule.
- What needs the user: each feature shows its own problems on the group they concern. The Inbox gathers them in one list, so a feature built before it does without.
- Photos given a published tag: the History counts them. They are in no group, so Ungrouped and the Inbox count them too.
- The culling grid: [Shared grid](../6-work-items/8-shared-grid/index.md) moves what both sides use to shared code, before Ungrouped. It is enabling work, which the user does not see, so it is not in the table.
