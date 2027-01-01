---
created: 2026-12-31
updated: 2027-01-01
---

# Requirements: Groups and Captions

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. The user sees each group as it will be posted, and writes its text.

## In Scope

### Choosing the photos

- The user picks the album on the Posts page.
- Photos are grouped by giving them the same tag in Immich or Lightroom. Until [Settings](../../4-settings/index.md) is built, its shape is cullgull/year-month/title, the pattern Settings will suggest.
- To take a photo out of a group, the user removes its tag in Immich, until [Ungrouped](../../5-ungrouped/1-requirements/1-requirements.md#taking-a-photo-out-of-a-group) adds a button for it.
- "Refresh" reads the album again.
- Groups is a page of its own, listing the groups not yet published. A bar at the top leads to each page there is.
- Each group's photos show in the order they were taken.
- A photo under the pattern's fixed start whose tag does not match is in no group, and the page says so.
- The posting key in .env needs album.read, asset.read, asset.view and tag.read.

### Writing the text

- A caption is required. Alt text for each photo is optional unless the account's own Pixelfed settings require it. Both can be typed or edited, are saved as typed, and survive a reload.
- The page reads the server's own limits, and shows how many characters are left. It will not publish text over a limit.
- When a group holds more photos than the server takes, the page marks which will go, the first in order, before the user publishes.
- The page shows each photo as it will be sent. Saving a picture from the page gives the exact file.
- Text the user typed is never replaced by itself.

### Times

Every time names its zone, per [Dates and times](../../../2-requirements/1-requirements.md#dates-and-times). The day access expires, which is already shown, is corrected to do so.

### Preparing the photos

- Each is made from Immich's preview, not the original. A preview exists for every photo, HEIC and raw included, and is larger than Pixelfed shows.
- Each is sent as an upright sRGB JPEG within the server's size limit, with any edit made in Immich included.
- Camera, lens, aperture, shutter, ISO and focal length are written into the file from Immich's record of the photo. Nothing else is, so place, capture time, serial numbers and names never leave.
- A copyright notice is not sent, since Immich does not report it. The rest follows the idea's [metadata policy](../../../../../1-ideas/2026-12-29-idea-photo-cross-posting/5-errors-and-security.md#metadata-policy).

### Videos

One that has a group's tag does not stop the group: it is not sent, and the page says "1 video left out".

## Assumptions

- Immich's preview keeps its default size, at least 1440 pixels on the short side unless the photo is smaller. That covers what Pixelfed shows. If the setting was lowered in Immich, posts look softer.
- Immich's record names the camera of an edited photo as well as an unedited one. If it does not, that photo is posted without camera details.
