---
created: 2026-12-31
updated: 2027-01-02
---

# Requirements: Groups and Captions

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. The user sees each group as it will be posted, and writes its text.

## Motivation

A group is only worth publishing once its photos and words are right. Today the Posts page connects an account and shows nothing else. The project's [motivation](../../../1-motivation/1-motivation.md) says why posting belongs in Cullgull.

## In Scope

### The pages

- Groups is a page of its own, and the one the Posts page opens on. It lists the groups not yet published.
- Each group opens on a page of its own, which later features add buttons to.
- A bar at the top leads to each page there is. For now that is Groups alone.
- The account stays at the top of every page, as built. The album is chosen on Groups. [Settings](../../4-settings/index.md) moves both to its page.

### Choosing the photos

- The user picks the album on Groups.
- Photos are grouped by giving them the same tag in Immich or Lightroom, of the shape cullgull/{year}-{month}/{title}. The year is four digits, the month 01 to 12, and the title any text without a slash. [Settings](../../4-settings/index.md) will let the user change the shape.
- To take a photo out of a group, the user removes its tag in Immich, until [Ungrouped](../../5-ungrouped/1-requirements/1-requirements.md#taking-a-photo-out-of-a-group) adds a button for it.
- "Refresh" reads the album again. The page says when it was last read.
- Each group's photos show in the order they were taken, until the user changes it with "Reorder", which was added on 2027-01-02, after the build.
- A photo with a tag under cullgull, but none that fits the shape, is in no group. The page says how many there are and what tag they have.
- A photo in two groups stops both. Each group's page names the photo and its other tag.
- A tag below a title, such as cullgull/2026-12/lisbon-trams/night, puts its photo in the title's group and stops that group, per [D2](../2-design/4-decisions.md).
- The posting key in .env needs album.read, asset.read, asset.view and tag.read.

### Writing the text

- The user types a caption for the group, and alt text for each photo. Both are saved as typed, and survive a reload.
- The page reads the server's own limits, and shows how many characters are left.
- When a group holds more photos than the server takes, the page marks those that will not go. The first in order go.
- The page lists everything that would stop the group from being published: no caption, text over a limit, a photo in two groups, or no photo to send.
- Alt text is optional. An account can require it on Pixelfed, which Cullgull cannot read. That shows only when the server refuses the post, in [Publishing](../../3-publishing/index.md).
- The page shows each photo as it will be sent. Saving a picture from the page gives the exact file.
- Text the user typed is never replaced by itself.

### Times

Every time names its zone, per [Dates and times](../../../2-requirements/1-requirements.md#dates-and-times). The day access expires, which is already shown, is corrected to do so.

### Preparing the photos

- Each is made from Immich's preview, not the original. Immich makes one for every photo, HEIC and raw included, and it is larger than Pixelfed shows. Until Immich has made it, the page says why there is no picture.
- Each is sent as an upright sRGB JPEG within the server's size limit, with any edit made in Immich included.
- Camera, lens, aperture, shutter, ISO and focal length are written into the file from Immich's record of the photo. Nothing else is, so place, capture time, serial numbers and names never leave.
- A copyright notice is not sent, since Immich does not report it. The rest follows the idea's [metadata policy](../../../../../1-ideas/2026-12-29-idea-photo-cross-posting/5-errors-and-security.md#metadata-policy).

### Videos

One that has a group's tag does not stop the group. It is not sent, and the page says "1 video left out", or "2 videos left out". It does not count towards the photos the server takes. A group with videos alone is listed, and has no photo to send.

## Out of Scope

- "Publish now", which [Publishing](../../3-publishing/index.md) adds, and "Approve for publication", which [Queue and schedule](../../6-queue-and-schedule/index.md) adds. A group's page has neither until then.

## References

### Task

- src/shared/immich/asset-searcher.ts - open first: it finds photos by tag, and drops the camera details this needs
- src/posting/store/posting-schema.ts - open when choosing what to store. Its one migration is released
- src/posting/page/views/app.tsx and account-summary.tsx - open for the page as it is, and the day to correct

### Project

- [Shared data](../../../4-architecture/5-shared-data.md) - open when naming what is kept, since every later feature asks this one for it
- [Pixelfed facts](../../../4-architecture/2-pixelfed-facts.md) - open for the limits and how characters are counted
