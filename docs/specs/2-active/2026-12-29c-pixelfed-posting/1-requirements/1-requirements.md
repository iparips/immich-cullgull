---
created: 2026-12-29
updated: 2026-12-31
---

# Post tagged photos to Pixelfed by hand

## Motivation

Cullgull is to post photos from Immich to Pixelfed and Instagram on a schedule. This is the first part that posts anything. It proves the sign-in, the image preparation and the protection against double posts, with a person pressing the button each time.

Pixelfed comes first because it takes uploads directly, while Instagram needs each photo at a public address.

## In Scope

### The Posts page

- It opens at http://posts.cullgull.localhost, on the computer Cullgull runs on and nowhere else. It is laid out for a desktop browser, and has no login, per [D1](2-decisions.md).
- It has its own address, so neither page can read what the other saved in the browser. Neither address serves the other's page or requests.
- It refuses changes asked for by other websites, as the culling page does. The return from Pixelfed's sign-in connects an account only when the user started that sign-in here.
- It has five pages: Inbox, Ungrouped, Groups, History and Settings. [pages](pages/1-index.md) says what each does before publishing.
- It opens on Settings until it is set up. Culling works the same whether it is or not.
- The user saves an Immich key made for posting in Settings. It needs album.read, asset.read, asset.view, tag.read, tag.create and tag.asset. It can tag photos, but not delete or edit them.

### Connecting Pixelfed

- The user types their server's address, approves access on that server, and returns to the Posts page. It then shows the username, the server and the day access expires.
- If the server refuses Cullgull as an app, or holds it for review, the page shows that and what the server said.
- One account at a time. Connecting again replaces it, and keeps the history.
- In the last 14 days before access expires, and once it has expired, the page asks the user to connect again.

### Choosing what to post

- The user picks one Immich album as the source. Photos outside it are never posted, even when tagged.
- One tag in Immich makes one group. The user sets the whole shape of that tag in Settings, such as cullgull/{year}-{month}/{title}, per [D4](2-decisions.md). A group's photos in the album show in the order they were taken.
- Ungrouped shows the photos in no group. The user selects several and makes a group of them, which tags them. They can also be tagged in Immich or Lightroom.
- The Inbox lists what the user must act on before photos can be published.
- "Refresh" reads the album again.
- A tag makes one post, ever. Once published, its group moves to the history. Photos given that tag later are not posted, and the Inbox says so.
- A group cannot be published while it holds a photo that is in another group too. The page names the photo and the reason.
- Videos are left out for now. A tagged one does not stop its group, and the page says it was left out.

### Writing and publishing

- Making a group also has Mistral suggest its caption, hashtags and alt text, once the user has turned that on in Settings. The user reviews and corrects them, and nothing suggested is published before "Approve text", per [D5](2-decisions.md).
- A caption is required. Alt text for each photo is optional unless the account's own Pixelfed settings require it. Both can be typed or edited, are saved as typed, and survive a reload.
- The page reads the server's own limits, and shows how many characters are left. It will not publish text over a limit.
- When a group holds more photos than the server takes, the page marks which will go, the first in order, before the user publishes.
- The page shows each photo as it will be sent. Saving a picture from the page gives the exact file.
- "Publish" asks once for confirmation, naming the account, then shows progress.

### Preparing the photos

- Each is made from Immich's preview, not the original. A preview exists for every photo, HEIC and raw included, and is larger than Pixelfed shows.
- Each is sent as an upright sRGB JPEG within the server's size limit, with any edit made in Immich included.
- Camera, lens, aperture, shutter, ISO and focal length are written into the file from Immich's record of the photo. Nothing else is, so place, capture time, serial numbers and names never leave.
- A copyright notice is not sent, since Immich does not report it. The rest follows the idea's [metadata policy](../../../1-ideas/2026-12-29-idea-photo-cross-posting/5-errors-and-security.md#metadata-policy).

### Failures and double posts

- A refusal by the server marks the post failed, with the server's message, and the user can press "Publish" again.
- When the answer to the final request is lost, or Cullgull stops midway, the post is marked unknown, not failed.
- An unknown post cannot be published again until Cullgull has looked for its photos in the account's recent posts. Found, it becomes published. Absent, it can be published again.
- If that look fails, the post stays unknown, and the page offers "Check again". A missed post is better than a double one.

### History

Each post keeps its status, time, caption, link and last error. It outlasts rebuilding the container.

### Keeping tokens safe

- The access token, the app's secret and the Immich key are encrypted on disk. The encryption key is a separate file outside the state folder, which `make start` creates when it is missing. Git ignores both.
- If the key file is lost, the page asks the user to connect again and to save the Immich key again, and keeps the history.
- Logs hold IDs, statuses and error codes only. A server's own message shows on the page, and is not logged.

### Code and docs

- All new code is in src/posting, or in src/shared where culling uses it too.
- A new page in docs/user covers posting. README.md gains the new key's permissions, and says what is sent to Pixelfed.

## Out of Scope

These belong to later milestones of the [posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md):

- Tailscale, and the login it brings
- The schedule, automatic retries, phone alerts and renewing access without the user
- Instagram, and a link from the culling page
- Posting videos

## References

### Task

- [Milestones of the posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md) - open first: this is the third
- src/main.ts - open for how the only server starts, and what posting must be added to
- src/shared/immich/index.ts - open for what posting can already read. TagRepository (Immich) knows one tag by its full name, so finding every tag that matches the pattern is new
- src/culling/server/request-guard.ts - open when guarding the new address. It is on the culling side, so posting cannot import it where it is
- compose.yaml and Makefile - open when adding the key file and the address. Port 80 on the computer already leads to port 2285 in the container, so both names arrive at one port

### Project

- [Pixelfed facts](4-pixelfed-facts.md) - open for every request to the server
- [Data model of the posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/4-architecture.md#7-data-model) - open when choosing what to store, since the schedule and Instagram build on it. Its Parts section describes the page once Tailscale is in
